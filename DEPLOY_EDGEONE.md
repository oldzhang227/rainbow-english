# 腾讯云 EdgeOne Pages 免费部署与 iOS 安装指南

本项目已构建为 **纯静态离线 PWA 应用**，包含全部代码、绘本矢量动画与第 5 周 92 条离线自然美音 MP3（总大小约 2 MB），可直接 **\$0 免费** 部署到 **腾讯云 EdgeOne Pages**，天然自带 HTTPS（支持 iOS Safari/PWA 麦克风开口互动与家长录音）！

---

## 方式 A：网页直接拖拽 `dist/` 文件夹上传（最快，1 分钟搞定）

1. 在本地确认已生成最新打包产物（`f:\HappyLearn\dist`）：
   ```powershell
   npm run build
   ```
2. 浏览器打开腾讯云 **EdgeOne Pages 控制台**（`https://pages.edgeone.ai/` 或腾讯云控制台搜索 **EdgeOne Pages**），微信扫码/腾讯云账号登录，选择 **免费版（\$0）**。
3. 点击 **创建项目 → 直接上传（Direct Upload）**，将本地 `f:\HappyLearn\dist` 整个文件夹拖入上传框，点击 **部署（Deploy）**。
4. 等待约 10–20 秒部署完成，即可拿到一个自带 **HTTPS** 的专属访问链接（如 `https://happylearn-xxxx.edgeone.app`）。

---

## 方式 B：命令行一键自动部署（已绑定项目 `happylearn`，最推荐！）

1. 首次使用只需运行一次登录授权（会弹出浏览器确认腾讯云账号）：
   ```powershell
   npm run edgeone:login
   ```
2. 之后每次更新，只需运行一条命令（自动执行 `npm run build` 并覆盖部署到 `happylearn`）：
   ```powershell
   npm run deploy
   ```
   或者直接双击/运行 `.\deploy.ps1`（会自动检测登录态并完成构建+上线）。

---

## 方式 C：在 iPad / iPhone 上安装为全屏离线 App（强烈推荐）

1. 在 iPad / iPhone 上使用 **Safari 浏览器** 打开上面的 HTTPS 链接。
2. 等待首次打开加载完成（离线语音包与页面会自动缓存在本机，约 2–3 秒）。
3. 点击 Safari 分享按钮（方框带向上箭头）→ 向下滑动选择 **“添加到主屏幕”** → 点击 **“添加”**。
4. 回到桌面点击 **HappyLearn** 彩虹图标打开：
   - **完全全屏、无浏览器地址栏**；
   - **断网也能流畅玩全部游戏、听全部英语发音**；
   - 点击魔法麦克风即可开启小朋友开口互动，进入右上角 **Parent（家长中心）** 可随时录制妈妈/爸爸的自定义单音素或单词发音！

---

## Windows / Android 端使用方法

- **Windows 电脑**：用 Edge 或 Chrome 打开该 HTTPS 链接（或本地 `npm run preview`），点击地址栏右侧的 **“安装应用”** 图标，即可作为独立窗口桌面软件运行。
- **Android 手机/平板**：用 Chrome 打开链接 → 右上角菜单 → **“添加到主屏幕 / 安装应用”** 即可全屏离线运行。
