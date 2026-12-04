<!--
  姓名：杨庆鸿
  学号：24002120509
  时间：创建日期 2026-11-30，最后修改日期 2026-12-03
  大模型：DeepSeek-V4.1-Flash
-->

# 统一阅览 Web 平台

> 姓名：**杨庆鸿** &nbsp;|&nbsp; 学号：**24002120509**
> 项目名称：统一阅览 Web 平台 &nbsp;|&nbsp; 项目类别：电信研发运维统一阅览与智能诊断平台

面向电信研发运维场景的统一阅览与智能诊断支撑平台。第一阶段在原有文档查阅能力之上，扩展告警中心、故障事件、变更记录、Agent 管理、诊断会话、知识库、服务拓扑、全局搜索与系统设置，统一使用侧边栏 + 顶栏 + 内容区 + 状态栏外壳，并加入账号登录与角色鉴权、管理员后台 CRUD、基于大模型的告警诊断简报，覆盖 23 个页面、数据库表、REST 接口、统一响应格式与记录文件。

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
├── AGENTS.md                   # 项目约定（开发基线）
├── readme.md                   # 本文件
├── yangqinghong_prompt.md      # 开发指令记录（追加写入）
├── start-platform.bat          # Windows 一键启动脚本
├── docs/
│   ├── UI_STYLE_GUIDE.md       # Apple Liquid Glass（暗色）设计规范
│   ├── icon-semantics-map.md   # 本地 iconfont 语义与类名对照
│   ├── input-materials/
│   │   ├── schema-and-page-skeleton.txt # 第一阶段表结构与页面骨架输入
│   │   ├── icon-doc.txt         # 图标语义原始输入
│   │   └── project-conventions-prompt.txt # 项目约定原始输入
│   └── deepseek_sql/           # DeepSeek 版 SQL 参考片段（已并入 backend/yan_database.md）
├── .gitignore
├── frontend/                   # 前端静态资源（由 express.static 托管）
│   ├── index.html              # 平台总览
│   ├── yan_login.html          # 登录
│   ├── yan_register.html       # 注册
│   ├── yan_profile.html        # 个人中心
│   ├── yan_admin.html          # 后台管理（仅管理员）
│   ├── yan_search.html         # 全局搜索
│   ├── yan_alert_list.html     # 告警中心
│   ├── yan_alert_detail.html   # 告警详情
│   ├── yan_incident_list.html  # 故障事件
│   ├── yan_incident_detail.html
│   ├── yan_change_list.html    # 变更记录
│   ├── yan_change_detail.html
│   ├── yan_agent_list.html     # Agent 管理
│   ├── yan_session_list.html   # 诊断会话
│   ├── yan_session_detail.html
│   ├── yan_knowledge_list.html # 知识库
│   ├── yan_knowledge_detail.html
│   ├── yan_topology.html       # 服务拓扑
│   ├── yan_settings.html       # 系统设置
│   ├── yan_document_list.html  # 文档列表
│   ├── yan_document_detail.html
│   ├── yan_category_list.html
│   ├── yan_health.html
│   ├── css/
│   │   ├── yan_theme.css       # Liquid Glass 主题层（Token、材质、排版）
│   │   ├── yan_icon.css        # 本地图标字体样式层
│   │   ├── yan_shell.css       # 运维平台外壳、表格、时间线与卡片组件
│   │   └── yan_document.css    # 文档列表/详情/分类页样式
│   ├── js/
│   │   ├── yan_request.js      # 请求封装（yan_request，自动携带 Bearer 令牌）
│   │   ├── yan_theme.js        # 登录态与自定义背景
│   │   ├── yan_login.js / yan_register.js / yan_auth_common.js # 登录、注册与共用校验
│   │   ├── yan_profile.js / yan_admin.js
│   │   ├── yan_charts.js       # 原生 SVG 图表绘制
│   │   ├── yan_search.js       # 全局搜索结果渲染与分页
│   │   ├── yan_health.js       # 健康检查页状态刷新
│   │   ├── yan_shell.js        # 侧边栏、顶栏、状态栏与格式化工具
│   │   ├── yan_index.js        # 平台总览
│   │   ├── yan_alert_list.js / yan_alert_detail.js
│   │   ├── yan_incident_list.js / yan_incident_detail.js
│   │   ├── yan_change_list.js / yan_change_detail.js
│   │   ├── yan_agent_list.js
│   │   ├── yan_session_list.js / yan_session_detail.js
│   │   ├── yan_knowledge_list.js / yan_knowledge_detail.js
│   │   ├── yan_topology.js
│   │   ├── yan_settings.js
│   │   └── yan_document_list.js / yan_document_detail.js / yan_category_list.js
│   ├── fonts/                  # 本地图标字体（iconfont，font-family: yan_）
│   └── images/
└── backend/                    # 后端服务
    ├── server.js               # 服务入口（端口 8509）
    ├── app.js                  # 应用装配
    ├── routes/                 # yan_index / yan_ops / yan_document / yan_user / yan_background / yan_auth / yan_admin / yan_stats / yan_correlation / yan_ai
    ├── controllers/            # 含 yan_ops_controller.js / yan_auth_controller.js / yan_admin_controller.js
    ├── services/               # 含 yan_auth_service.js / yan_admin_service.js / yan_ai_service.js / yan_llm_client.js
    ├── models/                 # 含 yan_ops_model.js
    ├── middlewares/            # yan_user_context.js / yan_require_auth.js / yan_error_handler.js
    ├── config/                 # 数据库、环境变量、上传配置
    ├── utils/                  # 统一响应 yan_response.js
    ├── uploads/background/     # 用户自定义背景图（按用户ID隔离，git 忽略）
    ├── yan_interface.md        # 接口文档（追加写入）
    ├── yan_database.md         # 数据库脚本（追加写入）
    └── yan_schema.sql          # 建库建表与测试数据脚本
```

> 历史开发指令中引用的三份 txt 输入文档现统一归档于 `docs/input-materials/`，提示词记录中的原始路径保持不变。

## 快速开始

**Windows 一键启动（推荐）**：双击项目根目录的 `start-platform.bat`。脚本会自动检查 Node.js 与依赖、在独立窗口启动后端服务，并在服务就绪后打开 <http://localhost:8509/index.html>；若 8509 端口已有服务，则只打开浏览器，不会重复启动。使用期间保持标题为 `Yan Platform Server` 的窗口打开，关闭该窗口即停止服务。

以下为手动启动步骤：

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

脚本包含建库、建表、索引、外键与每张业务表至少 8 条测试数据，执行后可通过 `backend/yan_database.md` 中的 SQL 在新机器上完整重建数据库。其中 `yan_auth_session` 与 `yan_alert_ai_summary` 为运行时表，不写演示种子，避免假令牌与假简报污染；其余业务表满足每表至少 8 条。

### 4. 启动服务

```bash
cd backend
node server.js     # 或 npm start
```

访问 <http://localhost:8509/index.html>。

## 账号与登录

- 演示管理员：`yan_zhangwei` / `Yan@123456`，角色 `yan_admin`，可进入后台管理。
- 演示只读账号：`yan_chenjing` / `Yan@123456`，角色 `yan_viewer`，仅可浏览与检索。
- 口令为虚构演示数据，仅用于本地开发，不作为生产配置。
- 登录成功后由服务端签发令牌，有效期 7 天；前端统一通过 `Authorization: Bearer <token>` 携带，不使用 Cookie 凭据。
- 新注册账号固定为只读角色 `yan_viewer`；后台接口 `/api/admin/*` 仅 `yan_admin` 可访问，非管理员返回 HTTP 403。
- 告警诊断简报接口 `GET/POST /api/alerts/{id}/ai-summary` 需登录，匿名访问返回 HTTP 401。
- 退出登录会吊销服务端会话；个人中心支持查看与修改资料、修改密码。

## LLM 配置

在 `backend/.env` 中配置以下变量（变量名同时记录在 `.env.example`）：

```dotenv
LLM_API_KEY=your_llm_api_key
LLM_BASE_URL=https://api.deepseek.com
LLM_MODEL=deepseek-chat
LLM_TIMEOUT_MS=30000
```

- 未配置 `LLM_API_KEY` 时，智能诊断接口返回 HTTP 503，不影响服务启动与其他功能。
- `.env` 已被 `.gitignore` 排除，真实 API Key 不进入版本库，也不会下发给前端。

## 跨域与安全边界

- CORS 仅允许 `http://localhost:8509` 与 `http://127.0.0.1:8509`，可通过环境变量 `CORS_ORIGINS`（逗号分隔）覆盖。
- 已启用 `Authorization` 头，禁止使用 `Access-Control-Allow-Origin: *`，也不使用 Cookie 凭据。
- 生产环境应改为明确的 Origin 白名单。
- 服务端只保存令牌的哈希摘要；注册接口忽略客户端传入的 `role`，避免提权。

## 页面清单

| 页面 | 文件 | 说明 |
| --- | --- | --- |
| 平台总览 | `index.html` | 4 张指标卡 + 近 7 天告警趋势与级别分布原生 SVG 图表 + 最近告警 / 活跃故障 / 最近变更 / 快速入口 |
| 登录 | `yan_login.html` | 账号密码登录、令牌保持，未登录访问受限接口返回 401 |
| 注册 | `yan_register.html` | 独立注册页，账号固定为只读角色 `yan_viewer`，注册成功后自动登录 |
| 个人中心 | `yan_profile.html` | 资料查看与修改、改密、退出 |
| 后台管理 | `yan_admin.html` | 告警 / 故障 / 变更的搜索、分页与增删改，仅管理员 |
| 全局搜索 | `yan_search.html` | 跨告警 / 故障 / 变更 / 知识 / 文档聚合搜索与分页 |
| 告警中心 | `yan_alert_list.html` | 级别、状态、时间范围筛选 + 分页表格 + 导出当前页 |
| 告警详情 | `yan_alert_detail.html` | 告警信息、指纹、日志与指标引用、关联故障与变更 |
| 故障事件 | `yan_incident_list.html` | 故障筛选与列表，关联告警数可跳转告警中心 |
| 故障诊断详情 | `yan_incident_detail.html` | 故障信息、诊断会话、关联告警 / 变更 / 知识 |
| 变更记录 | `yan_change_list.html` | 环境、风险、状态筛选 + 发布与回滚记录 |
| 变更详情 | `yan_change_detail.html` | 变更信息、影响节点与依赖、关联异常、折叠回滚方案 |
| Agent 管理 | `yan_agent_list.html` | 卡片网格，查看配置与跳转会话 |
| 诊断会话 | `yan_session_list.html` | 会话筛选、耗时与 Token 统计 |
| 会话详情 | `yan_session_detail.html` | 会话概要与按时间升序的消息时间线 |
| 知识库 | `yan_knowledge_list.html` | 分类筛选 + 知识卡片 |
| 知识条目详情 | `yan_knowledge_detail.html` | 正文纯文本渲染 + 关联故障 |
| 服务拓扑 | `yan_topology.html` | 环境 / 节点类型筛选，分组列表与依赖文本 |
| 系统设置 | `yan_settings.html` | 平台参数、本地偏好、用户身份与自定义背景 |
| 文档模块 | `yan_document_list.html` 等 | 文档列表、文档详情、分类目录与健康检查，均使用统一外壳 |

## 接口一览

| 接口路径 | 方法 | 说明 |
| --- | --- | --- |
| `/api/health` | GET | 服务与数据库健康检查 |
| `/api/overview` | GET | 平台总览指标卡与最近动态 |
| `/api/nav/summary` | GET | 侧边栏与顶栏角标汇总 |
| `/api/auth/register` | POST | 注册（固定只读角色 `yan_viewer`，忽略客户端 `role`） |
| `/api/auth/login` | POST | 登录并签发令牌（有效期 7 天） |
| `/api/auth/logout` | POST | 退出并吊销当前令牌 |
| `/api/auth/profile` | GET / PUT | 查看 / 修改个人资料 |
| `/api/auth/password` | PUT | 修改密码 |
| `/api/stats/dashboard` | GET | 仪表盘统计（近 7 天告警趋势、级别分布等） |
| `/api/search` | GET | 跨告警 / 故障 / 变更 / 知识 / 文档的全局搜索，支持 `keyword`、`page`、`pageSize` |
| `/api/alerts` | GET | 告警列表，支持分页、关键字、级别、状态、时间范围、`incidentId` |
| `/api/alerts/{id}` | GET | 告警详情（证据引用、关联故障与变更） |
| `/api/alerts/{id}/correlations` | GET | 算法推荐的关联变更与故障评分 |
| `/api/alerts/{id}/ai-summary` | GET / POST | 诊断简报查询 / 生成（需登录） |
| `/api/incidents` | GET | 故障列表，支持分页、关键字、级别、状态、时间范围 |
| `/api/incidents/{id}` | GET | 故障详情（会话、告警、变更、知识关联） |
| `/api/changes` | GET | 变更列表，支持分页、关键字、环境、风险、状态 |
| `/api/changes/{id}` | GET | 变更详情（影响节点、依赖、关联异常） |
| `/api/agents` | GET | Agent 卡片列表，可按状态过滤 |
| `/api/sessions` | GET | 会话列表，支持分页、关键字、状态、`agentId`、`incidentId` |
| `/api/sessions/{id}` | GET | 会话详情与消息时间线 |
| `/api/knowledge` | GET | 知识库列表，支持分页、关键字、分类、状态 |
| `/api/knowledge/{id}` | GET | 知识条目详情与关联故障 |
| `/api/topology` | GET | 服务节点与依赖，支持环境、节点类型过滤 |
| `/api/settings` | GET | 平台参数与数据库连接状态 |
| `/api/documents` | GET | 文档列表，支持 `page`、`pageSize`、`keyword`、`categoryId` |
| `/api/documents/{id}` | GET | 文档详情 |
| `/api/categories` | GET | 分类列表 |
| `/api/users` | GET | 用户列表（演示/兼容，不再用于前端身份回退） |
| `/api/user/background` | GET / POST / DELETE | 查询、上传、删除当前用户的自定义背景 |
| `/api/admin/alerts` \| `incidents` \| `changes` | GET / POST / PUT / DELETE | 后台告警 / 故障 / 变更 CRUD（需 `yan_admin`，非管理员 HTTP 403） |

统一响应格式：

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

`code = 0` 表示成功，非 `0` 表示失败，失败时 `data` 为 `null`；列表接口的 `data` 统一包含 `list`、`total`、`page`、`pageSize`。完整说明见 `backend/yan_interface.md`。

## 界面风格与个性化背景

界面遵循 **Apple Liquid Glass（暗色）** 设计规范：纯黑壁纸底、低饱和氛围层、液态玻璃材质（大模糊 + 折射亮环 + 镜面高光 + 发丝边）、单一 iOS 蓝强调色 `#0A84FF`、8pt 间距栅格与弹簧动效。全局 Token 集中在 `frontend/css/yan_theme.css`，运维页面共用 `frontend/css/yan_shell.css` 的固定侧边栏 + 顶栏 + 内容区 + 状态栏外壳。

系统设置页的「个性化设置」面板支持上传自定义背景图：

- **跟用户走**：背景图保存在服务端并绑定 `yan_user_id`，存储路径为 `backend/uploads/background/{用户ID}/`，用户之间互相隔离；换设备使用同一用户身份后背景依然跟随。
- 支持 JPG / PNG / WEBP / GIF，单文件不超过 8MB，服务端重命名存储以避免路径穿越。
- 新上传的背景会自动将原有记录置为历史，移除时同步清理数据库记录与磁盘文件。
- 登录已启用，前端通过 `Authorization: Bearer <token>` 识别用户；`X-Yan-User-Id` 仅由后端背景图接口兼容读取，前端不再自动回退匿名身份。

## 图标体系

图标使用本地 iconfont（`icon-source/font_5257183_dzgyv5pxdp/`，项目 5257183），`font-family` 为 `yan_`，共 43 个图标，字体文件部署于 `frontend/fonts/`，样式入口 `frontend/css/yan_icon.css`，不引用 CDN。

```html
<!-- 推荐使用项目封装 -->
<i class="yan-icon yan_alert"></i>
<i class="yan-icon is-accent yan_refresh"></i>
<i class="yan-icon-circle is-danger yan_critical-role"></i>
```

尺寸分级 17px（正文）/ 13px（脚注）/ 22px（标题）；图标按钮统一 44×44 触控目标。语义与实际类名的对应关系见 `docs/icon-semantics-map.md`。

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
