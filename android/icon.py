# the launcher icon, drawn in code like everything else: a gold crown on the keep's dark purple
import sys
from PIL import Image, ImageDraw
N = 48; im = Image.new('RGBA', (N, N), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
d.rectangle([2, 2, N - 3, N - 3], fill=(43, 33, 48, 255), outline=(201, 160, 74, 255), width=2)
gold, dark, red = (240, 200, 74, 255), (150, 110, 30, 255), (184, 50, 58, 255)
d.polygon([(10, 34), (10, 16), (17, 25), (24, 12), (31, 25), (38, 16), (38, 34)], fill=gold, outline=dark)
d.rectangle([10, 31, 38, 36], fill=gold, outline=dark)
for x in (10, 24, 38): d.rectangle([x - 1, (12 if x == 24 else 16) - 3, x + 1, (12 if x == 24 else 16) - 1], fill=red)
for x in (16, 24, 32): d.rectangle([x - 1, 33, x + 1, 34], fill=red)
im.resize((192, 192), Image.NEAREST).save(sys.argv[1])
