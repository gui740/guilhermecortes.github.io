"""Prepara as imagens da pregação: recorte 16:9 (2400x1350) no ponto de foco e, para as marcadas com
"parallax", recorte do primeiro plano (rembg) + fundo reconstituído (inpaint) para o efeito 2.5D.
Uso: python3 tools/prep_pregacao.py [prefixo]   (ex.: a1_ para só o Ato 1)"""
import json, os, sys
import numpy as np
from PIL import Image
BASE = "public/pregacao"
M = json.load(open(f"{BASE}/imagens.json", encoding="utf-8"))
pref = sys.argv[1] if len(sys.argv) > 1 else ""
os.makedirs(f"{BASE}/proc", exist_ok=True)
W, H = 2400, 1350
sess = None
for nome, d in M.items():
    if not nome.startswith(pref): continue
    out = f"{BASE}/proc/{nome}.jpg"
    if not os.path.exists(out):
        im = Image.open(f"{BASE}/{d['arquivo']}").convert("RGB")
        fx, fy = d.get("foco", [0.5, 0.5])
        r = W / H
        if im.width / im.height > r:
            cw, ch = int(im.height * r), im.height
        else:
            cw, ch = im.width, int(im.width / r)
        x0 = int(min(max(fx * im.width - cw / 2, 0), im.width - cw)); y0 = int(min(max(fy * im.height - ch / 2, 0), im.height - ch))
        im.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), Image.LANCZOS).save(out, quality=90)
        print("recorte", nome)
    if d.get("parallax") and not os.path.exists(f"{BASE}/proc/{nome}_fg.png"):
        import cv2
        from rembg import remove, new_session
        sess = sess or new_session("u2net")
        im = Image.open(out)
        fg = remove(im, session=sess)
        a = np.array(fg)[:, :, 3]
        fg.save(f"{BASE}/proc/{nome}_fg.png")
        mask = (a > 20).astype(np.uint8) * 255
        mask = cv2.dilate(mask, np.ones((25, 25), np.uint8))
        small = cv2.resize(np.array(im)[:, :, ::-1], (W // 2, H // 2)); ms = cv2.resize(mask, (W // 2, H // 2))
        fill = cv2.inpaint(small, ms, 9, cv2.INPAINT_TELEA)
        fill = cv2.resize(fill, (W, H))
        base = np.array(im)[:, :, ::-1].copy()
        k = (cv2.GaussianBlur(mask, (31, 31), 0) / 255.0)[:, :, None]
        bg = (base * (1 - k) + fill * k).astype(np.uint8)
        cv2.imwrite(f"{BASE}/proc/{nome}_bg.jpg", bg, [cv2.IMWRITE_JPEG_QUALITY, 90])
        print("parallax", nome)
