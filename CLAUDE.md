# MiniMall - 微型电商项目

## 项目简介

MiniMall 是一个全栈微型电商系统，涵盖商品浏览、用户认证、购物车、下单支付和后台管理等完整电商功能。

## 技术栈

| 类别     | 技术                              | 版本   |
| -------- | --------------------------------- | ------ |
| 框架     | Next.js (App Router)              | 16.x   |
| 语言     | TypeScript                        | 5.x    |
| 样式     | TailwindCSS                       | 4.x    |
| ORM      | Prisma                            | 7.x    |
| 数据库   | SQLite（通过 libSQL adapter 连接）| -      |
| 认证     | NextAuth.js + PrismaAdapter       | 5.x    |
| 验证     | Zod                               | 3.x    |
| 图片处理 | Sharp                             | -      |

## 目录结构

```
minimall/
├── prisma/
│   ├── schema.prisma            # 数据库模型定义
│   ├── seed.ts                  # 种子数据（tsx 执行）
│   └── migrations/              # Prisma 迁移文件
├── prisma.config.ts             # Prisma 7 配置（连接、seed 命令在此配置）
├── public/
│   └── uploads/                 # 用户上传的商品图片
├── src/
│   ├── app/                     # Next.js App Router 路由
│   │   ├── (shop)/              # 前台：首页、商品、购物车、订单
│   │   ├── admin/               # 后台：商品/订单/分类管理
│   │   ├── api/                 # API 路由
│   │   ├── auth/                # 登录/注册页面
│   │   ├── layout.tsx           # 根布局
│   │   └── globals.css          # 全局样式
│   ├── components/
│   │   ├── ui/                  # 基础 UI 组件（Button、Input、Card、Modal）
│   │   ├── layout/              # 布局组件（Header、Footer、Sidebar）
│   │   ├── product/             # 商品相关组件
│   │   ├── cart/                # 购物车组件
│   │   └── admin/               # 后台管理组件
│   ├── lib/
│   │   ├── prisma.ts            # Prisma Client 单例（全局复用）
│   │   ├── auth.ts              # NextAuth 配置
│   │   └── utils.ts             # 工具函数
│   ├── types/
│   │   └── index.ts             # 全局类型定义
│   └── generated/               # ⚠️ 自动生成，勿手动编辑
│       └── prisma/              # Prisma Client 生成目录
├── .env                         # 环境变量（DATABASE_URL）
├── .env.local                   # 本地变量（NEXTAUTH_SECRET）
└── dev.db                       # SQLite 数据库文件
```

## 数据库模型

| 模型       | 说明       | 关键字段                                        |
| ---------- | ---------- | ----------------------------------------------- |
| `User`     | 用户       | email(唯一)、password(bcrypt)、role(枚举)       |
| `Product`  | 商品       | name、price、stock、image、category             |
| `Category` | 分类       | name(唯一)                                      |
| `Cart`     | 购物车     | userId(唯一，一对一)                            |
| `CartItem` | 购物车项   | cartId + productId(联合唯一)、quantity          |
| `Order`    | 订单       | userId、total、status(枚举)                     |
| `OrderItem`| 订单项     | orderId、productId、quantity、price(快照价格)   |

**角色枚举 (Role)**：`CUSTOMER`（默认）、`ADMIN`

**订单状态 (OrderStatus)**：`PENDING` → `PAID` → `SHIPPED` → `DELIVERED` / `CANCELLED`

## 常用命令

```bash
# 开发
npm run dev                      # 启动开发服务器
npm run build                    # 构建生产版本
npm run start                    # 启动生产服务器

# Prisma 数据库操作
npx prisma generate              # 重新生成 Prisma Client（修改 schema 后必须执行）
npx prisma migrate dev --name <name>   # 创建并应用迁移
npx prisma db seed               # 执行种子数据脚本
npx prisma studio                # 打开数据库可视化管理界面

# 代码质量
npm run lint                     # ESLint 检查
```

## 代码规范

### 导入路径
- 使用 `@/` 别名指向 `src/` 目录，如 `import { prisma } from '@/lib/prisma'`
- Prisma Client 从 `@/generated/prisma/client` 导入
- Prisma 类型（枚举等）从 `@/generated/prisma` 导入

### Prisma 使用
- **始终** 通过 `src/lib/prisma.ts` 的单例访问数据库，不要在组件中直接 `new PrismaClient()`
- Prisma 7 要求通过 adapter 连接：`new PrismaClient({ adapter: new PrismaLibSql({ url }) })`
- 修改 `schema.prisma` 后必须运行 `npx prisma generate` 重新生成 Client

### 组件规范
- 页面和组件优先使用 Server Component，需要交互时再加 `'use client'`
- 后台页面统一放在 `src/app/admin/`，通过中间件验证 `role === 'ADMIN'`
- UI 组件使用 TailwindCSS 编写样式，不使用 CSS Modules

### API 路由
- RESTful 风格：`/api/products`、`/api/cart`、`/api/orders`
- 使用 Zod 校验请求体和参数
- 使用 NextAuth 的 `auth()` 获取当前用户，验证权限

### 认证
- NextAuth Credentials Provider，邮箱 + 密码登录
- 密码使用 bcrypt（cost factor 12）加密
- Session 中携带 `user.id`、`user.email`、`user.role`

## 测试账户

| 角色   | 邮箱                  | 密码       |
| ------ | --------------------- | ---------- |
| 管理员 | admin@minimall.com    | admin123   |
| 用户   | user@minimall.com     | user123    |

## 注意事项

- Next.js 16 版本可能有 API 变更，开发前检查 `node_modules/next/dist/docs/` 中的文档
- `src/generated/prisma/` 目录为自动生成，已加入 `.gitignore`，不要手动编辑
- `dev.db` 和 `*.db-journal` 已加入 `.gitignore`，不要提交到版本控制
- `.env` 和 `.env.local` 包含敏感信息，不要提交到版本控制
- 商品图片上传到 `public/uploads/`，通过 `/uploads/filename.jpg` 路径访问

<!-- superpowers-zh:begin (do not edit between these markers) -->
# Superpowers-ZH 中文增强版

本项目已安装 superpowers-zh 技能框架（20 个 skills）。

## 核心规则

1. **收到任务时，先检查是否有匹配的 skill** — 哪怕只有 1% 的可能性也要检查
2. **设计先于编码** — 收到功能需求时，先用 brainstorming skill 做需求分析
3. **测试先于实现** — 写代码前先写测试（TDD）
4. **验证先于完成** — 声称完成前必须运行验证命令

## 可用 Skills

Skills 位于 `.claude/skills/` 目录，每个 skill 有独立的 `SKILL.md` 文件。

- **brainstorming**: 在任何创造性工作之前必须使用此技能——创建功能、构建组件、添加功能或修改行为。在实现之前先探索用户意图、需求和设计。
- **chinese-code-review**: 中文 review 沟通参考——话术模板、分级标注（必须修复/建议修改/仅供参考）、国内团队常见反模式应对。仅在用户显式 /chinese-code-review 时调用，不要根据上下文自动触发。
- **chinese-commit-conventions**: 中文 commit 与 changelog 配置参考——Conventional Commits 中文适配、commitlint/husky/commitizen 中文模板、conventional-changelog 中文配置。仅在用户显式 /chinese-commit-conventions 时调用，不要根据上下文自动触发。
- **chinese-documentation**: 中文文档排版参考——中英文空格、全半角标点、术语保留、链接格式、中文文案排版指北约定。仅在用户显式 /chinese-documentation 时调用，不要根据上下文自动触发。
- **chinese-git-workflow**: 国内 Git 平台配置参考——Gitee、Coding.net、极狐 GitLab、CNB 的 SSH/HTTPS/凭据/CI 接入差异与镜像同步配置。仅在用户显式 /chinese-git-workflow 时调用，不要根据上下文自动触发。
- **dispatching-parallel-agents**: 当面对 2 个以上可以独立进行、无共享状态或顺序依赖的任务时使用
- **executing-plans**: 当你有一份书面实现计划需要在单独的会话中执行，并设有审查检查点时使用
- **finishing-a-development-branch**: 当实现完成、所有测试通过、需要决定如何集成工作时使用——通过提供合并、PR 或清理等结构化选项来引导开发工作的收尾
- **mcp-builder**: MCP 服务器构建方法论 — 系统化构建生产级 MCP 工具，让 AI 助手连接外部能力
- **receiving-code-review**: 收到代码审查反馈后、实施建议之前使用，尤其当反馈不明确或技术上有疑问时——需要技术严谨性和验证，而非敷衍附和或盲目执行
- **requesting-code-review**: 完成任务、实现重要功能或合并前使用，用于验证工作成果是否符合要求
- **subagent-driven-development**: 当在当前会话中执行包含独立任务的实现计划时使用
- **systematic-debugging**: 遇到任何 bug、测试失败或异常行为时使用，在提出修复方案之前执行
- **test-driven-development**: 在实现任何功能或修复 bug 时使用，在编写实现代码之前
- **using-git-worktrees**: 当需要开始与当前工作区隔离的功能开发，或在执行实现计划之前使用——通过原生工具或 git worktree 回退机制确保隔离工作区存在
- **using-superpowers**: 在开始任何对话时使用——确立如何查找和使用技能，要求在任何响应（包括澄清性问题）之前调用 Skill 工具
- **verification-before-completion**: 在宣称工作完成、已修复或测试通过之前使用，在提交或创建 PR 之前——必须运行验证命令并确认输出后才能声称成功；始终用证据支撑断言
- **workflow-runner**: 在 Claude Code / OpenClaw / Cursor 中直接运行 agency-orchestrator YAML 工作流——无需 API key，使用当前会话的 LLM 作为执行引擎。当用户提供 .yaml 工作流文件或要求多角色协作完成任务时触发。
- **writing-plans**: 当你有规格说明或需求用于多步骤任务时使用，在动手写代码之前
- **writing-skills**: 当创建新技能、编辑现有技能或在部署前验证技能是否有效时使用

## 如何使用

当任务匹配某个 skill 时，使用 `Skill` 工具加载对应 skill 并严格遵循其流程。绝不要用 Read 工具读取 SKILL.md 文件。

如果你认为哪怕只有 1% 的可能性某个 skill 适用于你正在做的事情，你必须调用该 skill 检查。
<!-- superpowers-zh:end -->

<!-- superpowers-zh:begin (do not edit between these markers) -->
# Superpowers-ZH 中文增强版

本项目已安装 superpowers-zh 技能框架（20 个 skills）。

## 核心规则

1. **收到任务时，先检查是否有匹配的 skill** — 哪怕只有 1% 的可能性也要检查
2. **设计先于编码** — 收到功能需求时，先用 brainstorming skill 做需求分析
3. **测试先于实现** — 写代码前先写测试（TDD）
4. **验证先于完成** — 声称完成前必须运行验证命令

## 可用 Skills

Skills 位于 `.claude/skills/` 目录，每个 skill 有独立的 `SKILL.md` 文件。

- **brainstorming**: 在任何创造性工作之前必须使用此技能——创建功能、构建组件、添加功能或修改行为。在实现之前先探索用户意图、需求和设计。
- **chinese-code-review**: 中文 review 沟通参考——话术模板、分级标注（必须修复/建议修改/仅供参考）、国内团队常见反模式应对。仅在用户显式 /chinese-code-review 时调用，不要根据上下文自动触发。
- **chinese-commit-conventions**: 中文 commit 与 changelog 配置参考——Conventional Commits 中文适配、commitlint/husky/commitizen 中文模板、conventional-changelog 中文配置。仅在用户显式 /chinese-commit-conventions 时调用，不要根据上下文自动触发。
- **chinese-documentation**: 中文文档排版参考——中英文空格、全半角标点、术语保留、链接格式、中文文案排版指北约定。仅在用户显式 /chinese-documentation 时调用，不要根据上下文自动触发。
- **chinese-git-workflow**: 国内 Git 平台配置参考——Gitee、Coding.net、极狐 GitLab、CNB 的 SSH/HTTPS/凭据/CI 接入差异与镜像同步配置。仅在用户显式 /chinese-git-workflow 时调用，不要根据上下文自动触发。
- **dispatching-parallel-agents**: 当面对 2 个以上可以独立进行、无共享状态或顺序依赖的任务时使用
- **executing-plans**: 当你有一份书面实现计划需要在单独的会话中执行，并设有审查检查点时使用
- **finishing-a-development-branch**: 当实现完成、所有测试通过、需要决定如何集成工作时使用——通过提供合并、PR 或清理等结构化选项来引导开发工作的收尾
- **mcp-builder**: MCP 服务器构建方法论 — 系统化构建生产级 MCP 工具，让 AI 助手连接外部能力
- **receiving-code-review**: 收到代码审查反馈后、实施建议之前使用，尤其当反馈不明确或技术上有疑问时——需要技术严谨性和验证，而非敷衍附和或盲目执行
- **requesting-code-review**: 完成任务、实现重要功能或合并前使用，用于验证工作成果是否符合要求
- **subagent-driven-development**: 当在当前会话中执行包含独立任务的实现计划时使用
- **systematic-debugging**: 遇到任何 bug、测试失败或异常行为时使用，在提出修复方案之前执行
- **test-driven-development**: 在实现任何功能或修复 bug 时使用，在编写实现代码之前
- **using-git-worktrees**: 当需要开始与当前工作区隔离的功能开发，或在执行实现计划之前使用——通过原生工具或 git worktree 回退机制确保隔离工作区存在
- **using-superpowers**: 在开始任何对话时使用——确立如何查找和使用技能，要求在任何响应（包括澄清性问题）之前调用 Skill 工具
- **verification-before-completion**: 在宣称工作完成、已修复或测试通过之前使用，在提交或创建 PR 之前——必须运行验证命令并确认输出后才能声称成功；始终用证据支撑断言
- **workflow-runner**: 在 Claude Code / OpenClaw / Cursor 中直接运行 agency-orchestrator YAML 工作流——无需 API key，使用当前会话的 LLM 作为执行引擎。当用户提供 .yaml 工作流文件或要求多角色协作完成任务时触发。
- **writing-plans**: 当你有规格说明或需求用于多步骤任务时使用，在动手写代码之前
- **writing-skills**: 当创建新技能、编辑现有技能或在部署前验证技能是否有效时使用

## 如何使用

当任务匹配某个 skill 时，使用 `Skill` 工具加载对应 skill 并严格遵循其流程。绝不要用 Read 工具读取 SKILL.md 文件。

如果你认为哪怕只有 1% 的可能性某个 skill 适用于你正在做的事情，你必须调用该 skill 检查。
<!-- superpowers-zh:end -->
