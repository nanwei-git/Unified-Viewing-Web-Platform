<!--
  姓名：杨庆鸿
  学号：24002120509
  时间：创建日期 2026-11-30，最后修改日期 2026-11-30
  大模型：Space Bunny
-->

# 统一阅览平台数据库脚本记录

本文件每次建表、改表或插入数据后按执行顺序追加对应 SQL，禁止覆盖已有内容。

字符集统一 utf8mb4，按外键依赖顺序排列，仅凭本文件即可在新机器上完整重建数据库。

说明：数据库连接凭据由 backend/.env 提供，本文件不记录任何真实密码。

---

## 记录 1：初始化数据库、表结构与测试数据

- 执行时间：2026-11-30 15:56:20
- 数据库名：yan_unified_view_platform
- 涉及表：yan_users、yan_document_categories、yan_documents、yan_view_records
- 测试数据条数：yan_users 10 条、yan_document_categories 8 条、yan_documents 12 条、yan_view_records 16 条

```sql
/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

-- ============================================================
-- 统一阅览 Web 平台 数据库初始化脚本
-- 字符集统一 utf8mb4；执行顺序按外键依赖排列（主表 -> 从表）
-- 说明：本脚本不含真实数据库密码，连接凭据由 backend/.env 提供
-- ============================================================

CREATE DATABASE IF NOT EXISTS yan_unified_view_platform
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_general_ci;

USE yan_unified_view_platform;

-- 统一客户端连接字符集，避免中文多字节数据写入时被截断
SET NAMES utf8mb4;

-- ------------------------------------------------------------
-- 1. 用户表（当前阶段不启用登录，预留角色与凭据字段供二期鉴权使用）
-- ------------------------------------------------------------
DROP TABLE IF EXISTS yan_view_records;
DROP TABLE IF EXISTS yan_documents;
DROP TABLE IF EXISTS yan_document_categories;
DROP TABLE IF EXISTS yan_user_backgrounds;
DROP TABLE IF EXISTS yan_users;

CREATE TABLE yan_users (
  yan_user_id        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  yan_username       VARCHAR(64)     NOT NULL COMMENT '登录账号',
  yan_real_name      VARCHAR(64)     NOT NULL COMMENT '用户姓名',
  yan_password_hash  VARCHAR(128)    NOT NULL COMMENT '口令哈希（二期鉴权预留，当前不使用）',
  yan_role           VARCHAR(32)     NOT NULL DEFAULT 'yan_viewer' COMMENT '角色标识，二期角色体系预留',
  yan_dept_name      VARCHAR(64)              DEFAULT NULL COMMENT '所属部门',
  yan_email          VARCHAR(128)             DEFAULT NULL COMMENT '邮箱',
  yan_status         TINYINT         NOT NULL DEFAULT 1 COMMENT '状态：1启用 0停用',
  yan_created_by     VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by     VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_user_id),
  UNIQUE KEY uk_yan_users_username (yan_username),
  KEY idx_yan_users_role (yan_role),
  KEY idx_yan_users_dept (yan_dept_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='统一阅览平台用户表';

-- ------------------------------------------------------------
-- 2. 文档分类表
-- ------------------------------------------------------------
CREATE TABLE yan_document_categories (
  yan_category_id    INT UNSIGNED    NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  yan_category_name  VARCHAR(64)     NOT NULL COMMENT '分类名称',
  yan_parent_id      INT UNSIGNED    NOT NULL DEFAULT 0 COMMENT '父分类ID，0为顶级',
  yan_sort_order     INT             NOT NULL DEFAULT 0 COMMENT '排序序号',
  yan_status         TINYINT         NOT NULL DEFAULT 1 COMMENT '状态：1启用 0停用',
  yan_created_by     VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by     VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_category_id),
  UNIQUE KEY uk_yan_categories_name (yan_category_name),
  KEY idx_yan_categories_parent (yan_parent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='统一阅览平台文档分类表';

-- ------------------------------------------------------------
-- 3. 文档表
-- ------------------------------------------------------------
CREATE TABLE yan_documents (
  yan_document_id    BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '文档主键',
  yan_title          VARCHAR(200)    NOT NULL COMMENT '文档标题',
  yan_category_id    INT UNSIGNED    NOT NULL COMMENT '所属分类ID',
  yan_file_name      VARCHAR(255)    NOT NULL COMMENT '存储文件名',
  yan_file_type      VARCHAR(32)              DEFAULT NULL COMMENT '文件类型，如 pdf/docx/xlsx',
  yan_file_size      BIGINT UNSIGNED          DEFAULT NULL COMMENT '文件大小（字节）',
  yan_storage_path   VARCHAR(255)             DEFAULT NULL COMMENT '存储相对路径',
  yan_owner_id       BIGINT UNSIGNED NOT NULL COMMENT '文档责任人用户ID',
  yan_audience_level TINYINT         NOT NULL DEFAULT 1 COMMENT '阅览范围：1公开 2内部 3受限（二期权限预留）',
  yan_view_count     INT             NOT NULL DEFAULT 0 COMMENT '累计阅览次数',
  yan_status         TINYINT         NOT NULL DEFAULT 1 COMMENT '状态：1已发布 0已下架 2草稿',
  yan_publish_date   DATE                     DEFAULT NULL COMMENT '发布日期',
  yan_created_by     VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by     VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_document_id),
  KEY idx_yan_documents_category (yan_category_id),
  KEY idx_yan_documents_owner (yan_owner_id),
  KEY idx_yan_documents_status (yan_status),
  CONSTRAINT fk_yan_documents_category FOREIGN KEY (yan_category_id) REFERENCES yan_document_categories (yan_category_id),
  CONSTRAINT fk_yan_documents_owner FOREIGN KEY (yan_owner_id) REFERENCES yan_users (yan_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='统一阅览平台文档表';

-- ------------------------------------------------------------
-- 4. 阅览记录表
-- ------------------------------------------------------------
CREATE TABLE yan_view_records (
  yan_record_id       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '记录主键',
  yan_document_id     BIGINT UNSIGNED NOT NULL COMMENT '文档ID',
  yan_user_id         BIGINT UNSIGNED NOT NULL COMMENT '阅览用户ID',
  yan_view_at         DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '阅览时间',
  yan_duration_second INT             NOT NULL DEFAULT 0 COMMENT '本次阅览时长（秒）',
  yan_client_ip       VARCHAR(45)              DEFAULT NULL COMMENT '客户端IP',
  yan_user_agent      VARCHAR(255)             DEFAULT NULL COMMENT '客户端UA摘要',
  yan_created_by      VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by      VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_record_id),
  KEY idx_yan_records_document (yan_document_id),
  KEY idx_yan_records_user (yan_user_id),
  KEY idx_yan_records_view_at (yan_view_at),
  CONSTRAINT fk_yan_records_document FOREIGN KEY (yan_document_id) REFERENCES yan_documents (yan_document_id),
  CONSTRAINT fk_yan_records_user FOREIGN KEY (yan_user_id) REFERENCES yan_users (yan_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='统一阅览平台阅览记录表';

-- ============================================================
-- 测试数据（虚构的电信研发运维业务数据，不含真实个人信息）
-- 插入顺序：yan_users -> yan_document_categories -> yan_documents -> yan_view_records
-- ============================================================

INSERT INTO yan_users
  (yan_user_id, yan_username, yan_real_name, yan_password_hash, yan_role, yan_dept_name, yan_email, yan_status, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1, 'yan_zhangwei',   '张伟',   'yan_placeholder_hash_001', 'yan_admin',    '网络规划研究院',   'zhangwei.placeholder@example.com',   1, 'yan_system', '2026-03-02 09:10:00', 'yan_system', '2026-03-02 09:10:00'),
  (2, 'yan_liqiang',    '李强',   'yan_placeholder_hash_002', 'yan_maintain', '无线网络运维中心', 'liqiang.placeholder@example.com',    1, 'yan_system', '2026-03-02 09:12:00', 'yan_system', '2026-03-02 09:12:00'),
  (3, 'yan_wangmin',    '王敏',   'yan_placeholder_hash_003', 'yan_develop',  '核心网研发部',     'wangmin.placeholder@example.com',    1, 'yan_system', '2026-03-02 09:15:00', 'yan_system', '2026-03-02 09:15:00'),
  (4, 'yan_liuyang',    '刘洋',   'yan_placeholder_hash_004', 'yan_test',     '传输与承载实验室', 'liuyang.placeholder@example.com',    1, 'yan_system', '2026-03-03 08:40:00', 'yan_system', '2026-03-03 08:40:00'),
  (5, 'yan_chenjing',   '陈静',   'yan_placeholder_hash_005', 'yan_viewer',   '政企客户支撑部',   'chenjing.placeholder@example.com',   1, 'yan_system', '2026-03-03 08:44:00', 'yan_system', '2026-03-03 08:44:00'),
  (6, 'yan_zhaolei',    '赵磊',   'yan_placeholder_hash_006', 'yan_maintain', '云网运营中心',     'zhaolei.placeholder@example.com',    1, 'yan_system', '2026-03-04 10:05:00', 'yan_system', '2026-03-04 10:05:00'),
  (7, 'yan_sunqian',    '孙倩',   'yan_placeholder_hash_007', 'yan_develop',  '业务平台研发部',   'sunqian.placeholder@example.com',    1, 'yan_system', '2026-03-04 10:08:00', 'yan_system', '2026-03-04 10:08:00'),
  (8, 'yan_zhoupeng',   '周鹏',   'yan_placeholder_hash_008', 'yan_viewer',   '网络管理中心',     'zhoupeng.placeholder@example.com',   1, 'yan_system', '2026-03-05 14:30:00', 'yan_system', '2026-03-05 14:30:00'),
  (9, 'yan_wujing',     '吴静',   'yan_placeholder_hash_009', 'yan_test',     '终端与物联实验室', 'wujing.placeholder@example.com',     1, 'yan_system', '2026-03-05 14:33:00', 'yan_system', '2026-03-05 14:33:00'),
  (10, 'yan_zhengkai',  '郑凯',   'yan_placeholder_hash_010', 'yan_develop',  '信创适配实验室',   'zhengkai.placeholder@example.com',   1, 'yan_system', '2026-03-06 09:20:00', 'yan_system', '2026-03-06 09:20:00');

INSERT INTO yan_document_categories
  (yan_category_id, yan_category_name, yan_parent_id, yan_sort_order, yan_status, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1, '网络规划',       0, 1, 1, 'yan_system', '2026-03-10 09:00:00', 'yan_system', '2026-03-10 09:00:00'),
  (2, '运维规程',       0, 2, 1, 'yan_system', '2026-03-10 09:01:00', 'yan_system', '2026-03-10 09:01:00'),
  (3, '研发测试',       0, 3, 1, 'yan_system', '2026-03-10 09:02:00', 'yan_system', '2026-03-10 09:02:00'),
  (4, '5G无线网',       1, 1, 1, 'yan_system', '2026-03-10 09:05:00', 'yan_system', '2026-03-10 09:05:00'),
  (5, '传输承载',       1, 2, 1, 'yan_system', '2026-03-10 09:06:00', 'yan_system', '2026-03-10 09:06:00'),
  (6, '故障处理规程',   2, 1, 1, 'yan_system', '2026-03-10 09:08:00', 'yan_system', '2026-03-10 09:08:00'),
  (7, '巡检作业指导',   2, 2, 1, 'yan_system', '2026-03-10 09:09:00', 'yan_system', '2026-03-10 09:09:00'),
  (8, '平台接口规范',   3, 1, 1, 'yan_system', '2026-03-10 09:11:00', 'yan_system', '2026-03-10 09:11:00');

INSERT INTO yan_documents
  (yan_document_id, yan_title, yan_category_id, yan_file_name, yan_file_type, yan_file_size, yan_storage_path, yan_owner_id, yan_audience_level, yan_view_count, yan_status, yan_publish_date, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1,  '基于SA架构的5G无线网容量规划指引',           4, 'yan_doc_5g_capacity_plan.pdf',    'pdf',  2846720, 'docs/2026/04/yan_doc_5g_capacity_plan.pdf',    1, 1, 186, 1, '2026-04-02', 'yan_zhangwei',  '2026-04-01 09:12:00', 'yan_zhangwei',  '2026-04-02 10:05:00'),
  (2,  '4G/5G共站场景天面资源改造技术方案',           4, 'yan_doc_site_renovation.docx',     'docx', 1572864, 'docs/2026/04/yan_doc_site_renovation.docx',     3, 2, 143, 1, '2026-04-08', 'yan_wangmin',   '2026-04-06 11:30:00', 'yan_wangmin',   '2026-04-08 09:40:00'),
  (3,  '骨干传输波分设备割接操作规程',                 5, 'yan_doc_wdm_cutover.pdf',          'pdf',  993280, 'docs/2026/05/yan_doc_wdm_cutover.pdf',          4, 2,  97, 1, '2026-05-06', 'yan_liuyang',   '2026-05-04 16:20:00', 'yan_liuyang',   '2026-05-06 08:55:00'),
  (4,  'OTN传输网光缆中断故障处理规程',               6, 'yan_doc_fiber_break_guide.pdf',    'pdf', 1352663, 'docs/2026/05/yan_doc_fiber_break_guide.pdf',    2, 3, 231, 1, '2026-05-15', 'yan_liqiang',   '2026-05-12 14:02:00', 'yan_liqiang',   '2026-05-15 10:18:00'),
  (5,  '核心网信令链路中断应急预案',                   6, 'yan_doc_signal_emergency.docx',    'docx', 786432, 'docs/2026/06/yan_doc_signal_emergency.docx',    2, 3, 168, 1, '2026-06-03', 'yan_liqiang',   '2026-06-01 09:05:00', 'yan_zhaolei',   '2026-06-03 17:44:00'),
  (6,  '基站日常巡检作业指导书',                       7, 'yan_doc_site_inspection.pdf',      'pdf', 2093056, 'docs/2026/06/yan_doc_site_inspection.pdf',      2, 1, 275, 1, '2026-06-11', 'yan_liqiang',   '2026-06-09 10:40:00', 'yan_liqiang',   '2026-06-11 09:00:00'),
  (7,  '传输光缆路由割接巡检标准作业卡',               7, 'yan_doc_route_patrol_doc.pdf',     'pdf',  655360, 'docs/2026/07/yan_doc_route_patrol_doc.pdf',     4, 2,  64, 1, '2026-07-07', 'yan_liuyang',   '2026-07-05 15:22:00', 'yan_liuyang',   '2026-07-07 11:30:00'),
  (8,  '业务平台北向接口联调规范',                     8, 'yan_doc_north_api_spec.pdf',       'pdf', 1179648, 'docs/2026/07/yan_doc_north_api_spec.pdf',       3, 2, 119, 1, '2026-07-16', 'yan_wangmin',   '2026-07-14 10:05:00', 'yan_wangmin',   '2026-07-16 13:26:00'),
  (9,  '统一数据采集接口字段规范说明',                 8, 'yan_doc_collect_fields.xlsx',     'xlsx', 389120, 'docs/2026/08/yan_doc_collect_fields.xlsx',      7, 2,  88, 1, '2026-08-05', 'yan_sunqian',   '2026-08-03 09:48:00', 'yan_sunqian',   '2026-08-05 16:12:00'),
  (10, '5G行业专网性能测试用例集',                    3, 'yan_doc_private_net_test.xlsx',    'xlsx', 524288, 'docs/2026/08/yan_doc_private_net_test.xlsx',    4, 1, 132, 1, '2026-08-19', 'yan_liuyang',   '2026-08-17 14:30:00', 'yan_wujing',    '2026-08-19 10:05:00'),
  (11, '物联终端入网认证测试报告模板',                 3, 'yan_doc_iot_cert_template.docx',  'docx', 245760, 'docs/2026/09/yan_doc_iot_cert_template.docx',  9, 1,  41, 2, NULL,        'yan_wujing',   '2026-09-01 11:15:00', 'yan_wujing',    '2026-09-01 11:15:00'),
  (12, '信创服务器兼容性适配验证方案',                 3, 'yan_doc_xinchuang_adapter.pdf',    'pdf',  917504, 'docs/2026/09/yan_doc_xinchuang_adapter.pdf',   10, 2,  57, 1, '2026-09-15', 'yan_zhengkai',  '2026-09-12 09:40:00', 'yan_zhengkai',  '2026-09-15 15:20:00');

INSERT INTO yan_view_records
  (yan_record_id, yan_document_id, yan_user_id, yan_view_at, yan_duration_second, yan_client_ip, yan_user_agent, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1,  1,  3,  '2026-04-03 10:15:00', 1850, '10.20.30.41',  'Mozilla/5.0 (Windows NT 10.0) yan-browser', 'yan_system', '2026-04-03 10:15:00', 'yan_system', '2026-04-03 10:15:00'),
  (2,  1,  4,  '2026-04-03 14:52:00',  960, '10.20.30.58',  'Mozilla/5.0 (Windows NT 10.0) yan-browser', 'yan_system', '2026-04-03 14:52:00', 'yan_system', '2026-04-03 14:52:00'),
  (3,  2,  8,  '2026-04-09 09:05:00', 1320, '10.20.44.12',  'Mozilla/5.0 (Windows NT 10.0) yan-browser', 'yan_system', '2026-04-09 09:05:00', 'yan_system', '2026-04-09 09:05:00'),
  (4,  4,  2,  '2026-05-16 08:30:00', 2400, '10.20.31.77',  'Mozilla/5.0 (Windows NT 10.0) yan-browser', 'yan_system', '2026-05-16 08:30:00', 'yan_system', '2026-05-16 08:30:00'),
  (5,  4,  6,  '2026-05-16 10:12:00', 1680, '10.20.52.09',  'Mozilla/5.0 (Windows NT 10.0) yan-browser', 'yan_system', '2026-05-16 10:12:00', 'yan_system', '2026-05-16 10:12:00'),
  (6,  6,  2,  '2026-06-12 09:18:00', 2210, '10.20.31.77',  'Mozilla/5.0 (Windows NT 10.0) yan-browser', 'yan_system', '2026-06-12 09:18:00', 'yan_system', '2026-06-12 09:18:00'),
  (7,  5,  6,  '2026-06-04 11:40:00',  720, '10.20.52.09',  'Mozilla/5.0 (Windows NT 10.0) yan-browser', 'yan_system', '2026-06-04 11:40:00', 'yan_system', '2026-06-04 11:40:00'),
  (8,  8,  7,  '2026-07-17 15:26:00', 2050, '10.20.61.24',  'Mozilla/5.0 (Windows NT 10.0) yan-browser', 'yan_system', '2026-07-17 15:26:00', 'yan_system', '2026-07-17 15:26:00'),
  (9,  9,  7,  '2026-08-06 10:02:00', 1140, '10.20.61.24',  'Mozilla/5.0 (Windows NT 10.0) yan-browser', 'yan_system', '2026-08-06 10:02:00', 'yan_system', '2026-08-06 10:02:00'),
  (10, 12,  10, '2026-09-16 09:47:00', 1980, '10.20.70.33',  'Mozilla/5.0 (Windows NT 10.0) yan-browser', 'yan_system', '2026-09-16 09:47:00', 'yan_system', '2026-09-16 09:47:00'),
  (11, 10,  9,  '2026-08-20 13:35:00', 1560, '10.20.66.18',  'Mozilla/5.0 (Windows NT 10.0) yan-browser', 'yan_system', '2026-08-20 13:35:00', 'yan_system', '2026-08-20 13:35:00'),
  (12, 3,  4,  '2026-05-07 09:22:00',  840, '10.20.30.58',  'Mozilla/5.0 (Windows NT 10.0) yan-browser', 'yan_system', '2026-05-07 09:22:00', 'yan_system', '2026-05-07 09:22:00'),
  (13, 7,  4,  '2026-07-08 14:05:00',  620, '10.20.30.58',  'Mozilla/5.0 (Windows NT 10.0) yan-browser', 'yan_system', '2026-07-08 14:05:00', 'yan_system', '2026-07-08 14:05:00'),
  (14, 1,  8,  '2026-04-20 16:38:00', 1420, '10.20.44.12',  'Mozilla/5.0 (Windows NT 10.0) yan-browser', 'yan_system', '2026-04-20 16:38:00', 'yan_system', '2026-04-20 16:38:00'),
  (15, 2,  10, '2026-04-11 10:55:00', 1090, '10.20.70.33',  'Mozilla/5.0 (Windows NT 10.0) yan-browser', 'yan_system', '2026-04-11 10:55:00', 'yan_system', '2026-04-11 10:55:00'),
  (16, 6,  5,  '2026-06-13 08:47:00', 1730, '10.20.48.90',  'Mozilla/5.0 (Windows NT 10.0) yan-browser', 'yan_system', '2026-06-13 08:47:00', 'yan_system', '2026-06-13 08:47:00');

-- ------------------------------------------------------------
```

---

## 记录 2：新增用户自定义背景图表

- 执行时间：2026-11-30 16:22:40
- 涉及表：yan_user_backgrounds（新增，依赖 yan_users）
- 用途：记录用户上传的自定义背景图，文件按用户隔离存储于 backend/uploads/background/{用户ID}/
- 测试数据条数：11 条（覆盖 10 个用户，含 1 条历史记录）

```sql
-- ------------------------------------------------------------
-- 5. 用户自定义背景图表（背景图按用户隔离存储，文件落在 backend/uploads/background/{用户ID}/）
-- ------------------------------------------------------------
CREATE TABLE yan_user_backgrounds (
  yan_background_id  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '背景记录主键',
  yan_user_id        BIGINT UNSIGNED NOT NULL COMMENT '归属用户ID',
  yan_file_name      VARCHAR(255)    NOT NULL COMMENT '服务器存储文件名',
  yan_origin_name    VARCHAR(255)             DEFAULT NULL COMMENT '用户上传的原始文件名',
  yan_file_path      VARCHAR(255)    NOT NULL COMMENT '相对存储路径',
  yan_file_type      VARCHAR(32)              DEFAULT NULL COMMENT '图片类型，如 image/png',
  yan_file_size      BIGINT UNSIGNED          DEFAULT NULL COMMENT '文件大小（字节）',
  yan_is_active      TINYINT         NOT NULL DEFAULT 1 COMMENT '是否当前启用：1启用 0历史',
  yan_created_by     VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by     VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_background_id),
  KEY idx_yan_backgrounds_user (yan_user_id),
  KEY idx_yan_backgrounds_active (yan_user_id, yan_is_active),
  CONSTRAINT fk_yan_backgrounds_user FOREIGN KEY (yan_user_id) REFERENCES yan_users (yan_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户自定义背景图记录表';

INSERT INTO yan_user_backgrounds
  (yan_background_id, yan_user_id, yan_file_name, yan_origin_name, yan_file_path, yan_file_type, yan_file_size, yan_is_active, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1, 1,  'yan_bg_1_1761000000000_a1b2c3d4.png',  '研发协同背景图.png',  '1/yan_bg_1_1761000000000_a1b2c3d4.png',  'image/png',  482913, 1, '1', '2026-03-12 09:15:00', '1', '2026-03-12 09:15:00'),
  (2, 1,  'yan_bg_1_1762000000000_e5f6a7b8.png',  '运维值班室背景图.png','1/yan_bg_1_1762000000000_e5f6a7b8.png','image/jpeg', 731055, 0, '1', '2026-04-08 14:22:00', '1', '2026-04-08 14:22:00'),
  (3, 2,  'yan_bg_2_1763000000000_c9d0e1f2.png',  '5G基站现场背景图.jpg', '2/yan_bg_2_1763000000000_c9d0e1f2.png','image/jpeg', 1024880, 1, '2', '2026-04-19 10:05:00', '2', '2026-04-19 10:05:00'),
  (4, 3,  'yan_bg_3_1764000000000_f3a4b5c6.png',  '核心网机房背景图.jpg',  '3/yan_bg_3_1764000000000_f3a4b5c6.png',  'image/jpeg', 894233, 1, '3', '2026-05-06 16:48:00', '3', '2026-05-06 16:48:00'),
  (5, 4,  'yan_bg_4_1765000000000_d7e8f9a0.png',  '传输机房背景图.jpg',    '4/yan_bg_4_1765000000000_d7e8f9a0.png',    'image/jpeg', 655301, 1, '4', '2026-05-21 08:40:00', '4', '2026-05-21 08:40:00'),
  (6, 5,  'yan_bg_5_1766000000000_b1c2d3e4.png',  '客户支撑背景图.png',    '5/yan_bg_5_1766000000000_b1c2d3e4.png',    'image/png',  421890, 1, '5', '2026-06-03 11:12:00', '5', '2026-06-03 11:12:00'),
  (7, 6,  'yan_bg_6_1767000000000_c5d6e7f8.png',  '云网运营背景图.png',   '6/yan_bg_6_1767000000000_c5d6e7f8.png',   'image/png', 388117, 1, '6', '2026-06-17 13:35:00', '6', '2026-06-17 13:35:00'),
  (8, 7,  'yan_bg_7_1768000000000_a9b0c1d2.png',  '业务平台背景图.png',    '7/yan_bg_7_1768000000000_a9b0c1d2.png',    'image/png',  512044, 1, '7', '2026-07-02 09:52:00', '7', '2026-07-02 09:52:00'),
  (9, 8,  'yan_bg_8_1769000000000_e3f4a5b6.png',  '网络管理背景图.png',    '8/yan_bg_8_1769000000000_e3f4a5b6.png',    'image/png', 743892, 1, '8', '2026-07-24 15:18:00', '8', '2026-07-24 15:18:00'),
  (10, 9, 'yan_bg_9_1770000000000_c7d8e9f0.png',  '终端实验室背景图.png',  '9/yan_bg_9_1770000000000_c7d8e9f0.png',    'image/png',  367821, 1, '9', '2026-08-09 10:26:00', '9', '2026-08-09 10:26:00'),
  (11, 10,'yan_bg_10_1771000000000_b2c3d4e5.png', '信创适配背景图.jpg',    '10/yan_bg_10_1771000000000_b2c3d4e5.jpg',  'image/jpeg', 806413, 1, '10','2026-08-28 14:03:00', '10','2026-08-28 14:03:00');
```
