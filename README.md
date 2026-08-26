# 宝可梦图鉴项目

面向收集玩家的纯查询型宝可梦资料站：全图鉴浏览、多维搜索、宝可梦详情、招式查询、属性克制、对比与排行。

- [设计方案文档](docs/DESIGN.md)
- [概念 Demo](demo/index.html)：浏览器直接打开即可交互体验

## 本地开发

```bash
npm install
cp .env.example .env
npx prisma db push
npm run sync
npm run apply-zh
npm run assets
npm run dev
```

开发服务器默认运行在 <http://localhost:3000>。

## 常用脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 生产构建 |
| `npm run lint` | ESLint 检查 |
| `npm run typecheck` | TypeScript 类型检查 |
| `npm test` | 运行单元测试 |
| `npm run sync` | 从 PokéAPI 全量同步数据 |
| `npm run apply-zh` | 应用社区中文名与描述补全 |
| `npm run sync-forms` | 同步地区形态、超级进化等非默认形态 |
| `npm run assets` | 下载官方立绘与像素小图到 `public/` 并切换本地地址 |
| `npm run normalize-types` | 将数据库中属性名统一为中文 |
| `npm run normalize-abilities` | 将数据库中特性名统一为中文 |
| `npm run db:push` | 将 Prisma Schema 同步到开发库 |
| `npm run db:migrate` | 在部署环境应用迁移 |

## 数据说明

- 主数据来自 PokéAPI v2，已同步 1025 只宝可梦、937 个招式、313 个特性。
- 中文名、日文名与拼音保存在本地数据库，属性名统一使用中文存储。
- 官方立绘与像素小图由 `npm run assets` 下载到 `public/artwork` 与 `public/sprites`。
- 开发库使用 SQLite（`prisma/dev.db`），Schema 同样支持切换 Postgres 部署。

## 已实现功能

- 图鉴浏览、多维搜索、宝可梦详情、属性克制、招式库、对比、排行榜。
- 本地收藏与图鉴完成度（存浏览器 localStorage，无需登录）：卡片或详情页心形收藏，收藏页按世代显示完成度。
- 闪光形态与地区形态/超级进化切换：详情页可切换闪光图，形态区块支持查看非默认形态。
- 伤害计算器：第九世代公式，支持能力等级、天气、会心与灼伤。
- 组队盲点检查：选择最多 6 只宝可梦，查看防守盲点与本系打击面。
