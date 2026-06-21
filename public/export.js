// MindEase - 数据导出功能

class DataExporter {
    constructor() {
        this.history = this.loadHistory();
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
    
    // 导出为JSON格式
    exportToJSON() {
        const data = {
            exportDate: new Date().toISOString(),
            application: 'MindEase',
            version: '1.0.0',
            recordCount: this.history.length,
            records: this.history.map(record => ({
                id: record.id,
                timestamp: record.timestamp,
                mood: record.mood,
                thoughts: record.thoughts,
                advice: record.advice
            }))
        };
        
        return JSON.stringify(data, null, 2);
    }
    
    // 导出为CSV格式
    exportToCSV() {
        const headers = ['ID', '时间戳', '情绪评分', '想法', 'AI建议'];
        const rows = this.history.map(record => [
            record.id,
            record.timestamp,
            record.mood,
            `"${record.thoughts.replace(/"/g, '""')}"`,
            `"${record.advice.replace(/"/g, '""')}"`
        ]);
        
        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');
        
        return csvContent;
    }
    
    // 导出为Markdown报告
    exportToMarkdown() {
        const report = `# MindEase 情绪分析报告

**导出时间**: ${new Date().toLocaleString('zh-CN')}
**记录总数**: ${this.history.length}
**平均情绪评分**: ${this.getAverageMood().toFixed(1)}/10

## 情绪统计

- 最高情绪评分: ${this.getMaxMood()}/10
- 最低情绪评分: ${this.getMinMood()}/10
- 情绪波动: ${this.getMoodVariation().toFixed(2)}

## 详细记录

${this.history.map((record, index) => `
### 记录 ${index + 1}

**时间**: ${new Date(record.timestamp).toLocaleString('zh-CN')}
**情绪评分**: ${record.mood}/10

**想法**:
${record.thoughts}

**AI建议**:
${record.advice}

---
`).join('')}

## 趋势分析

${this.generateTrendAnalysis()}

## 建议

基于您的情绪记录，我们建议：

1. **保持记录习惯**: 定期记录情绪有助于自我觉察
2. **关注情绪变化**: 注意情绪波动的模式和触发因素
3. **实践AI建议**: 尝试将AI建议融入日常生活
4. **寻求专业帮助**: 如有严重心理问题，请咨询专业人士

---

*本报告由 MindEase 生成，仅供参考，不构成医疗建议。*
`;
        
        return report;
    }
    
    // 生成趋势分析
    generateTrendAnalysis() {
        if (this.history.length < 3) {
            return "需要更多数据才能进行趋势分析。";
        }
        
        const recentMoods = this.history.slice(0, 5).map(r => r.mood);
        const earlierMoods = this.history.slice(5, 10).map(r => r.mood);
        
        const recentAvg = recentMoods.length > 0 ? recentMoods.reduce((a, b) => a + b, 0) / recentMoods.length : 0;
        const earlierAvg = earlierMoods.length > 0 ? earlierMoods.reduce((a, b) => a + b, 0) / earlierMoods.length : 0;
        
        let trend = "稳定";
        let trendEmoji = "➡️";
        
        if (recentAvg > earlierAvg + 0.5) {
            trend = "上升";
            trendEmoji = "📈";
        } else if (recentAvg < earlierAvg - 0.5) {
            trend = "下降";
            trendEmoji = "📉";
        }
        
        return `${trendEmoji} **情绪趋势**: ${trend}

**近期平均情绪**: ${recentAvg.toFixed(1)}/10
**早期平均情绪**: ${earlierAvg.toFixed(1)}/10
**变化幅度**: ${(recentAvg - earlierAvg).toFixed(1)}`;
    }
    
    // 获取统计数据
    getAverageMood() {
        if (this.history.length === 0) return 0;
        const sum = this.history.reduce((acc, record) => acc + record.mood, 0);
        return sum / this.history.length;
    }
    
    getMaxMood() {
        if (this.history.length === 0) return 0;
        return Math.max(...this.history.map(record => record.mood));
    }
    
    getMinMood() {
        if (this.history.length === 0) return 0;
        return Math.min(...this.history.map(record => record.mood));
    }
    
    getMoodVariation() {
        if (this.history.length < 2) return 0;
        const moods = this.history.map(record => record.mood);
        const avg = moods.reduce((a, b) => a + b, 0) / moods.length;
        const squareDiffs = moods.map(mood => Math.pow(mood - avg, 2));
        const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / squareDiffs.length;
        return Math.sqrt(avgSquareDiff);
    }
    
    // 下载文件
    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
    
    // 导出所有格式
    exportAll() {
        const timestamp = new Date().toISOString().slice(0, 10);
        
        // 导出JSON
        this.downloadFile(
            this.exportToJSON(),
            `mindease-export-${timestamp}.json`,
            'application/json'
        );
        
        // 延迟导出CSV，避免同时下载
        setTimeout(() => {
            this.downloadFile(
                this.exportToCSV(),
                `mindease-export-${timestamp}.csv`,
                'text/csv'
            );
        }, 500);
        
        // 延迟导出Markdown
        setTimeout(() => {
            this.downloadFile(
                this.exportToMarkdown(),
                `mindease-report-${timestamp}.md`,
                'text/markdown'
            );
        }, 1000);
    }
}

// 页面加载完成后初始化导出功能
document.addEventListener('DOMContentLoaded', () => {
    // 添加导出按钮到页面
    const exportSection = document.createElement('section');
    exportSection.className = 'export-section';
    exportSection.innerHTML = `
        <h2>数据导出</h2>
        <div class="export-buttons">
            <button id="export-json" class="export-btn">导出JSON</button>
            <button id="export-csv" class="export-btn">导出CSV</button>
            <button id="export-markdown" class="export-btn">导出报告</button>
            <button id="export-all" class="export-btn primary">导出所有</button>
        </div>
        <p class="export-info">导出您的情绪记录和分析报告</p>
    `;
    
    // 插入到历史记录部分之后
    const historySection = document.querySelector('.history');
    if (historySection) {
        historySection.parentNode.insertBefore(exportSection, historySection.nextSibling);
    }
    
    // 初始化导出器
    const exporter = new DataExporter();
    
    // 绑定事件
    document.getElementById('export-json')?.addEventListener('click', () => {
        const data = exporter.exportToJSON();
        exporter.downloadFile(data, 'mindease-data.json', 'application/json');
    });
    
    document.getElementById('export-csv')?.addEventListener('click', () => {
        const data = exporter.exportToCSV();
        exporter.downloadFile(data, 'mindease-data.csv', 'text/csv');
    });
    
    document.getElementById('export-markdown')?.addEventListener('click', () => {
        const data = exporter.exportToMarkdown();
        exporter.downloadFile(data, 'mindease-report.md', 'text/markdown');
    });
    
    document.getElementById('export-all')?.addEventListener('click', () => {
        exporter.exportAll();
    });
    
    // 添加导出按钮样式
    const style = document.createElement('style');
    style.textContent = `
        .export-section {
            margin-top: 40px;
            padding: 25px;
            background: #f8f9ff;
            border-radius: 15px;
            border-left: 5px solid #4a6cf7;
        }
        
        .export-buttons {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            margin: 20px 0;
        }
        
        .export-btn {
            padding: 10px 20px;
            border: 2px solid #4a6cf7;
            background: white;
            color: #4a6cf7;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.3s;
            font-weight: 500;
        }
        
        .export-btn:hover {
            background: #4a6cf7;
            color: white;
        }
        
        .export-btn.primary {
            background: #4a6cf7;
            color: white;
        }
        
        .export-btn.primary:hover {
            background: #3a5ce5;
        }
        
        .export-info {
            color: #666;
            font-size: 0.9rem;
            margin-top: 10px;
        }
    `;
    document.head.appendChild(style);
});