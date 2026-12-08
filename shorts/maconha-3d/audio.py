"""Trilha + efeitos + narração do Short 3D do cérebro na maconha (sintetizador de ../baratas/audio.py). -> out/audio.wav"""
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



def pop():
    n = int(0.12 * SR); t = tt(n)
    return st(np.sin(2 * np.pi * np.cumsum(300 + 900 * np.exp(-t * 60)) / SR) * np.exp(-t * 30) * 0.5)


def heart(dur=1.9):   # tum-tum acelerado
    y = np.zeros(int(dur * SR))
    for k in range(6):
        for o in (0, 0.13):
            n = int(0.12 * SR); t = tt(n); place(y, np.sin(2 * np.pi * 55 * t) * np.exp(-t * 28) * 0.9, k * 0.3 + o)
    return st(lp(y, 300))


def tick(dur=2.0, rate=2.0):
    y = np.zeros(int(dur * SR))
    for k in range(int(dur * rate)):
        n = int(0.03 * SR); t = tt(n); place(y, bp(rng.standard_normal(n), 2000, 7000) * np.exp(-t * 200) * (0.5 if k % 2 else 0.35), k / rate)
    return st(y)


def glitch(dur=0.5):
    n = int(dur * SR); t = tt(n)
    y = np.sign(np.sin(2 * np.pi * (200 + 1800 * (np.floor(t * 30) % 5) / 5) * t)) * (np.floor(t * 47) % 2) * 0.25
    return st(y * np.exp(-t * 3))


def horn(dur=0.6):
    n = int(dur * SR); t = tt(n)
    y = (np.sign(np.sin(2 * np.pi * 400 * t)) + np.sign(np.sin(2 * np.pi * 500 * t))) * 0.12
    return st(lp(y, 2500) * np.minimum(t / 0.02, 1) * np.minimum((dur - t) / 0.05, 1))


def skid(dur=0.9):
    n = int(dur * SR); t = tt(n)
    f = 1800 - 600 * t / dur
    y = np.sin(2 * np.pi * np.cumsum(f + 80 * np.sin(2 * np.pi * 37 * t)) / SR) * 0.12 + bp(rng.standard_normal(n), 1500, 5000) * 0.15
    return st(y * np.sin(np.pi * t / dur) ** 0.5)


def sniff():
    y = np.zeros(int(0.9 * SR))
    for k in range(3):
        n = int(0.16 * SR); t = tt(n); place(y, bp(rng.standard_normal(n), 1500, 6000) * np.sin(np.pi * t / 0.16) * 0.4, k * 0.22)
    return st(y)


def hammer():
    y = np.zeros(int(0.5 * SR))
    for k in range(2):
        n = int(0.2 * SR); t = tt(n); place(y, (np.sin(2 * np.pi * 1700 * t) + 0.6 * np.sin(2 * np.pi * 2900 * t)) * np.exp(-t * 30) * 0.3 + bp(rng.standard_normal(n), 300, 3000) * np.exp(-t * 60) * 0.4, k * 0.22)
    return st(y)


def sfx():
    S = np.zeros((A.N, 2))
    for s in TL["shots"][1:]:
        place(S, A.whoosh(0.35), s["t0"] - 0.18, 0.7)
        if s["flash"]: place(S, A.hit(), s["t0"], 0.35)
    for t0 in sx["booms"]: place(S, A.boom(), t0, 0.6)
    for t0 in sx["hits"]: place(S, A.hit(), t0, 0.8)
    for t0 in sx["dings"]: place(S, A.ding(), t0, 0.8)
    for t0 in sx["whooshIn"]: place(S, A.whoosh(0.5), t0 - 0.2, 0.8)
    for t0 in sx["chomp"]:
        for k in range(4): place(S, chomp(), t0 + 0.1 + k * 0.17, 0.8)
    for t0 in sx["pops"]:
        for k in range(3): place(S, pop(), t0 + k * 0.08, 0.7)
    for t0 in sx["sparkle"]: place(S, sparkle(), t0, 0.9)
    for t0 in sx["glitch"]: place(S, glitch(), t0, 0.8)
    place(S, horn(), sx["horn"], 0.7); place(S, skid(), sx["skid"], 0.8)
    for t0 in sx["tick"]: place(S, tick(1.95), t0, 0.9)
    for t0 in sx["sniff"]: place(S, sniff(), t0, 1.0)
    place(S, A.whoosh(0.3), sx["flip"], 0.9); place(S, heart(), sx["heart"], 1.0)
    for t0 in sx["hammer"]: place(S, hammer(), t0, 0.8)
    for t0 in sx["tres"]:
        for k in range(3): place(S, pop(), t0 + k * 0.12, 0.8)
    place(S, A.riser(1.0), sx["riser"], 0.6)
    return S


A.sfx = sfx
A.main()
