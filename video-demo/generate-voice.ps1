Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer

# List available voices
Write-Host "Available voices:"
$synth.GetInstalledVoices() | ForEach-Object { Write-Host $_.VoiceInfo.Name }

# Try to find a Chinese voice
$voice = $null
foreach ($v in $synth.GetInstalledVoices()) {
    if ($v.VoiceInfo.Name -match "Huihui|Chinese|zh") {
        $voice = $v
        break
    }
}

if ($voice) {
    Write-Host "Using voice: $($voice.VoiceInfo.Name)"
    $synth.SelectVoice($voice.VoiceInfo.Name)
} else {
    Write-Host "No Chinese voice found, using default"
}

# Generate voice for each scene
$scenes = @(
    @{ file = "voice1.wav"; text = "欢迎使用 MindEase，你的本地心理健康助手，完全离线运行，保护你的隐私" },
    @{ file = "voice2.wav"; text = "第一步，记录你的情绪状态和想法" },
    @{ file = "voice3.wav"; text = "AI 实时分析你的情绪状态，提供专业建议" },
    @{ file = "voice4.wav"; text = "完整记录你的情绪变化历程" },
    @{ file = "voice5.wav"; text = "可视化展示你的情绪变化趋势" },
    @{ file = "voice6.wav"; text = "MindEase，你的隐私，你的数据" }
)

foreach ($scene in $scenes) {
    Write-Host "Generating $($scene.file)..."
    $synth.SetOutputToWaveFile("D:\lifespace\lifebook\temp3\qvac-mind-ease\video-demo\$($scene.file)")
    $synth.Speak($scene.text)
    $synth.SetOutputToNull()
}

$synth.Dispose()
Write-Host "Done!"