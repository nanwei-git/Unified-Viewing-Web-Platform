<!--
姓名：杨庆鸿
学号：24002120509
时间：创建日期 2026-11-30，最后修改日期 2026-11-30
大模型：Space Bunny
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

## 记录文件（一律追加写入，禁止覆盖已有内容）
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

