// MindEase - 本地心理健康助手前端

class MindEase {
    constructor() {
        this.moodSlider = document.getElementById('mood');
        this.moodValue = document.getElementById('mood-value');
        this.thoughtsTextarea = document.getElementById('thoughts');
        this.analyzeBtn = document.getElementById('analyze-btn');
        this.adviceOutput = document.querySelector('.advice-output');
        this.adviceContent = document.querySelector('.advice-content');
        this.loadingDiv = document.querySelector('.loading');
        this.resultDiv = document.querySelector('.result');
        this.streamingIndicator = document.querySelector('.streaming-indicator');
        this.historyList = document.querySelector('.history-list');
        this.trendChart = document.getElementById('trend-chart');
        this.modelStatus = document.getElementById('model-status');
        
        this.history = this.loadHistory();
        this.initEventListeners();
        this.renderHistory();
        this.drawTrendChart();
        this.checkModelStatus();
    }
    
    initEventListeners() {
        // 情绪滑块更新
        this.moodSlider.addEventListener('input', (e) => {
            this.moodValue.textContent = e.target.value;
        });
        
        // 分析按钮点击
        this.analyzeBtn.addEventListener('click', () => this.analyzeMood());
        
        // 回车键提交
        this.thoughtsTextarea.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                this.analyzeMood();
            }
        });
    }
    
    async checkModelStatus() {
        const statusDot = this.modelStatus.querySelector('.status-dot');
        const statusText = this.modelStatus.querySelector('.status-text');
        
        try {
            const response = await fetch('/api/health');
            const data = await response.json();
            
            if (data.modelLoaded) {
                statusDot.className = 'status-dot loaded';
                statusText.textContent = `模型已加载: ${data.modelName}`;
            } else {
                statusDot.className = 'status-dot error';
                statusText.textContent = '模型未加载';
            }
        } catch (error) {
            statusDot.className = 'status-dot error';
            statusText.textContent = '连接失败';
        }
    }
    
    async analyzeMood() {
        const mood = parseInt(this.moodSlider.value);
        const thoughts = this.thoughtsTextarea.value.trim();
        
        if (!thoughts) {
            alert('请先分享你的想法或感受');
            return;
        }
        
        // 显示加载状态
        this.analyzeBtn.disabled = true;
        this.analyzeBtn.textContent = '分析中...';
        this.adviceOutput.style.display = 'block';
        this.loadingDiv.style.display = 'block';
        this.resultDiv.style.display = 'none';
        this.resultDiv.textContent = '';
        
        try {
            // 尝试使用流式响应
            const response = await fetch('/api/analyze?stream=true', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ mood, thoughts, stream: true })
            });
            
            if (response.headers.get('content-type')?.includes('text/event-stream')) {
                // 流式响应处理
                const reader = response.body.getReader();
                const decoder = new TextDecoder();
                
                this.loadingDiv.style.display = 'none';
                this.resultDiv.style.display = 'block';
                this.resultDiv.classList.add('streaming');
                this.streamingIndicator.style.display = 'flex';
                
                let fullResponse = '';
                
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    
                    const chunk = decoder.decode(value);
                    const lines = chunk.split('\n');
                    
                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            try {
                                const data = JSON.parse(line.slice(6));
                                
                                if (data.done) {
                                    // 流完成
                                    break;
                                }
                                
                                if (data.token) {
                                    fullResponse += data.token;
                                    this.resultDiv.textContent = fullResponse;
                                    // 自动滚动到底部
                                    this.resultDiv.scrollTop = this.resultDiv.scrollHeight;
                                }
                            } catch (e) {
                                // 忽略解析错误
                            }
                        }
                    }
                }
                
                // 流完成，隐藏指示器
                this.resultDiv.classList.remove('streaming');
                this.streamingIndicator.style.display = 'none';
                
                // 保存到历史记录
                this.addToHistory(mood, thoughts, fullResponse);
                
            } else {
                // 普通响应处理
                const data = await response.json();
                
                if (data.success) {
                    this.loadingDiv.style.display = 'none';
                    this.resultDiv.style.display = 'block';
                    this.streamingIndicator.style.display = 'none';
                    this.resultDiv.textContent = data.advice;
                    
                    // 保存到历史记录
                    this.addToHistory(mood, thoughts, data.advice);
                } else {
                    throw new Error(data.error || '分析失败');
                }
            }
            
            // 清空输入
            this.thoughtsTextarea.value = '';
            this.moodSlider.value = 5;
            this.moodValue.textContent = '5';
            
        } catch (error) {
            console.error('分析错误:', error);
            this.loadingDiv.style.display = 'none';
            this.resultDiv.style.display = 'block';
            this.streamingIndicator.style.display = 'none';
            this.resultDiv.classList.remove('streaming');
            this.resultDiv.textContent = `分析出错: ${error.message}。请稍后再试。`;
        } finally {
            this.analyzeBtn.disabled = false;
            this.analyzeBtn.textContent = '分析并获取建议';
        }
    }
    
    addToHistory(mood, thoughts, advice) {
        const record = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            mood,
            thoughts,
            advice
        };
        
        this.history.unshift(record);
        
        // 只保留最近20条记录
        if (this.history.length > 20) {
            this.history = this.history.slice(0, 20);
        }
        
        this.saveHistory();
        this.renderHistory();
        this.drawTrendChart();
    }
    
    renderHistory() {
        if (this.history.length === 0) {
            this.historyList.innerHTML = '<p class="empty-state">还没有记录，开始记录你的情绪吧！</p>';
            return;
        }
        
        this.historyList.innerHTML = '';
        
        this.history.forEach(record => {
            const item = document.createElement('div');
            item.className = 'history-item';
            
            const date = new Date(record.timestamp);
            const timeStr = date.toLocaleString('zh-CN');
            
            item.innerHTML = `
                <div class="timestamp">${timeStr}</div>
                <div>
                    <span class="mood-score">${record.mood}/10</span>
                    <span class="thoughts">${this.truncateText(record.thoughts, 50)}</span>
                </div>
            `;
            
            this.historyList.appendChild(item);
        });
    }
    
    truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    }
    
    drawTrendChart() {
        if (this.history.length < 2) {
            const ctx = this.trendChart.getContext('2d');
            ctx.clearRect(0, 0, this.trendChart.width, this.trendChart.height);
            ctx.fillStyle = '#888';
            ctx.textAlign = 'center';
            ctx.fillText('需要至少2条记录才能显示趋势', this.trendChart.width / 2, this.trendChart.height / 2);
            return;
        }
        
        const ctx = this.trendChart.getContext('2d');
        const width = this.trendChart.width;
        const height = this.trendChart.height;
        
        // 清空画布
        ctx.clearRect(0, 0, width, height);
        
        // 绘制背景网格
        ctx.strokeStyle = '#f0f0f0';
        ctx.lineWidth = 1;
        
        for (let i = 1; i <= 10; i++) {
            const y = height - (i / 10) * (height - 40) - 20;
            ctx.beginPath();
            ctx.moveTo(50, y);
            ctx.lineTo(width - 20, y);
            ctx.stroke();
            
            // Y轴标签
            ctx.fillStyle = '#888';
            ctx.textAlign = 'right';
            ctx.fillText(i.toString(), 45, y + 4);
        }
        
        // 绘制情绪曲线
        const dataPoints = this.history.slice(0, 10).reverse();
        const stepX = (width - 70) / (dataPoints.length - 1);
        
        ctx.strokeStyle = '#4a6cf7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        
        dataPoints.forEach((point, index) => {
            const x = 50 + index * stepX;
            const y = height - (point.mood / 10) * (height - 40) - 20;
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        
        ctx.stroke();
        
        // 绘制数据点
        dataPoints.forEach((point, index) => {
            const x = 50 + index * stepX;
            const y = height - (point.mood / 10) * (height - 40) - 20;
            
            ctx.fillStyle = '#4a6cf7';
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fill();
            
            // 数据点标签
            ctx.fillStyle = '#333';
            ctx.textAlign = 'center';
            ctx.fillText(point.mood.toString(), x, y - 10);
        });
        
        // X轴标签
        ctx.fillStyle = '#888';
        ctx.textAlign = 'center';
        
        dataPoints.forEach((point, index) => {
            const x = 50 + index * stepX;
            const date = new Date(point.timestamp);
            const label = `${date.getMonth() + 1}/${date.getDate()}`;
            ctx.fillText(label, x, height - 5);
        });
        
        // 标题
        ctx.fillStyle = '#333';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('情绪趋势图（最近10次记录）', width / 2, 20);
    }
    
    loadHistory() {
        try {
            const data = localStorage.getItem('mindease_history');
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('加载历史记录失败:', error);
            return [];
        }
    }
    
    saveHistory() {
        try {
            localStorage.setItem('mindease_history', JSON.stringify(this.history));
        } catch (error) {
            console.error('保存历史记录失败:', error);
        }
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    new MindEase();
});