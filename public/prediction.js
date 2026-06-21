// MindEase - 情绪预测功能

class MoodPredictor {
    constructor() {
        this.history = this.loadHistory();
        this.predictionModel = null;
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
    
    // 简单线性回归预测
    predictNextMood() {
        if (this.history.length < 3) {
            return {
                predicted: null,
                confidence: 0,
                message: "需要至少3条记录才能进行预测"
            };
        }
        
        // 获取最近的情绪数据
        const recentMoods = this.history.slice(0, 10).map((record, index) => ({
            x: index,
            y: record.mood
        }));
        
        // 简单线性回归
        const n = recentMoods.length;
        const sumX = recentMoods.reduce((sum, point) => sum + point.x, 0);
        const sumY = recentMoods.reduce((sum, point) => sum + point.y, 0);
        const sumXY = recentMoods.reduce((sum, point) => sum + (point.x * point.y), 0);
        const sumX2 = recentMoods.reduce((sum, point) => sum + (point.x * point.x), 0);
        
        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;
        
        // 预测下一个情绪值
        const nextX = n;
        const predicted = Math.max(1, Math.min(10, Math.round(slope * nextX + intercept)));
        
        // 计算置信度（基于R²值）
        const yMean = sumY / n;
        const ssTotal = recentMoods.reduce((sum, point) => sum + Math.pow(point.y - yMean, 2), 0);
        const ssResidual = recentMoods.reduce((sum, point) => {
            const predictedY = slope * point.x + intercept;
            return sum + Math.pow(point.y - predictedY, 2);
        }, 0);
        
        const r2 = 1 - (ssResidual / ssTotal);
        const confidence = Math.max(0, Math.min(100, Math.round(r2 * 100)));
        
        // 生成预测消息
        let message = "";
        if (slope > 0.1) {
            message = "📈 情绪呈上升趋势，预计明天会更好！";
        } else if (slope < -0.1) {
            message = "📉 情绪呈下降趋势，建议关注心理健康。";
        } else {
            message = "➡️ 情绪保持稳定，状态良好。";
        }
        
        return {
            predicted,
            confidence,
            trend: slope > 0.1 ? 'up' : slope < -0.1 ? 'down' : 'stable',
            message,
            slope: slope.toFixed(3),
            intercept: intercept.toFixed(3),
            dataPoints: n
        };
    }
    
    // 生成个性化建议
    generatePersonalizedAdvice() {
        if (this.history.length < 5) {
            return "需要更多数据才能生成个性化建议。";
        }
        
        const avgMood = this.history.reduce((sum, r) => sum + r.mood, 0) / this.history.length;
        const recentMoods = this.history.slice(0, 5).map(r => r.mood);
        const recentAvg = recentMoods.reduce((a, b) => a + b, 0) / recentMoods.length;
        
        let advice = "";
        
        if (avgMood < 4) {
            advice = `**整体情绪偏低** (${avgMood.toFixed(1)}/10)\n\n建议：
1. 增加户外活动和运动
2. 保持规律的作息时间
3. 与朋友家人多交流
4. 尝试冥想或深呼吸练习`;
        } else if (avgMood > 7) {
            advice = `**情绪状态良好** (${avgMood.toFixed(1)}/10)\n\n继续保持：
1. 维持现有的健康习惯
2. 分享积极情绪给身边的人
3. 记录感恩日记
4. 设定新的小目标`;
        } else {
            advice = `**情绪状态平稳** (${avgMood.toFixed(1)}/10)\n\n可以尝试：
1. 探索新的兴趣爱好
2. 学习新技能
3. 帮助他人，提升幸福感
4. 定期自我反思`;
        }
        
        if (recentAvg < avgMood - 1) {
            advice += "\n\n⚠️ **注意**: 近期情绪有所下降，建议关注变化原因。";
        } else if (recentAvg > avgMood + 1) {
            advice += "\n\n✨ **好消息**: 近期情绪有所提升，继续保持！";
        }
        
        return advice;
    }
    
    // 情绪模式分析
    analyzePatterns() {
        if (this.history.length < 7) {
            return "需要至少7条记录才能分析情绪模式。";
        }
        
        // 分析时间模式
        const timePatterns = this.analyzeTimePatterns();
        const dayPatterns = this.analyzeDayPatterns();
        
        let analysis = "## 情绪模式分析\n\n";
        
        if (timePatterns.insight) {
            analysis += `### 时间模式\n${timePatterns.insight}\n\n`;
        }
        
        if (dayPatterns.insight) {
            analysis += `### 星期模式\n${dayPatterns.insight}\n\n`;
        }
        
        analysis += `### 建议\n${this.generatePatternAdvice(timePatterns, dayPatterns)}`;
        
        return analysis;
    }
    
    analyzeTimePatterns() {
        // 分析一天中的情绪变化
        const hourMoods = {};
        
        this.history.forEach(record => {
            const hour = new Date(record.timestamp).getHours();
            if (!hourMoods[hour]) hourMoods[hour] = [];
            hourMoods[hour].push(record.mood);
        });
        
        // 找出情绪最高和最低的时段
        let bestHour = null;
        let worstHour = null;
        let bestAvg = -1;
        let worstAvg = 11;
        
        Object.entries(hourMoods).forEach(([hour, moods]) => {
            const avg = moods.reduce((a, b) => a + b, 0) / moods.length;
            if (avg > bestAvg) {
                bestAvg = avg;
                bestHour = parseInt(hour);
            }
            if (avg < worstAvg) {
                worstAvg = avg;
                worstHour = parseInt(hour);
            }
        });
        
        if (bestHour !== null && worstHour !== null && bestHour !== worstHour) {
            return {
                bestHour,
                worstHour,
                insight: `情绪最佳时段: ${bestHour}:00 (${bestAvg.toFixed(1)}/10)\n情绪较低时段: ${worstHour}:00 (${worstAvg.toFixed(1)}/10)`
            };
        }
        
        return { insight: null };
    }
    
    analyzeDayPatterns() {
        // 分析一周中的情绪变化
        const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        const dayMoods = {};
        
        this.history.forEach(record => {
            const day = new Date(record.timestamp).getDay();
            if (!dayMoods[day]) dayMoods[day] = [];
            dayMoods[day].push(record.mood);
        });
        
        // 找出情绪最高和最低的星期
        let bestDay = null;
        let worstDay = null;
        let bestAvg = -1;
        let worstAvg = 11;
        
        Object.entries(dayMoods).forEach(([day, moods]) => {
            const avg = moods.reduce((a, b) => a + b, 0) / moods.length;
            if (avg > bestAvg) {
                bestAvg = avg;
                bestDay = parseInt(day);
            }
            if (avg < worstAvg) {
                worstAvg = avg;
                worstDay = parseInt(day);
            }
        });
        
        if (bestDay !== null && worstDay !== null && bestDay !== worstDay) {
            return {
                bestDay,
                worstDay,
                insight: `情绪最佳星期: ${dayNames[bestDay]} (${bestAvg.toFixed(1)}/10)\n情绪较低星期: ${dayNames[worstDay]} (${worstAvg.toFixed(1)}/10)`
            };
        }
        
        return { insight: null };
    }
    
    generatePatternAdvice(timePatterns, dayPatterns) {
        let advice = "";
        
        if (timePatterns.insight) {
            advice += `1. 在情绪最佳时段安排重要活动\n`;
            advice += `2. 在情绪较低时段进行放松活动\n`;
        }
        
        if (dayPatterns.insight) {
            advice += `3. 在情绪较好的星期安排社交活动\n`;
            advice += `4. 在情绪较低的星期安排自我关怀活动\n`;
        }
        
        advice += `5. 定期记录情绪，观察模式变化`;
        
        return advice;
    }
}

// 页面加载完成后初始化预测功能
document.addEventListener('DOMContentLoaded', () => {
    // 添加预测功能到页面
    const predictor = new MoodPredictor();
    
    // 创建预测面板
    const predictionSection = document.createElement('section');
    predictionSection.className = 'prediction-section';
    predictionSection.innerHTML = `
        <h2>情绪预测</h2>
        <div class="prediction-content">
            <div class="prediction-card">
                <h3>明日情绪预测</h3>
                <div id="prediction-result" class="prediction-result">
                    点击"预测"按钮分析您的情绪趋势
                </div>
                <button id="predict-btn" class="prediction-btn">预测</button>
            </div>
            
            <div class="prediction-card">
                <h3>个性化建议</h3>
                <div id="advice-result" class="advice-result">
                    需要更多数据才能生成个性化建议
                </div>
                <button id="advice-btn" class="prediction-btn">生成建议</button>
            </div>
            
            <div class="prediction-card full-width">
                <h3>情绪模式分析</h3>
                <div id="pattern-result" class="pattern-result">
                    需要至少7条记录才能分析情绪模式
                </div>
                <button id="pattern-btn" class="prediction-btn">分析模式</button>
            </div>
        </div>
    `;
    
    // 插入到导出部分之后
    const exportSection = document.querySelector('.export-section');
    if (exportSection) {
        exportSection.parentNode.insertBefore(predictionSection, exportSection.nextSibling);
    }
    
    // 绑定事件
    document.getElementById('predict-btn')?.addEventListener('click', () => {
        const result = predictor.predictNextMood();
        const resultDiv = document.getElementById('prediction-result');
        
        if (result.predicted === null) {
            resultDiv.innerHTML = `<p class="warning">${result.message}</p>`;
        } else {
            resultDiv.innerHTML = `
                <div class="prediction-value">
                    <span class="value">${result.predicted}</span>
                    <span class="label">/10</span>
                </div>
                <div class="prediction-confidence">
                    置信度: ${result.confidence}%
                </div>
                <div class="prediction-trend">
                    ${result.message}
                </div>
                <div class="prediction-details">
                    趋势斜率: ${result.slope} | 数据点: ${result.dataPoints}
                </div>
            `;
        }
    });
    
    document.getElementById('advice-btn')?.addEventListener('click', () => {
        const advice = predictor.generatePersonalizedAdvice();
        const resultDiv = document.getElementById('advice-result');
        resultDiv.innerHTML = advice.replace(/\n/g, '<br>');
    });
    
    document.getElementById('pattern-btn')?.addEventListener('click', () => {
        const patterns = predictor.analyzePatterns();
        const resultDiv = document.getElementById('pattern-result');
        resultDiv.innerHTML = patterns.replace(/\n/g, '<br>');
    });
    
    // 添加预测功能样式
    const style = document.createElement('style');
    style.textContent = `
        .prediction-section {
            margin-top: 40px;
            padding: 25px;
            background: #f8f9ff;
            border-radius: 15px;
            border-left: 5px solid #4caf50;
        }
        
        .prediction-content {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin-top: 20px;
        }
        
        .prediction-card {
            background: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.05);
        }
        
        .prediction-card.full-width {
            grid-column: 1 / -1;
        }
        
        .prediction-card h3 {
            color: #4a6cf7;
            margin-bottom: 15px;
            font-size: 1.1rem;
        }
        
        .prediction-btn {
            background: #4caf50;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            margin-top: 15px;
            transition: background 0.3s;
        }
        
        .prediction-btn:hover {
            background: #45a049;
        }
        
        .prediction-result, .advice-result, .pattern-result {
            min-height: 100px;
            padding: 15px;
            background: #f5f5f5;
            border-radius: 5px;
            line-height: 1.6;
        }
        
        .prediction-value {
            font-size: 2rem;
            text-align: center;
            margin: 10px 0;
        }
        
        .prediction-value .value {
            color: #4a6cf7;
            font-weight: bold;
        }
        
        .prediction-value .label {
            color: #666;
            font-size: 1rem;
        }
        
        .prediction-confidence {
            text-align: center;
            color: #666;
            margin-bottom: 10px;
        }
        
        .prediction-trend {
            text-align: center;
            font-weight: 500;
            margin-bottom: 10px;
        }
        
        .prediction-details {
            text-align: center;
            color: #888;
            font-size: 0.9rem;
        }
        
        .warning {
            color: #ff9800;
            text-align: center;
            padding: 20px;
        }
    `;
    document.head.appendChild(style);
});