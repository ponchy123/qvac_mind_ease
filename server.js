import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadModel, completion, unloadModel, LLAMA_3_2_1B_INST_Q4_0 } from '@qvac/sdk';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 加载环境变量
const envConfig = {
  PORT: process.env.PORT || 3000,
  MODEL_URL: process.env.MODEL_URL || "https://huggingface.co/qvac/medpsy-7b-q4_k_m/resolve/main/medpsy-7b-q4_k_m.gguf",
  MODEL_TYPE: process.env.MODEL_TYPE || "llamacpp-completion",
  FALLBACK_MODEL: process.env.FALLBACK_MODEL || "LLAMA_3_2_1B_INST_Q4_0"
};

const PORT = envConfig.PORT;
let modelId = null;
let modelName = "未加载";

// 初始化模型
async function initModel() {
  console.log("正在加载AI模型...");
  
  try {
    // 直接使用内置的LLAMA模型（无需下载）
    console.log("使用内置LLAMA模型...");
    modelId = await loadModel({
      modelSrc: LLAMA_3_2_1B_INST_Q4_0,
      modelType: "llamacpp-completion"
    });
    modelName = "LLAMA_3_2_1B";
    console.log("✅ 模型加载完成！");
  } catch (error) {
    console.error("❌ 模型加载失败:", error.message);
    console.log("⚠️  AI功能将不可用，但应用仍可运行");
  }
}

// 生成心理健康建议（支持流式响应）
async function generateAdvice(mood, thoughts, stream = false) {
  if (!modelId) {
    return "⚠️ AI模型未加载。请确保网络连接正常，或稍后再试。\n\n当前情绪评分: " + mood + "/10\n你的想法: " + thoughts + "\n\n（离线模式：建议记录情绪，稍后重试AI分析）";
  }

  // 输入验证
  if (typeof mood !== 'number' || mood < 1 || mood > 10) {
    return "❌ 无效的情绪评分：请提供1-10之间的数字。";
  }
  
  if (typeof thoughts !== 'string' || thoughts.trim().length === 0) {
    return "❌ 无效的想法描述：请提供一些文字描述。";
  }
  
  if (thoughts.length > 1000) {
    return "❌ 想法描述过长：请限制在1000字符以内。";
  }

  const prompt = `你是一个温暖、专业的心理健康助手。请根据以下信息提供支持：

【用户情绪状态】
情绪评分: ${mood}/10 (1=非常低落, 10=非常愉快)

【用户想法】
${thoughts}

请提供：
1. 🎯 情绪分析：识别主要情绪和可能的原因
2. 📊 压力评估：基于描述评估当前压力水平
3. 💡 具体建议：2-3个可立即执行的改善行动
4. 💬 鼓励话语：温暖、支持性的结束语

注意：这是支持性建议，不是医疗诊断。请用中文回复。`;

  try {
    const startTime = Date.now();
    
    const result = completion({
      modelId,
      history: [{ role: "user", content: prompt }],
      stream: stream,
      max_tokens: 1024,
      temperature: 0.7,
      top_p: 0.9
    });

    if (stream) {
      // 流式响应：返回token流
      return result.tokenStream;
    } else {
      // 非流式响应：返回完整结果
      let response = "";
      for await (const token of result.tokenStream) {
        response += token;
      }
      
      const generationTime = Date.now() - startTime;
      console.log(`生成建议耗时: ${generationTime}ms, 长度: ${response.length}字符`);
      
      return response;
    }
  } catch (error) {
    console.error("生成建议失败:", error);
    return "❌ 生成建议时出错: " + error.message + "\n\n请检查网络连接或稍后再试。";
  }
}

// 静态文件服务
function serveStatic(req, res) {
  let filePath = path.join(__dirname, 'public', req.url === '/' ? 'index.html' : req.url);
  
  const extname = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpg',
    '.gif': 'image/gif'
  };

  const contentType = mimeTypes[extname] || 'application/octet-stream';

  fs.readFile(filePath, (error, content) => {
    if (error) {
      if(error.code == 'ENOENT'){
        res.writeHead(404);
        res.end('404 - 文件未找到');
      } else {
        res.writeHead(500);
        res.end('服务器错误: '+error.code);
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
}

// 创建HTTP服务器
const server = http.createServer(async (req, res) => {
  // CORS头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // API路由
  if (req.url.startsWith('/api/analyze') && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', async () => {
      try {
        const { mood, thoughts, stream = false } = JSON.parse(body);
        
        // 检查是否请求流式响应
        const urlParams = new URLSearchParams(req.url.split('?')[1]);
        const requestStream = stream || urlParams.get('stream') === 'true';
        
        if (requestStream) {
          // 流式响应
          res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'Access-Control-Allow-Origin': '*'
          });
          
          const tokenStream = await generateAdvice(mood, thoughts, true);
          
          for await (const token of tokenStream) {
            res.write(`data: ${JSON.stringify({ token })}\n\n`);
          }
          
          res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
          res.end();
        } else {
          // 普通响应
          const advice = await generateAdvice(mood, thoughts, false);
          
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ 
            success: true, 
            advice,
            timestamp: new Date().toISOString()
          }));
        }
      } catch (error) {
        console.error('API错误:', error);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
          success: false, 
          error: '请求格式错误: ' + error.message 
        }));
      }
    });
  } else if (req.url === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      status: 'ok', 
      modelLoaded: !!modelId,
      modelName: modelName,
      timestamp: new Date().toISOString()
    }));
  } else {
    // 静态文件
    serveStatic(req, res);
  }
});

// 启动服务器
async function start() {
  console.log("🧠 MindEase - 本地心理健康助手");
  console.log("===============================");
  console.log(`📅 启动时间: ${new Date().toLocaleString('zh-CN')}`);
  console.log(`🔧 端口: ${PORT}`);
  
  await initModel();
  
  server.listen(PORT, () => {
    console.log(`\n🌐 服务器运行在: http://localhost:${PORT}`);
    console.log(`🤖 当前模型: ${modelName}`);
    console.log("💡 提示: 按 Ctrl+C 停止服务器");
    console.log("================================");
  });
}

// 优雅关闭
process.on('SIGINT', async () => {
  console.log("\n🛑 正在关闭服务器...");
  console.log("感谢使用 MindEase！");
  
  if (modelId) {
    try {
      await unloadModel({ modelId });
      console.log("✅ 模型已安全卸载");
    } catch (error) {
      console.error("⚠️ 模型卸载时出错:", error.message);
    }
  }
  
  console.log("👋 服务器已关闭");
  process.exit(0);
});

start();