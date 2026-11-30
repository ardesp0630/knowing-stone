from PIL import Image
for src, dst, w in [("public/images/image-40-4c31c9d9eb1d8fe8.jpg","public/images/scene-desk.webp",1400),
                    ("public/images/image-38-9490fc201ea7e28c.jpg","public/images/scene-pendant.webp",900)]:
    im = Image.open(src).convert("RGB")
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(dst, "WEBP", quality=84, method=6)
    import os
    print(dst, im.size, round(os.path.getsize(dst)/1024), "KB")
