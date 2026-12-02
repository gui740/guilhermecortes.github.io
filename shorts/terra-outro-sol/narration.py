"""narration.py — synthesised pt-BR voice-over (Piper TTS), timed to the picture.

  python3 narration.py <voice.onnx> narration.wav

Each line has a start time and a slot end; a line longer than its slot is sped up (up to 1.35x) to fit.
Writes a 48 kHz mono track the length of the film, plus narration.json (the spoken intervals, for ducking).
"""
import io, json, sys, wave
import numpy as np
from piper import PiperVoice
from piper.config import SynthesisConfig

T, SR = 33.6, 48000
LINES = [  # (start, slot end, text)
    (0.15, 2.75, 'E se a Terra mudasse de Sol?'),
    (3.25, 5.65, 'Proxima Centauri: um ano dura onze dias.'),
    (5.7, 6.42, 'A Terra trava.'),
    (6.45, 8.75, 'E ela solta rajadas que arrancam a atmosfera.'),
    (9.3, 11.9, 'Alfa Centauri: dois sóis, dois pores do sol por dia.'),
    (12.3, 14.1, 'Noite? Que noite?'),
    (14.75, 17.75, 'Trappist-um: planetas vizinhos maiores que a Lua.'),
    (17.9, 19.1, 'E as folhas seriam pretas.'),
    (19.2, 20.2, 'Pera, oi?'),
    (20.75, 22.95, 'Sírius: um ano duraria quase oito anos.'),
    (23.15, 25.3, 'Mas ela morre antes da vida evoluir.'),
    (26.1, 27.75, 'De volta pra casa.'),
    (28.3, 30.4, 'Só aqui deu certo.'),
    (30.65, 33.0, 'Em qual sistema você moraria? Comenta!'),
]

voice = PiperVoice.load(sys.argv[1])
vsr = voice.config.sample_rate

def speak(text, speed=1.0):
    cfg = SynthesisConfig(length_scale=1.0 / speed, noise_scale=0.6, noise_w_scale=0.7)
    buf = io.BytesIO()
    with wave.open(buf, 'wb') as w:
        voice.synthesize_wav(text, w, syn_config=cfg)
    buf.seek(0)
    with wave.open(buf) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    # trim the silence Piper leaves at the ends
    idx = np.where(np.abs(x) > 0.01)[0]
    x = x[max(0, idx[0] - 200): idx[-1] + 400] if len(idx) else x
    # resample to 48 kHz (linear: speech band only)
    n = int(len(x) * SR / vsr)
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x)

out = np.zeros(int(T * SR)); spans = []
for t0, t1, text in LINES:
    slot = t1 - t0; speed = 1.12
    x = speak(text, speed)
    while len(x) / SR > slot and speed < 1.35:
        speed += 0.05; x = speak(text, speed)
    x = x[: int(slot * SR)]
    fade = int(0.02 * SR); x[-fade:] *= np.linspace(1, 0, fade)
    i = int(t0 * SR); out[i:i + len(x)] += x
    spans.append([t0, round(t0 + len(x) / SR, 3)])
    print(f'{t0:5.2f}  {len(x) / SR:4.2f}s / {slot:4.2f}s  x{speed:.2f}  {text}')

# a little presence: gentle high-shelf lift by adding a scaled first difference, then normalise
out = out + 0.25 * np.concatenate([[0], np.diff(out)])
out *= 0.9 / np.abs(out).max()
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
json.dump(spans, open(sys.argv[2].replace('.wav', '.json'), 'w'))
