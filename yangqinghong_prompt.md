<!--
姓名：杨庆鸿
学号：24002120509
时间：创建日期 2026-11-30，最后修改日期 2026-12-04
大模型：DeepSeek-V4.1-Flash
-->

# 开发提示词记录

本文件用于记录每次向 AI 发出的开发指令，一律追加写入，禁止覆盖已有内容。

---

## 记录 1

- 时间：2026-11-30 15:51:19
- 大模型名称：Space Bunny
- 提示词全文：

```text
在当前项目根目录创建 AGENTS.md，写入以下规则。

统一阅览 Web 平台项目约定（最终版）
0. 适用阶段与范围
本约定适用于“可统一阅览的 Web 平台”第一阶段。

本阶段以页面、接口、数据库、统一响应和记录文件为主。

多 Agent 智能诊断、自动修复执行、复杂权限体系、生产级鉴权不在本阶段实现，但表结构和接口文档需预留必要扩展字段，避免二期返工。

本约定作为后续开发、联调和验收的执行基线。

1. 项目结构与技术栈
1.1 前端
目录：frontend/

技术：原生 HTML、CSS、JavaScript。

禁止使用任何第三方库、框架、CDN 链接。

子目录：

frontend/css/

frontend/js/

frontend/fonts/：存放本地 iconfont 图标文件（如有）

frontend/images/

字体/图标必须本地化，并确认可商用；不得引用 CDN。

空目录放入 .keep，保证版本管理可跟踪。

1.2 后端
目录：backend/

技术：Node.js + Express，RESTful + MVC 风格。

所有接口以 /api/ 为前缀。

端口固定为 8509。

使用 express.static 托管 frontend/ 目录。

后端按开发环境允许跨域，具体规则见第 6 节。

建议 MVC 目录：

routes/

controllers/

services/

models/

middlewares/

config/

utils/

数据库访问使用连接池和参数化查询，禁止拼接 SQL。

1.3 依赖安装
优先：cnpm i 包名

cnpm 不存在、失败或超时：回退 npm i 包名

提交 package-lock.json，并在启动说明中记录安装命令和结果。

1.4 数据库
MySQL。

本地开发凭据只写入 backend/.env，变量名：

DB_USER

DB_PASSWORD

DB_HOST

DB_NAME

真实密码不得出现在代码、文档、AGENTS.md 或前端中。

.env 必须加入 .gitignore。

提交 backend/.env.example，只写变量名和占位值，不写真实密码。

代码只通过 process.env 读取配置；启动时校验必需变量是否存在。

大模型 API Key 等敏感配置同样放 .env，不得进入前端。

本地开发使用弱密码仅限开发机，不作为生产配置。

根据后端需要自行建立和修改数据库表；每张表建立后，插入至少 8 条有真实业务意义的测试数据。

测试数据使用虚构但业务合理的电信研发运维数据，不使用真实个人信息。

涉及外键时，按主表到从表顺序插入，关联数据必须满足外键约束。

2. 命名与注释
2.1 命名范围
以下命名一律以 yan_ 开头：

数据库表名

数据库字段名

索引名

约束名

CSS 类名

JavaScript 变量名

JavaScript 函数名

API 请求/响应 JSON 字段不加 yan_ 前缀，避免前端字段可读性下降；如与数据库字段存在映射关系，在 yan_interface.md 中注明。

HTML 自定义 id 建议同样以 yan_ 开头，以保持一致；非强制。

2.2 文件头注释
需要加文件头注释的文件类型：

.html

.css

.js

.sql

.md

不需要加文件头注释的文件类型：

.json

.env

.gitignore

图片、字体等二进制资源

文件头注释块包含：

姓名：杨庆鸿

学号：24002120509

时间：创建日期 + 最后修改日期，格式 yyyy-mm-dd

大模型：最后修改该文件时使用的大模型名称

完整提示词仍只在 yangqinghong_prompt.md 中记录，不要求在文件头重复。

3. 记录文件规则
所有记录文件一律追加写入，禁止覆盖已有内容。

3.1 yangqinghong_prompt.md
位置：项目根目录。

每次向 AI 发出开发指令后追加记录。

记录内容：

时间，格式 YYYY-MM-DD HH:mm:ss

提示词全文，用代码块包裹

大模型名称

不得记录密码、API Key 等敏感信息。

由执行该次开发指令的一方负责追加。

3.2 backend/yan_interface.md
每次创建或修改接口后追加：

接口路径

HTTP 方法

请求参数（含示例）

响应格式（含 JSON 示例）

修改时间

修改时间格式 YYYY-MM-DD HH:mm:ss。

3.3 backend/yan_database.md
每次建表、改表或插入数据后，按执行顺序追加对应 SQL。

必须包含：

CREATE DATABASE / USE

DROP TABLE IF EXISTS

CREATE TABLE

索引、外键

测试数据 INSERT

字符集统一 utf8mb4。

按外键依赖顺序排列。

要求仅凭此文件即可在新机器上完整重建数据库。

不得记录真实密码。

4. 统一 JSON 响应格式
响应体统一为：

json
{ "code": 0, "msg": "提示信息", "data": {...} }
约定：

code = 0 表示成功，非 0 表示失败。

失败时 data 为 null。

HTTP 状态码保持语义化，不统一写死 200。

列表数据统一返回：

list

total

page

pageSize

前端必须同时处理 code 和 HTTP 状态码。

建议保留健康检查接口 /api/health，用于确认 8509 端口和数据库连接状态。

5. 前端约定
服务器返回的数据和错误信息输出到浏览器控制台：

正常数据用 console.log

错误用 console.error

控制台只输出脱敏后的数据和错误，不打印密码、Token、完整敏感字段。

页面必须有用户可见的错误提示，不能只依赖控制台。

新建 HTML 页面后，在 frontend/index.html 中追加超链接入口。

文件名包含 detail 的页面除外，通过列表进入，不加入口，避免死链和重复入口。

index.html 入口按模块分组。

前端请求统一封装为 yan_request 一类函数，使用相对路径 /api/...，不要硬编码 http://localhost:8509。

6. 跨域与安全边界
开发环境允许所有 Origin 访问。

后续如使用登录凭据，改用 Authorization 头，不使用 Cookie 凭据；此时不得使用 Access-Control-Allow-Origin: *。

生产环境改为 Origin 白名单。

.env 只存本地，提交 .env.example。

所有凭据和大模型 Key 只通过 process.env 读取。

启动时校验必需环境变量。

数据库弱密码仅限本地开发。

接口文档和错误响应不得泄露数据库连接信息、堆栈中的敏感路径和密钥。

7. AGENTS.md 约定
最终约定可落到 AGENTS.md。

AGENTS.md 中只写变量名和规则，不写真实密码、API Key。

真实凭据只存在于 backend/.env。

8. 数据库表设计预留
当前统一阅览平台可先不做登录。

表设计和接口文档中预留用户、角色、审计相关字段或扩展点，避免二期加鉴权时大改。

审计字段可包括创建人、创建时间、修改人、修改时间等，具体按业务需要落地。

9. 最终确认
以上为按高优先级修订后的最终版项目约定。本步骤未写代码、未创建项目、未修改文件。
```

---

## 记录 2

- 时间：2026-11-30 16:01:20
- 大模型名称：Space Bunny
- 提示词全文：

```text
## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 8509，
  并以 express.static 托管 frontend/ 目录
  后端支持所有跨域访问。
- 后端依赖安装：优先 cnpm i 包名；失败或超时则使用 npm i 包名
- 数据库：MySQL （用户名root、密码：******）- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、
  DB_HOST、DB_NAME），不得出现在代码或 AGENTS.md 中；
  .env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 yan_ 开头
- 每个文件头部包含注释块：
  姓名：杨庆鸿 | 学号：24002120509|
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

- yangqinghong_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- backend/yan_interface.md：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- backend/yan_database.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
  code=0 表示成功，非 0 表示失败
## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log /
  console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外
```

---


## 记录 3

- 时间：2026-11-30 16:07:30
- 大模型名称：Space Bunny
- 提示词全文：

```text
请初始化本项目:
1、git init +.gitignore(排除 node_modules、.env)+首次提交
2、按AGENTS.md规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名**、学号*、项目名称、项目类别，所有完成的html页面的链接。有canvas背景动画。主体是页面链接导航。页面美观。
4、创建readme.md，在根目录下，包括学号、姓名。
```

---


## 记录 4

- 时间：2026-11-30 16:26:10
- 大模型名称：Space Bunny
- 提示词全文：

```text
@"E:/webwork/UI_STYLE_GUIDE.md"  这将是本项目的ui风格规范，背景要允许上传图片自定义，并为上传的自定义图片做好存储，跟用户走
```

---


## 记录 5

- 时间：2026-11-30 16:41:30
- 大模型名称：Space Bunny
- 提示词全文：

```text
@"d:/24002120509_杨庆鸿/图标库/"  这是我已经完善的图表库 @"d:/24002120509_杨庆鸿/图标文档.txt"  这是图标对应文档
```

---


## 记录 6

- 时间：2026-11-30 17:07:00
- 大模型名称：Space Bunny
- 提示词全文：

```text
@"d:/24002120509_杨庆鸿/表结构与页面骨架.txt" 根据此文件进行项目完善
```

---

## 记录 7

- 时间：2026-12-03 12:40:00
- 大模型名称：Space Bunny
- 提示词全文：

```text
帮我做好一键启动的bat文件，并测试是否能直接双击启动，注意不要乱码报错
```

---

## 记录 8

- 时间：2026-12-03 13:03:56
- 大模型名称：Space Bunny
- 提示词全文：

```text
@"D:/21598/Downloads/yan_database.md.md" @"D:/21598/Downloads/deepseek_sql_20261203_ff2140.sql" @"D:/21598/Downloads/deepseek_sql_20261203_ac8673.sql" @"D:/21598/Downloads/deepseek_sql_20261203_35dbbd.sql" @"D:/21598/Downloads/deepseek_sql_20261203_0e2676.sql" @"D:/21598/Downloads/deepseek_sql_20261203_b4d52a.sql" @"D:/21598/Downloads/deepseek_sql_20261203_2501ed.sql" @"D:/21598/Downloads/deepseek_sql_20261203_e8f03a.sql" @"D:/21598/Downloads/deepseek_sql_20261203_09281e.sql" @"D:/21598/Downloads/deepseek_sql_20261203_803b22.sql" @"D:/21598/Downloads/deepseek_sql_20261203_260136.sql" @"D:/21598/Downloads/deepseek_sql_20261203_c4e43b.sql" @"D:/21598/Downloads/deepseek_sql_20261203_9b33f7.sql" @"D:/21598/Downloads/deepseek_sql_20261203_e46be3.sql" @"D:/21598/Downloads/deepseek_sql_20261203_b62551.sql" @"D:/21598/Downloads/deepseek_sql_20261203_1a004b.sql" @"D:/21598/Downloads/deepseek_sql_20261203_837183.sql" @"D:/21598/Downloads/deepseek_sql_20261203_0a81a9.sql" @"D:/21598/Downloads/deepseek_sql_20261203_b91587.sql" @"D:/21598/Downloads/deepseek_sql_20261203_8f614e.sql" @"D:/21598/Downloads/deepseek_sql_20261203_4b2b3d.sql" @"D:/21598/Downloads/deepseek_sql_20261203_4fbdc3.sql" @"D:/21598/Downloads/deepseek_sql_20261203_631d1c.sql" @"D:/21598/Downloads/deepseek_sql_20261203_33b03b.sql" @"D:/21598/Downloads/deepseek_sql_20261203_1a9486.sql"
```

---

## 记录 9

- 时间：2026-12-03 13:08:30
- 大模型名称：Space Bunny
- 提示词全文：

```text
整理当前文件夹
```

---

## 记录 10

- 时间：2026-12-03 13:12:00
- 大模型名称：Space Bunny
- 提示词全文：

```text
三份原始输入文档也做好整理，让管理界面看起来整洁些
```

---

## 记录 11

- 时间：2026-12-03 16:27:16
- 大模型名称：DeepSeek-V4.1-Flash
- 提示词全文：

```text
先修复中文文件名和旧页面外壳等 P2 问题
```

---

---

## 记录 12

- 时间：2026-12-03 17:11:25
- 大模型名称：DeepSeek-V4.1-Flash
- 提示词全文：

```text
/spec - P0 ：登录/注册/个人中心 + token 或 session 保持 + 密码加密或图形验证码。
- P0 ：后台管理 3 个实体（告警/故障/变更或知识）的列表、搜索、分页、新增、编辑、删除 + 未登录 401 拦截。
- P0 ：仪表盘接入 ECharts 或原生图表，数据来自统计接口。
- P1 ：接入 1 项真实 LLM 能力（问答/摘要/意图识别均可），密钥放`.env` 。

🧠 LLM 应用设计：告警智能摘要与根因线索生成
定位：不是让 LLM 凭空“猜”根因，而是让它对已经被算法筛选和排序过的证据做自然语言归纳，生成运维人员可直接阅读的“诊断简报”。

输入：用户在告警详情页点击“生成诊断简报”，后端将以下结构化数据拼接为提示词：

当前告警的标题、级别、发生时间、来源系统；

算法模块筛选出的 Top 3 关联变更（含变更标题、风险等级、时间差）；

算法模块筛选出的 Top 3 关联故障（含故障标题、根因摘要、时间邻近度）；

知识库中匹配到的 Runbook 标题与摘要（基于关键词的 LIKE 查询结果）。

输出：一段结构化的 JSON，直接渲染到前端：

json
{
  "summary": "计费数据库连接池使用率在 09:12 达到 97%，同时段存在 v2.3.1 发布记录，且计费服务 P99 延迟同步升高。初步判断与连接池配置或慢 SQL 相关。",
  "possible_causes": [
    {"cause": "v2.3.1 发布引入慢 SQL", "confidence": "medium", "evidence": "变更 CHG-20261201-001 与告警时间差 42 分钟"},
    {"cause": "连接池配置不足", "confidence": "high", "evidence": "指标 db_pool_usage 达到 0.97，Runbook KB-RUNBOOK-001 有对应排查步骤"}
  ],
  "suggested_actions": [
    "确认连接池当前 active_connections 与 max_connections 比值",
    "对比 v2.3.1 发布前后的慢 SQL 日志增量"
  ],
  "human_review_required": true
}
技术选型：后端 Node.js 通过 axios 或 fetch 调用国产大模型 API（如 DeepSeek、通义千问），API Key 存放在 backend/.env 中，不暴露给前端。提示词中明确要求“所有结论必须引用提供的证据数据，不得编造未出现的信息”，并在后端对模型返回做 JSON 解析和字段校验，解析失败时降级为纯文本摘要。

与项目已有结构的衔接：新增 POST /api/alerts/:id/ai-summary 接口（写操作触发 LLM 调用，但不修改告警状态），或复用 yan_session 表，每次调用生成一条 assistant 角色的会话消息，自然融入现有的“会话/诊断”模块，不需要另建一套存储。

🧮 算法设计：告警-变更-故障的时间-拓扑关联评分算法
为什么用算法而不是纯 LLM：如果让 LLM 自己去几千条变更和故障里找关联，token 消耗大、结果不稳定、也无法在答辩时讲清楚“为什么选了这几条”。用一个确定性算法先做粗筛和排序，LLM 只对 Top N 结果做解释，既符合“No LLM in Signal Path”的工程原则，又能在报告中作为“扩展技术”详细展开。

算法逻辑（可在纯 JavaScript 中实现，无需额外依赖）：

第一步：时间邻近度评分（Time Proximity Score）
对每条与当前告警关联的变更/故障，计算其时间戳与告警触发时间的差值 Δt（单位：分钟），然后映射到 0–1 的分数。运维场景中，变更引起故障的窗口通常在数小时以内，因此采用指数衰减：

S_time = e^(−Δt/τ)

其中 τ 为衰减常数，建议取 60（分钟）。Δt=0 时分数为 1，Δt=60 时约 0.37，Δt=180 时约 0.05。参数 τ 可配置，便于演示时调整灵敏度。

第二步：拓扑关联评分（Topology Affinity Score）
利用 yan_service_dependency 和 yan_service_node 表，判断告警所在服务节点与变更/故障影响节点之间是否存在直接或间接依赖关系。

同一节点：得分 1.0；

直接依赖（一跳）：得分 0.7；

二跳依赖：得分 0.4；

无路径：得分 0。
实现方式：从告警节点出发做 BFS（广度优先搜索），记录到目标节点的最短跳数，再映射为分数。BFS 的复杂度与图规模线性相关，对于第一版的数据量完全可接受，且能在答辩时清晰讲解。

第三步：融合评分与 Top-N 筛选

S_total = w1·S_time + w2·S_topology

建议默认权重 w1=0.6, w2=0.4。对每条候选变更/故障计算 S_total，降序排序，取 Top 3 作为 LLM 提示词的输入。如果候选集为空或最高分低于阈值（如 0.2），LLM 提示词中明确标注“未发现强关联证据”，避免模型强行编造关联。

算法在项目中的落点：新增 services/yan_correlation_service.js，导出 rankCandidates(alertId) 方法。它从 yan_alert、yan_change、yan_incident 及关联表中读取数据，执行上述计算，返回排序后的候选列表。告警详情页的“关联记录”区域可以直接展示排序结果，标注“算法推荐关联”，而不是简单地按时间倒序平铺。
```

---

## 记录 13

- 时间：2026-12-03 19:55:57
- 大模型名称：DeepSeek-V4.1-Flash
- 提示词全文：

```text
/spec ## 发现的问题
### P0：注册接口可自选管理员角色
yan_auth_service.js 直接读取请求体中的`role` ，并允许`yan_admin` 等全部角色。前端虽然不传 role，但直接调用`/api/auth/register` 可注册管理员账号，属于越权注册漏洞。

### P1：后台只校验“已登录”，不校验角色
yan_admin.js 只挂载`yan_require_auth` 。实测`yan_chenjing` （`yan_viewer` ）登录后仍可读取`/api/admin/alerts` （total=14）；写接口同样只受登录保护。侧边栏也向所有用户展示“后台管理”入口。

### P1：使用 Authorization 后仍保留 CORS 通配
app.js 使用`cors()` 默认配置，实测响应头为`Access-Control-Allow-Origin: *` 。这与 AGENTS 第 6 节“使用 Authorization 后不得使用`*` ”冲突。

### P1：AI 接口未鉴权
yan_ai.js 的查询和生成接口均未挂载鉴权。未带 token 请求 POST 仍进入业务逻辑并返回 503；一旦配置 LLM 密钥，匿名用户可消耗模型额度。

### P1：README 与 AGENTS 已严重过期
- readme.md 仍写“19 个页面”，实际 22 个。
- readme.md 仍写“第一阶段不启用登录，使用 X-Yan-User-Id”。
- AGENTS.md 同样保留“可先不做登录 / X-Yan-User-Id”的旧规则。
- README 未列出`auth/admin/stats/ai/correlation` 新接口、演示账号和 LLM 配置方法。
### P1：交付状态风险
- Git 仍有 103 项未提交变更 ，只有 3 次提交，且未配置远程仓库。
- `.trae/specs/` 处于未跟踪状态，属于代理工作文件，提交前应忽略或明确处理。
- 指导书要求的“边开发边提交 + 公开发布”目前仍不满足。
### P2：登录态与侧边栏体验
yan_shell.js 默认显示“第一阶段免密身份”；未登录时 yan_shell.js 会回退到`/api/users` 的第一个用户，导致侧边栏仍显示“张伟 / 平台管理员”。这会让人误以为已登录。

### P2：记录文件编号重复
yangqinghong_prompt.md 存在两个“记录 11”，且第 351 行夹入了一个“记录文件（一律追加写入…）”标题，建议整理为连续编号。

### P2：测试数据覆盖
21 张表中 19 张有种子数据；`yan_auth_session` 与`yan_alert_ai_summary` 是运行时表，没有种子数据。按“每表至少 8 条”的严格口径需要说明或补演示数据。

## 建议优先处理顺序
1. 注册接口强制`role = yan_viewer` ，忽略客户端传入的角色。
2. 后台路由增加角色校验，非`yan_admin` 返回 403；侧边栏按角色隐藏后台入口。
3. 使用 Authorization 后收紧 CORS，至少改为允许本站 Origin。
4. 给 AI 查询/生成接口加登录保护，并补充 LLM 密钥配置说明。
5. 同步 README、AGENTS 的登录方式、页面数、接口表和演示账号。
6. 分批提交当前 103 项变更，配置 GitHub/Gitee 远程并发布。
7. 清理未登录回退身份、重复记录编号和`.trae` 未跟踪文件。

github仓库为：
提交地址：`https://github.com/nanwei-git/Unified-Viewing-Web-Platform.git`
```

---

## 记录 14

- 时间：2026-12-04 15:20:16
- 大模型名称：DeepSeek-V4.1-Flash
- 提示词全文：

```text
参考：蓝鲸智云或观测云 - 用于“告警中心”或“平台总览”的高精度还原。

走“还原”
- 参考截图：整页截图，放在 docs/reference/ 下，文件名用英文，如 guance-alert-center.png 。
- 还原范围：筛选区、表格列、状态标签、分页、空状态分别还原了什么。
- 差异说明：配色改为 Liquid Glass、字段按电信运维数据调整、增加全局搜索等。
```

---

## 记录 15

- 时间：2026-12-04 15:32:48
- 大模型名称：DeepSeek-V4.1-Flash
- 提示词全文：

```text
把真实 Key 移到`backend/.env` （已被`.gitignore` 忽略），并将`.env.example` 恢复为占位值；按上次方式提交并推送到 GitHub
```

---

## 记录 16

- 时间：2026-12-04 16:05:32
- 大模型名称：DeepSeek-V4.1-Flash
- 提示词全文：

```text
注册页未独立 ：目前是登录页内的 tab，严格按“登录、注册两个页面”可能被扣 1 分；拆出`yan_register.html` 更稳妥。yangqinghong_prompt.md 第 351 行仍残留一个“记录文件”标题；`docs/UI_STYLE_GUIDE.md` 与提示词文件有仅换行差异的未提交改动。
```

