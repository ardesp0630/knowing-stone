from PIL import Image, ImageDraw
import os
old = Image.open("tests/artifacts/rev11-hero.png").convert("RGB")
new = Image.open("tests/artifacts/show-hero.png").convert("RGB")
w, h = 900, 625
old = old.resize((w, h), Image.LANCZOS); new = new.resize((w, h), Image.LANCZOS)
gap, label = 16, 40
canvas = Image.new("RGB", (w * 2 + gap, h + label), "white")
canvas.paste(old, (0, label)); canvas.paste(new, (w + gap, label))
d = ImageDraw.Draw(canvas)
d.text((16, 14), "BEFORE  —  washed out, reads as an empty page", fill="#8a8c85")
d.text((w + gap + 16, 14), "AFTER  —  form, texture and contact shadow", fill="#1d1e1b")
canvas.save("tests/artifacts/compare-hero.png", optimize=True)
print("ok", canvas.size)

