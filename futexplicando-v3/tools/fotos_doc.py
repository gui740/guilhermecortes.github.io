"""Prepara fotos do documentário: redimensiona (jpg) e recorta pessoas (rembg) em PNG.
Uso: python3 tools/fotos_doc.py <pasta_raw> <pasta_saida> nome:recortar ..."""
import sys, os, importlib.util
from PIL import Image
spec = importlib.util.spec_from_file_location("pa", os.path.join(os.path.dirname(__file__), "..", "..", "futexplicando", "scripts", "process-assets.py"))
pa = importlib.util.module_from_spec(spec); spec.loader.exec_module(pa)
raw, out = sys.argv[1], sys.argv[2]
for item in sys.argv[3:]:
    nome, rec = item.split(":")
    im = Image.open(os.path.join(raw, nome + ".jpg")).convert("RGB")
    im.thumbnail((2200, 2200))
    im.save(os.path.join(out, nome + ".jpg"), quality=90)
    if rec == "1":
        c = pa.cutout(im.copy())
        c.save(os.path.join(out, nome + "-recorte.png"), optimize=True)
    print("ok", nome, im.size, "recorte" if rec == "1" else "")
