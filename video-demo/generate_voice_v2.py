import pyttsx3
import os

# Initialize TTS engine
engine = pyttsx3.init()

# Set properties
engine.setProperty('rate', 150)
engine.setProperty('volume', 1.0)

# Generate voice for each scene
scenes = [
    ("voice1.wav", "欢迎使用 MindEase，你的本地心理健康助手，完全离线运行，保护你的隐私"),
    ("voice2.wav", "第一步，记录你的情绪状态和想法"),
    ("voice3.wav", "AI 分析工作压力，提供缓解建议"),
    ("voice4.wav", "识别积极情绪，给予正向反馈"),
    ("voice5.wav", "提供温暖鼓励，陪伴用户成长"),
    ("voice6.wav", "陪伴学习成长，提供坚持动力"),
    ("voice7.wav", "完整记录你的情绪变化历程"),
    ("voice8.wav", "可视化展示你的情绪变化趋势"),
    ("voice9.wav", "MindEase，你的隐私，你的数据")
]

output_dir = r"D:\lifespace\lifebook\temp3\qvac-mind-ease\video-demo"

for filename, text in scenes:
    filepath = os.path.join(output_dir, filename)
    print(f"Generating {filename}...")
    engine.save_to_file(text, filepath)
    engine.runAndWait()
    print(f"  Saved: {filepath}")

print("\nDone! All voice files generated.")