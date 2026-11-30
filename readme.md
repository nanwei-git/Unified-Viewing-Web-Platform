<!--
  姓名：杨庆鸿
  学号：24002120509
  时间：创建日期 2026-11-30，最后修改日期 2026-11-30
  大模型：Space Bunny
-->

# 统一阅览 Web 平台

> 姓名：**杨庆鸿** &nbsp;|&nbsp; 学号：**24002120509**
> 项目名称：统一阅览 Web 平台 &nbsp;|&nbsp; 项目类别：电信研发运维文档平台

面向电信研发运维场景的文档统一查阅门户，第一阶段覆盖页面、接口、数据库、统一响应格式与记录文件。

## 技术栈

| 层次 | 技术选型 |
| --- | --- |
| 前端 | 原生 HTML / CSS / JavaScript（无任何第三方库、框架、CDN 链接） |
| 后端 | Node.js + Express，RESTful + MVC 风格 |
| 数据库 | MySQL 8.x，连接池 + 参数化查询 |
| 服务端口 | 8509，接口统一前缀 `/api/` |

## 目录结构

```text
.
├── AGENTS.md                  # 项目约定（开发基线）
├── readme.md                  # 本文件
├── yangqinghong_prompt.md     # 开发指令记录（追加写入）
├── .gitignore
├── frontend/                  # 前端静态资源（由 express.static 托管）
│   ├── index.html             # 首页导航（Canvas 粒子背景动画）
│   ├── yan_document_list.html # 文档列表
│   ├── yan_document_detail.html # 文档详情
│   ├── yan_category_list.html # 分类目录
│   ├── yan_health.html        # 健康检查
│   ├── css/
│   ├── js/
│   ├── fonts/
│   └── images/
└── backend/                   # 后端服务
    ├── server.js              # 服务入口（端口 8509）
    ├── app.js                 # 应用装配
    ├── routes/
    ├── controllers/
    ├── services/
    ├── models/
    ├── middlewares/
    ├── config/
    ├── utils/
    ├── yan_interface.md       # 接口文档（追加写入）
    ├── yan_database.md        # 数据库脚本（追加写入）
    └── yan_schema.sql         # 建库建表与测试数据脚本
```

## 快速开始

### 1. 安装依赖

```bash
cd backend
cnpm i          # 优先使用 cnpm
# cnpm 不存在、失败或超时则回退：
npm i
```

### 2. 配置环境变量

复制 `backend/.env.example` 为 `backend/.env` 并填写本地数据库凭据：

```dotenv
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_HOST=127.0.0.1
DB_NAME=yan_unified_view_platform
```

> 真实凭据仅存放于 `backend/.env`，该文件已被 `.gitignore` 排除，不会进入版本库。

### 3. 初始化数据库

```bash
cd backend
mysql -uroot -p -h 127.0.0.1 --default-character-set=utf8mb4 < yan_schema.sql
```

脚本包含建库、建表、索引、外键与每张表至少 8 条测试数据，执行后可通过 `backend/yan_database.md` 中的 SQL 在新机器上完整重建数据库。

### 4. 启动服务

```bash
cd backend
node server.js     # 或 npm start
```

访问 <http://localhost:8509/index.html>。

## 接口一览

| 接口路径 | 方法 | 说明 |
| --- | --- | --- |
| `/api/health` | GET | 服务与数据库健康检查 |
| `/api/documents` | GET | 文档列表，支持 `page`、`pageSize`、`keyword`、`categoryId` |
| `/api/documents/{id}` | GET | 文档详情 |
| `/api/categories` | GET | 分类列表 |

统一响应格式：

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

`code = 0` 表示成功，非 `0` 表示失败，失败时 `data` 为 `null`；列表接口的 `data` 统一包含 `list`、`total`、`page`、`pageSize`。完整说明见 `backend/yan_interface.md`。

## 命名与注释约定

- 数据库表名、字段名、索引名、约束名，以及 CSS 类名、JS 变量名、JS 函数名，一律以 `yan_` 开头。
- API 请求/响应 JSON 字段不加 `yan_` 前缀，与数据库字段的映射关系在 `backend/yan_interface.md` 中注明。
- `.html`、`.css`、`.js`、`.sql`、`.md` 文件头部包含注释块：姓名、学号、创建与最后修改日期、大模型名称。

## 记录文件

| 文件 | 记录时机 | 内容 |
| --- | --- | --- |
| `yangqinghong_prompt.md` | 每次发出开发指令后 | 时间、提示词全文、大模型名称 |
| `backend/yan_interface.md` | 每次创建或修改接口后 | 接口路径、方法、请求参数、响应格式、修改时间 |
| `backend/yan_database.md` | 每次建表、改表或插入数据后 | 按执行顺序追加的 SQL |

记录文件一律追加写入，禁止覆盖已有内容。

## 作者信息

- 姓名：杨庆鸿
- 学号：24002120509
