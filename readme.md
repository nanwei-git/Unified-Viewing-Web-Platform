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
│   ├── index.html             # 首页导航（Canvas 粒子背景动画 + 个性化设置）
│   ├── yan_document_list.html # 文档列表
│   ├── yan_document_detail.html # 文档详情
│   ├── yan_category_list.html # 分类目录
│   ├── yan_health.html        # 健康检查
│   ├── css/
│   │   ├── yan_theme.css      # Liquid Glass 主题层（Token、材质、排版）
│   │   ├── yan_icon.css       # 本地图标字体样式层
│   │   ├── yan_index.css      # 首页样式
│   │   └── yan_document.css   # 列表/详情/分类页样式
│   ├── js/
│   │   ├── yan_request.js     # 请求封装（yan_request）
│   │   ├── yan_theme.js       # 用户身份与自定义背景
│   │   ├── yan_index.js       # 首页逻辑
│   │   └── yan_canvas.js      # Canvas 粒子背景动画
│   ├── fonts/                 # 本地图标字体（iconfont，font-family: yan_）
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
    ├── uploads/background/    # 用户自定义背景图（按用户ID隔离，git 忽略）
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
| `/api/users` | GET | 可选用户列表（第一阶段用于选择当前用户） |
| `/api/user/background` | GET / POST / DELETE | 查询、上传、删除当前用户的自定义背景 |

统一响应格式：

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

`code = 0` 表示成功，非 `0` 表示失败，失败时 `data` 为 `null`；列表接口的 `data` 统一包含 `list`、`total`、`page`、`pageSize`。完整说明见 `backend/yan_interface.md`。

## 界面风格与个性化背景

界面遵循 **Apple Liquid Glass（暗色）** 设计规范：纯黑壁纸底、低饱和氛围层、液态玻璃材质（大模糊 + 折射亮环 + 镜面高光 + 发丝边）、单一 iOS 蓝强调色 `#0A84FF`、8pt 间距栅格与弹簧动效。全局 Token 集中在 `frontend/css/yan_theme.css`。

首页「个性化设置」面板支持上传自定义背景图：

- **跟用户走**：背景图保存在服务端并绑定 `yan_user_id`，存储路径为 `backend/uploads/background/{用户ID}/`，用户之间互相隔离；换设备使用同一用户身份后背景依然跟随。
- 支持 JPG / PNG / WEBP / GIF，单文件不超过 8MB，服务端重命名存储以避免路径穿越。
- 新上传的背景会自动将原有记录置为历史，移除时同步清理数据库记录与磁盘文件。
- 第一阶段不启用登录，通过请求头 `X-Yan-User-Id` 识别用户；二期接入鉴权后改用 `Authorization` 头。

## 图标体系

图标使用本地 iconfont（`图标库/font_5257183_dzgyv5pxdp/`，项目 5257183），`font-family` 为 `yan_`，共 43 个图标，字体文件部署于 `frontend/fonts/`，样式入口 `frontend/css/yan_icon.css`，不引用 CDN。

```html
<!-- 推荐使用项目封装 -->
<i class="yan-icon yan_alert"></i>
<i class="yan-icon is-accent yan_refresh"></i>
<i class="yan-icon-circle is-danger yan_critical-role"></i>
```

尺寸分级 17px（正文）/ 13px（脚注）/ 22px（标题）；图标按钮统一 44×44 触控目标。语义与实际类名的对应关系见 `docs/图标语义映射表.md`。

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
