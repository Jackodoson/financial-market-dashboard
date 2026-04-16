# 金融市场晨间看板

这是一个基于 Next.js 的静态导出看板，适合发布到 GitHub Pages，供桌面端和手机端直接访问。

## 本地启动

```powershell
npm install
npm run dev
```

打开 [http://127.0.0.1:3000](http://127.0.0.1:3000) 查看本地效果。

## 手动抓取数据

```powershell
npm run fetch:dashboard
```

脚本会抓取可用的真实数据，并写入：

- `.cache/dashboard-cache.json`
- `public/dashboard-data.json`

抓取失败时会保留最近一次成功缓存，不会让整个页面空掉。

## GitHub Pages 发布

仓库中已经包含 GitHub Pages 工作流 [.github/workflows/deploy-pages.yml](E:\codex_program\02_A_day\.github\workflows\deploy-pages.yml)。

推送到 `main` 后会自动：

1. 安装依赖
2. 执行 `npm run build`
3. 在构建前抓取最新数据
4. 导出静态站点到 `out/`
5. 发布到 GitHub Pages

## 当前接入情况

- A 股指数：真实抓取，优先探测官方页，失败时回退到公开行情接口
- 长沙银行理财：真实抓取 [https://www.cscb.cn/site/col87/index.html](https://www.cscb.cn/site/col87/index.html)
- 长沙银行积存金：官方规则 / 费率 fallback
- 长沙银行金条：官方公开贵金属资料 fallback
- 长沙银行资管、信托、其他资讯：结构化 fallback + 可抓取部分公告
