#!/bin/bash

# 瞄准训练器启动脚本

echo "🎯 瞄准训练器 - Aim Trainer"
echo "============================"
echo ""

PORT=${1:-8100}

# 检查端口是否被占用
if lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "⚠️  端口 $PORT 已被占用，尝试使用 $((PORT+1))..."
    PORT=$((PORT+1))
fi

echo "🚀 启动本地服务器..."
echo "🌐 访问地址: http://localhost:$PORT"
echo ""
echo "📝 提示:"
echo "  - 按 Ctrl+C 停止服务器"
echo "  - 在浏览器中打开上述地址开始训练"
echo ""

# 切换到项目根目录
cd "$(dirname "$0")/.." || exit 1

# 尝试使用不同的服务器
if command -v python3 &> /dev/null; then
    echo "✅ 使用 Python3 启动服务器"
    echo ""
    python3 -m http.server $PORT
elif command -v python &> /dev/null; then
    echo "✅ 使用 Python 启动服务器"
    echo ""
    python -m SimpleHTTPServer $PORT
elif command -v npx &> /dev/null; then
    echo "✅ 使用 Node.js 启动服务器"
    echo ""
    npx serve -p $PORT
else
    echo "❌ 未找到可用的 HTTP 服务器"
    echo ""
    echo "请安装以下之一:"
    echo "  - Python 3: apt install python3"
    echo "  - Node.js: https://nodejs.org/"
    echo ""
    echo "或者直接双击打开 public/index.html 文件"
    exit 1
fi
