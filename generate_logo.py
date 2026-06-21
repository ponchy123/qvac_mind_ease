from PIL import Image, ImageDraw, ImageFont
import math

# Create image
size = 800
img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
draw = ImageDraw.Draw(img)

# Colors
bg_color = (102, 126, 234)  # #667eea
bg_color2 = (118, 75, 162)  # #764ba2
white = (255, 255, 255)

# Draw gradient background circle
center = size // 2
radius = 350

for i in range(radius, 0, -1):
    ratio = i / radius
    r = int(bg_color[0] * ratio + bg_color2[0] * (1 - ratio))
    g = int(bg_color[1] * ratio + bg_color2[1] * (1 - ratio))
    b = int(bg_color[2] * ratio + bg_color2[2] * (1 - ratio))
    draw.ellipse([center - i, center - i, center + i, center + i], fill=(r, g, b))

# Draw brain/heart hybrid icon
def draw_curve(draw, points, color, width):
    for i in range(len(points) - 1):
        draw.line([points[i], points[i+1]], fill=color, width=width)

# Left brain curve
left_points = [(center-120, center-100), (center-160, center-60), (center-160, center+20), 
               (center-120, center+60), (center-20, center+80)]
draw_curve(draw, left_points, white, 16)

# Right heart curve  
right_points = [(center+120, center-100), (center+160, center-60), (center+160, center+20),
                (center+120, center+60), (center+20, center+80)]
draw_curve(draw, right_points, white, 16)

# Center connections
draw.line([(center, center+80), (center-40, center+140)], fill=white, width=12)
draw.line([(center, center+80), (center+40, center+140)], fill=white, width=12)

# Neural nodes
nodes = [(center-80, center-40), (center+80, center-40), (center, center+40),
         (center-60, center+100), (center+60, center+100)]
for node in nodes:
    draw.ellipse([node[0]-12, node[1]-12, node[0]+12, node[1]+12], fill=white)

# Text
try:
    font_large = ImageFont.truetype("arial.ttf", 80)
    font_small = ImageFont.truetype("arial.ttf", 32)
except:
    font_large = ImageFont.load_default()
    font_small = ImageFont.load_default()

# "MindEase" text
text = "MindEase"
bbox = draw.textbbox((0, 0), text, font=font_large)
text_width = bbox[2] - bbox[0]
draw.text((center - text_width//2, center + 180), text, fill=white, font=font_large)

# Tagline
tagline = "Local Mental Health Assistant"
bbox = draw.textbbox((0, 0), tagline, font=font_small)
tag_width = bbox[2] - bbox[0]
draw.text((center - tag_width//2, center + 280), tagline, fill=(255, 255, 255, 200), font=font_small)

# Save
img.save(r"D:\lifespace\lifebook\temp3\qvac-mind-ease\logo.png", "PNG")
print("Logo saved as logo.png")

# Also create smaller versions
for s in [200, 100, 50]:
    small_img = img.resize((s, s), Image.LANCZOS)
    small_img.save(rf"D:\lifespace\lifebook\temp3\qvac-mind-ease\logo-{s}.png", "PNG")
    print(f"Logo saved as logo-{s}.png")