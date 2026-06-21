// MindEase 简单功能测试
// 不需要QVAC SDK，测试基本功能

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log("🧪 MindEase 功能测试（简化版）");
console.log("==============================");

// 测试1: 检查文件结构
console.log("\n1️⃣ 检查项目文件结构...");
const requiredFiles = [
    'package.json',
    'server.js',
    'README.md',
    'LICENSE',
    '.gitignore',
    'public/index.html',
    'public/styles.css',
    'public/app.js',
    'public/export.js',
    'public/prediction.js'
];

let allFilesExist = true;
requiredFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        console.log(`✅ ${file}`);
    } else {
        console.log(`❌ ${file} - 文件缺失`);
        allFilesExist = false;
    }
});

// 测试2: 检查package.json配置
console.log("\n2️⃣ 检查package.json配置...");
try {
    const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
    
    const requiredFields = ['name', 'version', 'description', 'main', 'scripts', 'keywords', 'license'];
    requiredFields.forEach(field => {
        if (packageJson[field]) {
            console.log(`✅ ${field}: ${typeof packageJson[field] === 'object' ? '已配置' : packageJson[field]}`);
        } else {
            console.log(`❌ ${field} - 缺失`);
        }
    });
    
    // 检查脚本
    const requiredScripts = ['start', 'test'];
    requiredScripts.forEach(script => {
        if (packageJson.scripts && packageJson.scripts[script]) {
            console.log(`✅ 脚本 ${script}: ${packageJson.scripts[script]}`);
        } else {
            console.log(`❌ 脚本 ${script} - 缺失`);
        }
    });
    
} catch (error) {
    console.log(`❌ 读取package.json失败: ${error.message}`);
}

// 测试3: 检查HTML文件结构
console.log("\n3️⃣ 检查HTML文件结构...");
try {
    const htmlContent = fs.readFileSync(path.join(__dirname, 'public/index.html'), 'utf8');
    
    const requiredElements = [
        '<title>',
        '<meta charset',
        '<meta name="viewport"',
        'MindEase',
        '情绪记录',
        'AI分析结果',
        '历史记录',
        '情绪趋势',
        'export.js',
        'prediction.js'
    ];
    
    requiredElements.forEach(element => {
        if (htmlContent.includes(element)) {
            console.log(`✅ 包含: ${element}`);
        } else {
            console.log(`❌ 缺失: ${element}`);
        }
    });
    
} catch (error) {
    console.log(`❌ 读取HTML文件失败: ${error.message}`);
}

// 测试4: 检查CSS文件
console.log("\n4️⃣ 检查CSS文件...");
try {
    const cssContent = fs.readFileSync(path.join(__dirname, 'public/styles.css'), 'utf8');
    
    const requiredClasses = [
        '.container',
        'header',
        'main',
        'footer',
        '.mood-slider',
        '.thoughts-input',
        '.primary-btn',
        '.advice-output',
        '.history',
        '.stats',
        '.export-section',
        '.prediction-section'
    ];
    
    requiredClasses.forEach(className => {
        if (cssContent.includes(className)) {
            console.log(`✅ 样式类: ${className}`);
        } else {
            console.log(`❌ 缺失样式: ${className}`);
        }
    });
    
} catch (error) {
    console.log(`❌ 读取CSS文件失败: ${error.message}`);
}

// 测试5: 检查JavaScript文件
console.log("\n5️⃣ 检查JavaScript文件...");
try {
    const jsFiles = ['app.js', 'export.js', 'prediction.js'];
    
    jsFiles.forEach(jsFile => {
        const jsContent = fs.readFileSync(path.join(__dirname, 'public', jsFile), 'utf8');
        
        if (jsContent.length > 100) {
            console.log(`✅ ${jsFile}: ${jsContent.length} 字符`);
        } else {
            console.log(`❌ ${jsFile}: 文件内容过少`);
        }
    });
    
} catch (error) {
    console.log(`❌ 读取JavaScript文件失败: ${error.message}`);
}

// 测试6: 检查服务器文件
console.log("\n6️⃣ 检查服务器文件...");
try {
    const serverContent = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8');
    
    const requiredFeatures = [
        'loadModel',
        'completion',
        'unloadModel',
        'generateAdvice',
        '/api/analyze',
        '/api/health',
        'stream',
        'error'
    ];
    
    requiredFeatures.forEach(feature => {
        if (serverContent.includes(feature)) {
            console.log(`✅ 功能: ${feature}`);
        } else {
            console.log(`❌ 缺失功能: ${feature}`);
        }
    });
    
} catch (error) {
    console.log(`❌ 读取服务器文件失败: ${error.message}`);
}

// 测试7: 检查环境配置
console.log("\n7️⃣ 检查环境配置...");
try {
    const envExample = fs.readFileSync(path.join(__dirname, '.env.example'), 'utf8');
    
    const requiredConfigs = [
        'PORT',
        'MODEL_URL',
        'MODEL_TYPE',
        'CTX_SIZE',
        'N_GPU_LAYERS'
    ];
    
    requiredConfigs.forEach(config => {
        if (envExample.includes(config)) {
            console.log(`✅ 配置项: ${config}`);
        } else {
            console.log(`❌ 缺失配置: ${config}`);
        }
    });
    
} catch (error) {
    console.log(`❌ 读取环境配置失败: ${error.message}`);
}

// 测试总结
console.log("\n📊 测试总结");
console.log("==========");

if (allFilesExist) {
    console.log("✅ 所有必需文件都存在");
} else {
    console.log("⚠️ 部分文件缺失");
}

console.log("\n🎯 下一步行动:");
console.log("1. 运行 'npm install' 安装依赖");
console.log("2. 运行 'npm start' 启动应用");
console.log("3. 在浏览器中访问 http://localhost:3000");
console.log("4. 测试所有功能");
console.log("5. 录制演示视频");
console.log("6. 上传到GitHub");
console.log("7. 提交到DoraHacks比赛");

console.log("\n💡 提示:");
console.log("- 确保已安装Node.js >= v22.17");
console.log("- 确保网络连接正常（首次下载模型需要）");
console.log("- 如有问题，查看README.md的故障排除部分");

console.log("\n🎉 测试完成！");