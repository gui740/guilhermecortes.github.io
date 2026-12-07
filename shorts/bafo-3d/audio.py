"""Trilha + efeitos + narração do Short 3D do bafo (sintetizador de ../baratas/audio.py). -> out/audio.wav"""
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


def snore(dur=1.4):
    n = int(dur * SR); t = tt(n); u = t / dur
    y = lp(rng.standard_normal(n), 500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 32 * t))) * np.sin(np.pi * u) ** 1.5
    return st(y * 0.6)


def drip():
    n = int(0.25 * SR); t = tt(n)
    return st(np.sin(2 * np.pi * np.cumsum(900 + 1600 * np.exp(-t * 40)) / SR) * np.exp(-t * 25) * 0.35)


def wave_s(dur=2.2):
    n = int(dur * SR); u = tt(n) / dur
    y = lp(rng.standard_normal(n), 1500) * np.sin(np.pi * u) ** 0.8
    return np.stack([y * (1.2 - u), y * (0.2 + u)], 1) * 0.6


def brush(dur=1.3):
    n = int(dur * SR); t = tt(n)
    return st(bp(rng.standard_normal(n), 2500, 9000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 8 * t))) * 0.35)


def gulp():
    y = np.zeros(int(0.6 * SR))
    for o in (0, 0.22):
        n = int(0.18 * SR); t = tt(n); place(y, np.sin(2 * np.pi * np.cumsum(180 + 300 * t / 0.18) / SR) * np.sin(np.pi * t / 0.18) * 0.5, o)
    return st(y)


def chomp():
    n = int(0.18 * SR); t = tt(n)
    return st((bp(rng.standard_normal(n), 400, 3000) * np.exp(-t * 30) + np.sin(2 * np.pi * 120 * t) * np.exp(-t * 25)) * 0.6)


def sparkle():
    y = np.zeros(int(1.2 * SR))
    for k, f in enumerate([2093, 2637, 3136, 4186]):
        n = int(0.5 * SR); t = tt(n); place(y, np.sin(2 * np.pi * f * t) * np.exp(-t * 7) * 0.2, k * 0.07)
    return st(y)


def fire(dur=1.3):
    n = int(dur * SR); t = tt(n)
    return st(lp(rng.standard_normal(n), 1200) * np.minimum(t / 0.05, 1) * np.exp(-t * 1.4) * 0.9)


def sfx():
    S = np.zeros((A.N, 2))
    for s in TL["shots"][1:]:
        place(S, A.whoosh(0.35), s["t0"] - 0.18, 0.7)
        if s["flash"]: place(S, A.hit(), s["t0"], 0.35)
    for t0 in sx["booms"]: place(S, A.boom(), t0, 0.6)
    for t0 in sx["hits"]: place(S, A.hit(), t0, 0.8)
    for t0 in sx["dings"]: place(S, A.ding(), t0, 0.8)
    for t0 in sx["gas"]: place(S, gas(), t0, 0.9)
    for t0 in sx["snore"]: place(S, snore(), t0, 0.8)
    for k in range(8): place(S, drip(), sx["drip"] + k * 0.45 * (1 + k * 0.25), 0.8)
    place(S, wave_s(), sx["wave"], 1.0); place(S, brush(), sx["brush"], 1.0); place(S, gulp(), sx["gulp"], 1.0)
    place(S, A.crunch(), sx["crunch"], 0.8)
    for t0 in sx["chomp"]:
        for k in range(4): place(S, chomp(), t0 + 0.25 + k * 0.17, 0.7)
    place(S, sparkle(), sx["sparkle"], 1.0); place(S, fire(), sx["hits"][-1] - 0.1, 1.0)
    place(S, A.riser(1.0), sx["party"] - 1.0, 0.6)
    return S


A.sfx = sfx
A.main()
