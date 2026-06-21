from PIL import Image, ImageDraw, ImageFont
import math

# Create image with transparency
size = 800
img = Image.new('RGBA', (size, size), (255, 255, 255, 0))
draw = ImageDraw.Draw(img)

# Colors
primary = (102, 126, 234)  # #667eea
secondary = (118, 75, 162)  # #764ba2
white = (255, 255, 255)

center = size // 2

# Draw gradient circle background
for i in range(380, 0, -1):
    ratio = i / 380
    r = int(primary[0] * (1-ratio) + secondary[0] * ratio)
    g = int(primary[1] * (1-ratio) + secondary[1] * ratio)
    b = int(primary[2] * (1-ratio) + secondary[2] * ratio)
    draw.ellipse([center-i, center-i, center+i, center+i], fill=(r, g, b))

# Draw brain icon (simplified)
brain_left = [
    (center-100, center-60),
    (center-140, center-20),
    (center-140, center+40),
    (center-100, center+80),
    (center-20, center+80)
]

brain_right = [
    (center+100, center-60),
    (center+140, center-20),
    (center+140, center+40),
    (center+100, center+80),
    (center+20, center+80)
]

# Draw brain curves
for i in range(len(brain_left)-1):
    draw.line([brain_left[i], brain_left[i+1]], fill=white, width=12)

for i in range(len(brain_right)-1):
    draw.line([brain_right[i], brain_right[i+1]], fill=white, width=12)

# Draw neural connections
connections = [
    ((center-80, center-30), (center+80, center-30)),
    ((center-120, center+10), (center+120, center+10)),
    ((center-100, center+50), (center+100, center+50)),
]
for start, end in connections:
    draw.line([start, end], fill=white, width=4)

# Draw nodes
nodes = [
    (center-80, center-30),
    (center+80, center-30),
    (center-120, center+10),
    (center+120, center+10),
    (center-100, center+50),
    (center+100, center+50),
    (center, center+20),
]
for node in nodes:
    draw.ellipse([node[0]-10, node[1]-10, node[0]+10, node[1]+10], fill=white)

# Add heart symbol in center
heart_size = 30
draw.ellipse([center-heart_size, center+20-heart_size//2, center+heart_size, center+20+heart_size//2], fill=white)

# Text
try:
    font_large = ImageFont.truetype("arial.ttf", 72)
    font_small = ImageFont.truetype("arial.ttf", 24)
except:
    font_large = ImageFont.load_default()
    font_small = ImageFont.load_default()

# "MindEase" text
text = "MindEase"
bbox = draw.textbbox((0, 0), text, font=font_large)
text_width = bbox[2] - bbox[0]
draw.text((center - text_width//2, center + 200), text, fill=white, font=font_large)

# Tagline
tagline = "Local Mental Health Assistant"
bbox = draw.textbbox((0, 0), tagline, font=font_small)
tag_width = bbox[2] - bbox[0]
draw.text((center - tag_width//2, center + 290), tagline, fill=(255, 255, 255, 220), font=font_small)

# Save main logo
img.save(r"D:\lifespace\lifebook\temp3\qvac-mind-ease\logo.png", "PNG")
print("Logo saved as logo.png")

# Create versions with white background
img_white = Image.new('RGBA', (size, size), (255, 255, 255, 255))
img_white.paste(img, (0, 0), img)
img_white.save(r"D:\lifespace\lifebook\temp3\qvac-mind-ease\logo-white-bg.png", "PNG")
print("Logo saved as logo-white-bg.png")

# Smaller versions
for s in [200, 100, 50]:
    small_img = img.resize((s, s), Image.LANCZOS)
    small_img.save(rf"D:\lifespace\lifebook\temp3\qvac-mind-ease\logo-{s}.png", "PNG")
    print(f"Logo saved as logo-{s}.png")

print("\nAll logos generated!")