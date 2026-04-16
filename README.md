# 金融市场晨间看板

这是一个无需后端的本地静态看板，页面直接读取 [data/market-data.js](E:\codex_program\02_A_day\data\market-data.js) 里的数据。

## 当前结构

- [index.html](E:\codex_program\02_A_day\index.html)：页面骨架
- [styles.css](E:\codex_program\02_A_day\styles.css)：视觉样式
- [app.js](E:\codex_program\02_A_day\app.js)：前端渲染逻辑
- [data/market-data.js](E:\codex_program\02_A_day\data\market-data.js)：看板数据

## 本地使用

直接打开 [index.html](E:\codex_program\02_A_day\index.html) 即可查看页面，不需要本地服务。

## GitHub Pages 发布

当前目录已经补好 GitHub Pages 的工作流文件：

- [.github/workflows/deploy-pages.yml](E:\codex_program\02_A_day\.github\workflows\deploy-pages.yml)

发布步骤：

1. 把当前目录推送到 GitHub 仓库的 `main` 分支。
2. 打开仓库 `Settings > Pages`。
3. 在 `Build and deployment` 里把 `Source` 设为 `GitHub Actions`。
4. 等待 `Actions` 里的 `Deploy GitHub Pages` 跑完。
5. 打开生成的网址并发给别人手机查看。

项目站点地址通常是：

- `https://你的用户名.github.io/仓库名/`

如果你创建的是用户主页仓库 `用户名.github.io`，地址则是：

- `https://你的用户名.github.io/`

页面本身已经做了手机端适配，部署后可直接分享链接。

## 更新方式

后续只需要更新 [data/market-data.js](E:\codex_program\02_A_day\data\market-data.js) 里的这些字段：

- `meta.lastUpdated`
- `meta.statusText`
- `meta.isDemo`
- `marketIndices`
- `preciousMetals`
- `productCatalogs`
- `otherNews`

## 数据口径建议

- A 股指数：每日 08:00 展示上一交易日收盘值、涨跌额、涨跌幅。
- 长沙银行积存金、金条：优先使用长沙银行官方渠道晨间报价或最近公开公示。
- 长沙银行理财、资管、信托：优先展示公开披露的具体产品名称、产品代码、发行机构、风险等级。
- 其他资讯：保留 2 到 5 条晨间提示，避免堆砌长文。
