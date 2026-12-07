"""Trilha + efeitos + narração do Short 3D do chulé (sintetizador de ../baratas/audio.py). -> out/audio.wav"""
import os, sys, json, types, importlib.util
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, "out/timeline.json")))
sx = TL["sfx"]
fake = types.ModuleType("render")
fake.DUR = TL["DUR"]; fake.OUT = os.path.join(HERE, "out")
fake.P = {"lines": [{"file": os.path.join(HERE, a["file"]), "start": a["start"]} for a in TL["audio"]]}
fake.sound_events = lambda: dict(booms=sx["booms"][:2])
sys.modules["render"] = fake
spec = importlib.util.spec_from_file_location("audio2d", os.path.join(HERE, "../baratas/audio.py"))
A = importlib.util.module_from_spec(spec); spec.loader.exec_module(A)
SR, rng, tt, st, place, lp, hp, bp = A.SR, A.rng, A.tt, A.st, A.place, A.lp, A.hp, A.bp


def gas(dur=1.1):   # "prrrt" grave e borbulhante
    n = int(dur * SR); t = tt(n)
    f = 70 + 30 * np.sin(2 * np.pi * 3 * t) + 20 * rng.standard_normal(n).cumsum() / np.sqrt(np.arange(1, n + 1))
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))
    return st(lp(y, 600) * np.minimum(t / 0.03, 1) * np.exp(-t * 2.2) * 0.5)


def drip():
    n = int(0.25 * SR); t = tt(n)
    return st(np.sin(2 * np.pi * np.cumsum(900 + 1600 * np.exp(-t * 40)) / SR) * np.exp(-t * 25) * 0.35)


def chomp():
    n = int(0.18 * SR); t = tt(n)
    return st((bp(rng.standard_normal(n), 400, 3000) * np.exp(-t * 30) + np.sin(2 * np.pi * 120 * t) * np.exp(-t * 25)) * 0.6)


def sparkle():
    y = np.zeros(int(1.2 * SR))
    for k, f in enumerate([2093, 2637, 3136, 4186]):
        n = int(0.5 * SR); t = tt(n); place(y, np.sin(2 * np.pi * f * t) * np.exp(-t * 7) * 0.2, k * 0.07)
    return st(y)



def buzz(dur=2.0):   # zumbido de mosquito passando
    n = int(dur * SR); t = tt(n); u = t / dur
    f = 560 + 80 * np.sin(2 * np.pi * 1.3 * t)
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + np.sin(2 * np.pi * np.cumsum(2 * f) / SR) * 0.3
    y = bp(y, 400, 4000) * np.sin(np.pi * u) ** 1.2 * 0.25
    return np.stack([y * (1 - u * 0.8), y * (0.2 + u * 0.8)], 1)


def pop():
    n = int(0.12 * SR); t = tt(n)
    return st(np.sin(2 * np.pi * np.cumsum(300 + 900 * np.exp(-t * 60)) / SR) * np.exp(-t * 30) * 0.5)


def wash(dur=1.4):   # água corrente
    n = int(dur * SR); u = tt(n) / dur
    return st(bp(rng.standard_normal(n), 800, 6000) * np.sin(np.pi * u) ** 0.5 * 0.4)


def powder(dur=0.9):  # psss do talco
    n = int(dur * SR); t = tt(n)
    y = np.zeros(n)
    for o in (0, 0.3, 0.6):
        k = int(o * SR); m = n - k; tk = tt(m)
        y[k:] += hp(rng.standard_normal(m), 3000) * np.exp(-tk * 9) * 0.35
    return st(y)


def heart(dur=1.9):   # tum-tum acelerado
    y = np.zeros(int(dur * SR))
    for k in range(6):
        for o in (0, 0.13):
            n = int(0.12 * SR); t = tt(n); place(y, np.sin(2 * np.pi * 55 * t) * np.exp(-t * 28) * 0.9, k * 0.3 + o)
    return st(lp(y, 300))


def sfx():
    S = np.zeros((A.N, 2))
    for s in TL["shots"][1:]:
        place(S, A.whoosh(0.35), s["t0"] - 0.18, 0.7)
        if s["flash"]: place(S, A.hit(), s["t0"], 0.35)
    for t0 in sx["booms"]: place(S, A.boom(), t0, 0.6)
    for t0 in sx["hits"]: place(S, A.hit(), t0, 0.8)
    for t0 in sx["dings"]: place(S, A.ding(), t0, 0.8)
    for t0 in sx["gas"]: place(S, gas(), t0, 0.9)
    for t0 in sx["buzz"]: place(S, buzz(), t0, 0.9)
    for t0 in sx["drip"]:
        for k in range(4): place(S, drip(), t0 + k * 0.3, 0.7)
    for t0 in sx["chomp"]:
        for k in range(4): place(S, chomp(), t0 + 0.1 + k * 0.17, 0.7)
    for t0 in sx["pop"]:
        for k in range(3): place(S, pop(), t0 + k * 0.09, 0.7)
    place(S, wash(), sx["wash"], 1.0); place(S, powder(), sx["powder"], 1.0); place(S, heart(), sx["heart"], 1.0)
    place(S, A.riser(1.0), sx["party"] - 1.0, 0.6); place(S, sparkle(), sx["party"] + 3.8, 0.8)
    return S


A.sfx = sfx
A.main()
