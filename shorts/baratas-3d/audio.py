"""Trilha + efeitos + narração do Short 3D, reaproveitando o sintetizador de ../baratas/audio.py
com os tempos de out/timeline.json. -> out/audio.wav"""
import os, sys, json, types, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, "out/timeline.json")))
sx = TL["sfx"]
fake = types.ModuleType("render")
fake.DUR = TL["DUR"]
fake.OUT = os.path.join(HERE, "out")
fake.P = {"lines": [{"file": os.path.join(HERE, a["file"]), "start": a["start"]} for a in TL["audio"]]}
fake.sound_events = lambda: dict(cuts=[(s["t0"], s["flash"]) for s in TL["shots"]], S=TL["S"], E=TL["E"], booms=sx["booms"],
                                 hits=sx["hits"], dings=sx["dings"], steps=sx["steps"], squash=sx["squash"], sizzle=sx["sizzle"],
                                 buzz=tuple(sx["buzz"]), spray=sx["spray"])
sys.modules["render"] = fake
spec = importlib.util.spec_from_file_location("audio2d", os.path.join(HERE, "../baratas/audio.py"))
A = importlib.util.module_from_spec(spec)
sys.path.insert(0, os.path.join(HERE, "../baratas"))
sys.modules["render"] = fake
spec.loader.exec_module(A)
A.main()
