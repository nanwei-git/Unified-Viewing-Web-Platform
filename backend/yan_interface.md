<!--
  姓名：杨庆鸿
  学号：24002120509
  时间：创建日期 2026-11-30，最后修改日期 2026-12-03
  大模型：DeepSeek-V4.1-Flash
-->

# 统一阅览平台接口文档

本文件每次创建或修改接口后追加记录，禁止覆盖已有内容。

统一响应格式：

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

- `code = 0` 表示成功，非 `0` 表示失败。
- 失败时 `data` 为 `null`。
- 列表接口的 `data` 统一包含 `list`、`total`、`page`、`pageSize`。
- HTTP 状态码保持语义化，与 `code` 一并返回。

---

## 接口 1：健康检查

- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "服务与数据库运行正常",
  "data": {
    "status": "healthy",
    "database": "connected",
    "serverTime": "2026-11-30T08:00:58.921Z",
    "uptime": 7
  }
}
```

- 失败响应（数据库不可用）：

```json
{
  "code": 503,
  "msg": "数据库连接异常",
  "data": null
}
```

- 修改时间：2026-11-30 16:00:58

---

## 接口 2：文档列表

- 接口路径：`/api/documents`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| page | number | 否 | 1 | 页码，从 1 开始 |
| pageSize | number | 否 | 10 | 每页条数，最大 100 |
| keyword | string | 否 | 空 | 按文档标题模糊检索 |
| categoryId | number | 否 | 空 | 按分类过滤 |

- 请求示例：

```text
GET /api/documents?page=1&pageSize=3&keyword=故障&categoryId=6
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "list": [
      {
        "id": 1,
        "title": "基于SA架构的5G无线网容量规划指引",
        "fileType": "pdf",
        "fileSize": 2846720,
        "viewCount": 186,
        "status": 1,
        "publishDate": "2026-04-02",
        "createdAt": "2026-04-01 09:12:00",
        "categoryName": "5G无线网",
        "ownerName": "张伟"
      }
    ],
    "total": 12,
    "page": 1,
    "pageSize": 3
  }
}
```

- 字段与数据库字段映射关系（响应字段不加 `yan_` 前缀）：

| 响应字段 | 数据库字段 |
| --- | --- |
| id | yan_documents.yan_document_id |
| title | yan_documents.yan_title |
| fileType | yan_documents.yan_file_type |
| fileSize | yan_documents.yan_file_size |
| viewCount | yan_documents.yan_view_count |
| status | yan_documents.yan_status |
| publishDate | yan_documents.yan_publish_date（DATE_FORMAT 格式化为 yyyy-mm-dd） |
| createdAt | yan_documents.yan_created_at（DATE_FORMAT 格式化为 yyyy-mm-dd hh:mm:ss） |
| categoryName | yan_document_categories.yan_category_name |
| ownerName | yan_users.yan_real_name |

- 状态值说明：`status` 为 1 已发布、0 已下架、2 草稿。

- 修改时间：2026-11-30 16:00:58

---

## 接口 3：文档详情

- 接口路径：`/api/documents/{id}`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| id | number | 是 | 路径参数，文档 ID，必须为正整数 |

- 请求示例：

```text
GET /api/documents/1
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "id": 1,
    "title": "基于SA架构的5G无线网容量规划指引",
    "fileName": "yan_doc_5g_capacity_plan.pdf",
    "fileType": "pdf",
    "fileSize": 2846720,
    "storagePath": "docs/2026/04/yan_doc_5g_capacity_plan.pdf",
    "viewCount": 186,
    "status": 1,
    "audienceLevel": 1,
    "publishDate": "2026-04-02",
    "createdAt": "2026-04-01 09:12:00",
    "updatedAt": "2026-04-02 10:05:00",    "categoryName": "5G无线网",
    "ownerName": "张伟"
  }
}
```

- 失败响应：

```json
{
  "code": 400,
  "msg": "文档ID参数不合法",
  "data": null
}
```

```json
{
  "code": 404,
  "msg": "未找到指定的文档",
  "data": null
}
```

- 补充说明：查询成功后自动累加 `yan_documents.yan_view_count` 一次。
- 修改时间：2026-11-30 16:00:58

---

## 接口 4：分类列表

- 接口路径：`/api/categories`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": [
    { "id": 1, "name": "网络规划" },
    { "id": 4, "name": "5G无线网" },
    { "id": 6, "name": "故障处理规程" },
    { "id": 8, "name": "平台接口规范" },
    { "id": 2, "name": "运维规程" },
    { "id": 5, "name": "传输承载" },
    { "id": 7, "name": "巡检作业指导" },
    { "id": 3, "name": "研发测试" }
  ]
}
```

- 修改时间：2026-11-30 16:00:58

---

---

## 接口 5：可选用户列表

- 接口路径：`/api/users`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": [
    { "id": 1, "username": "yan_zhangwei", "realName": "张伟", "role": "yan_admin", "deptName": "网络规划研究院" },
    { "id": 2, "username": "yan_liqiang", "realName": "李强", "role": "yan_maintain", "deptName": "无线网络运维中心" }
  ]
}
```

- 说明：第一阶段不启用登录，该接口供前端选择当前用户；仅返回 `yan_status = 1` 的启用用户。
- 修改时间：2026-11-30 16:22:40

---

## 接口 6：查询当前用户背景

- 接口路径：`/api/user/background`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| X-Yan-User-Id | 请求头 | number | 是 | 当前用户 ID，第一阶段用于识别用户身份 |

- 请求示例：

```text
GET /api/user/background
X-Yan-User-Id: 1
```

- 响应格式（有背景）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "background": {
      "id": 3,
      "fileName": "yan_bg_1_1761000000000_a1b2c3d4.png",
      "originName": "研发协同背景图.png",
      "fileType": "image/png",
      "fileSize": 482913,
      "fileUrl": "/uploads/background/1/yan_bg_1_1761000000000_a1b2c3d4.png",
      "createdAt": "2026-03-12 09:15:00"
    },
    "user": {
      "id": 1,
      "username": "yan_zhangwei",
      "realName": "张伟",
      "role": "yan_admin"
    }
  }
}
```

- 响应格式（该用户尚未上传背景）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "background": null,
    "user": { "id": 2, "username": "yan_liqiang", "realName": "李强", "role": "yan_maintain" }
  }
}
```

- 失败响应（未识别用户身份）：

```json
{
  "code": 401,
  "msg": "未识别的用户身份，请先在页面中选择当前用户",
  "data": null
}
```

- 字段与数据库字段映射关系：

| 响应字段 | 数据库字段 |
| --- | --- |
| background.id | yan_user_backgrounds.yan_background_id |
| background.fileName | yan_user_backgrounds.yan_file_name |
| background.originName | yan_user_backgrounds.yan_origin_name |
| background.fileType | yan_user_backgrounds.yan_file_type |
| background.fileSize | yan_user_backgrounds.yan_file_size |
| background.fileUrl | 由 yan_user_backgrounds.yan_file_path 拼装的访问地址 |
| background.createdAt | yan_user_backgrounds.yan_created_at |
| user.id | yan_users.yan_user_id |
| user.username | yan_users.yan_username |
| user.realName | yan_users.yan_real_name |
| user.role | yan_users.yan_role |

- 修改时间：2026-11-30 16:22:40

---

## 接口 7：查询当前用户背景列表

- 接口路径：`/api/user/backgrounds`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| X-Yan-User-Id | 请求头 | number | 是 | 当前用户 ID |

- 响应格式：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": [
    {
      "id": 3,
      "fileName": "yan_bg_1_1761000000000_a1b2c3d4.png",
      "originName": "研发协同背景图.png",
      "fileType": "image/png",
      "fileSize": 482913,
      "isActive": true,
      "fileUrl": "/uploads/background/1/yan_bg_1_1761000000000_a1b2c3d4.png",
      "createdAt": "2026-03-12 09:15:00"
    }
  ]
}
```

- 说明：按上传时间倒序返回该用户全部背景记录，`isActive` 标识当前启用项。
- 修改时间：2026-11-30 16:22:40

---

## 接口 8：上传自定义背景

- 接口路径：`/api/user/background`
- HTTP 方法：`POST`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| X-Yan-User-Id | 请求头 | number | 是 | 当前用户 ID |
| file | 表单文件 | file | 是 | 背景图片文件，字段名固定为 `file` |

- 请求示例：

```text
POST /api/user/background
Content-Type: multipart/form-data; boundary=...
X-Yan-User-Id: 1

--boundary
Content-Disposition: form-data; name="file"; filename="my-bg.jpg"
Content-Type: image/jpeg
<二进制内容>
--boundary--
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "背景上传成功",
  "data": {
    "id": 4,
    "fileName": "yan_bg_1_1762000000000_e5f6a7b8.jpg",
    "originName": "my-bg.jpg",
    "fileType": "image/jpeg",
    "fileSize": 731055,
    "fileUrl": "/uploads/background/1/yan_bg_1_1762000000000_e5f6a7b8.jpg",
    "createdAt": "2026-11-30 16:22:40"
  }
}
```

- 失败响应：

```json
{
  "code": 400,
  "msg": "仅支持上传 JPG、PNG、WEBP、GIF 格式的图片",
  "data": null
}
```

```json
{
  "code": 401,
  "msg": "未识别的用户身份，请先在页面中选择当前用户",
  "data": null
}
```

- 约束说明：
  - 图片类型白名单：`image/jpeg`、`image/png`、`image/webp`、`image/gif`。
  - 单文件大小上限 8MB。
  - 存储路径：`backend/uploads/background/{用户ID}/{服务端生成文件名}`，用户之间互相隔离。
  - 上传成功后，该用户此前的背景记录置为历史（`yan_is_active = 0`）。
  - 服务端生成文件名，不使用用户提交的原始文件名，避免路径穿越。
- 修改时间：2026-11-30 16:22:40

---

## 接口 9：删除当前用户背景

- 接口路径：`/api/user/background`
- HTTP 方法：`DELETE`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| X-Yan-User-Id | 请求头 | number | 是 | 当前用户 ID |

- 请求示例：

```text
DELETE /api/user/background
X-Yan-User-Id: 1
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "背景已移除",
  "data": null
}
```

- 说明：同时清理数据库记录与该用户目录下的实际文件。
- 修改时间：2026-11-30 16:22:40

---

# 运维支撑域接口（2026-11-30 扩展）

本节记录告警、故障、变更、Agent、会话、知识库、服务拓扑与系统设置接口，路由实现见 `backend/routes/yan_ops.js`。

## 公共约定

- 所有接口以 `/api/` 为前缀，仅提供 `GET` 查询。
- 列表分页参数：`page` 默认 `1`，`pageSize` 默认 `10`、上限 `100`；响应 `data` 固定包含 `list`、`total`、`page`、`pageSize`。
- 时间参数支持 `YYYY-MM-DD`、`YYYY-MM-DD HH:mm`、`YYYY-MM-DD HH:mm:ss`，也接受 URL 中的 `T` 分隔形式；非法时间格式按未传处理。
- ID 参数必须为正整数，否则返回 HTTP 400。
- 详情接口在记录不存在时返回 HTTP 404。
- 错误响应统一为 `{ "code": 非0, "msg": "错误说明", "data": null }`。

### 字段映射总则

| JSON 字段 | 对应数据库字段 | 说明 |
| --- | --- | --- |
| `id` | `yan_alert_id` / `yan_incident_id` / `yan_change_id` / `yan_agent_id` / `yan_session_id` / `yan_knowledge_id` / `yan_node_id` | 按接口所属实体映射 |
| `code` | `yan_alert_code` / `yan_incident_code` / `yan_change_code` / `yan_agent_code` / `yan_session_code` / `yan_node_code` | 业务编号 |
| `title` | `yan_title` | 标题 |
| `severity` | `yan_severity` | `critical` / `warning` / `info` |
| `status` | `yan_status` | 各实体自己的状态枚举 |
| `createdAt` / `updatedAt` | `yan_created_at` / `yan_updated_at` | 审计时间 |
| `xxxAt` | `yan_xxx_at` | 如 `firedAt` ↔ `yan_fired_at` |
| `xxxId` | `yan_xxx_id` | 如 `incidentId` ↔ `yan_incident_id` |

---

## 接口 10：平台总览

- 接口路径：`/api/overview`
- HTTP 方法：`GET`
- 请求参数：无
- 请求示例：

```text
GET /api/overview
```

- 响应格式：`data.metrics` 为四张指标卡（标签、数值、单位、趋势全部由后端计算），`recentAlerts`、`activeIncidents`、`recentChanges` 为总览页三块列表。

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "metrics": {
      "alert": {
        "label": "今日告警数",
        "value": 8,
        "unit": "条",
        "trend": { "direction": "up", "text": "较昨日 +166.7%" }
      },
      "incident": {
        "label": "活跃故障",
        "value": 5,
        "unit": "起",
        "trend": { "direction": "up", "text": "近 24 小时新增 6 起" }
      },
      "change": {
        "label": "近 7 天变更",
        "value": 9,
        "unit": "次",
        "trend": { "direction": "up", "text": "较前 7 天新增 9 次" }
      },
      "agent": {
        "label": "在线 Agent",
        "value": 7,
        "unit": "个",
        "trend": { "direction": "flat", "text": "运行中会话 3 个" }
      }
    },
    "recentAlerts": [
      {
        "id": 8,
        "code": "ALT-20261130-008",
        "title": "城东机房空调回风温度偏高",
        "severity": "info",
        "status": "firing",
        "source": "动环监控",
        "firedAt": "2026-11-30 12:45:00",
        "resolvedAt": null,
        "incidentCount": 1
      }
    ],
    "activeIncidents": [
      {
        "id": 5,
        "code": "INC-20261130-005",
        "title": "云网 DNS 解析异常",
        "status": "open",
        "severity": "critical",
        "startedAt": "2026-11-30 11:05:00",
        "durationMinutes": 359
      }
    ],
    "recentChanges": [
      {
        "id": 4,
        "code": "CHG-20261128-004",
        "title": "传输 OTN 单板替换",
        "version": "v1.8.2",
        "env": "prod",
        "status": "approved",
        "riskLevel": "high",
        "plannedAt": "2026-11-30 14:00:00",
        "releasedAt": null
      }
    ]
  }
}
```

- 字段说明：
  - `metrics.*.trend.direction` 取值为 `up` / `down` / `flat`，前端据此显示箭头。
  - `durationMinutes` 由数据库时间字段在后端计算，运行中的故障按当前时间计算。
- 修改时间：2026-11-30 17:05:00

---

## 接口 11：导航角标汇总

- 接口路径：`/api/nav/summary`
- HTTP 方法：`GET`
- 请求参数：无
- 请求示例：

```text
GET /api/nav/summary
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "firingAlerts": 8,
    "criticalAlerts": 3,
    "activeIncidents": 5
  }
}
```

- 字段说明：`firingAlerts` 用于侧边栏「告警中心」角标与顶栏铃铛，`activeIncidents` 用于「故障事件」角标。
- 修改时间：2026-11-30 17:05:00

---

## 接口 12：告警列表

- 接口路径：`/api/alerts`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| page | query | number | 否 | 页码，默认 1 |
| pageSize | query | number | 否 | 每页条数，默认 10，最大 100 |
| keyword | query | string | 否 | 匹配告警编号、标题、来源系统 |
| severity | query | string | 否 | `critical` / `warning` / `info` |
| status | query | string | 否 | `firing` / `resolved` / `suppressed` |
| startTime | query | string | 否 | 发生时间下界 |
| endTime | query | string | 否 | 发生时间上界 |
| incidentId | query | number | 否 | 只看关联到指定故障的告警 |

- 请求示例：

```text
GET /api/alerts?page=1&pageSize=10&severity=critical&status=firing&incidentId=1
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "list": [
      {
        "id": 1,
        "code": "ALT-20261130-001",
        "title": "AMF 信令链路利用率超过 90%",
        "severity": "critical",
        "status": "firing",
        "source": "5G核心网网管",
        "firedAt": "2026-11-30 09:12:00",
        "resolvedAt": null,
        "incidentCount": 1
      }
    ],
    "total": 1,
    "page": 1,
    "pageSize": 10
  }
}
```

- 字段说明：`incidentCount` 来自 `yan_alert_incident_rel` 的聚合计数；`incidentId` 过滤同样通过该关联表实现。
- 修改时间：2026-11-30 17:05:00

---

## 接口 13：告警详情

- 接口路径：`/api/alerts/{id}`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| id | path | number | 是 | 告警主键 |

- 请求示例：

```text
GET /api/alerts/1
```

- 响应格式：`evidence` 由 `yan_detail_json` 解析得到，只返回日志与指标引用；`relatedIncidents`、`relatedChanges` 来自关联表。

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "id": 1,
    "code": "ALT-20261130-001",
    "title": "AMF 信令链路利用率超过 90%",
    "severity": "critical",
    "status": "firing",
    "source": "5G核心网网管",
    "fingerprint": "fp-amf-sctp-20261130-0912",
    "firedAt": "2026-11-30 09:12:00",
    "resolvedAt": null,
    "evidence": {
      "logs": [
        { "ref": "loki://core-amf/2026-11-30/09", "label": "AMF-02 信令日志" }
      ],
      "metrics": [
        { "ref": "prom://amf/signaling_util", "label": "信令链路利用率" },
        { "ref": "prom://amf/sctp_retrans", "label": "SCTP 重传率" }
      ]
    },
    "relatedIncidents": [
      {
        "id": 1,
        "code": "INC-20261130-001",
        "title": "核心网 AMF 信令链路拥塞",
        "status": "diagnosing",
        "severity": "critical",
        "startedAt": "2026-11-30 09:15:00",
        "relType": "primary_contributor"
      }
    ],
    "relatedChanges": [
      {
        "id": 1,
        "code": "CHG-20261130-001",
        "title": "核心网 AMF 版本升级",
        "version": "v5.2.1",
        "env": "prod",
        "status": "released",
        "riskLevel": "high",
        "plannedAt": "2026-11-30 08:30:00",
        "releasedAt": "2026-11-30 08:42:00",
        "relType": "suspected_cause"
      }
    ]
  }
}
```

- 错误响应示例：

```json
{ "code": 404, "msg": "未找到指定的告警", "data": null }
```

- 修改时间：2026-11-30 17:05:00

---

## 接口 14：故障列表

- 接口路径：`/api/incidents`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| page | query | number | 否 | 页码，默认 1 |
| pageSize | query | number | 否 | 每页条数，默认 10，最大 100 |
| keyword | query | string | 否 | 匹配故障编号、标题 |
| severity | query | string | 否 | `critical` / `warning` / `info` |
| status | query | string | 否 | `open` / `diagnosing` / `resolved` / `closed` |
| startTime | query | string | 否 | 开始时间下界 |
| endTime | query | string | 否 | 开始时间上界 |

- 请求示例：

```text
GET /api/incidents?page=1&pageSize=10&status=open&startTime=2026-11-20%2000:00:00
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "list": [
      {
        "id": 5,
        "code": "INC-20261130-005",
        "title": "云网 DNS 解析异常",
        "severity": "critical",
        "status": "open",
        "startedAt": "2026-11-30 11:05:00",
        "resolvedAt": null,
        "durationMinutes": 359,
        "alertCount": 1
      }
    ],
    "total": 1,
    "page": 1,
    "pageSize": 10
  }
}
```

- 字段说明：`durationMinutes` 对未恢复故障按服务端当前时间计算；`alertCount` 来自 `yan_alert_incident_rel`。
- 修改时间：2026-11-30 17:05:00

---

## 接口 15：故障诊断详情

- 接口路径：`/api/incidents/{id}`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| id | path | number | 是 | 故障主键 |

- 请求示例：

```text
GET /api/incidents/1
```

- 响应格式：`sessions` 为关联该故障的诊断会话，`relatedAlerts`、`relatedChanges`、`relatedKnowledge` 为三组关联记录。

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "id": 1,
    "code": "INC-20261130-001",
    "title": "核心网 AMF 信令链路拥塞",
    "status": "diagnosing",
    "severity": "critical",
    "startedAt": "2026-11-30 09:15:00",
    "resolvedAt": null,
    "durationMinutes": 412,
    "rootCauseSummary": "初步定位 AMF-02 实例线程池耗尽，与 5.2.1 版本升级相关，待回滚验证。",
    "alertCount": 1,
    "sessionCount": 2,
    "sessions": [
      {
        "id": 2,
        "code": "SES-20261130-0002",
        "agentName": "指标采集 Agent",
        "agentRole": "collector",
        "status": "completed",
        "startedAt": "2026-11-30 09:18:00",
        "endedAt": "2026-11-30 09:26:00",
        "durationMinutes": 8,
        "tokenTotal": 6950,
        "summary": "AMF-02 线程池耗尽导致信令拥塞，建议摘除实例并回滚 5.2.1。"
      }
    ],
    "relatedAlerts": [
      {
        "id": 1,
        "code": "ALT-20261130-001",
        "title": "AMF 信令链路利用率超过 90%",
        "severity": "critical",
        "status": "firing",
        "source": "5G核心网网管",
        "firedAt": "2026-11-30 09:12:00",
        "relType": "primary_contributor"
      }
    ],
    "relatedChanges": [
      {
        "id": 1,
        "code": "CHG-20261130-001",
        "title": "核心网 AMF 版本升级",
        "version": "v5.2.1",
        "env": "prod",
        "status": "released",
        "riskLevel": "high",
        "plannedAt": "2026-11-30 08:30:00",
        "releasedAt": "2026-11-30 08:42:00",
        "relType": "suspected_cause"
      }
    ],
    "relatedKnowledge": [
      {
        "id": 1,
        "title": "AMF 信令链路拥塞排查 Runbook",
        "category": "runbook",
        "status": "published",
        "relType": "runbook"
      }
    ]
  }
}
```

- 字段说明：`relatedKnowledge` 来自 `yan_incident_knowledge_rel` 与 `yan_knowledge`。
- 修改时间：2026-11-30 17:05:00

---

## 接口 16：变更列表

- 接口路径：`/api/changes`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| page | query | number | 否 | 页码，默认 1 |
| pageSize | query | number | 否 | 每页条数，默认 10，最大 100 |
| keyword | query | string | 否 | 匹配变更编号、标题、版本 |
| env | query | string | 否 | `test` / `staging` / `prod` |
| riskLevel | query | string | 否 | `high` / `medium` / `low` |
| status | query | string | 否 | `draft` / `approved` / `released` / `failed` / `rolled_back` |

- 请求示例：

```text
GET /api/changes?page=1&pageSize=10&env=prod&riskLevel=high
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "list": [
      {
        "id": 4,
        "code": "CHG-20261128-004",
        "title": "传输 OTN 单板替换",
        "version": "v1.8.2",
        "env": "prod",
        "status": "approved",
        "riskLevel": "high",
        "approvalStatus": "approved",
        "plannedAt": "2026-11-30 14:00:00",
        "releasedAt": null
      }
    ],
    "total": 1,
    "page": 1,
    "pageSize": 10
  }
}
```

- 修改时间：2026-11-30 17:05:00

---

## 接口 17：变更详情

- 接口路径：`/api/changes/{id}`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| id | path | number | 是 | 变更主键 |

- 请求示例：

```text
GET /api/changes/1
```

- 响应格式：`affectedNodes` 来自 `yan_change_node_rel` + `yan_service_node`，`dependencies` 为受影响节点之间的 `yan_service_dependency` 记录。

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "id": 1,
    "code": "CHG-20261130-001",
    "title": "核心网 AMF 版本升级",
    "version": "v5.2.1",
    "env": "prod",
    "status": "released",
    "riskLevel": "high",
    "approvalStatus": "approved",
    "plannedAt": "2026-11-30 08:30:00",
    "releasedAt": "2026-11-30 08:42:00",
    "rollbackPlan": "保留 v5.1.9 镜像，异常时按实例分批回滚并恢复原信令线程配置。",
    "affectedNodes": [
      {
        "id": 1,
        "code": "NODE-CORE-AMF01",
        "name": "AMF 信令处理集群",
        "nodeType": "service",
        "env": "prod",
        "status": "normal",
        "ownerTeam": "核心网研发部",
        "relType": "affected_service"
      }
    ],
    "dependencies": [
      {
        "upstreamId": 1,
        "upstreamName": "AMF 信令处理集群",
        "downstreamId": 2,
        "downstreamName": "UPF 用户面集群",
        "depType": "sync_call"
      }
    ],
    "relatedAlerts": [
      {
        "id": 1,
        "code": "ALT-20261130-001",
        "title": "AMF 信令链路利用率超过 90%",
        "severity": "critical",
        "status": "firing",
        "source": "5G核心网网管",
        "firedAt": "2026-11-30 09:12:00",
        "relType": "suspected_cause"
      }
    ],
    "relatedIncidents": [
      {
        "id": 1,
        "code": "INC-20261130-001",
        "title": "核心网 AMF 信令链路拥塞",
        "severity": "critical",
        "status": "diagnosing",
        "startedAt": "2026-11-30 09:15:00",
        "relType": "suspected_cause"
      }
    ]
  }
}
```

- 修改时间：2026-11-30 17:05:00

---

## 接口 18：Agent 列表

- 接口路径：`/api/agents`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| status | query | string | 否 | `active` / `inactive` |

- 请求示例：

```text
GET /api/agents?status=active
```

- 响应格式：Agent 数量有限，接口一次性返回全部结果，`page` 固定为 `1`。

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "list": [
      {
        "id": 1,
        "code": "AGT-PLANNER",
        "name": "调度规划 Agent",
        "role": "planner",
        "modelName": "deepseek-v4-pro",
        "status": "active",
        "description": "拆解故障诊断目标，按采集、推理、报告顺序调度工具与子角色。",
        "createdAt": "2026-10-08 09:00:00",
        "sessionCount": 2,
        "runningSessionCount": 2
      }
    ],
    "total": 1,
    "page": 1,
    "pageSize": 1
  }
}
```

- 字段说明：`sessionCount`、`runningSessionCount` 为 `yan_session` 的聚合统计。
- 修改时间：2026-11-30 17:05:00

---

## 接口 19：诊断会话列表

- 接口路径：`/api/sessions`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| page | query | number | 否 | 页码，默认 1 |
| pageSize | query | number | 否 | 每页条数，默认 10，最大 100 |
| keyword | query | string | 否 | 匹配会话编号、故障标题、Agent 名称 |
| status | query | string | 否 | `running` / `completed` / `failed` |
| agentId | query | number | 否 | 按执行 Agent 过滤 |
| incidentId | query | number | 否 | 按关联故障过滤 |

- 请求示例：

```text
GET /api/sessions?page=1&pageSize=10&agentId=1&incidentId=1
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "list": [
      {
        "id": 6,
        "code": "SES-20261130-0006",
        "incidentId": 5,
        "incidentTitle": "云网 DNS 解析异常",
        "agentId": 1,
        "agentName": "调度规划 Agent",
        "agentRole": "planner",
        "status": "running",
        "startedAt": "2026-11-30 11:08:00",
        "endedAt": null,
        "durationMinutes": 356,
        "tokenInput": 2210,
        "tokenOutput": 540,
        "tokenTotal": 2750
      }
    ],
    "total": 1,
    "page": 1,
    "pageSize": 10
  }
}
```

- 字段说明：`tokenTotal` = `yan_token_input` + `yan_token_output`；运行中会话的时长按服务端当前时间计算。
- 修改时间：2026-11-30 17:05:00

---

## 接口 20：会话详情

- 接口路径：`/api/sessions/{id}`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| id | path | number | 是 | 会话主键 |

- 请求示例：

```text
GET /api/sessions/2
```

- 响应格式：`messages` 按 `yan_created_at` 升序返回，包含 tool call 的工具名、耗时与结果摘要。

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "id": 2,
    "code": "SES-20261130-0002",
    "incidentId": 1,
    "incidentTitle": "核心网 AMF 信令链路拥塞",
    "incidentStatus": "diagnosing",
    "agentId": 2,
    "agentName": "指标采集 Agent",
    "agentRole": "collector",
    "modelName": "qwen3-max",
    "status": "completed",
    "startedAt": "2026-11-30 09:18:00",
    "endedAt": "2026-11-30 09:26:00",
    "durationMinutes": 8,
    "tokenInput": 5400,
    "tokenOutput": 1550,
    "tokenTotal": 6950,
    "summary": "AMF-02 线程池耗尽导致信令拥塞，建议摘除实例并回滚 5.2.1。",
    "messages": [
      {
        "id": 6,
        "role": "assistant",
        "toolName": null,
        "toolCallId": null,
        "content": "执行日志聚类，聚焦 SCCP 与 SCTP 链路，时间窗口 08:50 至 09:20。",
        "tokenCount": 390,
        "durationMs": 0,
        "createdAt": "2026-11-30 09:18:10"
      }
    ]
  }
}
```

- 字段说明：`durationMs` 对应 `yan_duration_ms`，仅工具调用消息有值。
- 修改时间：2026-11-30 17:05:00

---

## 接口 21：知识库列表

- 接口路径：`/api/knowledge`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| page | query | number | 否 | 页码，默认 1 |
| pageSize | query | number | 否 | 每页条数，默认 10，最大 100 |
| keyword | query | string | 否 | 匹配标题与标签 |
| category | query | string | 否 | `runbook` / `incident_postmortem` / `change_policy` |
| status | query | string | 否 | `draft` / `published` |

- 请求示例：

```text
GET /api/knowledge?page=1&pageSize=10&category=runbook&keyword=AMF
```

- 响应格式：列表返回正文摘要 `summary`（截断），不返回完整正文。

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "list": [
      {
        "id": 3,
        "title": "城东片区基站批量退服复盘",
        "category": "incident_postmortem",
        "summary": "事件概述：2026-11-30 城东片区 23 个小区短时退服，退服率峰值 18.6%……",
        "tags": "基站,退服,接入环,复盘",
        "sourceRef": "kb://postmortem/ran-east-20261130",
        "status": "published",
        "updatedAt": "2026-11-30 13:20:00"
      }
    ],
    "total": 1,
    "page": 1,
    "pageSize": 10
  }
}
```

- 修改时间：2026-11-30 17:05:00

---

## 接口 22：知识条目详情

- 接口路径：`/api/knowledge/{id}`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| id | path | number | 是 | 知识条目主键 |

- 请求示例：

```text
GET /api/knowledge/1
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "id": 1,
    "title": "AMF 信令链路拥塞排查 Runbook",
    "category": "runbook",
    "content": "适用场景：AMF 信令链路利用率持续超过 90%……\n排查步骤：\n1. 查看 SCCP/SCTP 链路状态……",
    "tags": "AMF,信令,5G核心网,Runbook",
    "sourceRef": "kb://runbook/core-amf-signaling",
    "status": "published",
    "createdAt": "2026-11-02 10:00:00",
    "updatedAt": "2026-11-28 16:30:00",
    "relatedIncidents": [
      {
        "id": 1,
        "code": "INC-20261130-001",
        "title": "核心网 AMF 信令链路拥塞",
        "status": "diagnosing",
        "severity": "critical",
        "startedAt": "2026-11-30 09:15:00",
        "relType": "runbook"
      }
    ]
  }
}
```

- 字段说明：`content` 为纯文本，前端使用 `textContent` 渲染，不引入 Markdown 库。
- 修改时间：2026-11-30 17:05:00

---

## 接口 23：服务拓扑

- 接口路径：`/api/topology`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| env | query | string | 否 | `prod` / `staging` / `test`，空表示全部 |
| nodeType | query | string | 否 | `service` / `database` / `host` / `container`，空表示全部 |

- 请求示例：

```text
GET /api/topology?env=prod&nodeType=service
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "list": [
      {
        "id": 1,
        "code": "NODE-CORE-AMF01",
        "name": "AMF 信令处理集群",
        "nodeType": "service",
        "env": "prod",
        "status": "normal",
        "ownerTeam": "核心网研发部",
        "dependencies": [
          { "id": 2, "name": "UPF 用户面集群", "depType": "sync_call" },
          { "id": 6, "name": "云网 DNS 集群", "depType": "sync_call" }
        ],
        "dependents": [
          { "id": 3, "name": "OTN 传输承载网", "depType": "sync_call" }
        ]
      }
    ],
    "total": 1,
    "page": 1,
    "pageSize": 1
  }
}
```

- 字段说明：`dependencies` 为当前节点调用的下游节点，`dependents` 为调用当前节点的上游节点；仅返回过滤后节点集合内部的依赖关系。
- 修改时间：2026-11-30 17:05:00

---

## 接口 24：系统设置

- 接口路径：`/api/settings`
- HTTP 方法：`GET`
- 请求参数：无
- 请求示例：

```text
GET /api/settings
```

- 响应格式：平台参数为第一版只读配置，`database` 为实时连接探测结果。

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "platformName": "统一阅览 Web 平台",
    "platformSubtitle": "电信研发运维统一阅览与诊断支撑平台",
    "version": "1.0.0",
    "port": 8509,
    "refreshInterval": 30,
    "defaultRange": "24h",
    "database": "connected",
    "serverTime": "2026-11-30T09:05:00.000Z"
  }
}
```

- 修改时间：2026-11-30 17:05:00

---

## 接口 25：全局搜索

- 接口路径：`/api/search`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `keyword` | string | 否 | 搜索关键词，匹配标题、编号、来源、标签等字段；为空时返回空列表 |
| `page` | number | 否 | 页码，默认 1 |
| `pageSize` | number | 否 | 每页条数，默认 10，最大 100 |

- 请求示例：

```text
GET /api/search?keyword=登录&page=1&pageSize=10
```

- 响应格式：`data.list` 为跨实体聚合结果，按时间倒序；`data.counts` 为各类型命中总数。

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "keyword": "登录",
    "list": [
      {
        "type": "alert",
        "typeLabel": "告警",
        "id": 7,
        "title": "用户中心登录失败率升高",
        "code": "ALT-20261202-002",
        "status": "firing",
        "subtitle": "来源 APM · 2026-12-02 15:10:00",
        "sortTime": "2026-12-02 15:10:00"
      },
      {
        "type": "knowledge",
        "typeLabel": "知识",
        "id": 4,
        "title": "登录失败率异常排查手册",
        "code": "",
        "status": "published",
        "subtitle": "故障排查 · 更新于 2026-12-02 16:20:00",
        "sortTime": "2026-12-02 16:20:00"
      }
    ],
    "total": 2,
    "page": 1,
    "pageSize": 10,
    "counts": {
      "alert": 1,
      "incident": 0,
      "change": 0,
      "knowledge": 1,
      "document": 0
    }
  }
}
```

- 修改时间：2026-12-03 16:27:16

---

# 鉴权、后台管理、统计与智能诊断接口（2026-12-03 扩展）

本节追加记录账号认证、后台管理 CRUD、统计看板、告警关联评分与 AI 诊断简报接口。本节全部接口的修改时间统一为 `2026-12-03 15:40:00`。文件头注释已包含姓名、学号、时间与大模型信息，本节不再重复文件头。

## 认证通用约定

- 登录成功后返回原始令牌，服务端仅保存令牌的 SHA-256 摘要（表 `yan_auth_session.yan_token_hash`），令牌有效期 7 天。
- 需要登录的接口统一使用请求头：`Authorization: Bearer <token>`。
- 未登录、令牌无效、令牌已吊销或已过期，统一返回 HTTP 401：

```json
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
```

- 口令使用 Node 内置 `crypto.scrypt` 加盐哈希存储，接口响应与错误日志均不包含口令、口令哈希或完整令牌。
- 仅凭请求头 `X-Yan-User-Id` 不能访问需登录接口，必须携带有效 Bearer 令牌。
- 用户对象字段与数据库字段映射：

| 响应字段 | 数据库字段 |
| --- | --- |
| id | yan_users.yan_user_id |
| username | yan_users.yan_username |
| realName | yan_users.yan_real_name |
| role | yan_users.yan_role |
| deptName | yan_users.yan_dept_name |
| email | yan_users.yan_email |
| status | yan_users.yan_status |
| createdAt | yan_users.yan_created_at（mysql2 返回 Date，JSON 序列化为 ISO 8601） |

- 登录令牌字段与数据库字段映射：

| 响应字段 | 数据库字段 |
| --- | --- |
| token | 仅登录响应返回的原始令牌，数据库中只存 yan_auth_session.yan_token_hash |
| expiresAt | yan_auth_session.yan_expires_at（ISO 8601） |
| user.* | 同用户对象映射 |

---

## 接口 26：账号注册

- 接口路径：`/api/auth/register`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| username | string | 是 | 登录账号，长度 3-64，全表唯一 |
| realName | string | 是 | 用户姓名，长度 1-64 |
| password | string | 是 | 登录密码，长度不少于 8 位 |
| deptName | string | 否 | 所属部门，最长 64 |
| email | string | 否 | 邮箱，最长 128 |
| role | string | 否 | 角色，默认 `yan_viewer`；可选 `yan_admin` / `yan_maintain` / `yan_develop` / `yan_test` / `yan_viewer` |

- 请求示例：

```text
POST /api/auth/register
Content-Type: application/json

{
  "username": "yan_wangfang",
  "realName": "王芳",
  "password": "<password>",
  "deptName": "无线网络运维中心",
  "email": "wangfang@example.com",
  "role": "yan_maintain"
}
```

- 响应格式（HTTP 200）：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": {
    "id": 12,
    "username": "yan_wangfang",
    "realName": "王芳",
    "role": "yan_maintain",
    "deptName": "无线网络运维中心",
    "email": "wangfang@example.com",
    "status": 1,
    "createdAt": "2026-12-03T07:40:00.000Z"
  }
}
```

- 失败响应（重复账号，HTTP 409）：

```json
{ "code": 409, "msg": "账号已存在，请更换账号", "data": null }
```

- 失败响应（参数不合法，HTTP 400）：

```json
{ "code": 400, "msg": "密码长度不少于 8 位", "data": null }
```

- 说明：响应中的用户对象已脱敏，不含 `yan_password_hash`。
- 修改时间：2026-12-03 15:40:00

---

## 接口 27：账号登录

- 接口路径：`/api/auth/login`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| username | string | 是 | 登录账号 |
| password | string | 是 | 登录密码 |

- 请求示例：

```text
POST /api/auth/login
Content-Type: application/json

{
  "username": "yan_zhangwei",
  "password": "<password>"
}
```

- 响应格式（HTTP 200）：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "<token>",
    "expiresAt": "2026-12-10T07:40:00.000Z",
    "user": {
      "id": 1,
      "username": "yan_zhangwei",
      "realName": "张伟",
      "role": "yan_admin",
      "deptName": "网络规划研究院",
      "email": "zhangwei@example.com",
      "status": 1,
      "createdAt": "2026-10-08T01:00:00.000Z"
    }
  }
}
```

- 失败响应（账号不存在、已停用或密码错误，HTTP 401）：

```json
{ "code": 401, "msg": "账号或密码错误", "data": null }
```

- 失败响应（缺少账号或密码，HTTP 400）：

```json
{ "code": 400, "msg": "请输入账号与密码", "data": null }
```

- 说明：令牌仅在本次响应中返回一次，前端不落盘打印，控制台输出需脱敏；服务端记录客户端 IP 与 UA 摘要。
- 修改时间：2026-12-03 15:40:00

---

## 接口 28：退出登录

- 接口路径：`/api/auth/logout`
- HTTP 方法：`POST`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| Authorization | 请求头 | string | 是 | `Bearer <token>` |

- 请求示例：

```text
POST /api/auth/logout
Authorization: Bearer <token>
```

- 响应格式（HTTP 200）：

```json
{ "code": 0, "msg": "已退出登录", "data": null }
```

- 失败响应（HTTP 401）：

```json
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
```

- 说明：按当前令牌摘要吊销对应 `yan_auth_session` 记录（`yan_revoked = 1`），不影响该用户其它已登录会话。
- 修改时间：2026-12-03 15:40:00

---

## 接口 29：查询个人资料

- 接口路径：`/api/auth/profile`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| Authorization | 请求头 | string | 是 | `Bearer <token>` |

- 请求示例：

```text
GET /api/auth/profile
Authorization: Bearer <token>
```

- 响应格式（HTTP 200）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "id": 1,
    "username": "yan_zhangwei",
    "realName": "张伟",
    "role": "yan_admin",
    "deptName": "网络规划研究院",
    "email": "zhangwei@example.com",
    "status": 1,
    "createdAt": "2026-10-08T01:00:00.000Z"
  }
}
```

- 失败响应（HTTP 401）：

```json
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
```

- 失败响应（用户记录已被删除，HTTP 404）：

```json
{ "code": 404, "msg": "用户不存在", "data": null }
```

- 修改时间：2026-12-03 15:40:00

---

## 接口 30：修改个人资料

- 接口路径：`/api/auth/profile`
- HTTP 方法：`PUT`
- 请求参数：

| 参数名 | 位置/类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| Authorization | 请求头 string | 是 | `Bearer <token>` |
| realName | Body string | 否 | 姓名，1-64 个字符 |
| deptName | Body string | 否 | 部门，最长 64；传空字符串表示清空 |
| email | Body string | 否 | 邮箱，最长 128；传空字符串表示清空 |

- 请求示例：

```text
PUT /api/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "realName": "张伟",
  "deptName": "网络规划研究院",
  "email": "zhangwei.ops@example.com"
}
```

- 响应格式（HTTP 200，返回修改后的完整用户对象）：

```json
{
  "code": 0,
  "msg": "资料修改成功",
  "data": {
    "id": 1,
    "username": "yan_zhangwei",
    "realName": "张伟",
    "role": "yan_admin",
    "deptName": "网络规划研究院",
    "email": "zhangwei.ops@example.com",
    "status": 1,
    "createdAt": "2026-10-08T01:00:00.000Z"
  }
}
```

- 失败响应（HTTP 400）：

```json
{ "code": 400, "msg": "邮箱不能超过 128 个字符", "data": null }
```

- 说明：未在请求体出现的字段保持原值；账号、角色、状态不可通过该接口修改。
- 修改时间：2026-12-03 15:40:00

---

## 接口 31：修改登录密码

- 接口路径：`/api/auth/password`
- HTTP 方法：`PUT`
- 请求参数：

| 参数名 | 位置/类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| Authorization | 请求头 string | 是 | `Bearer <token>` |
| oldPassword | Body string | 是 | 原密码 |
| newPassword | Body string | 是 | 新密码，长度不少于 8 位 |

- 请求示例：

```text
PUT /api/auth/password
Authorization: Bearer <token>
Content-Type: application/json

{
  "oldPassword": "<old-password>",
  "newPassword": "<new-password>"
}
```

- 响应格式（HTTP 200）：

```json
{ "code": 0, "msg": "密码修改成功", "data": null }
```

- 失败响应（原密码错误或新密码过短，HTTP 400）：

```json
{ "code": 400, "msg": "原密码不正确", "data": null }
```

```json
{ "code": 400, "msg": "新密码长度不少于 8 位", "data": null }
```

- 失败响应（未登录，HTTP 401）：

```json
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
```

- 说明：改密成功后吊销该用户除当前令牌外的全部其它登录会话，当前会话继续有效。
- 修改时间：2026-12-03 15:40:00

---

# 后台管理接口（2026-12-03 扩展）

## 后台管理通用约定

- 全部接口需登录，统一使用 `Authorization: Bearer <token>`。
- 未登录、令牌无效或已过期统一返回 HTTP 401 `{ "code": 401, "msg": "未登录或登录已过期", "data": null }`。
- 列表分页参数：`page` 默认 1，`pageSize` 默认 10、上限 100，`keyword` 截断 100 个字符；响应 `data` 固定包含 `list`、`total`、`page`、`pageSize`。
- 路径主键必须是正整数，否则返回 HTTP 400；记录不存在返回 HTTP 404。
- 创建时唯一键冲突返回 HTTP 409，例如告警编号或指纹重复、故障编号重复、变更编号重复。
- 时间字段格式统一为 `YYYY-MM-DD HH:mm` 或 `YYYY-MM-DD HH:mm:ss`，非法时间返回 HTTP 400。
- 创建与更新会自动写入审计字段：操作人取当前登录账号，写入 `yan_created_by` / `yan_updated_by`。
- 更新接口只更新请求体中出现的字段，未出现的字段保持不变；请求体没有任何可更新字段时返回 HTTP 400 `{ "code": 400, "msg": "没有可更新的字段", "data": null }`。

---

## 接口 32：后台告警列表

- 接口路径：`/api/admin/alerts`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| Authorization | 请求头 | string | 是 | `Bearer <token>` |
| page | query | number | 否 | 页码，默认 1 |
| pageSize | query | number | 否 | 每页条数，默认 10，最大 100 |
| keyword | query | string | 否 | 匹配告警标题、告警编号、来源系统 |
| severity | query | string | 否 | `critical` / `warning` / `info` |
| status | query | string | 否 | `firing` / `resolved` / `suppressed` |

- 请求示例：

```text
GET /api/admin/alerts?page=1&pageSize=10&severity=critical&status=firing
Authorization: Bearer <token>
```

- 响应格式（HTTP 200）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "list": [
      {
        "id": 1,
        "code": "ALT-20261203-001",
        "title": "AMF 信令链路利用率超过 90%",
        "severity": "critical",
        "status": "firing",
        "source": "5G核心网网管",
        "fingerprint": "fp-amf-sctp-20261203-0912",
        "firedAt": "2026-12-03 09:12:00",
        "resolvedAt": null,
        "nodeId": 1
      }
    ],
    "total": 1,
    "page": 1,
    "pageSize": 10
  }
}
```

- 修改时间：2026-12-03 15:40:00

---

## 接口 33：后台创建告警

- 接口路径：`/api/admin/alerts`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| code | string | 是 | 告警编号，最长 64，唯一 |
| title | string | 是 | 告警标题，最长 200 |
| severity | string | 否 | 默认 `warning`，可选 `critical` / `warning` / `info` |
| status | string | 否 | 默认 `firing`，可选 `firing` / `resolved` / `suppressed` |
| source | string | 是 | 告警来源系统，最长 64 |
| fingerprint | string | 是 | 告警指纹，最长 128，唯一 |
| firedAt | string | 是 | 发生时间 |
| resolvedAt | string | 否 | 恢复时间，可空 |
| nodeId | number | 否 | 关联服务节点 ID，正整数，可空 |

- 请求示例：

```text
POST /api/admin/alerts
Authorization: Bearer <token>
Content-Type: application/json

{
  "code": "ALT-20261203-009",
  "title": "城东机房空调回风温度偏高",
  "severity": "warning",
  "status": "firing",
  "source": "动环监控",
  "fingerprint": "fp-hvac-east-20261203-1245",
  "firedAt": "2026-12-03 12:45:00",
  "resolvedAt": null,
  "nodeId": 7
}
```

- 响应格式（HTTP 200，返回创建后的完整详情）：

```json
{
  "code": 0,
  "msg": "创建成功",
  "data": {
    "id": 9,
    "code": "ALT-20261203-009",
    "title": "城东机房空调回风温度偏高",
    "severity": "warning",
    "status": "firing",
    "source": "动环监控",
    "fingerprint": "fp-hvac-east-20261203-1245",
    "firedAt": "2026-12-03 12:45:00",
    "resolvedAt": null,
    "nodeId": 7,
    "createdBy": "yan_zhangwei",
    "createdAt": "2026-12-03 15:12:00",
    "updatedBy": "yan_zhangwei",
    "updatedAt": "2026-12-03 15:12:00"
  }
}
```

- 失败响应（唯一键冲突，HTTP 409）：

```json
{ "code": 409, "msg": "告警编号或指纹已存在", "data": null }
```

- 失败响应（必填缺失，HTTP 400）：

```json
{ "code": 400, "msg": "告警标题不能为空", "data": null }
```

- 修改时间：2026-12-03 15:40:00

---

## 接口 34：后台告警详情

- 接口路径：`/api/admin/alerts/{id}`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| Authorization | 请求头 | string | 是 | `Bearer <token>` |
| id | path | number | 是 | 告警主键，正整数 |

- 请求示例：

```text
GET /api/admin/alerts/9
Authorization: Bearer <token>
```

- 响应格式（HTTP 200）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "id": 9,
    "code": "ALT-20261203-009",
    "title": "城东机房空调回风温度偏高",
    "severity": "warning",
    "status": "firing",
    "source": "动环监控",
    "fingerprint": "fp-hvac-east-20261203-1245",
    "firedAt": "2026-12-03 12:45:00",
    "resolvedAt": null,
    "nodeId": 7,
    "createdBy": "yan_zhangwei",
    "createdAt": "2026-12-03 15:12:00",
    "updatedBy": "yan_zhangwei",
    "updatedAt": "2026-12-03 15:12:00"
  }
}
```

- 失败响应（HTTP 404）：

```json
{ "code": 404, "msg": "告警不存在", "data": null }
```

- 失败响应（ID 非法，HTTP 400）：

```json
{ "code": 400, "msg": "告警ID不合法", "data": null }
```

- 修改时间：2026-12-03 15:40:00

---

## 接口 35：后台更新告警

- 接口路径：`/api/admin/alerts/{id}`
- HTTP 方法：`PUT`
- 请求参数：

| 参数名 | 位置/类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| Authorization | 请求头 string | 是 | `Bearer <token>` |
| id | path number | 是 | 告警主键，正整数 |
| code | Body string | 否 | 告警编号，最长 64 |
| title | Body string | 否 | 告警标题，最长 200 |
| severity | Body string | 否 | `critical` / `warning` / `info` |
| status | Body string | 否 | `firing` / `resolved` / `suppressed` |
| source | Body string | 否 | 来源系统，最长 64 |
| fingerprint | Body string | 否 | 告警指纹，最长 128 |
| firedAt | Body string | 否 | 发生时间 |
| resolvedAt | Body string | 否 | 恢复时间，可传 null |
| nodeId | Body number | 否 | 服务节点 ID，正整数或 null |

- 请求示例：

```text
PUT /api/admin/alerts/9
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "resolved",
  "resolvedAt": "2026-12-03 13:20:00"
}
```

- 响应格式（HTTP 200，返回更新后的完整详情）：

```json
{
  "code": 0,
  "msg": "更新成功",
  "data": {
    "id": 9,
    "code": "ALT-20261203-009",
    "title": "城东机房空调回风温度偏高",
    "severity": "warning",
    "status": "resolved",
    "source": "动环监控",
    "fingerprint": "fp-hvac-east-20261203-1245",
    "firedAt": "2026-12-03 12:45:00",
    "resolvedAt": "2026-12-03 13:20:00",
    "nodeId": 7,
    "createdBy": "yan_zhangwei",
    "createdAt": "2026-12-03 15:12:00",
    "updatedBy": "yan_zhangwei",
    "updatedAt": "2026-12-03 15:40:00"
  }
}
```

- 失败响应（HTTP 400）：

```json
{ "code": 400, "msg": "没有可更新的字段", "data": null }
```

- 失败响应（HTTP 404）：

```json
{ "code": 404, "msg": "告警不存在", "data": null }
```

- 修改时间：2026-12-03 15:40:00

---

## 接口 36：后台删除告警

- 接口路径：`/api/admin/alerts/{id}`
- HTTP 方法：`DELETE`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| Authorization | 请求头 | string | 是 | `Bearer <token>` |
| id | path | number | 是 | 告警主键，正整数 |

- 请求示例：

```text
DELETE /api/admin/alerts/9
Authorization: Bearer <token>
```

- 响应格式（HTTP 200）：

```json
{ "code": 0, "msg": "删除成功", "data": { "id": 9 } }
```

- 失败响应（HTTP 404）：

```json
{ "code": 404, "msg": "告警不存在", "data": null }
```

- 修改时间：2026-12-03 15:40:00

---

## 接口 37：后台故障列表

- 接口路径：`/api/admin/incidents`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| Authorization | 请求头 | string | 是 | `Bearer <token>` |
| page | query | number | 否 | 页码，默认 1 |
| pageSize | query | number | 否 | 每页条数，默认 10，最大 100 |
| keyword | query | string | 否 | 匹配故障标题、故障编号 |
| severity | query | string | 否 | `critical` / `warning` / `info` |
| status | query | string | 否 | `open` / `diagnosing` / `resolved` / `closed` |

- 请求示例：

```text
GET /api/admin/incidents?page=1&pageSize=10&status=diagnosing
Authorization: Bearer <token>
```

- 响应格式（HTTP 200）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "list": [
      {
        "id": 1,
        "code": "INC-20261203-001",
        "title": "核心网 AMF 信令链路拥塞",
        "status": "diagnosing",
        "severity": "critical",
        "startedAt": "2026-12-03 09:15:00",
        "resolvedAt": null,
        "rootCauseSummary": "初步定位 AMF-02 实例线程池耗尽，与 5.2.1 版本升级相关。",
        "nodeId": 1
      }
    ],
    "total": 1,
    "page": 1,
    "pageSize": 10
  }
}
```

- 修改时间：2026-12-03 15:40:00

---

## 接口 38：后台创建故障

- 接口路径：`/api/admin/incidents`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| code | string | 是 | 故障编号，最长 64，唯一 |
| title | string | 是 | 故障标题，最长 200 |
| status | string | 否 | 默认 `open`，可选 `open` / `diagnosing` / `resolved` / `closed` |
| severity | string | 否 | 默认 `warning`，可选 `critical` / `warning` / `info` |
| startedAt | string | 是 | 开始时间 |
| resolvedAt | string | 否 | 恢复时间，可空 |
| rootCauseSummary | string | 否 | 根因摘要，长文本，可空 |
| nodeId | number | 否 | 关联服务节点 ID，正整数，可空 |

- 请求示例：

```text
POST /api/admin/incidents
Authorization: Bearer <token>
Content-Type: application/json

{
  "code": "INC-20261203-006",
  "title": "城东片区基站批量退服",
  "status": "open",
  "severity": "critical",
  "startedAt": "2026-12-03 10:20:00",
  "resolvedAt": null,
  "rootCauseSummary": "接入环光缆中断导致城东片区 23 个小区退服，正在抢修。",
  "nodeId": 4
}
```

- 响应格式（HTTP 200，返回创建后的完整详情）：

```json
{
  "code": 0,
  "msg": "创建成功",
  "data": {
    "id": 6,
    "code": "INC-20261203-006",
    "title": "城东片区基站批量退服",
    "status": "open",
    "severity": "critical",
    "startedAt": "2026-12-03 10:20:00",
    "resolvedAt": null,
    "rootCauseSummary": "接入环光缆中断导致城东片区 23 个小区退服，正在抢修。",
    "nodeId": 4,
    "createdBy": "yan_zhangwei",
    "createdAt": "2026-12-03 15:16:00",
    "updatedBy": "yan_zhangwei",
    "updatedAt": "2026-12-03 15:16:00"
  }
}
```

- 失败响应（HTTP 409）：

```json
{ "code": 409, "msg": "故障编号已存在", "data": null }
```

- 失败响应（HTTP 400）：

```json
{ "code": 400, "msg": "故障开始时间不能为空", "data": null }
```

- 修改时间：2026-12-03 15:40:00

---

## 接口 39：后台故障详情

- 接口路径：`/api/admin/incidents/{id}`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| Authorization | 请求头 | string | 是 | `Bearer <token>` |
| id | path | number | 是 | 故障主键，正整数 |

- 请求示例：

```text
GET /api/admin/incidents/6
Authorization: Bearer <token>
```

- 响应格式（HTTP 200）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "id": 6,
    "code": "INC-20261203-006",
    "title": "城东片区基站批量退服",
    "status": "open",
    "severity": "critical",
    "startedAt": "2026-12-03 10:20:00",
    "resolvedAt": null,
    "rootCauseSummary": "接入环光缆中断导致城东片区 23 个小区退服，正在抢修。",
    "nodeId": 4,
    "createdBy": "yan_zhangwei",
    "createdAt": "2026-12-03 15:16:00",
    "updatedBy": "yan_zhangwei",
    "updatedAt": "2026-12-03 15:16:00"
  }
}
```

- 失败响应（HTTP 404）：

```json
{ "code": 404, "msg": "故障不存在", "data": null }
```

- 失败响应（ID 非法，HTTP 400）：

```json
{ "code": 400, "msg": "故障ID不合法", "data": null }
```

- 修改时间：2026-12-03 15:40:00

---

## 接口 40：后台更新故障

- 接口路径：`/api/admin/incidents/{id}`
- HTTP 方法：`PUT`
- 请求参数：

| 参数名 | 位置/类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| Authorization | 请求头 string | 是 | `Bearer <token>` |
| id | path number | 是 | 故障主键，正整数 |
| code | Body string | 否 | 故障编号，最长 64 |
| title | Body string | 否 | 故障标题，最长 200 |
| status | Body string | 否 | `open` / `diagnosing` / `resolved` / `closed` |
| severity | Body string | 否 | `critical` / `warning` / `info` |
| startedAt | Body string | 否 | 开始时间 |
| resolvedAt | Body string | 否 | 恢复时间，可传 null |
| rootCauseSummary | Body string | 否 | 根因摘要，可传 null |
| nodeId | Body number | 否 | 服务节点 ID，正整数或 null |

- 请求示例：

```text
PUT /api/admin/incidents/6
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "resolved",
  "resolvedAt": "2026-12-03 14:05:00",
  "rootCauseSummary": "接入环光缆中断，已更换受损光缆段落并恢复业务。"
}
```

- 响应格式（HTTP 200，返回更新后的完整详情）：

```json
{
  "code": 0,
  "msg": "更新成功",
  "data": {
    "id": 6,
    "code": "INC-20261203-006",
    "title": "城东片区基站批量退服",
    "status": "resolved",
    "severity": "critical",
    "startedAt": "2026-12-03 10:20:00",
    "resolvedAt": "2026-12-03 14:05:00",
    "rootCauseSummary": "接入环光缆中断，已更换受损光缆段落并恢复业务。",
    "nodeId": 4,
    "createdBy": "yan_zhangwei",
    "createdAt": "2026-12-03 15:16:00",
    "updatedBy": "yan_zhangwei",
    "updatedAt": "2026-12-03 15:40:00"
  }
}
```

- 失败响应（HTTP 404）：

```json
{ "code": 404, "msg": "故障不存在", "data": null }
```

- 修改时间：2026-12-03 15:40:00

---

## 接口 41：后台删除故障

- 接口路径：`/api/admin/incidents/{id}`
- HTTP 方法：`DELETE`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| Authorization | 请求头 | string | 是 | `Bearer <token>` |
| id | path | number | 是 | 故障主键，正整数 |

- 请求示例：

```text
DELETE /api/admin/incidents/6
Authorization: Bearer <token>
```

- 响应格式（HTTP 200）：

```json
{ "code": 0, "msg": "删除成功", "data": { "id": 6 } }
```

- 失败响应（HTTP 404）：

```json
{ "code": 404, "msg": "故障不存在", "data": null }
```

- 修改时间：2026-12-03 15:40:00

---

## 接口 42：后台变更列表

- 接口路径：`/api/admin/changes`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| Authorization | 请求头 | string | 是 | `Bearer <token>` |
| page | query | number | 否 | 页码，默认 1 |
| pageSize | query | number | 否 | 每页条数，默认 10，最大 100 |
| keyword | query | string | 否 | 匹配变更标题、变更编号、版本号 |
| env | query | string | 否 | `test` / `staging` / `prod` |
| riskLevel | query | string | 否 | `high` / `medium` / `low` |
| status | query | string | 否 | `draft` / `approved` / `released` / `failed` / `rolled_back` |

- 请求示例：

```text
GET /api/admin/changes?page=1&pageSize=10&env=prod&riskLevel=high&status=approved
Authorization: Bearer <token>
```

- 响应格式（HTTP 200）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "list": [
      {
        "id": 4,
        "code": "CHG-20261203-004",
        "title": "传输 OTN 单板替换",
        "version": "v1.8.2",
        "env": "prod",
        "status": "approved",
        "riskLevel": "high",
        "plannedAt": "2026-12-03 14:00:00",
        "releasedAt": null,
        "rollbackPlan": "保留原单板配置，异常时回切至备用板卡。",
        "approvalStatus": "approved"
      }
    ],
    "total": 1,
    "page": 1,
    "pageSize": 10
  }
}
```

- 修改时间：2026-12-03 15:40:00

---

## 接口 43：后台创建变更

- 接口路径：`/api/admin/changes`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| code | string | 是 | 变更编号，最长 64，唯一 |
| title | string | 是 | 变更标题，最长 200 |
| version | string | 是 | 版本号，最长 64 |
| env | string | 否 | 默认 `prod`，可选 `test` / `staging` / `prod` |
| status | string | 否 | 默认 `draft`，可选 `draft` / `approved` / `released` / `failed` / `rolled_back` |
| riskLevel | string | 否 | 默认 `medium`，可选 `high` / `medium` / `low` |
| plannedAt | string | 否 | 计划时间，可空 |
| releasedAt | string | 否 | 发布时间，可空 |
| rollbackPlan | string | 否 | 回滚方案，长文本，可空 |
| approvalStatus | string | 否 | 默认 `pending`，可选 `pending` / `approved` / `rejected` |

- 请求示例：

```text
POST /api/admin/changes
Authorization: Bearer <token>
Content-Type: application/json

{
  "code": "CHG-20261203-007",
  "title": "核心网 AMF 版本升级",
  "version": "v5.2.1",
  "env": "prod",
  "status": "approved",
  "riskLevel": "high",
  "plannedAt": "2026-12-04 01:00:00",
  "releasedAt": null,
  "rollbackPlan": "保留 v5.1.9 镜像，异常时按实例分批回滚。",
  "approvalStatus": "approved"
}
```

- 响应格式（HTTP 200，返回创建后的完整详情）：

```json
{
  "code": 0,
  "msg": "创建成功",
  "data": {
    "id": 7,
    "code": "CHG-20261203-007",
    "title": "核心网 AMF 版本升级",
    "version": "v5.2.1",
    "env": "prod",
    "status": "approved",
    "riskLevel": "high",
    "plannedAt": "2026-12-04 01:00:00",
    "releasedAt": null,
    "rollbackPlan": "保留 v5.1.9 镜像，异常时按实例分批回滚。",
    "approvalStatus": "approved",
    "createdBy": "yan_zhangwei",
    "createdAt": "2026-12-03 15:22:00",
    "updatedBy": "yan_zhangwei",
    "updatedAt": "2026-12-03 15:22:00"
  }
}
```

- 失败响应（HTTP 409）：

```json
{ "code": 409, "msg": "变更编号已存在", "data": null }
```

- 失败响应（枚举不合法，HTTP 400）：

```json
{ "code": 400, "msg": "风险等级需为 high/medium/low 之一", "data": null }
```

- 修改时间：2026-12-03 15:40:00

---

## 接口 44：后台变更详情

- 接口路径：`/api/admin/changes/{id}`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| Authorization | 请求头 | string | 是 | `Bearer <token>` |
| id | path | number | 是 | 变更主键，正整数 |

- 请求示例：

```text
GET /api/admin/changes/7
Authorization: Bearer <token>
```

- 响应格式（HTTP 200）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "id": 7,
    "code": "CHG-20261203-007",
    "title": "核心网 AMF 版本升级",
    "version": "v5.2.1",
    "env": "prod",
    "status": "approved",
    "riskLevel": "high",
    "plannedAt": "2026-12-04 01:00:00",
    "releasedAt": null,
    "rollbackPlan": "保留 v5.1.9 镜像，异常时按实例分批回滚。",
    "approvalStatus": "approved",
    "createdBy": "yan_zhangwei",
    "createdAt": "2026-12-03 15:22:00",
    "updatedBy": "yan_zhangwei",
    "updatedAt": "2026-12-03 15:22:00"
  }
}
```

- 失败响应（HTTP 404）：

```json
{ "code": 404, "msg": "变更不存在", "data": null }
```

- 失败响应（ID 非法，HTTP 400）：

```json
{ "code": 400, "msg": "变更ID不合法", "data": null }
```

- 修改时间：2026-12-03 15:40:00

---

## 接口 45：后台更新变更

- 接口路径：`/api/admin/changes/{id}`
- HTTP 方法：`PUT`
- 请求参数：

| 参数名 | 位置/类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| Authorization | 请求头 string | 是 | `Bearer <token>` |
| id | path number | 是 | 变更主键，正整数 |
| code | Body string | 否 | 变更编号，最长 64 |
| title | Body string | 否 | 变更标题，最长 200 |
| version | Body string | 否 | 版本号，最长 64 |
| env | Body string | 否 | `test` / `staging` / `prod` |
| status | Body string | 否 | `draft` / `approved` / `released` / `failed` / `rolled_back` |
| riskLevel | Body string | 否 | `high` / `medium` / `low` |
| plannedAt | Body string | 否 | 计划时间，可传 null |
| releasedAt | Body string | 否 | 发布时间，可传 null |
| rollbackPlan | Body string | 否 | 回滚方案，可传 null |
| approvalStatus | Body string | 否 | `pending` / `approved` / `rejected` |

- 请求示例：

```text
PUT /api/admin/changes/7
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "released",
  "releasedAt": "2026-12-03 15:30:00"
}
```

- 响应格式（HTTP 200，返回更新后的完整详情）：

```json
{
  "code": 0,
  "msg": "更新成功",
  "data": {
    "id": 7,
    "code": "CHG-20261203-007",
    "title": "核心网 AMF 版本升级",
    "version": "v5.2.1",
    "env": "prod",
    "status": "released",
    "riskLevel": "high",
    "plannedAt": "2026-12-04 01:00:00",
    "releasedAt": "2026-12-03 15:30:00",
    "rollbackPlan": "保留 v5.1.9 镜像，异常时按实例分批回滚。",
    "approvalStatus": "approved",
    "createdBy": "yan_zhangwei",
    "createdAt": "2026-12-03 15:22:00",
    "updatedBy": "yan_zhangwei",
    "updatedAt": "2026-12-03 15:40:00"
  }
}
```

- 失败响应（HTTP 404）：

```json
{ "code": 404, "msg": "变更不存在", "data": null }
```

- 修改时间：2026-12-03 15:40:00

---

## 接口 46：后台删除变更

- 接口路径：`/api/admin/changes/{id}`
- HTTP 方法：`DELETE`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| Authorization | 请求头 | string | 是 | `Bearer <token>` |
| id | path | number | 是 | 变更主键，正整数 |

- 请求示例：

```text
DELETE /api/admin/changes/7
Authorization: Bearer <token>
```

- 响应格式（HTTP 200）：

```json
{ "code": 0, "msg": "删除成功", "data": { "id": 7 } }
```

- 失败响应（HTTP 404）：

```json
{ "code": 404, "msg": "变更不存在", "data": null }
```

- 修改时间：2026-12-03 15:40:00

---

## 接口 47：统计看板

- 接口路径：`/api/stats/dashboard`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| days | query | number | 否 | 统计天数，默认 7，取值限制 1-30 |

- 请求示例：

```text
GET /api/stats/dashboard?days=7
```

- 响应格式（HTTP 200）：`alertTrend` 按本地日期补齐为连续 `days` 天（缺失日期补 0），`severityDistribution` 与 `changeRisk` 按 `days` 时间窗统计，`incidentStatus` 为全量故障状态分布。

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "days": 7,
    "alertTrend": [
      { "date": "2026-11-27", "critical": 1, "warning": 2, "info": 0, "total": 3 },
      { "date": "2026-11-28", "critical": 0, "warning": 1, "info": 1, "total": 2 },
      { "date": "2026-11-29", "critical": 2, "warning": 0, "info": 1, "total": 3 },
      { "date": "2026-11-30", "critical": 1, "warning": 3, "info": 0, "total": 4 },
      { "date": "2026-12-01", "critical": 0, "warning": 2, "info": 2, "total": 4 },
      { "date": "2026-12-02", "critical": 3, "warning": 1, "info": 0, "total": 4 },
      { "date": "2026-12-03", "critical": 2, "warning": 2, "info": 1, "total": 5 }
    ],
    "severityDistribution": [
      { "severity": "critical", "count": 9 },
      { "severity": "warning", "count": 11 },
      { "severity": "info", "count": 5 }
    ],
    "incidentStatus": [
      { "status": "open", "count": 2 },
      { "status": "diagnosing", "count": 1 },
      { "status": "resolved", "count": 3 },
      { "status": "closed", "count": 2 }
    ],
    "changeRisk": [
      { "riskLevel": "high", "count": 4 },
      { "riskLevel": "medium", "count": 3 },
      { "riskLevel": "low", "count": 2 }
    ]
  }
}
```

- 失败响应（HTTP 500）：

```json
{ "code": 500, "msg": "平台统计查询失败", "data": null }
```

- 说明：`days` 非法或超出范围时按就近边界归一（小于 1 取 1，大于 30 取 30）。
- 修改时间：2026-12-03 15:40:00

---

## 接口 48：告警关联推荐

- 接口路径：`/api/alerts/{id}/correlations`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| id | path | number | 是 | 告警主键，正整数 |

- 请求示例：

```text
GET /api/alerts/1/correlations
```

- 响应格式（HTTP 200）：`params` 为算法参数；`changes`、`incidents` 按 `totalScore` 降序取前 `topN` 条；`hasStrongEvidence` 表示是否存在 `totalScore >= threshold` 的候选。

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "alertId": 1,
    "hasStrongEvidence": true,
    "params": {
      "tauMinutes": 60,
      "wTime": 0.6,
      "wTopology": 0.4,
      "topN": 3,
      "threshold": 0.2,
      "windowMinutes": 360
    },
    "changes": [
      {
        "id": 1,
        "code": "CHG-20261203-001",
        "title": "核心网 AMF 版本升级",
        "status": "released",
        "version": "v5.2.1",
        "env": "prod",
        "riskLevel": "high",
        "happenedAt": "2026-12-03 08:42:00",
        "deltaMinutes": -30,
        "timeScore": 0.6065,
        "topologyScore": 1,
        "totalScore": 0.7639
      }
    ],
    "incidents": [
      {
        "id": 1,
        "code": "INC-20261203-001",
        "title": "核心网 AMF 信令链路拥塞",
        "status": "diagnosing",
        "severity": "critical",
        "rootCauseSummary": "初步定位 AMF-02 实例线程池耗尽。",
        "happenedAt": "2026-12-03 09:15:00",
        "deltaMinutes": 3,
        "timeScore": 0.9512,
        "topologyScore": 1,
        "totalScore": 0.9707
      }
    ]
  }
}
```

- 字段说明：
  - `deltaMinutes` = 候选发生时间 − 告警发生时间，单位分钟，保留 1 位小数。
  - `timeScore` = `exp(-|deltaMinutes| / tauMinutes)`，保留 4 位小数。
  - `topologyScore` 按服务依赖最短跳数映射：0 跳 1.0、1 跳 0.7、2 跳 0.4，其它 0。
  - `totalScore` = `wTime * timeScore + wTopology * topologyScore`，保留 4 位小数。
- 失败响应（ID 非法，HTTP 400）：

```json
{ "code": 400, "msg": "告警 ID 不合法", "data": null }
```

- 失败响应（HTTP 404）：

```json
{ "code": 404, "msg": "告警不存在", "data": null }
```

- 修改时间：2026-12-03 15:40:00

---

## 接口 49：查询告警 AI 诊断简报

- 接口路径：`/api/alerts/{id}/ai-summary`
- HTTP 方法：`GET`
- 请求参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| id | path | number | 是 | 告警主键，正整数 |

- 请求示例：

```text
GET /api/alerts/1/ai-summary
```

- 响应格式（HTTP 200，存在最近一次简报）：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "summary": "AMF-02 实例线程池耗尽导致信令链路利用率升高，时间上与 08:42 完成的 AMF v5.2.1 升级高度吻合，拓扑上该实例位于核心网信令处理集群，建议优先排查版本升级引入的线程池配置变更。",
    "possible_causes": [
      {
        "cause": "AMF v5.2.1 升级后线程池参数配置不当",
        "confidence": "high",
        "evidence": "关联变更 CHG-20261203-001 于告警前 30 分钟发布，评分 0.76；AMF-02 线程池指标异常。"
      }
    ],
    "suggested_actions": [
      "回滚 AMF-02 至 v5.1.9 并观察 SCTP 重传率",
      "临时摘除 AMF-02 实例，将信令流量调度至 AMF-01"
    ],
    "human_review_required": true,
    "status": "success",
    "model": "deepseek-chat",
    "generatedAt": "2026-12-03 15:35:12"
  }
}
```

- 响应格式（HTTP 200，尚无简报）：

```json
{ "code": 0, "msg": "暂无智能诊断简报", "data": null }
```

- 失败响应（ID 非法，HTTP 400）：

```json
{ "code": 400, "msg": "告警ID参数不合法", "data": null }
```

- 失败响应（告警不存在，HTTP 404）：

```json
{ "code": 404, "msg": "告警不存在", "data": null }
```

- 字段与数据库字段映射：

| 响应字段 | 数据库字段 |
| --- | --- |
| summary | yan_alert_ai_summary.yan_summary |
| possible_causes | yan_alert_ai_summary.yan_possible_causes（JSON） |
| suggested_actions | yan_alert_ai_summary.yan_suggested_actions（JSON） |
| human_review_required | yan_alert_ai_summary.yan_human_review_required（转布尔） |
| status | yan_alert_ai_summary.yan_status |
| model | yan_alert_ai_summary.yan_model_name |
| generatedAt | yan_alert_ai_summary.yan_created_at |

- 说明：按 `yan_created_at` 倒序取最近一条，不触发生成。
- 修改时间：2026-12-03 15:40:00

---

## 接口 50：生成告警 AI 诊断简报

- 接口路径：`/api/alerts/{id}/ai-summary`
- HTTP 方法：`POST`
- 请求参数：

| 参数名 | 位置/类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| id | path number | 是 | 告警主键，正整数 |
| refresh | Body boolean | 否 | `true` 强制重新生成；缺省或 `false` 时复用 5 分钟内的最近简报 |

- 请求示例：

```text
POST /api/alerts/1/ai-summary
Content-Type: application/json

{ "refresh": true }
```

- 响应格式（HTTP 200，模型正常返回且 JSON 校验通过）：

```json
{
  "code": 0,
  "msg": "生成成功",
  "data": {
    "summary": "AMF-02 实例线程池耗尽导致信令链路利用率升高，时间上与 08:42 完成的 AMF v5.2.1 升级高度吻合，拓扑上该实例位于核心网信令处理集群，建议优先排查版本升级引入的线程池配置变更。",
    "possible_causes": [
      {
        "cause": "AMF v5.2.1 升级后线程池参数配置不当",
        "confidence": "high",
        "evidence": "关联变更 CHG-20261203-001 于告警前 30 分钟发布，评分 0.76；AMF-02 线程池指标异常。"
      },
      {
        "cause": "SCTP 链路重传导致信令堆积",
        "confidence": "medium",
        "evidence": "SCTP 重传率指标在 09:05 后持续上升。"
      }
    ],
    "suggested_actions": [
      "回滚 AMF-02 至 v5.1.9 并观察 SCTP 重传率",
      "临时摘除 AMF-02 实例，将信令流量调度至 AMF-01"
    ],
    "human_review_required": true,
    "status": "success",
    "model": "deepseek-chat",
    "generatedAt": "2026-12-03 15:35:12"
  }
}
```

- 响应格式（HTTP 200，模型输出无法解析为约定 JSON 时降级）：

```json
{
  "code": 0,
  "msg": "生成成功",
  "data": {
    "summary": "告警发生在 AMF 信令处理集群，时间上接近 08:42 的版本升级，建议结合 Runbook 人工复核线程池与 SCTP 链路指标。",
    "possible_causes": [],
    "suggested_actions": [],
    "human_review_required": true,
    "status": "fallback",
    "model": "deepseek-chat",
    "generatedAt": "2026-12-03 15:35:12"
  }
}
```

- 失败响应（未配置大模型密钥，HTTP 503）：

```json
{ "code": 503, "msg": "大模型服务未配置", "data": null }
```

- 失败响应（HTTP 404）：

```json
{ "code": 404, "msg": "告警不存在", "data": null }
```

- 字段说明：
  - `possible_causes[].confidence` 仅允许 `high` / `medium` / `low`。
  - `status` 为 `success` 表示模型 JSON 校验通过；为 `fallback` 表示模型输出无法解析，仅保留纯文本摘要，`possible_causes` 与 `suggested_actions` 返回空数组，且 `human_review_required` 强制为 `true`。
  - 每次生成都会写入 `yan_alert_ai_summary`；生成人未登录时记录为 `anonymous`。
- 修改时间：2026-12-03 15:40:00

---

## 2026-12-03 安全加固修订

本节记录登录鉴权启用后的接口安全边界，涉及注册、后台管理与告警诊断简报。

### 1. 注册接口忽略客户端角色

- 接口路径：`/api/auth/register`
- HTTP 方法：`POST`
- 请求参数（示例，`role` 即使传入也会被忽略）：

```json
{
  "username": "yan_demo_viewer",
  "password": "Yan@123456",
  "realName": "演示只读账号",
  "role": "yan_admin"
}
```

- 行为说明：服务端固定写入 `yan_viewer`，响应中的用户角色始终为 `yan_viewer`，避免客户端提权。
- 响应格式（HTTP 200，`data` 为脱敏用户对象，不含口令哈希）：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": {
    "id": 21,
    "username": "yan_demo_viewer",
    "realName": "演示只读账号",
    "role": "yan_viewer",
    "deptName": null,
    "email": null,
    "status": 1,
    "createdAt": "2026-12-03T10:00:00.000Z"
  }
}
```

### 2. 后台管理接口角色限制

- 接口路径：`/api/admin/alerts`、`/api/admin/incidents`、`/api/admin/changes` 及其 `/:id` 子路径
- HTTP 方法：`GET` / `POST` / `PUT` / `DELETE`
- 鉴权要求：请求头携带 `Authorization: Bearer <token>`，且令牌对应用户角色必须为 `yan_admin`。
- 失败响应（非管理员，HTTP 403）：

```json
{ "code": 403, "msg": "无权访问后台管理", "data": null }
```

- 失败响应（未登录或令牌失效，HTTP 401）：

```json
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
```

### 3. 告警诊断简报需登录

- 接口路径：`/api/alerts/:id/ai-summary`
- HTTP 方法：`GET` / `POST`
- 鉴权要求：请求头携带 `Authorization: Bearer <token>`；匿名请求不再允许。
- 失败响应（匿名访问，HTTP 401）：

```json
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
```

- 其余业务响应（200 / 400 / 404 / 503）与本节之前记录保持一致。

### 4. CORS 白名单

- 允许来源：`http://localhost:8509`、`http://127.0.0.1:8509`。
- 可通过环境变量 `CORS_ORIGINS`（逗号分隔）覆盖白名单。
- 已启用 `Authorization` 头，禁止使用 `Access-Control-Allow-Origin: *`，不使用 Cookie 凭据。

- 修改时间：2026-12-03 18:00:00

---
