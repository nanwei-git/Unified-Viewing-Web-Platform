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
