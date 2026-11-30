"""Convert the rendered palette PNGs to WebP and drop the temporary PNGs."""
from pathlib import Path
from PIL import Image

folder = Path(__file__).resolve().parent.parent / "public" / "images" / "palette"
total = 0
for png in sorted(folder.glob("*.png")):
    target = png.with_suffix(".webp")
    with Image.open(png) as image:
        image.convert("RGB").save(target, "WEBP", quality=82, method=6)
    png.unlink()
    size = target.stat().st_size
    total += size
    print(f"{target.name:32} {size // 1024:5} KB")
print(f"total {total / 1024 / 1024:.2f} MB")