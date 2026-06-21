# MindEase 部署指南

## 🚀 快速部署

### 方式一：本地部署（推荐）

#### 1. 环境准备
```bash
# 检查Node.js版本
node --version  # 需要 >= v22.17

# 检查npm版本
npm --version   # 需要 >= v10.9
```

#### 2. 克隆项目
```bash
git clone https://github.com/your-username/qvac-mind-ease.git
cd qvac-mind-ease
```

#### 3. 安装依赖
```bash
npm install
```

#### 4. 配置环境（可选）
```bash
# 复制环境配置文件
cp .env.example .env

# 编辑配置文件（可选）
# 根据需要修改端口、模型URL等配置
```

#### 5. 启动应用
```bash
# 生产模式
npm start

# 开发模式
npm run dev
```

#### 6. 访问应用
打开浏览器访问：`http://localhost:3000`

### 方式二：Docker部署（可选）

#### 1. 创建Dockerfile
```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

#### 2. 构建镜像
```bash
docker build -t mindease .
```

#### 3. 运行容器
```bash
docker run -p 3000:3000 mindease
```

## 🔧 配置说明

### 环境变量配置
```env
# 服务器端口
PORT=3000

# MedPsy模型配置
MODEL_URL=https://huggingface.co/qvac/medpsy-7b-q4_k_m/resolve/main/medpsy-7b-q4_k_m.gguf
MODEL_TYPE=llm
CTX_SIZE=4096
N_GPU_LAYERS=0

# 备用模型
FALLBACK_MODEL=LLAMA_3_2_1B_INST_Q4_0
```

### 模型配置说明
- **MODEL_URL**: MedPsy模型下载地址
- **MODEL_TYPE**: 模型类型（llm/embedding等）
- **CTX_SIZE**: 上下文窗口大小（越大需要越多内存）
- **N_GPU_LAYERS**: GPU层数（0=纯CPU，-1=自动）

## 📊 性能优化

### 内存优化
```env
# 减小上下文窗口（减少内存使用）
CTX_SIZE=2048

# 使用更小的模型
MODEL_URL=https://huggingface.co/qvac/medpsy-3b-q4_k_m/resolve/main/medpsy-3b-q4_k_m.gguf
```

### 性能优化
```env
# 启用GPU加速（如果可用）
N_GPU_LAYERS=-1

# 增加上下文窗口（提高响应质量）
CTX_SIZE=8192
```

## 🛠️ 故障排除

### 常见问题

#### 1. 模型下载失败
```bash
# 检查网络连接
ping huggingface.co

# 手动下载模型
# 从 https://huggingface.co/qvac/medpsy-7b-q4_k_m 下载
# 放置到项目目录，然后修改 .env 中的 MODEL_URL
```

#### 2. 端口被占用
```bash
# 查找占用端口的进程
netstat -ano | findstr :3000

# 修改 .env 文件中的端口
PORT=3001
```

#### 3. 内存不足
```bash
# 减小上下文窗口
# 编辑 .env 文件
CTX_SIZE=2048

# 或使用更小的模型
MODEL_URL=https://huggingface.co/qvac/medpsy-3b-q4_k_m/resolve/main/medpsy-3b-q4_k_m.gguf
```

#### 4. 模型加载缓慢
```bash
# 首次加载需要下载模型，可能需要几分钟
# 后续加载会使用缓存，速度会快很多

# 如果网络慢，可以手动下载模型
# 然后配置本地路径
MODEL_URL=./models/medpsy-7b-q4_k_m.gguf
```

## 🔒 安全配置

### 生产环境配置
```bash
# 设置生产环境
NODE_ENV=production

# 禁用调试信息
DEBUG=false

# 设置安全密钥（如果需要）
SECRET_KEY=your-secret-key-here
```

### 防火墙配置
```bash
# 只允许本地访问
# 编辑 .env 文件
HOST=127.0.0.1

# 或允许所有访问（不推荐生产环境）
HOST=0.0.0.0
```

## 📈 监控和日志

### 启用日志
```bash
# 启用详细日志
DEBUG=true

# 设置日志级别
LOG_LEVEL=info
```

### 性能监控
```bash
# 监控内存使用
process.memoryUsage()

# 监控CPU使用
process.cpuUsage()
```

## 🔄 更新和维护

### 更新项目
```bash
# 拉取最新代码
git pull origin main

# 重新安装依赖
npm install

# 重启应用
npm restart
```

### 备份数据
```bash
# 备份配置文件
cp .env .env.backup

# 备份历史数据（浏览器LocalStorage）
# 在浏览器中导出数据
```

## 🎯 比赛部署清单

### 提交前检查
- [ ] 测试所有功能正常
- [ ] 录制演示视频
- [ ] 更新README文档
- [ ] 上传到GitHub
- [ ] 加入Discord社区
- [ ] 提交到DoraHacks

### 演示环境准备
- [ ] 清理测试数据
- [ ] 准备演示账号
- [ ] 测试网络连接
- [ ] 准备备用方案

## 📞 技术支持

### 获取帮助
- 查看README.md的故障排除部分
- 搜索GitHub Issues
- 加入Discord社区：https://discord.com/invite/tetherdev
- 提交新的Issue

### 贡献代码
- 阅读CONTRIBUTING.md
- Fork项目
- 创建功能分支
- 提交Pull Request

---

**注意**：MindEase提供的是支持性建议，不是医疗诊断。如有严重心理问题，请寻求专业帮助。