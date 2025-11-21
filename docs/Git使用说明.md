# 📦 Git 使用说明

## 📋 当前状态

✅ `.gitignore` 已创建并生效  
✅ 日志文件 `aim_trainer.log` 已被忽略  
✅ 所有源代码文件已就绪待提交

## 🔧 .gitignore 包含的规则

### 1. 操作系统文件
- macOS: `.DS_Store`, `._*`
- Windows: `Thumbs.db`, `Desktop.ini`
- Linux: `*~`, `.directory`

### 2. 编辑器和IDE
- VSCode: `.vscode/`
- JetBrains: `.idea/`
- Vim: `*.swp`, `*.swo`
- Sublime: `*.sublime-*`

### 3. 项目临时文件
- 日志: `*.log`, `logs/`, `aim_trainer.log`
- 临时: `*.tmp`, `tmp/`, `temp/`
- 备份: `*.bak`, `backup/`
- 缓存: `.cache/`, `cache/`

### 4. 依赖和构建（为将来扩展准备）
- Node.js: `node_modules/`, `dist/`, `build/`
- Python: `__pycache__/`, `venv/`
- 环境变量: `.env`, `.env.local`

### 5. 安全相关
- 密钥: `*.key`, `*.pem`, `*.cert`
- 敏感目录: `secrets/`, `credentials/`

## 🚀 Git 基本操作

### 初次提交（初始化仓库）

```bash
cd /data/workspace/v

# 初始化 Git 仓库（如果还没有）
git init

# 查看状态
git status

# 添加所有文件
git add .

# 查看将要提交的文件
git status

# 首次提交
git commit -m "🎯 初始提交：瞄准训练器 v1.0

功能：
- 三种难度模式（简单/中等/困难）
- 60秒限时训练
- 实时统计系统
- 评分和评级系统
- 音效反馈
- 响应式设计

技术栈：
- HTML5 Canvas
- Vanilla JavaScript
- CSS3 动画
- Web Audio API"
```

### 常用 Git 命令

```bash
# 查看状态
git status

# 查看简洁状态
git status -s

# 添加单个文件
git add 文件名

# 添加所有修改
git add .

# 查看修改内容
git diff

# 提交修改
git commit -m "提交说明"

# 查看提交历史
git log --oneline

# 查看详细历史
git log --stat

# 查看被忽略的文件
git status --ignored
```

### 分支管理

```bash
# 查看分支
git branch

# 创建新分支
git branch 功能分支名

# 切换分支
git checkout 分支名

# 创建并切换分支
git checkout -b 新分支名

# 合并分支
git merge 分支名

# 删除分支
git branch -d 分支名
```

### 远程仓库操作

```bash
# 添加远程仓库
git remote add origin https://github.com/用户名/仓库名.git

# 查看远程仓库
git remote -v

# 推送到远程
git push -u origin main

# 从远程拉取
git pull origin main

# 克隆仓库
git clone https://github.com/用户名/仓库名.git
```

## 📝 提交规范建议

使用 Emoji 和清晰的提交信息：

```bash
# 新功能
git commit -m "✨ 添加移动目标追踪模式"

# 修复Bug
git commit -m "🐛 修复目标重叠问题"

# 文档更新
git commit -m "📝 更新使用指南"

# 性能优化
git commit -m "⚡ 优化碰撞检测算法"

# 代码重构
git commit -m "♻️ 重构目标生成系统"

# 样式调整
git commit -m "💄 优化结算界面样式"

# 配置修改
git commit -m "🔧 调整难度参数"

# 依赖更新
git commit -m "⬆️ 更新依赖包版本"

# 删除文件
git commit -m "🔥 删除旧的临时文件"

# 初始提交
git commit -m "🎉 初始提交"
```

## 🔍 检查 .gitignore 是否生效

```bash
# 检查特定文件是否被忽略
git check-ignore -v aim_trainer.log

# 查看所有被忽略的文件
git status --ignored

# 测试某个文件是否匹配忽略规则
git check-ignore -v 文件名
```

## 🛠️ 常见问题

### 1. 已经提交了不该提交的文件怎么办？

```bash
# 从 Git 中移除但保留本地文件
git rm --cached 文件名

# 提交这个改变
git commit -m "🔥 从版本控制中移除日志文件"
```

### 2. 修改 .gitignore 后不生效？

```bash
# 清除 Git 缓存
git rm -r --cached .

# 重新添加所有文件
git add .

# 提交
git commit -m "🔧 更新 .gitignore 规则"
```

### 3. 查看某个文件的修改历史

```bash
# 查看文件历史
git log -- 文件名

# 查看文件的详细修改
git log -p -- 文件名
```

## 📊 当前项目文件清单

### ✅ 会被提交的文件：
```
.gitignore
README.md
assets/css/style.css
assets/js/game.js
docs/使用指南.txt
docs/开发计划.md
docs/Git使用说明.md
public/index.html
scripts/start.sh
快速启动.sh
项目结构说明.md
```

### 🚫 会被忽略的文件：
```
aim_trainer.log          # 日志文件
*.tmp                    # 临时文件
*.bak                    # 备份文件
.DS_Store               # macOS 系统文件
.vscode/                # 编辑器配置
node_modules/           # 依赖（如果将来添加）
```

## 🌟 推荐工作流

### 日常开发流程

1. **开始新功能**
   ```bash
   git checkout -b feature/新功能名
   ```

2. **边开发边提交**
   ```bash
   git add .
   git commit -m "✨ 添加XX功能"
   ```

3. **完成后合并**
   ```bash
   git checkout main
   git merge feature/新功能名
   ```

4. **删除功能分支**
   ```bash
   git branch -d feature/新功能名
   ```

### 修复 Bug 流程

1. **创建修复分支**
   ```bash
   git checkout -b bugfix/问题描述
   ```

2. **修复并测试**
   ```bash
   # 修改代码...
   git add .
   git commit -m "🐛 修复XX问题"
   ```

3. **合并回主分支**
   ```bash
   git checkout main
   git merge bugfix/问题描述
   ```

## 📚 参考资源

- [Git 官方文档](https://git-scm.com/doc)
- [GitHub 指南](https://guides.github.com/)
- [Git Emoji 提交规范](https://gitmoji.dev/)

---

**提示**: 现在可以执行 `git commit` 进行首次提交了！
