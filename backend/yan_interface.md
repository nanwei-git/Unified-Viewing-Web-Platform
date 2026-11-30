<!--
  姓名：杨庆鸿
  学号：24002120509
  时间：创建日期 2026-11-30，最后修改日期 2026-11-30
  大模型：Space Bunny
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
