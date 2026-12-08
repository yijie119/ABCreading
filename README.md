# ABCreading · Michael & Lucy RAZ 分级英语绘本乐园 (PWA)

专为 **Michael（2017年生 · RAZ C–D）** 和 **Lucy（2020年生 · RAZ A）** 打造的 iPad / iPhone 英语分级阅读、口语跟读、分龄写练玩与 Google AI 语音伴读 PWA 应用。

## 核心亮点

- **兄妹一键切换 + 双主题视觉**
  - **Michael**：太空与列车探险主题（电车、飞机、棒球、太空科学），RAZ C–D 起步 + RAZ E 挑战书，专属《太空与列车探险馆》贴纸收集册。
  - **Lucy**：甜美草莓与酷萌治愈主题（美食、小动物、酷萌/软萌风格），RAZ A 起步 + RAZ B 挑战书，专属《萌萌甜品小动物屋》贴纸收集册。
- **每本绘本“听 → 读 → 写 → 玩练 → AI 语音聊”五步闭环**
  1. **听（Listen）**：逐词高亮朗读、慢速 0.72x / 标准语速、点击任意单词弹出双语词卡并一键收藏生词本。
  2. **读（Speak）**：逐句跟读语音识别、读准单词亮绿加星、支持回放孩子自己的声音。
  3. **写（Write · 分龄分层）**：Lucy 用 iPad 手指/Apple Pencil 彩虹描红板 + 字母积木拼词；Michael 用看图听写 + 词块/自由造句（支持 Gemini AI 老师点评）。
  4. **玩与练（Play & Practice）**：听音消泡泡、看图连连看、绘本理解小测。
  5. **互动（Interact · 双模式 Google AI）**：
     - **零 API 费用默认模式**：iPad 原生语音应用内对话 + 一键生成孩子专属上下文引导词并打开您已订阅的 **Gemini 官方 App** 开语音。
     - **免费 Google AI Studio API Key 模式**：解锁应用内 **Gemini Live API 实时全双工语音通话**、AI 动态双语对话、AI 兴趣定制 RAZ 分级绘本生成、以及扫描版 RAZ PDF 智能 OCR 识别。
- **自适应 RAZ 分级 & 家长中心**
  - 自动统计完读数与综合正确率，达标自动推荐高一级 RAZ 挑战书；
  - 家长验证锁（数学题或默认 PIN `2026`）进入家长中心：支持调级、编辑兴趣标签、上传本地 RAZ PDF 拆页导入、护眼休息提醒（15/20/30 分钟）与 iPad/iPhone 间 JSON 备份导入导出。

## 部署到 iPad / iPhone 使用（自动带 HTTPS）

iOS Safari 要求 **HTTPS** 才能开启麦克风和安装到主屏幕。本仓库已自带 GitHub Actions 自动部署配置（`.github/workflows/deploy.yml`）：

### 方式一：GitHub Pages（最省心，完全免费）
1. 将代码推送到 `main` 分支；
2. 打开仓库的 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**；
3. 等待约 1 分钟部署完成后，在 iPad / iPhone 的 **Safari** 中打开生成的 `https://<你的用户名>.github.io/ABCreading/`；
4. 点击 Safari 底部的 **分享按钮 → 添加到主屏幕**，即可像原生 App 一样全屏运行并支持离线使用！

### 方式二：Vercel（同样免费）
1. 在 [vercel.com](https://vercel.com) 导入本 GitHub 仓库；
2. Framework 选择 `Vite`，Build Command 为 `npm run build`，Output Directory 为 `dist`，点击 Deploy 即可获得 HTTPS 网址。

## 本地开发

```bash
npm install
npm run dev
```
