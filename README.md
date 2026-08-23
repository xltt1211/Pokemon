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
| `npm run normalize-types` | 将数据库中属性名统一为中文 |
| `npm run normalize-abilities` | 将数据库中特性名统一为中文 |
| `npm run db:push` | 将 Prisma Schema 同步到开发库 |
| `npm run db:migrate` | 在部署环境应用迁移 |

## 数据说明

- 主数据来自 PokéAPI v2，已同步 1025 只宝可梦、937 个招式、313 个特性。
- 中文名、日文名与拼音保存在本地数据库，属性名统一使用中文存储。
- 开发库使用 SQLite（`prisma/dev.db`），Schema 同样支持切换 Postgres 部署。
