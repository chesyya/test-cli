#!/bin/bash

# GitHub推送脚本
# 帮助将test目录推送到GitHub仓库

echo "🚀 准备推送到GitHub仓库..."
echo "仓库地址: https://github.com/chesyya/theia-test.git"
echo ""

# 显示当前状态
echo "📋 当前Git状态:"
git status --short

echo ""
echo "📁 当前文件列表:"
ls -la

echo ""
echo "🔗 远程仓库配置:"
git remote -v

echo ""
echo "🌿 当前分支:"
git branch

echo ""
echo "📝 提交历史:"
git log --oneline -5

echo ""
echo "⚠️  注意事项:"
echo "1. 确保GitHub仓库 chesyya/theia-test 已创建"
echo "2. 如果使用HTTPS，需要GitHub用户名和Personal Access Token"
echo "3. 如果使用SSH，需要配置SSH密钥"
echo ""
echo "💡 推荐的推送方式:"
echo ""
echo "方式1 - 使用SSH (推荐):"
echo "git remote set-url origin git@github.com:chesyya/theia-test.git"
echo "git push -u origin main"
echo ""
echo "方式2 - 使用HTTPS:"
echo "git remote set-url origin https://github.com/chesyya/theia-test.git"
echo "git push -u origin main"
echo "(需要输入GitHub用户名和Personal Access Token)"
echo ""
echo "方式3 - 使用Token的HTTPS:"
echo "git remote set-url origin https://\$GITHUB_TOKEN@github.com/chesyya/theia-test.git"
echo "git push -u origin main"
echo ""

# 检查是否有SSH密钥
if [[ -f ~/.ssh/id_rsa ]] || [[ -f ~/.ssh/id_ed25519 ]]; then
    echo "✅ 检测到SSH密钥，推荐使用SSH方式"
    echo "如果SSH不工作，可能需要将公钥添加到GitHub账户"
    echo ""
    echo "您的SSH公钥："
    if [[ -f ~/.ssh/id_ed25519.pub ]]; then
        cat ~/.ssh/id_ed25519.pub
    elif [[ -f ~/.ssh/id_rsa.pub ]]; then
        cat ~/.ssh/id_rsa.pub
    fi
else
    echo "⚠️  未检测到SSH密钥，建议使用HTTPS方式"
fi

echo ""
echo "🎯 如果您已经配置好认证，可以直接运行:"
echo "git push -u origin main"