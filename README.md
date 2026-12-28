# HappyLearn · Rainbow English Playground

面向 3–4 岁儿童的跨端互动游戏化英语学习软件（基于《彩虹英语小组》第一阶段课程与茗泽个人学情定制）。

## 当前已内置体验课：第 5 周《我能做什么 / What Can I Do?》
- **纯英文沉浸儿童界面**（零中文翻译，保护英语思维），中文管理收纳于带算术家长锁的 **家长中心**。
- **5 大核心互动小游戏**：
  1. `T/t Treasure Hunt`（字母大小写泡泡捕手 + 音素 `/t/` 听音辨真假宝箱）
  2. `Toy Hammer Tap`（小锤子敲敲乐，智能加权强化 `play`、`carry` 等薄弱词）
  3. `Fast · Slow · Stop!`（快快慢慢急停游行，融合旧动作复习）
  4. `Magic Peek-a-Boo`（谁不见了 + 高胜率保护韵律猜猜乐）
  5. `I Can! Magic Stage`（双层魔法麦克风开口互动/趣味回声 + 宝宝当小老师模式）
- **彩虹贴纸册**：每通关一局解锁可点击发声的动态贴纸。
- **家长中心**：学情追踪、一键重点强化开关、语音工坊（亲声录音覆盖离线美音）、护眼提醒与 JSON 备份同步。

## 本地开发与构建命令
```powershell
npm install
npm run dev          # 本地开发预览（支持局域网手机访问）
npm run test         # 运行核心引擎与课程数据单元测试
npm run build        # 编译并生成 dist/ 静态离线 PWA 产物
```

腾讯云免费部署指引请见 [DEPLOY_EDGEONE.md](./DEPLOY_EDGEONE.md)。
