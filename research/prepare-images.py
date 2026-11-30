from PIL import Image
from pathlib import Path
root = Path(__file__).resolve().parents[1] / 'public' / 'images'
assets = {
 'hero': 'image-01-6db54818ca66c0b2.png',
 'texture': 'image-40-4c31c9d9eb1d8fe8.jpg',
 'detail': 'image-37-318e606c7582d6af.jpg',
 'scene': 'image-45-d25ead639bde92d9.png',
 'desktop': 'image-35-62093d199b897514.png',
 'pendant': 'image-38-9490fc201ea7e28c.jpg',
}
for name, source in assets.items():
    image = Image.open(root / source).convert('RGB')
    image.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
    image.save(root / f'{name}.webp', 'WEBP', quality=88, method=6)
    print(name, image.size, (root / f'{name}.webp').stat().st_size)
