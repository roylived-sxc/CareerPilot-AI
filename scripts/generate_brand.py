"""Generate the app's simple compass mark with vector-style drawing primitives."""
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parent.parent / 'assets'
size = 1024

def compass(image, color, radius=260):
    draw = ImageDraw.Draw(image)
    center = size // 2
    draw.ellipse((center-radius, center-radius, center+radius, center+radius), outline=color, width=32)
    draw.polygon([(650, 360), (558, 560), (365, 657), (455, 455)], fill=color)
    draw.ellipse((490, 490, 534, 534), fill='#176B53')

icon = Image.new('RGB', (size, size), '#176B53')
compass(icon, '#E1F4AB')
icon.save(root / 'icon.png')
icon.resize((64, 64), Image.Resampling.LANCZOS).save(root / 'favicon.png')
foreground = Image.new('RGBA', (size, size), (0, 0, 0, 0))
compass(foreground, '#E1F4AB', 245)
foreground.save(root / 'android-icon-foreground.png')
monochrome = Image.new('RGBA', (size, size), (0, 0, 0, 0))
compass(monochrome, '#FFFFFF', 245)
monochrome.save(root / 'android-icon-monochrome.png')
Image.new('RGB', (size, size), '#176B53').save(root / 'android-icon-background.png')
