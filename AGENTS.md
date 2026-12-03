<!--
姓名：杨庆鸿
学号：24002120509
时间：创建日期 2026-11-30，最后修改日期 2026-12-03
大模型：DeepSeek-V4.1-Flash
-->

# 统一阅览 Web 平台项目约定（最终版）

## 0. 适用阶段与范围

- 本约定适用于“可统一阅览的 Web 平台”第一阶段。
- 本阶段以页面、接口、数据库、统一响应和记录文件为主。
- 登录与基于角色的接口鉴权已启用；多 Agent 自动诊断、自动修复执行、复杂权限体系与生产级鉴权仍属二期，表结构和接口文档需预留必要扩展字段，避免二期返工。
- 本约定作为后续开发、联调和验收的执行基线。

## 1. 项目结构与技术栈

### 1.1 前端

- 目录：`frontend/`
- 技术：原生 HTML、CSS、JavaScript。
- **禁止使用任何第三方库、框架、CDN 链接。**
- 子目录：
  - `frontend/css/`
  - `frontend/js/`
  - `frontend/fonts/`：存放本地 iconfont 图标文件（如有）
  - `frontend/images/`
- 字体/图标必须本地化，并确认可商用；不得引用 CDN。
- 空目录放入 `.keep`，保证版本管理可跟踪。

### 1.2 后端

- 目录：`backend/`
- 技术：Node.js + Express，RESTful + MVC 风格。
- 所有接口以 `/api/` 为前缀。
- 端口固定为 `8509`。
- 使用 `express.static` 托管 `frontend/` 目录。
- 后端跨域按第 6 节的白名单执行。
- 路由分层与鉴权要求（均挂载于 `/api`）：
  - `/api/auth/*`：注册、登录、退出、个人资料、改密；除注册与登录外均需登录。
  - `/api/admin/*`：告警 / 故障 / 变更后台 CRUD，需 `yan_admin` 角色，非管理员返回 HTTP 403。
  - `/api/stats/dashboard`：仪表盘统计，公开只读。
  - `/api/alerts/:id/correlations`：算法推荐关联，公开只读。
  - `/api/alerts/:id/ai-summary`：诊断简报 GET / POST，需登录，匿名返回 HTTP 401。
- 建议 MVC 目录：
  - `routes/`
  - `controllers/`
  - `services/`
  - `models/`
  - `middlewares/`
  - `config/`
  - `utils/`
- 数据库访问使用连接池和参数化查询，**禁止拼接 SQL**。

### 1.3 依赖安装

- 优先：`cnpm i 包名`
- cnpm 不存在、失败或超时：回退 `npm i 包名`
- 提交 `package-lock.json`，并在启动说明中记录安装命令和结果。

### 1.4 数据库

- MySQL。
- 本地开发凭据只写入 `backend/.env`，变量名：
  - `DB_USER`
  - `DB_PASSWORD`
  - `DB_HOST`
  - `DB_NAME`
- 真实密码不得出现在代码、文档、AGENTS.md 或前端中。
- `.env` 必须加入 `.gitignore`。
- 提交 `backend/.env.example`，只写变量名和占位值，不写真实密码。
- 代码只通过 `process.env` 读取配置；启动时校验必需变量是否存在。
- 大模型 API Key 等敏感配置同样放 `.env`，不得进入前端。
- 本地开发使用弱密码仅限开发机，不作为生产配置。
- 根据后端需要自行建立和修改数据库表；每张表建立后，插入**至少 8 条**有真实业务意义的测试数据。
- 测试数据使用虚构但业务合理的**电信研发运维数据**，不使用真实个人信息。
- 涉及外键时，按主表到从表顺序插入，关联数据必须满足外键约束。

## 2. 命名与注释

### 2.1 命名范围

以下命名一律以 `yan_` 开头：

- 数据库表名
- 数据库字段名
- 索引名
- 约束名
- CSS 类名
- JavaScript 变量名
- JavaScript 函数名

API 请求/响应 JSON 字段**不加** `yan_` 前缀，避免前端字段可读性下降；如与数据库字段存在映射关系，在 `yan_interface.md` 中注明。

HTML 自定义 `id` 建议同样以 `yan_` 开头，以保持一致；非强制。

### 2.2 文件头注释

需要加文件头注释的文件类型：

- `.html`
- `.css`
- `.js`
- `.sql`
- `.md`

不需要加文件头注释的文件类型：

- `.json`
- `.env`
- `.gitignore`
- 图片、字体等二进制资源

文件头注释块包含：

- 姓名：杨庆鸿
- 学号：24002120509
- 时间：创建日期 + 最后修改日期，格式 `yyyy-mm-dd`
- 大模型：最后修改该文件时使用的大模型名称

完整提示词仍只在 `yangqinghong_prompt.md` 中记录，不要求在文件头重复。

## 3. 记录文件规则

所有记录文件**一律追加写入，禁止覆盖已有内容**。

### 3.1 yangqinghong_prompt.md

- 位置：项目根目录。
- 每次向 AI 发出开发指令后追加记录。
- 记录内容：
  - 时间，格式 `YYYY-MM-DD HH:mm:ss`
  - 提示词全文，用代码块包裹
  - 大模型名称
- 不得记录密码、API Key 等敏感信息。
- 由执行该次开发指令的一方负责追加。

### 3.2 backend/yan_interface.md

每次创建或修改接口后追加：

- 接口路径
- HTTP 方法
- 请求参数（含示例）
- 响应格式（含 JSON 示例）
- 修改时间

修改时间格式 `YYYY-MM-DD HH:mm:ss`。

### 3.3 backend/yan_database.md

每次建表、改表或插入数据后，按执行顺序追加对应 SQL。必须包含：

- `CREATE DATABASE` / `USE`
- `DROP TABLE IF EXISTS`
- `CREATE TABLE`
- 索引、外键
- 测试数据 `INSERT`
- 字符集统一 `utf8mb4`

并满足：

- 按外键依赖顺序排列。
- 要求仅凭此文件即可在新机器上完整重建数据库。
- 不得记录真实密码。

## 4. 统一 JSON 响应格式

响应体统一为：

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

约定：

- `code = 0` 表示成功，非 `0` 表示失败。
- 失败时 `data` 为 `null`。
- HTTP 状态码保持语义化，不统一写死 `200`。
- 列表数据统一返回：`list`、`total`、`page`、`pageSize`。
- 前端必须同时处理 `code` 和 HTTP 状态码。
- 建议保留健康检查接口 `/api/health`，用于确认 `8509` 端口和数据库连接状态。

## 5. 前端约定

- 服务器返回的数据和错误信息输出到浏览器控制台：
  - 正常数据用 `console.log`
  - 错误用 `console.error`
- 控制台只输出脱敏后的数据和错误，不打印密码、Token、完整敏感字段。
- 页面必须有用户可见的错误提示，不能只依赖控制台。
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口。
  - 文件名包含 `detail` 的页面除外，通过列表进入，不加入口，避免死链和重复入口。
- `index.html` 入口按模块分组。
- 前端请求统一封装为 `yan_request` 一类函数，使用相对路径 `/api/...`，不要硬编码 `http://localhost:8509`。

## 6. 跨域与安全边界

- 登录凭据已启用，鉴权使用 `Authorization: Bearer <token>`，不使用 Cookie 凭据。
- 启用 Authorization 后禁止使用 `Access-Control-Allow-Origin: *`。
- 开发环境 CORS 白名单：`http://localhost:8509`、`http://127.0.0.1:8509`，可通过环境变量 `CORS_ORIGINS`（逗号分隔）覆盖。
- 生产环境使用明确的 Origin 白名单。
- `.env` 只存本地，提交 `.env.example`。
- 所有凭据和大模型 Key 只通过 `process.env` 读取。
- 启动时校验必需环境变量。
- 数据库弱密码仅限本地开发。
- 接口文档和错误响应不得泄露数据库连接信息、堆栈中的敏感路径和密钥。

## 7. AGENTS.md 约定

- 最终约定可落到 `AGENTS.md`。
- `AGENTS.md` 中只写变量名和规则，不写真实密码、API Key。
- 真实凭据只存在于 `backend/.env`。

## 8. 数据库表设计预留

- 登录已启用：注册账号固定为只读角色 `yan_viewer`，忽略客户端传入的 `role`。
- 后台接口 `/api/admin/*` 仅 `yan_admin` 可访问，非管理员返回 HTTP 403。
- 告警诊断简报 `/api/alerts/:id/ai-summary`（GET / POST）需登录，匿名返回 HTTP 401。
- 表设计和接口文档中预留用户、角色、审计相关字段或扩展点，避免二期细化权限时大改。
- 审计字段可包括创建人、创建时间、修改人、修改时间等，具体按业务需要落地。

## 9. 界面风格规范

- 本项目界面统一遵循 **Apple Liquid Glass（暗色）** 设计规范，原始规范文件位于 `E:\webwork\UI_STYLE_GUIDE.md`，项目内副本见 `docs/UI_STYLE_GUIDE.md`。
- 该规范替代早期「暗色科技风 · 玻璃拟态」方向：禁止彩色发光、禁止渐变文字、禁止多色相光晕。
- 全局设计 Token（色彩、玻璃材质、圆角、字体栈、动效曲线）统一维护在 `frontend/css/yan_theme.css`，页面样式只做局部扩展，不重复定义 Token。
- 玻璃材质须同时具备：大模糊 + 折射亮环（`::before` 遮罩描边）+ 镜面高光（`::after` 径向渐变）+ 中性阴影（不得使用彩色 `box-shadow`）。
- 强调色仅使用系统蓝 `#0A84FF`，单屏出现不超过 2 处；语义色仅用于状态指示。
- 字体栈以 `-apple-system` / SF Pro 开头，中文回退 `PingFang SC`；间距遵循 8pt 栅格。
- 动效使用规范定义的 `--ease-sheet` / `--ease-std` / `--ease-out` / `--ease-in`，并支持 `prefers-reduced-motion: reduce`。
- 背景层为「纯黑壁纸 + 低饱和氛围层 + 颗粒」，用户可上传自定义图片覆盖，详见第 11 节。

## 10. 图标使用约定

- 本地图标字体来自 `icon-source/font_5257183_dzgyv5pxdp/`，`font-family` 为 `yan_`，CSS 类名形如 `yan_xxx`。
- 字体文件部署于 `frontend/fonts/`（`iconfont.css` 与 woff2/woff/ttf），样式入口为 `frontend/css/yan_icon.css`，**不得引用任何 CDN**。
- 使用时需同时带上字体族类与图标类，推荐使用项目封装：`<i class="yan-icon yan_alert"></i>`。
- 语义与实际类名的完整对应关系见 `docs/icon-semantics-map.md`，新增图标使用前先查该表，避免臆造类名。
- 图标颜色继承所在文字层级；仅状态标识使用语义色（`is-success` / `is-danger` / `is-warning` / `is-info` / `is-accent`），不得使用彩色外发光。
- 尺寸分级：正文级 17px（`.yan-icon`）、脚注级 13px（`.yan-icon.is-sm`）、标题级 22px（`.yan-icon.is-lg`）。
- 图标按钮统一使用 `.yan-icon-btn`（44×44 触控目标），圆形容器用 `.yan-icon-circle`，行内操作用 `.yan-icon-action`。
- 图标库未提供左箭头与左右分页箭头时，用 `yan_arrowup` / `yan_pagination` 配合 `is-back` / `is-page-prev` / `is-page-next` 旋转实现。
- 不得使用 emoji 代替图标。

## 11. 用户自定义背景图

- 背景图属于用户个人资源，**必须跟用户走**：服务端按 `yan_user_id` 隔离存储，不依赖浏览器本地缓存。
- 存储目录：`backend/uploads/background/{yan_user_id}/`，文件名由服务端生成（`yan_bg_{用户ID}_{时间戳}_{随机串}.{扩展名}`），不使用用户提交的原始文件名，避免路径穿越。
- 数据库记录表：`yan_user_backgrounds`，字段、表名、索引名、约束名一律以 `yan_` 开头，含审计字段。
- 上传约束：仅允许 `image/jpeg`、`image/png`、`image/webp`、`image/gif`；单文件不超过 8MB；一次仅接受一个文件。
- 同一用户同时只有一个启用背景（`yan_is_active = 1`），新上传自动将原记录置为历史；删除时同步清理数据库记录与磁盘文件。
- 静态托管路径：`/uploads`，仅用于回显用户已上传的图片。
- 通过 `Authorization: Bearer <token>` 识别用户（见 `backend/middlewares/yan_user_context.js`）；`X-Yan-User-Id` 仅保留给后端背景图接口兼容读取，前端不再自动回退匿名身份。
- `backend/uploads/` 目录加入 `.gitignore`，上传文件为运行时产物，不进入版本库。
- 自定义背景生效时，玻璃材质须降低饱和提升并提高不透明度（`body.yan-has-custom-bg`），保证正文对比度不低于 4.5:1。

## 12. 安全基线

- 令牌仅在服务端保存哈希摘要，不保存明文。
- 注册接口忽略客户端传入的 `role`，新账号固定为 `yan_viewer`。
- CORS 使用 Origin 白名单，禁止 `Access-Control-Allow-Origin: *`。
- 令牌有效期 7 天；退出与改密会吊销服务端会话。
- `.env` 中的数据库凭据与 LLM Key 只通过 `process.env` 读取，不进入前端与文档。

## 13. 最终确认

以上为按高优先级修订后的最终版项目约定，并补充第 9 节界面风格规范、第 10 节图标使用约定、第 11 节自定义背景图约定与第 12 节安全基线。
