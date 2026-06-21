import pyttsx3
import os

# Initialize TTS engine
engine = pyttsx3.init()

# List available voices
voices = engine.getProperty('voices')
print("Available voices:")
for voice in voices:
    print(f"  {voice.name} - {voice.id}")

# Set Chinese voice
for voice in voices:
    if 'Chinese' in voice.name or 'huihui' in voice.name.lower() or 'zh' in voice.id.lower():
        engine.setProperty('voice', voice.id)
        print(f"Using voice: {voice.name}")
        break

# Set properties
engine.setProperty('rate', 150)  # Speed
engine.setProperty('volume', 1.0)  # Volume

# Generate voice for each scene
scenes = [
    ("voice1.wav", "欢迎使用 MindEase，你的本地心理健康助手，完全离线运行，保护你的隐私"),
    ("voice2.wav", "第一步，记录你的情绪状态和想法"),
    ("voice3.wav", "AI 实时分析你的情绪状态，提供专业建议"),
    ("voice4.wav", "完整记录你的情绪变化历程"),
    ("voice5.wav", "可视化展示你的情绪变化趋势"),
    ("voice6.wav", "MindEase，你的隐私，你的数据")
]

output_dir = r"D:\lifespace\lifebook\temp3\qvac-mind-ease\video-demo"

for filename, text in scenes:
    filepath = os.path.join(output_dir, filename)
    print(f"Generating {filename}...")
    engine.save_to_file(text, filepath)
    engine.runAndWait()
    print(f"  Saved: {filepath}")

print("\nDone! All voice files generated.")