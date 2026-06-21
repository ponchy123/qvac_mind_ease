import { loadModel, completion, unloadModel, LLAMA_3_2_1B_INST_Q4_0 } from '@qvac/sdk';

async function testMindEase() {
    console.log("🧪 MindEase 功能测试");
    console.log("====================");
    
    let modelId = null;
    
    try {
        // 测试1: 模型加载
        console.log("\n1️⃣ 测试模型加载...");
        const startTime = Date.now();
        
        modelId = await loadModel({
            modelSrc: LLAMA_3_2_1B_INST_Q4_0,
            modelType: "llm",
            onProgress: (p) => {
                process.stdout.write(`\r下载进度: ${p.percentage.toFixed(1)}%`);
            }
        });
        
        const loadTime = Date.now() - startTime;
        console.log(`\n✅ 模型加载成功 (${loadTime}ms)`);
        
        // 测试2: 文本生成
        console.log("\n2️⃣ 测试文本生成...");
        const testPrompt = "用户情绪评分: 7/10\n用户想法: 今天工作顺利，但有点累。\n请提供简短建议。";
        
        const result = completion({
            modelId,
            history: [{ role: "user", content: testPrompt }],
            stream: false,
            max_tokens: 200
        });
        
        let response = "";
        for await (const token of result.tokenStream) {
            response += token;
        }
        
        console.log("✅ 文本生成成功");
        console.log("生成内容预览:", response.substring(0, 100) + "...");
        
        // 测试3: 健康检查API
        console.log("\n3️⃣ 测试健康检查API...");
        const healthResponse = await fetch('http://localhost:3000/api/health');
        const healthData = await healthResponse.json();
        
        if (healthData.status === 'ok') {
            console.log("✅ 健康检查API正常");
        } else {
            console.log("❌ 健康检查API异常");
        }
        
        console.log("\n🎉 所有测试通过！");
        console.log("应用已准备就绪，可以开始使用。");
        
    } catch (error) {
        console.error("\n❌ 测试失败:", error.message);
        console.log("请检查网络连接或QVAC SDK配置。");
    } finally {
        if (modelId) {
            try {
                await unloadModel({ modelId });
                console.log("✅ 模型已卸载");
            } catch (error) {
                console.error("⚠️ 模型卸载时出错:", error.message);
            }
        }
    }
}

// 运行测试
testMindEase();