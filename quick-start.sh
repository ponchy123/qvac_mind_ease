#!/bin/bash

# MindEase 快速启动脚本
# 用于快速测试和部署项目

echo "🧠 MindEase 快速启动脚本"
echo "========================"

# 检查Node.js
echo "1. 检查Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ 未找到Node.js，请先安装Node.js >= v22.17"
    echo "   下载地址: https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v)
echo "✅ Node.js版本: $NODE_VERSION"

# 检查npm
echo "2. 检查npm..."
if ! command -v npm &> /dev/null; then
    echo "❌ 未找到npm，请先安装npm"
    exit 1
fi

NPM_VERSION=$(npm -v)
echo "✅ npm版本: $NPM_VERSION"

# 检查项目目录
echo "3. 检查项目目录..."
if [ ! -f "package.json" ]; then
    echo "❌ 未找到package.json，请确保在项目目录中运行此脚本"
    exit 1
fi

echo "✅ 项目目录正确"

# 安装依赖
echo "4. 安装依赖..."
if [ ! -d "node_modules" ]; then
    echo "   首次安装，可能需要几分钟..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ 依赖安装失败"
        exit 1
    fi
    echo "✅ 依赖安装完成"
else
    echo "✅ 依赖已安装"
fi

# 检查环境配置
echo "5. 检查环境配置..."
if [ ! -f ".env" ]; then
    echo "   创建环境配置文件..."
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo "✅ 环境配置文件已创建"
    else
        echo "⚠️  未找到.env.example文件，请手动配置"
    fi
else
    echo "✅ 环境配置文件已存在"
fi

# 启动应用
echo "6. 启动应用..."
echo "   应用将运行在: http://localhost:3000"
echo "   按 Ctrl+C 停止服务器"
echo ""

# 启动服务器
npm start

# 如果启动失败，显示错误信息
if [ $? -ne 0 ]; then
    echo ""
    echo "❌ 应用启动失败"
    echo "   请检查:"
    echo "   1. 端口是否被占用"
    echo "   2. 模型是否下载成功"
    echo "   3. 查看README.md的故障排除部分"
fi