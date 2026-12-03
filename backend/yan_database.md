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

---

## 运维支撑域建表与测试数据（14 张表）

- 执行时间：2026-11-30 16:52:00
- 执行说明：在已存在 `yan_unified_view_platform` 库的开发机上执行，字符集统一 `utf8mb4`；按主表到从表顺序建表，`DROP TABLE` 顺序相反，脚本可重复执行。
- 补充说明：`yan_change_node_rel`、`yan_incident_knowledge_rel` 为页面 7「影响范围」与页面 5「关联知识」所需的关联表，在原始表清单基础上补充。
- 实际落库行数：`yan_agent` 8、`yan_incident` 10、`yan_change` 10、`yan_alert` 14、`yan_knowledge` 10、`yan_service_node` 10、`yan_session` 10、`yan_session_message` 24、`yan_alert_incident_rel` 14、`yan_change_alert_rel` 10、`yan_change_incident_rel` 9、`yan_service_dependency` 10、`yan_change_node_rel` 12、`yan_incident_knowledge_rel` 11。

```sql
CREATE DATABASE IF NOT EXISTS yan_unified_view_platform
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_general_ci;

USE yan_unified_view_platform;

SET NAMES utf8mb4;

-- ============================================================
-- 二、运维支撑域（告警 / 故障 / 变更 / Agent / 会话 / 知识库 / 拓扑）
-- 说明：
--   1. 主表先建、关联表后建，DROP 顺序相反，保证外键可重复执行。
--   2. yan_change_node_rel 与 yan_incident_knowledge_rel 是页面 7、页面 5
--      所需的影响范围与知识关联，作为第一版关联表的必要补充。
--   3. 所有表保留审计字段，为二期接入用户体系预留。
-- ============================================================

DROP TABLE IF EXISTS yan_incident_knowledge_rel;
DROP TABLE IF EXISTS yan_change_node_rel;
DROP TABLE IF EXISTS yan_service_dependency;
DROP TABLE IF EXISTS yan_change_incident_rel;
DROP TABLE IF EXISTS yan_change_alert_rel;
DROP TABLE IF EXISTS yan_alert_incident_rel;
DROP TABLE IF EXISTS yan_session_message;
DROP TABLE IF EXISTS yan_session;
DROP TABLE IF EXISTS yan_service_node;
DROP TABLE IF EXISTS yan_knowledge;
DROP TABLE IF EXISTS yan_change;
DROP TABLE IF EXISTS yan_incident;
DROP TABLE IF EXISTS yan_alert;
DROP TABLE IF EXISTS yan_agent;

-- ------------------------------------------------------------
-- 6. Agent 注册表
-- ------------------------------------------------------------
CREATE TABLE yan_agent (
  yan_agent_id    BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Agent 主键',
  yan_agent_code  VARCHAR(64)     NOT NULL COMMENT 'Agent 业务编号',
  yan_agent_name  VARCHAR(100)    NOT NULL COMMENT 'Agent 名称',
  yan_agent_role  VARCHAR(32)     NOT NULL COMMENT '角色：planner/collector/reasoner/reporter',
  yan_model_name  VARCHAR(100)    NOT NULL COMMENT '使用的模型名称',
  yan_status      VARCHAR(16)     NOT NULL DEFAULT 'active' COMMENT '状态：active/inactive',
  yan_description VARCHAR(500)             DEFAULT NULL COMMENT '职责说明',
  yan_created_by  VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by  VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_agent_id),
  UNIQUE KEY uk_yan_agent_code (yan_agent_code),
  KEY idx_yan_agent_status (yan_status),
  KEY idx_yan_agent_role (yan_agent_role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='诊断 Agent 注册表';

-- ------------------------------------------------------------
-- 7. 故障事件表
-- ------------------------------------------------------------
CREATE TABLE yan_incident (
  yan_incident_id      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '故障主键',
  yan_incident_code    VARCHAR(64)     NOT NULL COMMENT '故障业务编号',
  yan_title            VARCHAR(200)    NOT NULL COMMENT '故障标题',
  yan_status           VARCHAR(16)     NOT NULL DEFAULT 'open' COMMENT '状态：open/diagnosing/resolved/closed',
  yan_severity         VARCHAR(16)     NOT NULL DEFAULT 'warning' COMMENT '级别：critical/warning/info',
  yan_started_at       DATETIME        NOT NULL COMMENT '开始时间',
  yan_resolved_at      DATETIME                 DEFAULT NULL COMMENT '恢复时间',
  yan_root_cause_summary TEXT                   DEFAULT NULL COMMENT '根因摘要，由人工或诊断会话写入',
  yan_created_by       VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by       VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_incident_id),
  UNIQUE KEY uk_yan_incident_code (yan_incident_code),
  KEY idx_yan_incident_status (yan_status),
  KEY idx_yan_incident_severity (yan_severity),
  KEY idx_yan_incident_started (yan_started_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='故障事件表';

-- ------------------------------------------------------------
-- 8. 变更与发布记录表
-- ------------------------------------------------------------
CREATE TABLE yan_change (
  yan_change_id     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '变更主键',
  yan_change_code   VARCHAR(64)     NOT NULL COMMENT '变更业务编号',
  yan_title         VARCHAR(200)    NOT NULL COMMENT '变更标题',
  yan_version       VARCHAR(64)     NOT NULL COMMENT '版本号',
  yan_env           VARCHAR(16)     NOT NULL DEFAULT 'prod' COMMENT '环境：test/staging/prod',
  yan_status        VARCHAR(16)     NOT NULL DEFAULT 'draft' COMMENT '状态：draft/approved/released/failed/rolled_back',
  yan_risk_level    VARCHAR(16)     NOT NULL DEFAULT 'medium' COMMENT '风险：high/medium/low',
  yan_planned_at    DATETIME                 DEFAULT NULL COMMENT '计划时间',
  yan_released_at   DATETIME                 DEFAULT NULL COMMENT '实际发布时间',
  yan_rollback_plan TEXT                     DEFAULT NULL COMMENT '回滚方案',
  yan_approval_status VARCHAR(16)   NOT NULL DEFAULT 'pending' COMMENT '审批状态：pending/approved/rejected',
  yan_created_by    VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by    VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_change_id),
  UNIQUE KEY uk_yan_change_code (yan_change_code),
  KEY idx_yan_change_env (yan_env),
  KEY idx_yan_change_status (yan_status),
  KEY idx_yan_change_risk (yan_risk_level),
  KEY idx_yan_change_planned (yan_planned_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='变更与发布记录表';

-- ------------------------------------------------------------
-- 9. 告警记录表
-- ------------------------------------------------------------
CREATE TABLE yan_alert (
  yan_alert_id     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '告警主键',
  yan_alert_code   VARCHAR(64)     NOT NULL COMMENT '告警业务编号',
  yan_title        VARCHAR(200)    NOT NULL COMMENT '告警标题',
  yan_severity     VARCHAR(16)     NOT NULL DEFAULT 'warning' COMMENT '级别：critical/warning/info',
  yan_status       VARCHAR(16)     NOT NULL DEFAULT 'firing' COMMENT '状态：firing/resolved/suppressed',
  yan_source       VARCHAR(64)     NOT NULL COMMENT '来源系统',
  yan_fingerprint  VARCHAR(128)    NOT NULL COMMENT '幂等指纹',
  yan_fired_at     DATETIME        NOT NULL COMMENT '发生时间',
  yan_resolved_at  DATETIME                 DEFAULT NULL COMMENT '恢复时间',
  yan_detail_json  JSON                     DEFAULT NULL COMMENT '原始载荷，含日志与指标引用',
  yan_created_by   VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by   VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_alert_id),
  UNIQUE KEY uk_yan_alert_code (yan_alert_code),
  UNIQUE KEY uk_yan_alert_fingerprint (yan_fingerprint),
  KEY idx_yan_alert_status (yan_status),
  KEY idx_yan_alert_severity (yan_severity),
  KEY idx_yan_alert_fired (yan_fired_at),
  KEY idx_yan_alert_source (yan_source)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='告警记录表';

-- ------------------------------------------------------------
-- 10. 知识库条目表
-- ------------------------------------------------------------
CREATE TABLE yan_knowledge (
  yan_knowledge_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '知识条目主键',
  yan_title        VARCHAR(200)    NOT NULL COMMENT '条目标题',
  yan_category     VARCHAR(32)     NOT NULL COMMENT '分类：runbook/incident_postmortem/change_policy',
  yan_content      MEDIUMTEXT               DEFAULT NULL COMMENT '正文',
  yan_tags         VARCHAR(255)             DEFAULT NULL COMMENT '标签，逗号分隔',
  yan_source_ref   VARCHAR(255)             DEFAULT NULL COMMENT '来源链接或文件引用',
  yan_status       VARCHAR(16)     NOT NULL DEFAULT 'published' COMMENT '状态：draft/published',
  yan_created_by   VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by   VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_knowledge_id),
  KEY idx_yan_knowledge_category (yan_category),
  KEY idx_yan_knowledge_status (yan_status),
  KEY idx_yan_knowledge_title (yan_title)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='运维知识库条目表';

-- ------------------------------------------------------------
-- 11. 服务拓扑 / CMDB 最小节点表
-- ------------------------------------------------------------
CREATE TABLE yan_service_node (
  yan_node_id     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '节点主键',
  yan_node_code   VARCHAR(64)     NOT NULL COMMENT '节点业务编号',
  yan_node_name   VARCHAR(120)    NOT NULL COMMENT '节点名称',
  yan_node_type   VARCHAR(16)     NOT NULL COMMENT '类型：service/database/host/container',
  yan_env         VARCHAR(16)     NOT NULL DEFAULT 'prod' COMMENT '环境：test/staging/prod',
  yan_status      VARCHAR(16)     NOT NULL DEFAULT 'normal' COMMENT '状态：normal/warning/down',
  yan_owner_team  VARCHAR(64)              DEFAULT NULL COMMENT '负责团队',
  yan_created_by  VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by  VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_node_id),
  UNIQUE KEY uk_yan_node_code (yan_node_code),
  KEY idx_yan_node_env (yan_env),
  KEY idx_yan_node_type (yan_node_type),
  KEY idx_yan_node_status (yan_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='服务拓扑与 CMDB 最小节点表';

-- ------------------------------------------------------------
-- 12. 诊断会话主表
-- ------------------------------------------------------------
CREATE TABLE yan_session (
  yan_session_id   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '会话主键',
  yan_session_code VARCHAR(64)     NOT NULL COMMENT '会话业务编号',
  yan_incident_id  BIGINT UNSIGNED NOT NULL COMMENT '关联故障ID',
  yan_agent_id     BIGINT UNSIGNED NOT NULL COMMENT '执行 Agent ID',
  yan_status       VARCHAR(16)     NOT NULL DEFAULT 'running' COMMENT '状态：running/completed/failed',
  yan_started_at   DATETIME        NOT NULL COMMENT '开始时间',
  yan_ended_at     DATETIME                 DEFAULT NULL COMMENT '结束时间',
  yan_token_input  INT UNSIGNED    NOT NULL DEFAULT 0 COMMENT '输入 Token 数',
  yan_token_output INT UNSIGNED    NOT NULL DEFAULT 0 COMMENT '输出 Token 数',
  yan_summary      TEXT                     DEFAULT NULL COMMENT '会话结论摘要',
  yan_created_by   VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by   VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_session_id),
  UNIQUE KEY uk_yan_session_code (yan_session_code),
  KEY idx_yan_session_incident (yan_incident_id),
  KEY idx_yan_session_agent (yan_agent_id),
  KEY idx_yan_session_status (yan_status),
  KEY idx_yan_session_started (yan_started_at),
  CONSTRAINT fk_yan_session_incident FOREIGN KEY (yan_incident_id) REFERENCES yan_incident (yan_incident_id),
  CONSTRAINT fk_yan_session_agent FOREIGN KEY (yan_agent_id) REFERENCES yan_agent (yan_agent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='诊断会话主表';

-- ------------------------------------------------------------
-- 13. 会话过程消息表（tool call / 推理 / 结论）
-- ------------------------------------------------------------
CREATE TABLE yan_session_message (
  yan_message_id     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '消息主键',
  yan_session_id     BIGINT UNSIGNED NOT NULL COMMENT '所属会话ID',
  yan_message_role   VARCHAR(16)     NOT NULL COMMENT '角色：assistant/tool/system',
  yan_tool_name      VARCHAR(64)              DEFAULT NULL COMMENT '工具名称，仅 tool 消息使用',
  yan_tool_call_id   VARCHAR(64)              DEFAULT NULL COMMENT '工具调用编号',
  yan_content        MEDIUMTEXT               DEFAULT NULL COMMENT '消息内容或工具结果摘要',
  yan_token_count    INT UNSIGNED    NOT NULL DEFAULT 0 COMMENT '本条 Token 数',
  yan_duration_ms    INT UNSIGNED    NOT NULL DEFAULT 0 COMMENT '工具调用耗时（毫秒）',
  yan_created_by     VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by     VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_message_id),
  KEY idx_yan_message_session (yan_session_id, yan_created_at),
  KEY idx_yan_message_tool (yan_tool_name),
  CONSTRAINT fk_yan_message_session FOREIGN KEY (yan_session_id) REFERENCES yan_session (yan_session_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='诊断会话过程消息表';

-- ------------------------------------------------------------
-- 14. 告警 ↔ 故障关联表
-- ------------------------------------------------------------
CREATE TABLE yan_alert_incident_rel (
  yan_rel_id      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '关系主键',
  yan_alert_id    BIGINT UNSIGNED NOT NULL COMMENT '告警ID',
  yan_incident_id BIGINT UNSIGNED NOT NULL COMMENT '故障ID',
  yan_rel_type    VARCHAR(32)     NOT NULL DEFAULT 'related' COMMENT '关系：primary_contributor/related',
  yan_created_by  VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by  VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_rel_id),
  UNIQUE KEY uk_yan_alert_incident (yan_alert_id, yan_incident_id),
  KEY idx_yan_air_incident (yan_incident_id),
  CONSTRAINT fk_yan_air_alert FOREIGN KEY (yan_alert_id) REFERENCES yan_alert (yan_alert_id),
  CONSTRAINT fk_yan_air_incident FOREIGN KEY (yan_incident_id) REFERENCES yan_incident (yan_incident_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='告警与故障关联表';

-- ------------------------------------------------------------
-- 15. 变更 ↔ 告警关联表
-- ------------------------------------------------------------
CREATE TABLE yan_change_alert_rel (
  yan_rel_id     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '关系主键',
  yan_change_id  BIGINT UNSIGNED NOT NULL COMMENT '变更ID',
  yan_alert_id   BIGINT UNSIGNED NOT NULL COMMENT '告警ID',
  yan_rel_type   VARCHAR(32)     NOT NULL DEFAULT 'related' COMMENT '关系：suspected_cause/related',
  yan_created_by VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_rel_id),
  UNIQUE KEY uk_yan_change_alert (yan_change_id, yan_alert_id),
  KEY idx_yan_car_alert (yan_alert_id),
  CONSTRAINT fk_yan_car_change FOREIGN KEY (yan_change_id) REFERENCES yan_change (yan_change_id),
  CONSTRAINT fk_yan_car_alert FOREIGN KEY (yan_alert_id) REFERENCES yan_alert (yan_alert_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='变更与告警关联表';

-- ------------------------------------------------------------
-- 16. 变更 ↔ 故障关联表
-- ------------------------------------------------------------
CREATE TABLE yan_change_incident_rel (
  yan_rel_id      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '关系主键',
  yan_change_id   BIGINT UNSIGNED NOT NULL COMMENT '变更ID',
  yan_incident_id BIGINT UNSIGNED NOT NULL COMMENT '故障ID',
  yan_rel_type    VARCHAR(32)     NOT NULL DEFAULT 'related' COMMENT '关系：suspected_cause/related',
  yan_created_by  VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by  VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_rel_id),
  UNIQUE KEY uk_yan_change_incident (yan_change_id, yan_incident_id),
  KEY idx_yan_cir_incident (yan_incident_id),
  CONSTRAINT fk_yan_cir_change FOREIGN KEY (yan_change_id) REFERENCES yan_change (yan_change_id),
  CONSTRAINT fk_yan_cir_incident FOREIGN KEY (yan_incident_id) REFERENCES yan_incident (yan_incident_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='变更与故障关联表';

-- ------------------------------------------------------------
-- 17. 服务节点依赖自关联表
-- ------------------------------------------------------------
CREATE TABLE yan_service_dependency (
  yan_rel_id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '关系主键',
  yan_upstream_node_id   BIGINT UNSIGNED NOT NULL COMMENT '上游节点ID（调用方）',
  yan_downstream_node_id BIGINT UNSIGNED NOT NULL COMMENT '下游节点ID（被调用方）',
  yan_dep_type           VARCHAR(32)     NOT NULL DEFAULT 'sync_call' COMMENT '依赖：sync_call/async_message/data_read',
  yan_created_by         VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at         DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by         VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at         DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_rel_id),
  UNIQUE KEY uk_yan_service_dependency (yan_upstream_node_id, yan_downstream_node_id),
  KEY idx_yan_sd_downstream (yan_downstream_node_id),
  CONSTRAINT fk_yan_sd_upstream FOREIGN KEY (yan_upstream_node_id) REFERENCES yan_service_node (yan_node_id),
  CONSTRAINT fk_yan_sd_downstream FOREIGN KEY (yan_downstream_node_id) REFERENCES yan_service_node (yan_node_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='服务节点依赖表';

-- ------------------------------------------------------------
-- 18. 变更 ↔ 服务节点关联表（页面 7 影响范围）
-- ------------------------------------------------------------
CREATE TABLE yan_change_node_rel (
  yan_rel_id     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '关系主键',
  yan_change_id  BIGINT UNSIGNED NOT NULL COMMENT '变更ID',
  yan_node_id    BIGINT UNSIGNED NOT NULL COMMENT '受影响节点ID',
  yan_rel_type   VARCHAR(32)     NOT NULL DEFAULT 'affected_service' COMMENT '关系：affected_host/affected_service/dependency',
  yan_created_by VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_rel_id),
  UNIQUE KEY uk_yan_change_node (yan_change_id, yan_node_id),
  KEY idx_yan_cnr_node (yan_node_id),
  CONSTRAINT fk_yan_cnr_change FOREIGN KEY (yan_change_id) REFERENCES yan_change (yan_change_id),
  CONSTRAINT fk_yan_cnr_node FOREIGN KEY (yan_node_id) REFERENCES yan_service_node (yan_node_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='变更与受影响节点关联表';

-- ------------------------------------------------------------
-- 19. 故障 ↔ 知识条目关联表（页面 5 关联知识）
-- ------------------------------------------------------------
CREATE TABLE yan_incident_knowledge_rel (
  yan_rel_id       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '关系主键',
  yan_incident_id  BIGINT UNSIGNED NOT NULL COMMENT '故障ID',
  yan_knowledge_id BIGINT UNSIGNED NOT NULL COMMENT '知识条目ID',
  yan_rel_type     VARCHAR(32)     NOT NULL DEFAULT 'runbook' COMMENT '关系：runbook/postmortem/related',
  yan_created_by   VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by   VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_rel_id),
  UNIQUE KEY uk_yan_incident_knowledge (yan_incident_id, yan_knowledge_id),
  KEY idx_yan_ikr_knowledge (yan_knowledge_id),
  CONSTRAINT fk_yan_ikr_incident FOREIGN KEY (yan_incident_id) REFERENCES yan_incident (yan_incident_id),
  CONSTRAINT fk_yan_ikr_knowledge FOREIGN KEY (yan_knowledge_id) REFERENCES yan_knowledge (yan_knowledge_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='故障与知识条目关联表';

-- ============================================================
-- 运维支撑域测试数据（虚构的电信研发运维数据）
-- 插入顺序：yan_agent -> yan_incident -> yan_change -> yan_alert
--          -> yan_knowledge -> yan_service_node -> yan_session
--          -> yan_session_message -> 关联表
-- 时间基准：2026-11-30，保证总览页今日告警、近 7 天变更等指标非零
-- ============================================================

INSERT INTO yan_agent
  (yan_agent_id, yan_agent_code, yan_agent_name, yan_agent_role, yan_model_name, yan_status, yan_description, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1, 'AGT-PLANNER',     '调度规划 Agent', 'planner',   'deepseek-v4-pro',   'active',   '拆解故障诊断目标，按采集、推理、报告顺序调度工具与子角色。', 'yan_system', '2026-10-08 09:00:00', 'yan_system', '2026-10-08 09:00:00'),
  (2, 'AGT-COLLECTOR',   '指标采集 Agent', 'collector', 'qwen3-max',         'active',   '拉取监控指标、告警上下文与实例标签，形成可复核的证据链。',   'yan_system', '2026-10-08 09:05:00', 'yan_system', '2026-10-08 09:05:00'),
  (3, 'AGT-LOG-ANALYST', '日志分析 Agent', 'reasoner',  'deepseek-v4-flash', 'active',   '对日志做聚类与异常模式识别，输出可疑时间窗口与实例范围。',   'yan_system', '2026-10-08 09:10:00', 'yan_system', '2026-10-08 09:10:00'),
  (4, 'AGT-TOPO',        '拓扑推理 Agent', 'reasoner',  'glm-4.6',           'active',   '结合服务依赖图定位故障传播路径与受影响上下游。',             'yan_system', '2026-10-09 10:20:00', 'yan_system', '2026-10-09 10:20:00'),
  (5, 'AGT-CHANGE-GUARD','变更风控 Agent', 'reasoner',  'kimi-k2',           'active',   '比对变更窗口与告警时间线，评估变更关联度与回滚必要性。',     'yan_system', '2026-10-09 10:25:00', 'yan_system', '2026-10-09 10:25:00'),
  (6, 'AGT-REPORTER',    '诊断报告 Agent', 'reporter',  'deepseek-v4-pro',   'active',   '汇总诊断结论、证据引用与后续动作，生成故障复盘材料。',       'yan_system', '2026-10-10 14:00:00', 'yan_system', '2026-10-10 14:00:00'),
  (7, 'AGT-KNOWLEDGE',   '知识检索 Agent', 'collector', 'bge-m3',            'active',   '检索 Runbook 与历史复盘，召回可复用的处置步骤与检查项。',   'yan_system', '2026-10-10 14:08:00', 'yan_system', '2026-10-10 14:08:00'),
  (8, 'AGT-LEGACY',      '历史规则 Agent', 'reasoner',  'qwen2.5-72b',       'inactive', '基于静态阈值规则的历史诊断角色，已由推理类 Agent 替代。',   'yan_system', '2026-09-18 11:30:00', 'yan_system', '2026-10-20 16:40:00');

INSERT INTO yan_incident
  (yan_incident_id, yan_incident_code, yan_title, yan_status, yan_severity, yan_started_at, yan_resolved_at, yan_root_cause_summary, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1,  'INC-20261130-001', '核心网 AMF 信令链路拥塞',           'diagnosing', 'critical', '2026-11-30 09:15:00', NULL,                  '初步定位 AMF-02 实例线程池耗尽，与 5.2.1 版本升级相关，待回滚验证。', 'yan_system', '2026-11-30 09:15:30', 'yan_system', '2026-11-30 09:26:00'),
  (2,  'INC-20261130-002', '传输 OTN 单板光功率劣化',           'open',       'warning',  '2026-11-30 09:45:00', NULL,                  NULL,                                                                   'yan_system', '2026-11-30 09:45:30', 'yan_system', '2026-11-30 09:45:30'),
  (3,  'INC-20261130-003', '城东片区基站批量退服',               'open',       'critical', '2026-11-30 10:10:00', NULL,                  NULL,                                                                   'yan_system', '2026-11-30 10:10:20', 'yan_system', '2026-11-30 10:10:20'),
  (4,  'INC-20261130-004', '计费网关响应时延升高',               'diagnosing', 'warning',  '2026-11-30 10:32:00', NULL,                  '连接池高水位叠加限流阈值下调，排队导致时延升高。',                     'yan_system', '2026-11-30 10:32:30', 'yan_system', '2026-11-30 10:52:00'),
  (5,  'INC-20261130-005', '云网 DNS 解析异常',                 'open',       'critical', '2026-11-30 11:05:00', NULL,                  NULL,                                                                   'yan_system', '2026-11-30 11:05:20', 'yan_system', '2026-11-30 11:05:20'),
  (6,  'INC-20261129-006', '短信中心消息队列积压',               'resolved',   'critical', '2026-11-29 20:18:00', '2026-11-29 21:05:00', '消费者线程被慢查询阻塞，扩容消费者并优化批量提交后恢复。',               'yan_system', '2026-11-29 20:18:30', 'yan_system', '2026-11-29 21:06:00'),
  (7,  'INC-20261129-007', '5G SA 注册成功率下降',               'resolved',   'warning',  '2026-11-29 15:35:00', '2026-11-29 16:12:00', '注册策略灰度参数超出预期，回滚至 5.1.9 后成功率恢复。',                 'yan_system', '2026-11-29 15:35:20', 'yan_system', '2026-11-29 16:13:00'),
  (8,  'INC-20261128-008', '边缘节点磁盘空间不足',               'closed',     'warning',  '2026-11-28 10:25:00', '2026-11-28 11:40:00', '日志轮转策略失效导致磁盘写满，清理并修正轮转配置后关闭。',               'yan_system', '2026-11-28 10:25:30', 'yan_system', '2026-11-28 14:00:00'),
  (9,  'INC-20261128-009', 'UPF 会话数短时突增',                 'resolved',   'warning',  '2026-11-28 19:45:00', '2026-11-28 20:20:00', '套餐促销活动带来集中上线，属预期流量，已确认容量余量充足。',             'yan_system', '2026-11-28 19:45:20', 'yan_system', '2026-11-28 20:21:00'),
  (10, 'INC-20261127-010', '城北基站时钟同步异常',               'closed',     'critical', '2026-11-27 08:00:00', '2026-11-27 09:20:00', '上游时钟源单板故障，切换备用源并更换单板后恢复。',                       'yan_system', '2026-11-27 08:00:30', 'yan_system', '2026-11-27 09:30:00');

INSERT INTO yan_change
  (yan_change_id, yan_change_code, yan_title, yan_version, yan_env, yan_status, yan_risk_level, yan_planned_at, yan_released_at, yan_rollback_plan, yan_approval_status, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1,  'CHG-20261130-001', '核心网 AMF 版本升级',              'v5.2.1', 'prod',    'released',    'high',   '2026-11-30 08:30:00', '2026-11-30 08:42:00', '保留 v5.1.9 镜像，异常时按实例分批回滚并恢复原信令线程配置。', 'approved', 'yan_zhangwei', '2026-11-26 15:00:00', 'yan_zhangwei', '2026-11-30 08:45:00'),
  (2,  'CHG-20261130-002', '计费网关限流参数调整',             'v2.4.7', 'prod',    'released',    'medium', '2026-11-30 10:00:00', '2026-11-30 10:12:00', '恢复原限流阈值的配置快照，观察 10 分钟连接池水位。',             'approved', 'yan_sunqian',  '2026-11-27 10:20:00', 'yan_sunqian',  '2026-11-30 10:15:00'),
  (3,  'CHG-20261129-003', '城东片区基站载波扩容',             'v3.1.0', 'prod',    'released',    'medium', '2026-11-29 23:00:00', '2026-11-29 23:20:00', '载波配置回退至扩容前模板，重新下发小区参数。',                   'approved', 'yan_liqiang',  '2026-11-27 09:30:00', 'yan_liqiang',  '2026-11-29 23:25:00'),
  (4,  'CHG-20261128-004', '传输 OTN 单板替换',                 'v1.8.2', 'prod',    'approved',    'high',   '2026-11-30 14:00:00', NULL,                  '原单板保留在场，异常时 30 分钟内换回并恢复交叉连接。',           'approved', 'yan_liuyang',  '2026-11-25 11:10:00', 'yan_liuyang',  '2026-11-29 18:00:00'),
  (5,  'CHG-20261127-005', '云网 DNS 缓存策略优化',             'v2.0.3', 'prod',    'released',    'low',    '2026-11-27 22:00:00', '2026-11-27 22:15:00', '回退至原缓存 TTL 配置，逐节点滚动生效。',                         'approved', 'yan_zhaolei',  '2026-11-25 16:00:00', 'yan_zhaolei',  '2026-11-27 22:20:00'),
  (6,  'CHG-20261126-006', '客服工单系统灰度发布',             'v4.6.0', 'staging', 'released',    'low',    '2026-11-26 14:00:00', '2026-11-26 14:10:00', '切回 v4.5.3 流量分组，保留灰度数据用于问题复现。',               'approved', 'yan_sunqian',  '2026-11-24 09:40:00', 'yan_sunqian',  '2026-11-26 14:15:00'),
  (7,  'CHG-20261125-007', '数据库连接池扩容',                 'v1.2.4', 'prod',    'failed',      'high',   '2026-11-25 21:00:00', '2026-11-25 21:10:00', '连接池参数回退至 200，重启应用后观察慢查询。',                   'approved', 'yan_wangmin',  '2026-11-23 17:20:00', 'yan_wangmin',  '2026-11-25 21:40:00'),
  (8,  'CHG-20261124-008', '边缘节点磁盘清理脚本上线',         'v1.0.0', 'test',    'released',    'low',    '2026-11-24 16:00:00', '2026-11-24 16:08:00', '停止定时任务并恢复原日志保留天数。',                             'approved', 'yan_zhengkai', '2026-11-22 10:00:00', 'yan_zhengkai', '2026-11-24 16:10:00'),
  (9,  'CHG-20261124-009', '短信中心队列参数调整',             'v3.5.1', 'prod',    'released',    'medium', '2026-11-24 19:00:00', '2026-11-24 19:12:00', '恢复消费者并发度与批量提交大小，保留原队列分区数。',             'approved', 'yan_liqiang',  '2026-11-22 14:30:00', 'yan_liqiang',  '2026-11-24 19:15:00'),
  (10, 'CHG-20261129-010', '5G SA 注册策略灰度',               'v5.2.0', 'prod',    'rolled_back', 'high',   '2026-11-29 15:00:00', '2026-11-29 15:05:00', '回滚注册策略至 v5.1.9，清理灰度用户分组。',                       'approved', 'yan_liqiang',  '2026-11-27 11:00:00', 'yan_liqiang',  '2026-11-29 16:10:00');

INSERT INTO yan_alert
  (yan_alert_id, yan_alert_code, yan_title, yan_severity, yan_status, yan_source, yan_fingerprint, yan_fired_at, yan_resolved_at, yan_detail_json, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1,  'ALT-20261130-001', 'AMF 信令链路利用率超过 90%',       'critical', 'firing',    '5G核心网网管',  'fp-amf-sctp-20261130-0912', '2026-11-30 09:12:00', NULL,                  '{"logs":[{"ref":"loki://core-amf/2026-11-30/09","label":"AMF-02 信令日志"}],"metrics":[{"ref":"prom://amf/signaling_util","label":"信令链路利用率"},{"ref":"prom://amf/sctp_retrans","label":"SCTP 重传率"}]}', 'yan_system', '2026-11-30 09:12:10', 'yan_system', '2026-11-30 09:12:10'),
  (2,  'ALT-20261130-002', 'OTN 单板接收光功率低于门限',       'warning',  'firing',    '传输网管',      'fp-otn-op-20261130-0940',   '2026-11-30 09:40:00', NULL,                  '{"logs":[{"ref":"loki://trans-otn/2026-11-30/09","label":"OTM-3 单板告警日志"}],"metrics":[{"ref":"prom://otn/rx_power","label":"接收光功率"},{"ref":"prom://otn/ber","label":"误码率"}]}', 'yan_system', '2026-11-30 09:40:10', 'yan_system', '2026-11-30 09:40:10'),
  (3,  'ALT-20261130-003', '城东片区小区退服率超过 15%',       'critical', 'firing',    '无线网管',      'fp-ran-cell-20261130-1005', '2026-11-30 10:05:00', NULL,                  '{"logs":[{"ref":"loki://ran-east/2026-11-30/10","label":"城东片区小区日志"}],"metrics":[{"ref":"prom://ran/cell_outage","label":"小区退服率"},{"ref":"prom://ran/prb_util","label":"PRB 利用率"}]}', 'yan_system', '2026-11-30 10:05:10', 'yan_system', '2026-11-30 10:05:10'),
  (4,  'ALT-20261130-004', '计费网关 P95 响应时延超过 400ms',  'warning',  'firing',    '业务平台监控',  'fp-billing-latency-20261130-1028', '2026-11-30 10:28:00', NULL,            '{"logs":[{"ref":"loki://billing-gw/2026-11-30/10","label":"计费网关访问日志"}],"metrics":[{"ref":"prom://billing/p95_latency","label":"P95 响应时延"},{"ref":"prom://billing/pool_usage","label":"连接池使用率"}]}', 'yan_system', '2026-11-30 10:28:10', 'yan_system', '2026-11-30 10:28:10'),
  (5,  'ALT-20261130-005', '云网 DNS 解析失败率超过 5%',       'critical', 'firing',    '云网监控',      'fp-dns-fail-20261130-1102', '2026-11-30 11:02:00', NULL,                  '{"logs":[{"ref":"loki://cloud-dns/2026-11-30/11","label":"DNS 解析失败日志"}],"metrics":[{"ref":"prom://dns/fail_rate","label":"解析失败率"},{"ref":"prom://dns/qps","label":"查询 QPS"}]}', 'yan_system', '2026-11-30 11:02:10', 'yan_system', '2026-11-30 11:02:10'),
  (6,  'ALT-20261130-006', '计费数据库连接池使用率超过 85%',   'warning',  'firing',    '云网监控',      'fp-db-pool-20261130-1135',  '2026-11-30 11:35:00', NULL,                  '{"logs":[{"ref":"loki://db-order/2026-11-30/11","label":"数据库慢查询日志"}],"metrics":[{"ref":"prom://db/pool_usage","label":"连接池使用率"},{"ref":"prom://db/active_session","label":"活跃会话数"}]}', 'yan_system', '2026-11-30 11:35:10', 'yan_system', '2026-11-30 11:35:10'),
  (7,  'ALT-20261130-007', '客服工单接口 5xx 比例升高',         'warning',  'firing',    '业务平台监控',  'fp-ticket-5xx-20261130-1210', '2026-11-30 12:10:00', NULL,                '{"logs":[{"ref":"loki://ticket-app/2026-11-30/12","label":"工单服务错误日志"}],"metrics":[{"ref":"prom://ticket/http_5xx","label":"5xx 比例"}]}', 'yan_system', '2026-11-30 12:10:10', 'yan_system', '2026-11-30 12:10:10'),
  (8,  'ALT-20261130-008', '城东机房空调回风温度偏高',         'info',     'firing',    '动环监控',      'fp-room-temp-20261130-1245', '2026-11-30 12:45:00', NULL,                '{"logs":[{"ref":"loki://power-room/2026-11-30/12","label":"动环设备日志"}],"metrics":[{"ref":"prom://room/return_temp","label":"回风温度"}]}', 'yan_system', '2026-11-30 12:45:10', 'yan_system', '2026-11-30 12:45:10'),
  (9,  'ALT-20261129-009', '短信中心发送队列积压超过 10 万条', 'critical', 'resolved',  '业务平台监控',  'fp-sms-queue-20261129-2015', '2026-11-29 20:15:00', '2026-11-29 21:02:00', '{"logs":[{"ref":"loki://sms-center/2026-11-29/20","label":"短信中心队列日志"}],"metrics":[{"ref":"prom://sms/queue_depth","label":"队列积压量"}]}', 'yan_system', '2026-11-29 20:15:10', 'yan_system', '2026-11-29 21:02:10'),
  (10, 'ALT-20261129-010', '5G SA 注册成功率低于 97%',         'warning',  'resolved',  '无线网管',      'fp-sa-reg-20261129-1530',   '2026-11-29 15:30:00', '2026-11-29 16:10:00', '{"logs":[{"ref":"loki://5gc-sa/2026-11-29/15","label":"SA 注册日志"}],"metrics":[{"ref":"prom://sa/reg_success","label":"注册成功率"}]}', 'yan_system', '2026-11-29 15:30:10', 'yan_system', '2026-11-29 16:10:10'),
  (11, 'ALT-20261129-011', '边缘节点磁盘使用率超过 92%',       'warning',  'resolved',  '云网监控',      'fp-edge-disk-20261129-1020', '2026-11-29 10:20:00', '2026-11-29 11:30:00', '{"logs":[{"ref":"loki://edge-node/2026-11-29/10","label":"边缘节点系统日志"}],"metrics":[{"ref":"prom://edge/disk_usage","label":"磁盘使用率"}]}', 'yan_system', '2026-11-29 10:20:10', 'yan_system', '2026-11-29 11:30:10'),
  (12, 'ALT-20261128-012', '传输链路误码率短时升高',           'info',     'suppressed', '传输网管',     'fp-otn-ber-20261128-0850',  '2026-11-28 08:50:00', NULL,                  '{"logs":[{"ref":"loki://trans-otn/2026-11-28/08","label":"链路误码日志"}],"metrics":[{"ref":"prom://otn/ber","label":"误码率"}]}', 'yan_system', '2026-11-28 08:50:10', 'yan_system', '2026-11-28 09:20:00'),
  (13, 'ALT-20261128-013', 'UPF 会话数 10 分钟增长 40%',       'warning',  'resolved',  '5G核心网网管',  'fp-upf-session-20261128-1940', '2026-11-28 19:40:00', '2026-11-28 20:18:00', '{"logs":[{"ref":"loki://core-upf/2026-11-28/19","label":"UPF 会话日志"}],"metrics":[{"ref":"prom://upf/session_count","label":"会话数"}]}', 'yan_system', '2026-11-28 19:40:10', 'yan_system', '2026-11-28 20:18:10'),
  (14, 'ALT-20261127-014', '城北基站时钟源失步',               'critical', 'resolved',  '无线网管',      'fp-ran-clock-20261127-0755', '2026-11-27 07:55:00', '2026-11-27 09:18:00', '{"logs":[{"ref":"loki://ran-north/2026-11-27/07","label":"基站时钟日志"}],"metrics":[{"ref":"prom://ran/clock_offset","label":"时钟偏差"}]}', 'yan_system', '2026-11-27 07:55:10', 'yan_system', '2026-11-27 09:18:10');

INSERT INTO yan_knowledge
  (yan_knowledge_id, yan_title, yan_category, yan_content, yan_tags, yan_source_ref, yan_status, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1, 'AMF 信令链路拥塞排查 Runbook', 'runbook',
   '适用场景：AMF 信令链路利用率持续超过 85%，伴随 SCTP 重传率升高。\n排查步骤：\n1. 按实例维度对比信令链路利用率，确认是否为单实例异常。\n2. 检查 SCTP 重传率与线程池等待队列，判断资源瓶颈还是链路质量问题。\n3. 核对近 2 小时变更记录，优先排查版本升级与线程参数调整。\n4. 单实例异常时摘除实例并滚动重启，观察 10 分钟再决定是否回滚。\n5. 结论写入故障根因摘要，并关联本次诊断会话。\n注意事项：摘除实例前确认剩余实例承载余量不低于 40%。',
   'AMF,信令,SCTP,核心网', 'kb://runbook/amf-signaling', 'published', 'yan_zhangwei', '2026-10-12 09:00:00', 'yan_zhangwei', '2026-11-30 09:40:00'),
  (2, 'OTN 单板光功率劣化处理 Runbook', 'runbook',
   '适用场景：OTN 单板接收光功率低于门限，误码率短时升高。\n排查步骤：\n1. 确认单板型号、端口与当前接收光功率，记录劣化起始时间。\n2. 核对光缆割接与单板替换计划，排除计划内操作。\n3. 检查尾纤接头清洁度与法兰盘插损，必要时现场清洁复测。\n4. 光功率仍不达标时申请更换尾纤或调整衰减器。\n5. 处理完成后连续观察 30 分钟误码率。',
   'OTN,光功率,传输,误码', 'kb://runbook/otn-rx-power', 'published', 'yan_liuyang', '2026-10-14 14:20:00', 'yan_liuyang', '2026-11-20 10:15:00'),
  (3, '城东片区基站批量退服复盘', 'incident_postmortem',
   '事件概述：2026-11-30 城东片区 23 个小区短时退服，退服率峰值 18.6%。\n影响范围：城东接入环下挂基站，政企专线用户感知明显。\n根因：接入环单点光路衰耗突增，叠加载波扩容后功率余量不足。\n处置过程：调整光路衰耗、回退部分载波配置，23 分钟后业务恢复。\n改进项：接入环增加光功率趋势告警；扩容前强制进行功率余量校验。',
   '基站,退服,接入环,复盘', 'kb://postmortem/ran-east-20261130', 'published', 'yan_liqiang', '2026-11-30 13:20:00', 'yan_liqiang', '2026-11-30 13:20:00'),
  (4, '核心网版本升级变更规范', 'change_policy',
   '适用范围：核心网网元主版本与补丁版本升级。\n变更要求：\n1. 生产变更必须提前 48 小时提交审批，附回滚方案与验证清单。\n2. 升级窗口避开业务忙时，单批次变更实例不超过集群的 25%。\n3. 升级后 30 分钟内观察信令成功率、注册成功率与接口时延。\n4. 出现关键指标劣化时，按实例分批回滚，禁止整集群一次性回退。\n5. 变更完成后 24 小时内补齐变更复盘记录。',
   '核心网,变更,审批,回滚', 'kb://policy/core-upgrade', 'published', 'yan_zhangwei', '2026-10-08 10:00:00', 'yan_zhangwei', '2026-11-26 16:30:00'),
  (5, '云网 DNS 解析异常处置 Runbook', 'runbook',
   '适用场景：DNS 解析失败率超过 5%，或权威解析超时明显增加。\n排查步骤：\n1. 区分递归解析与权威解析失败，确认影响面。\n2. 检查缓存命中率与 TTL 配置，核对近期缓存策略变更。\n3. 检查上游转发器健康状态与网络时延。\n4. 异常节点摘除并刷新缓存，必要时回退缓存策略。\n5. 恢复后验证重点域名解析结果与耗时。',
   'DNS,云网,缓存,解析', 'kb://runbook/cloud-dns', 'published', 'yan_zhaolei', '2026-10-18 09:30:00', 'yan_zhaolei', '2026-11-27 21:40:00'),
  (6, '数据库连接池告警处置 Runbook', 'runbook',
   '适用场景：数据库连接池使用率超过 85%，应用侧出现排队或超时。\n排查步骤：\n1. 查看活跃会话数与慢查询数量，区分连接泄漏与真实负载增长。\n2. 核对应用连接池上限、数据库最大连接数与等待超时配置。\n3. 检查近 24 小时变更，重点关注限流参数与连接池参数调整。\n4. 临时提升连接池上限前，先确认数据库 CPU 与内存余量。\n5. 处理后在业务高峰复测 P95 时延。',
   '数据库,连接池,慢查询,时延', 'kb://runbook/db-pool', 'published', 'yan_wangmin', '2026-10-20 11:00:00', 'yan_wangmin', '2026-11-30 10:55:00'),
  (7, '数据库连接池扩容失败复盘', 'incident_postmortem',
   '事件概述：2026-11-25 生产环境连接池扩容后应用启动失败。\n根因：新上限超过数据库最大连接数，且未同步调整服务端参数。\n影响：计费查询接口短时不可用 12 分钟。\n处置：回退连接池参数并重启应用，随后按数据库余量重新评估。\n改进项：连接池变更纳入数据库容量校验；变更模板增加最大连接数联动检查。',
   '数据库,连接池,变更失败,复盘', 'kb://postmortem/db-pool-20261125', 'published', 'yan_wangmin', '2026-11-26 10:00:00', 'yan_wangmin', '2026-11-26 10:00:00'),
  (8, '生产变更回滚预案编写规范', 'change_policy',
   '回滚预案必须包含：触发条件、回滚范围、回滚步骤、验证方法、责任人。\n触发条件需量化，例如关键接口错误率超过 1% 或时延超过基线 2 倍。\n回滚步骤应与发布步骤对称，明确配置、镜像、数据的恢复顺序。\n涉及数据变更的，必须提供向前兼容方案与数据校验脚本。\n回滚完成后 15 分钟内完成业务验证并记录结果。',
   '变更,回滚,预案,规范', 'kb://policy/rollback-plan', 'published', 'yan_zhangwei', '2026-10-22 15:00:00', 'yan_zhangwei', '2026-11-24 09:20:00'),
  (9, '机房动环温度异常处置 Runbook', 'runbook',
   '适用场景：机房回风温度超过 27℃，或空调设备告警。\n排查步骤：\n1. 确认告警点位与温度趋势，判断是否为单点传感器异常。\n2. 检查空调运行状态、制冷剂压力与过滤网堵塞情况。\n3. 核对机房热负荷变化，排查新增设备与门禁长时间开启。\n4. 温度持续上升时启动临时制冷并转移关键设备负载。\n5. 处理完成后复核各机柜进风温度。',
   '动环,机房,温度,空调', 'kb://runbook/room-temperature', 'published', 'yan_zhaolei', '2026-10-25 08:40:00', 'yan_zhaolei', '2026-11-15 17:10:00'),
  (10, '短信中心队列积压处置 Runbook', 'runbook',
   '适用场景：短信发送队列积压持续增长，发送时延超过 5 分钟。\n排查步骤：\n1. 查看消费者数量、消费速率与失败重试比例。\n2. 检查下游网关限流与数据库慢查询，定位消费阻塞点。\n3. 临时扩容消费者，但不超过下游承载上限。\n4. 清理死信队列并隔离异常消息。\n5. 恢复后观察队列水位 30 分钟。',
   '短信,消息队列,积压,消费者', 'kb://runbook/sms-queue', 'published', 'yan_liqiang', '2026-10-28 13:20:00', 'yan_liqiang', '2026-11-29 21:10:00');

INSERT INTO yan_service_node
  (yan_node_id, yan_node_code, yan_node_name, yan_node_type, yan_env, yan_status, yan_owner_team, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1,  'NODE-CORE-AMF01',   'AMF 信令处理集群',   'service',  'prod',    'normal',  '核心网研发部',     'yan_system', '2026-10-01 09:00:00', 'yan_system', '2026-11-30 09:20:00'),
  (2,  'NODE-CORE-UPF01',   'UPF 用户面集群',     'service',  'prod',    'normal',  '核心网研发部',     'yan_system', '2026-10-01 09:02:00', 'yan_system', '2026-11-28 20:20:00'),
  (3,  'NODE-TRANS-OTN01',  'OTN 传输承载网',     'service',  'prod',    'warning', '传输与承载实验室', 'yan_system', '2026-10-01 09:04:00', 'yan_system', '2026-11-30 09:45:00'),
  (4,  'NODE-ACCESS-EDGE01','城东接入环网元',     'host',     'prod',    'warning', '无线网络运维中心', 'yan_system', '2026-10-01 09:06:00', 'yan_system', '2026-11-30 10:12:00'),
  (5,  'NODE-DB-ORDER01',   '计费业务数据库',     'database', 'prod',    'normal',  '业务平台研发部',   'yan_system', '2026-10-01 09:08:00', 'yan_system', '2026-11-30 11:36:00'),
  (6,  'NODE-CACHE-DNS01',  '云网 DNS 集群',      'service',  'prod',    'warning', '云网运营中心',     'yan_system', '2026-10-01 09:10:00', 'yan_system', '2026-11-30 11:06:00'),
  (7,  'NODE-APP-TICKET01', '客服工单应用服务',   'service',  'prod',    'normal',  '业务平台研发部',   'yan_system', '2026-10-01 09:12:00', 'yan_system', '2026-11-30 12:12:00'),
  (8,  'NODE-MQ-SMS01',     '短信中心消息队列',   'container','prod',    'normal',  '业务平台研发部',   'yan_system', '2026-10-01 09:14:00', 'yan_system', '2026-11-29 21:05:00'),
  (9,  'NODE-EDGE-DISK01',  '边缘节点存储服务',   'service',  'staging', 'warning', '信创适配实验室',   'yan_system', '2026-10-01 09:16:00', 'yan_system', '2026-11-28 11:40:00'),
  (10, 'NODE-POWER-ROOM01', '城东机房动环设备',   'host',     'prod',    'normal',  '网络管理中心',     'yan_system', '2026-10-01 09:18:00', 'yan_system', '2026-11-30 12:46:00');

INSERT INTO yan_session
  (yan_session_id, yan_session_code, yan_incident_id, yan_agent_id, yan_status, yan_started_at, yan_ended_at, yan_token_input, yan_token_output, yan_summary, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1,  'SES-20261130-0001', 1, 1, 'running',   '2026-11-30 09:16:00', NULL,                  3820, 1260, NULL,                                                           'yan_system', '2026-11-30 09:16:05', 'yan_system', '2026-11-30 09:20:00'),
  (2,  'SES-20261130-0002', 1, 2, 'completed', '2026-11-30 09:18:00', '2026-11-30 09:26:00', 5120, 1830, 'AMF-02 线程池耗尽导致信令拥塞，建议摘除实例并回滚 5.2.1。',   'yan_system', '2026-11-30 09:18:05', 'yan_system', '2026-11-30 09:26:00'),
  (3,  'SES-20261130-0003', 2, 3, 'completed', '2026-11-30 09:50:00', '2026-11-30 10:02:00', 4360, 1420, 'OTM-3 单板光功率劣化，判断为尾纤接头污染，建议现场清洁复测。', 'yan_system', '2026-11-30 09:50:05', 'yan_system', '2026-11-30 10:02:00'),
  (4,  'SES-20261130-0004', 3, 4, 'running',   '2026-11-30 10:12:00', NULL,                  2980, 860,  NULL,                                                           'yan_system', '2026-11-30 10:12:05', 'yan_system', '2026-11-30 10:20:00'),
  (5,  'SES-20261130-0005', 4, 5, 'completed', '2026-11-30 10:35:00', '2026-11-30 10:52:00', 6740, 2210, '限流阈值下调与连接池高水位叠加，建议回滚限流参数并扩容连接池。', 'yan_system', '2026-11-30 10:35:05', 'yan_system', '2026-11-30 10:52:00'),
  (6,  'SES-20261130-0006', 5, 1, 'running',   '2026-11-30 11:08:00', NULL,                  2210, 540,  NULL,                                                           'yan_system', '2026-11-30 11:08:05', 'yan_system', '2026-11-30 11:15:00'),
  (7,  'SES-20261129-0007', 6, 6, 'completed', '2026-11-29 20:20:00', '2026-11-29 20:48:00', 5480, 1960, '消费者被慢查询阻塞，扩容消费者并优化批量提交后队列恢复。',       'yan_system', '2026-11-29 20:20:05', 'yan_system', '2026-11-29 20:48:00'),
  (8,  'SES-20261129-0008', 7, 3, 'failed',    '2026-11-29 15:40:00', '2026-11-29 15:52:00', 1860, 320,  '日志采样缺失，未能定位注册策略参数差异，需人工复核变更单。',     'yan_system', '2026-11-29 15:40:05', 'yan_system', '2026-11-29 15:52:00'),
  (9,  'SES-20261128-0009', 8, 2, 'completed', '2026-11-28 10:30:00', '2026-11-28 10:45:00', 3120, 1080, '日志轮转策略失效导致磁盘写满，清理后修正轮转配置。',             'yan_system', '2026-11-28 10:30:05', 'yan_system', '2026-11-28 10:45:00'),
  (10, 'SES-20261130-0010', 2, 6, 'completed', '2026-11-30 10:05:00', '2026-11-30 10:20:00', 4020, 1510, '已生成 OTN 光功率劣化诊断报告，等待现场清洁复测结果。',         'yan_system', '2026-11-30 10:05:05', 'yan_system', '2026-11-30 10:20:00');

INSERT INTO yan_session_message
  (yan_message_id, yan_session_id, yan_message_role, yan_tool_name, yan_tool_call_id, yan_content, yan_token_count, yan_duration_ms, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1,  1, 'assistant', NULL,           NULL,       '目标：定位 AMF 信令链路拥塞根因，先拉取近 30 分钟指标与告警上下文。', 420,  0,    'yan_system', '2026-11-30 09:16:10', 'yan_system', '2026-11-30 09:16:10'),
  (2,  1, 'tool',      'metrics.query', 'call_001', 'AMF 信令链路利用率 92%，SCTP 重传率 3.8%，较基线明显升高。',          260,  1820, 'yan_system', '2026-11-30 09:17:02', 'yan_system', '2026-11-30 09:17:02'),
  (3,  1, 'assistant', NULL,           NULL,       '利用率与重传率同时升高，需确认是否伴随版本变更或流量突增。',           380,  0,    'yan_system', '2026-11-30 09:18:10', 'yan_system', '2026-11-30 09:18:10'),
  (4,  1, 'tool',      'change.query',  'call_002', 'CHG-20261130-001 AMF 版本升级于 08:42 发布，风险等级 high。',          180,  640,  'yan_system', '2026-11-30 09:19:05', 'yan_system', '2026-11-30 09:19:05'),
  (5,  1, 'assistant', NULL,           NULL,       '变更与告警时间窗口重合，优先验证新版本信令线程配置与实例级资源。',     460,  0,    'yan_system', '2026-11-30 09:20:00', 'yan_system', '2026-11-30 09:20:00'),
  (6,  2, 'assistant', NULL,           NULL,       '执行日志聚类，聚焦 SCCP 与 SCTP 链路，时间窗口 08:50 至 09:20。',     390,  0,    'yan_system', '2026-11-30 09:18:10', 'yan_system', '2026-11-30 09:18:10'),
  (7,  2, 'tool',      'log.cluster',   'call_003', '09:05-09:20 出现 128 条 SCTP 重传告警，集中在 AMF-02 实例。',          320,  4200, 'yan_system', '2026-11-30 09:21:30', 'yan_system', '2026-11-30 09:21:30'),
  (8,  2, 'assistant', NULL,           NULL,       'AMF-02 实例异常，检查实例级 CPU、线程池与等待队列。',                  410,  0,    'yan_system', '2026-11-30 09:22:05', 'yan_system', '2026-11-30 09:22:05'),
  (9,  2, 'tool',      'metrics.query', 'call_004', 'AMF-02 CPU 88%，线程池等待队列 214，其他实例低于 40%。',               280,  1500, 'yan_system', '2026-11-30 09:23:40', 'yan_system', '2026-11-30 09:23:40'),
  (10, 2, 'assistant', NULL,           NULL,       '实例级资源瓶颈确认，建议将该实例摘除后滚动重启，并准备版本回滚。',     480,  0,    'yan_system', '2026-11-30 09:25:00', 'yan_system', '2026-11-30 09:25:00'),
  (11, 2, 'tool',      'report.write',  'call_005', '已生成诊断摘要并写入会话结论。',                                       120,  300,  'yan_system', '2026-11-30 09:25:40', 'yan_system', '2026-11-30 09:25:40'),
  (12, 2, 'assistant', NULL,           NULL,       '结论：AMF-02 线程池耗尽导致信令拥塞，建议摘除实例并回滚 5.2.1 版本。', 520,  0,    'yan_system', '2026-11-30 09:26:00', 'yan_system', '2026-11-30 09:26:00'),
  (13, 3, 'assistant', NULL,           NULL,       '检查 OTN 单板光功率与误码率趋势，窗口取近 2 小时。',                  300,  0,    'yan_system', '2026-11-30 09:50:10', 'yan_system', '2026-11-30 09:50:10'),
  (14, 3, 'tool',      'metrics.query', 'call_006', 'OTM-3 接收光功率 -21.4dBm，低于门限 -18dBm，误码率 2.1E-6。',         240,  1380, 'yan_system', '2026-11-30 09:51:20', 'yan_system', '2026-11-30 09:51:20'),
  (15, 3, 'assistant', NULL,           NULL,       '光功率劣化，需核对近期光缆割接与单板替换计划。',                      360,  0,    'yan_system', '2026-11-30 09:53:00', 'yan_system', '2026-11-30 09:53:00'),
  (16, 3, 'tool',      'change.query',  'call_007', 'CHG-20261128-004 单板替换计划 11-30 14:00，尚未执行。',                210,  580,  'yan_system', '2026-11-30 09:54:10', 'yan_system', '2026-11-30 09:54:10'),
  (17, 3, 'assistant', NULL,           NULL,       '变更未执行，排除变更因素，转向光缆链路质量与尾纤状态。',              400,  0,    'yan_system', '2026-11-30 09:56:00', 'yan_system', '2026-11-30 09:56:00'),
  (18, 3, 'tool',      'log.query',     'call_008', '近 2 小时无光缆中断告警，存在 3 条误码超阈值记录。',                  230,  960,  'yan_system', '2026-11-30 09:58:20', 'yan_system', '2026-11-30 09:58:20'),
  (19, 3, 'assistant', NULL,           NULL,       '判断为尾纤接头污染，建议现场清洁并复测，未恢复再考虑更换尾纤。',      420,  0,    'yan_system', '2026-11-30 10:01:30', 'yan_system', '2026-11-30 10:01:30'),
  (20, 5, 'assistant', NULL,           NULL,       '计费网关时延升高，先核对数据库连接池与近期限流参数变更。',            340,  0,    'yan_system', '2026-11-30 10:35:10', 'yan_system', '2026-11-30 10:35:10'),
  (21, 5, 'tool',      'metrics.query', 'call_009', '连接池使用率 91%，平均响应时延 480ms，P95 达到 620ms。',               260,  1620, 'yan_system', '2026-11-30 10:37:00', 'yan_system', '2026-11-30 10:37:00'),
  (22, 5, 'tool',      'change.query',  'call_010', 'CHG-20261130-002 计费网关限流参数于 10:12 发布。',                    200,  610,  'yan_system', '2026-11-30 10:39:10', 'yan_system', '2026-11-30 10:39:10'),
  (23, 5, 'assistant', NULL,           NULL,       '限流阈值下调与连接池高水位叠加，建议临时上调连接池上限并回滚限流参数。', 520, 0,    'yan_system', '2026-11-30 10:42:00', 'yan_system', '2026-11-30 10:42:00'),
  (24, 5, 'assistant', NULL,           NULL,       '结论：连接池上限不足导致排队，已建议回滚限流参数并扩容连接池。',      460,  0,    'yan_system', '2026-11-30 10:51:30', 'yan_system', '2026-11-30 10:51:30');

INSERT INTO yan_alert_incident_rel
  (yan_rel_id, yan_alert_id, yan_incident_id, yan_rel_type, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1,  1,  1,  'primary_contributor', 'yan_system', '2026-11-30 09:16:00', 'yan_system', '2026-11-30 09:16:00'),
  (2,  2,  2,  'primary_contributor', 'yan_system', '2026-11-30 09:46:00', 'yan_system', '2026-11-30 09:46:00'),
  (3,  3,  3,  'primary_contributor', 'yan_system', '2026-11-30 10:11:00', 'yan_system', '2026-11-30 10:11:00'),
  (4,  4,  4,  'primary_contributor', 'yan_system', '2026-11-30 10:33:00', 'yan_system', '2026-11-30 10:33:00'),
  (5,  5,  5,  'primary_contributor', 'yan_system', '2026-11-30 11:06:00', 'yan_system', '2026-11-30 11:06:00'),
  (6,  6,  4,  'related',             'yan_system', '2026-11-30 11:36:00', 'yan_system', '2026-11-30 11:36:00'),
  (7,  7,  4,  'related',             'yan_system', '2026-11-30 12:11:00', 'yan_system', '2026-11-30 12:11:00'),
  (8,  8,  3,  'related',             'yan_system', '2026-11-30 12:46:00', 'yan_system', '2026-11-30 12:46:00'),
  (9,  9,  6,  'primary_contributor', 'yan_system', '2026-11-29 20:19:00', 'yan_system', '2026-11-29 20:19:00'),
  (10, 10, 7,  'primary_contributor', 'yan_system', '2026-11-29 15:36:00', 'yan_system', '2026-11-29 15:36:00'),
  (11, 11, 8,  'primary_contributor', 'yan_system', '2026-11-29 10:21:00', 'yan_system', '2026-11-29 10:21:00'),
  (12, 12, 2,  'related',             'yan_system', '2026-11-28 09:00:00', 'yan_system', '2026-11-28 09:00:00'),
  (13, 13, 9,  'primary_contributor', 'yan_system', '2026-11-28 19:46:00', 'yan_system', '2026-11-28 19:46:00'),
  (14, 14, 10, 'primary_contributor', 'yan_system', '2026-11-27 08:01:00', 'yan_system', '2026-11-27 08:01:00');

INSERT INTO yan_change_alert_rel
  (yan_rel_id, yan_change_id, yan_alert_id, yan_rel_type, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1,  1,  1,  'suspected_cause', 'yan_system', '2026-11-30 09:20:00', 'yan_system', '2026-11-30 09:20:00'),
  (2,  2,  4,  'suspected_cause', 'yan_system', '2026-11-30 10:33:00', 'yan_system', '2026-11-30 10:33:00'),
  (3,  3,  3,  'suspected_cause', 'yan_system', '2026-11-30 10:12:00', 'yan_system', '2026-11-30 10:12:00'),
  (4,  3,  8,  'related',         'yan_system', '2026-11-30 12:47:00', 'yan_system', '2026-11-30 12:47:00'),
  (5,  9,  9,  'suspected_cause', 'yan_system', '2026-11-29 20:20:00', 'yan_system', '2026-11-29 20:20:00'),
  (6,  5,  5,  'suspected_cause', 'yan_system', '2026-11-30 11:08:00', 'yan_system', '2026-11-30 11:08:00'),
  (7,  7,  6,  'suspected_cause', 'yan_system', '2026-11-30 11:37:00', 'yan_system', '2026-11-30 11:37:00'),
  (8,  6,  7,  'related',         'yan_system', '2026-11-30 12:11:00', 'yan_system', '2026-11-30 12:11:00'),
  (9,  4,  2,  'related',         'yan_system', '2026-11-30 09:47:00', 'yan_system', '2026-11-30 09:47:00'),
  (10, 10, 10, 'suspected_cause', 'yan_system', '2026-11-29 15:40:00', 'yan_system', '2026-11-29 15:40:00');

INSERT INTO yan_change_incident_rel
  (yan_rel_id, yan_change_id, yan_incident_id, yan_rel_type, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1, 1,  1,  'suspected_cause', 'yan_system', '2026-11-30 09:21:00', 'yan_system', '2026-11-30 09:21:00'),
  (2, 2,  4,  'suspected_cause', 'yan_system', '2026-11-30 10:34:00', 'yan_system', '2026-11-30 10:34:00'),
  (3, 3,  3,  'suspected_cause', 'yan_system', '2026-11-30 10:13:00', 'yan_system', '2026-11-30 10:13:00'),
  (4, 9,  6,  'suspected_cause', 'yan_system', '2026-11-29 20:21:00', 'yan_system', '2026-11-29 20:21:00'),
  (5, 5,  5,  'suspected_cause', 'yan_system', '2026-11-30 11:09:00', 'yan_system', '2026-11-30 11:09:00'),
  (6, 7,  4,  'related',         'yan_system', '2026-11-30 10:36:00', 'yan_system', '2026-11-30 10:36:00'),
  (7, 4,  2,  'related',         'yan_system', '2026-11-30 09:48:00', 'yan_system', '2026-11-30 09:48:00'),
  (8, 10, 7,  'suspected_cause', 'yan_system', '2026-11-29 15:41:00', 'yan_system', '2026-11-29 15:41:00'),
  (9, 8,  8,  'suspected_cause', 'yan_system', '2026-11-28 10:31:00', 'yan_system', '2026-11-28 10:31:00');

INSERT INTO yan_service_dependency
  (yan_rel_id, yan_upstream_node_id, yan_downstream_node_id, yan_dep_type, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1,  7, 5,  'data_read',      'yan_system', '2026-10-02 09:00:00', 'yan_system', '2026-10-02 09:00:00'),
  (2,  7, 6,  'sync_call',      'yan_system', '2026-10-02 09:01:00', 'yan_system', '2026-10-02 09:01:00'),
  (3,  8, 5,  'async_message',  'yan_system', '2026-10-02 09:02:00', 'yan_system', '2026-10-02 09:02:00'),
  (4,  1, 2,  'sync_call',      'yan_system', '2026-10-02 09:03:00', 'yan_system', '2026-10-02 09:03:00'),
  (5,  1, 6,  'sync_call',      'yan_system', '2026-10-02 09:04:00', 'yan_system', '2026-10-02 09:04:00'),
  (6,  4, 3,  'sync_call',      'yan_system', '2026-10-02 09:05:00', 'yan_system', '2026-10-02 09:05:00'),
  (7,  3, 1,  'sync_call',      'yan_system', '2026-10-02 09:06:00', 'yan_system', '2026-10-02 09:06:00'),
  (8,  9, 5,  'data_read',      'yan_system', '2026-10-02 09:07:00', 'yan_system', '2026-10-02 09:07:00'),
  (9,  8, 6,  'sync_call',      'yan_system', '2026-10-02 09:08:00', 'yan_system', '2026-10-02 09:08:00'),
  (10, 7, 8,  'async_message',  'yan_system', '2026-10-02 09:09:00', 'yan_system', '2026-10-02 09:09:00');

INSERT INTO yan_change_node_rel
  (yan_rel_id, yan_change_id, yan_node_id, yan_rel_type, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1,  1,  1,  'affected_service', 'yan_system', '2026-11-26 15:10:00', 'yan_system', '2026-11-26 15:10:00'),
  (2,  1,  2,  'affected_service', 'yan_system', '2026-11-26 15:10:00', 'yan_system', '2026-11-26 15:10:00'),
  (3,  2,  5,  'affected_service', 'yan_system', '2026-11-27 10:30:00', 'yan_system', '2026-11-27 10:30:00'),
  (4,  2,  7,  'affected_service', 'yan_system', '2026-11-27 10:30:00', 'yan_system', '2026-11-27 10:30:00'),
  (5,  3,  4,  'affected_host',    'yan_system', '2026-11-27 09:40:00', 'yan_system', '2026-11-27 09:40:00'),
  (6,  4,  3,  'affected_service', 'yan_system', '2026-11-25 11:20:00', 'yan_system', '2026-11-25 11:20:00'),
  (7,  5,  6,  'affected_service', 'yan_system', '2026-11-25 16:10:00', 'yan_system', '2026-11-25 16:10:00'),
  (8,  6,  7,  'affected_service', 'yan_system', '2026-11-24 09:50:00', 'yan_system', '2026-11-24 09:50:00'),
  (9,  7,  5,  'affected_service', 'yan_system', '2026-11-23 17:30:00', 'yan_system', '2026-11-23 17:30:00'),
  (10, 8,  9,  'affected_host',    'yan_system', '2026-11-22 10:10:00', 'yan_system', '2026-11-22 10:10:00'),
  (11, 9,  8,  'affected_service', 'yan_system', '2026-11-22 14:40:00', 'yan_system', '2026-11-22 14:40:00'),
  (12, 10, 1,  'affected_service', 'yan_system', '2026-11-27 11:10:00', 'yan_system', '2026-11-27 11:10:00');

INSERT INTO yan_incident_knowledge_rel
  (yan_rel_id, yan_incident_id, yan_knowledge_id, yan_rel_type, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
  (1,  1, 1,  'runbook',    'yan_system', '2026-11-30 09:22:00', 'yan_system', '2026-11-30 09:22:00'),
  (2,  1, 4,  'related',    'yan_system', '2026-11-30 09:22:00', 'yan_system', '2026-11-30 09:22:00'),
  (3,  2, 2,  'runbook',    'yan_system', '2026-11-30 09:55:00', 'yan_system', '2026-11-30 09:55:00'),
  (4,  3, 3,  'postmortem', 'yan_system', '2026-11-30 10:20:00', 'yan_system', '2026-11-30 10:20:00'),
  (5,  3, 9,  'runbook',    'yan_system', '2026-11-30 12:50:00', 'yan_system', '2026-11-30 12:50:00'),
  (6,  4, 6,  'runbook',    'yan_system', '2026-11-30 10:40:00', 'yan_system', '2026-11-30 10:40:00'),
  (7,  4, 7,  'postmortem', 'yan_system', '2026-11-30 10:40:00', 'yan_system', '2026-11-30 10:40:00'),
  (8,  5, 5,  'runbook',    'yan_system', '2026-11-30 11:10:00', 'yan_system', '2026-11-30 11:10:00'),
  (9,  6, 10, 'runbook',    'yan_system', '2026-11-29 20:25:00', 'yan_system', '2026-11-29 20:25:00'),
  (10, 7, 4,  'related',    'yan_system', '2026-11-29 15:45:00', 'yan_system', '2026-11-29 15:45:00'),
  (11, 8, 6,  'runbook',    'yan_system', '2026-11-28 10:35:00', 'yan_system', '2026-11-28 10:35:00');
```

- 修改时间：2026-11-30 17:06:00

---

---

## DeepSeek 版数据库脚本记录（2026-12-03 追加）

- 来源：`D:/21598/Downloads/yan_database.md.md` 与 24 个 `deepseek_sql_20261203_*.sql` 片段。
- 说明：本段为独立方案记录，数据库名为 `yan_ops_platform`，所有表主键统一为 `yan_id`，与当前 `yan_unified_view_platform` 库不混用；本次仅追加文档，未执行 SQL、未修改现有数据库与后端代码。
- 差异提示：原方案未包含 `yan_change_node_rel`、`yan_incident_knowledge_rel`；`yan_session_message` 未包含 `yan_duration_ms`；告警 `yan_detail_json` 不含 `logs/metrics` 结构。
- 追加时间：2026-12-03 13:03:27

```sql
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS yan_ops_platform
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE yan_ops_platform;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS yan_service_dependency;
DROP TABLE IF EXISTS yan_change_incident_rel;
DROP TABLE IF EXISTS yan_change_alert_rel;
DROP TABLE IF EXISTS yan_alert_incident_rel;
DROP TABLE IF EXISTS yan_session_message;
DROP TABLE IF EXISTS yan_session;
DROP TABLE IF EXISTS yan_change;
DROP TABLE IF EXISTS yan_incident;
DROP TABLE IF EXISTS yan_alert;
DROP TABLE IF EXISTS yan_knowledge;
DROP TABLE IF EXISTS yan_service_node;
DROP TABLE IF EXISTS yan_agent;

SET FOREIGN_KEY_CHECKS = 1;

-- 来源文件：deepseek_sql_20261203_ff2140.sql
CREATE TABLE yan_agent (
  yan_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  yan_agent_no VARCHAR(32) NOT NULL COMMENT 'Agent 业务编号',
  yan_agent_name VARCHAR(100) NOT NULL COMMENT 'Agent 名称',
  yan_agent_role VARCHAR(32) NOT NULL COMMENT '角色：planner/collector/reasoner/reporter',
  yan_model_name VARCHAR(100) NOT NULL COMMENT '使用模型名称',
  yan_status VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态：active/inactive',
  yan_description VARCHAR(500) NULL COMMENT '描述',
  yan_created_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '创建人',
  yan_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '修改人',
  yan_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_id),
  UNIQUE KEY yan_uk_agent_no (yan_agent_no),
  KEY yan_idx_agent_role (yan_agent_role),
  KEY yan_idx_agent_status (yan_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Agent 定义表';

-- 来源文件：deepseek_sql_20261203_ac8673.sql
CREATE TABLE yan_service_node (
  yan_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  yan_node_no VARCHAR(32) NOT NULL COMMENT '节点业务编号',
  yan_node_name VARCHAR(100) NOT NULL COMMENT '节点名称',
  yan_node_type VARCHAR(20) NOT NULL COMMENT '类型：service/database/host/container',
  yan_env VARCHAR(20) NOT NULL COMMENT '环境：test/staging/prod',
  yan_status VARCHAR(20) NOT NULL DEFAULT 'normal' COMMENT '状态：normal/warning/critical/offline',
  yan_owner_team VARCHAR(100) NULL COMMENT '负责团队',
  yan_created_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '创建人',
  yan_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '修改人',
  yan_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_id),
  UNIQUE KEY yan_uk_node_no (yan_node_no),
  KEY yan_idx_node_type_env (yan_node_type, yan_env),
  KEY yan_idx_node_status (yan_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务节点/CMDB 最小节点表';

-- 来源文件：deepseek_sql_20261203_35dbbd.sql
CREATE TABLE yan_knowledge (
  yan_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  yan_knowledge_no VARCHAR(32) NOT NULL COMMENT '知识业务编号',
  yan_title VARCHAR(200) NOT NULL COMMENT '标题',
  yan_category VARCHAR(32) NOT NULL COMMENT '分类：runbook/incident_postmortem/change_policy',
  yan_content TEXT NOT NULL COMMENT '正文',
  yan_tags VARCHAR(200) NULL COMMENT '标签，逗号分隔',
  yan_source_ref VARCHAR(500) NULL COMMENT '来源引用',
  yan_status VARCHAR(20) NOT NULL DEFAULT 'draft' COMMENT '状态：draft/published',
  yan_created_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '创建人',
  yan_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '修改人',
  yan_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_id),
  UNIQUE KEY yan_uk_knowledge_no (yan_knowledge_no),
  KEY yan_idx_knowledge_category (yan_category),
  KEY yan_idx_knowledge_status (yan_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库条目表';

-- 来源文件：deepseek_sql_20261203_0e2676.sql
CREATE TABLE yan_alert (
  yan_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  yan_alert_no VARCHAR(32) NOT NULL COMMENT '告警业务编号',
  yan_title VARCHAR(200) NOT NULL COMMENT '告警标题',
  yan_severity VARCHAR(20) NOT NULL COMMENT '级别：critical/warning/info',
  yan_status VARCHAR(20) NOT NULL COMMENT '状态：firing/resolved/suppressed',
  yan_source VARCHAR(100) NOT NULL COMMENT '来源系统',
  yan_fingerprint VARCHAR(128) NOT NULL COMMENT '幂等指纹',
  yan_fired_at DATETIME NOT NULL COMMENT '触发时间',
  yan_resolved_at DATETIME NULL COMMENT '恢复时间',
  yan_detail_json JSON NULL COMMENT '原始载荷摘要',
  yan_created_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '创建人',
  yan_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '修改人',
  yan_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_id),
  UNIQUE KEY yan_uk_alert_no (yan_alert_no),
  UNIQUE KEY yan_uk_alert_fingerprint (yan_fingerprint),
  KEY yan_idx_alert_severity_status (yan_severity, yan_status),
  KEY yan_idx_alert_fired_at (yan_fired_at),
  KEY yan_idx_alert_source (yan_source)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='告警记录表';

-- 来源文件：deepseek_sql_20261203_b4d52a.sql
CREATE TABLE yan_incident (
  yan_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  yan_incident_no VARCHAR(32) NOT NULL COMMENT '故障业务编号',
  yan_title VARCHAR(200) NOT NULL COMMENT '故障标题',
  yan_status VARCHAR(20) NOT NULL COMMENT '状态：open/diagnosing/resolved/closed',
  yan_severity VARCHAR(20) NOT NULL COMMENT '级别：critical/warning/info',
  yan_started_at DATETIME NOT NULL COMMENT '开始时间',
  yan_resolved_at DATETIME NULL COMMENT '恢复时间',
  yan_root_cause_summary VARCHAR(1000) NULL COMMENT '根因摘要',
  yan_created_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '创建人',
  yan_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '修改人',
  yan_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_id),
  UNIQUE KEY yan_uk_incident_no (yan_incident_no),
  KEY yan_idx_incident_status (yan_status),
  KEY yan_idx_incident_severity (yan_severity),
  KEY yan_idx_incident_started_at (yan_started_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='故障事件表';

-- 来源文件：deepseek_sql_20261203_2501ed.sql
CREATE TABLE yan_change (
  yan_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  yan_change_no VARCHAR(32) NOT NULL COMMENT '变更业务编号',
  yan_title VARCHAR(200) NOT NULL COMMENT '变更标题',
  yan_version VARCHAR(50) NOT NULL COMMENT '版本号',
  yan_env VARCHAR(20) NOT NULL COMMENT '环境：test/staging/prod',
  yan_status VARCHAR(20) NOT NULL COMMENT '状态：draft/approved/released/failed/rolled_back',
  yan_risk_level VARCHAR(20) NOT NULL COMMENT '风险等级：high/medium/low',
  yan_planned_at DATETIME NOT NULL COMMENT '计划时间',
  yan_released_at DATETIME NULL COMMENT '实际发布时间',
  yan_rollback_plan TEXT NULL COMMENT '回滚方案',
  yan_approval_status VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '审批状态：pending/approved/rejected',
  yan_created_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '创建人',
  yan_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '修改人',
  yan_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_id),
  UNIQUE KEY yan_uk_change_no (yan_change_no),
  KEY yan_idx_change_env_status (yan_env, yan_status),
  KEY yan_idx_change_risk (yan_risk_level),
  KEY yan_idx_change_planned_at (yan_planned_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='变更/发布记录表';

-- 来源文件：deepseek_sql_20261203_e8f03a.sql
CREATE TABLE yan_session (
  yan_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  yan_session_no VARCHAR(32) NOT NULL COMMENT '会话业务编号',
  yan_incident_id BIGINT NOT NULL COMMENT '关联故障 ID',
  yan_agent_id BIGINT NOT NULL COMMENT '执行 Agent ID',
  yan_status VARCHAR(20) NOT NULL COMMENT '状态：running/completed/failed',
  yan_started_at DATETIME NOT NULL COMMENT '开始时间',
  yan_ended_at DATETIME NULL COMMENT '结束时间',
  yan_token_input INT NOT NULL DEFAULT 0 COMMENT '输入 token 数',
  yan_token_output INT NOT NULL DEFAULT 0 COMMENT '输出 token 数',
  yan_summary VARCHAR(1000) NULL COMMENT '会话摘要',
  yan_created_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '创建人',
  yan_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '修改人',
  yan_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_id),
  UNIQUE KEY yan_uk_session_no (yan_session_no),
  KEY yan_idx_session_incident (yan_incident_id),
  KEY yan_idx_session_agent (yan_agent_id),
  KEY yan_idx_session_status (yan_status),
  CONSTRAINT yan_fk_session_incident FOREIGN KEY (yan_incident_id) REFERENCES yan_incident (yan_id),
  CONSTRAINT yan_fk_session_agent FOREIGN KEY (yan_agent_id) REFERENCES yan_agent (yan_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='诊断会话主表';

-- 来源文件：deepseek_sql_20261203_09281e.sql
CREATE TABLE yan_session_message (
  yan_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  yan_message_no VARCHAR(32) NOT NULL COMMENT '消息业务编号',
  yan_session_id BIGINT NOT NULL COMMENT '所属会话 ID',
  yan_message_role VARCHAR(20) NOT NULL COMMENT '角色：assistant/tool/system',
  yan_tool_name VARCHAR(100) NULL COMMENT '工具名称',
  yan_tool_call_id VARCHAR(100) NULL COMMENT '工具调用 ID',
  yan_content TEXT NOT NULL COMMENT '消息内容',
  yan_token_count INT NOT NULL DEFAULT 0 COMMENT 'token 数',
  yan_created_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '创建人',
  yan_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '修改人',
  yan_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_id),
  UNIQUE KEY yan_uk_message_no (yan_message_no),
  KEY yan_idx_msg_session (yan_session_id),
  KEY yan_idx_msg_role (yan_message_role),
  KEY yan_idx_msg_tool (yan_tool_name),
  CONSTRAINT yan_fk_msg_session FOREIGN KEY (yan_session_id) REFERENCES yan_session (yan_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会话过程消息表';

-- 来源文件：deepseek_sql_20261203_803b22.sql
CREATE TABLE yan_alert_incident_rel (
  yan_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  yan_alert_id BIGINT NOT NULL COMMENT '告警 ID',
  yan_incident_id BIGINT NOT NULL COMMENT '故障 ID',
  yan_rel_type VARCHAR(32) NOT NULL COMMENT '关系：primary_contributor/related',
  yan_created_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '创建人',
  yan_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '修改人',
  yan_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_id),
  UNIQUE KEY yan_uk_air_pair (yan_alert_id, yan_incident_id),
  KEY yan_idx_air_incident (yan_incident_id),
  CONSTRAINT yan_fk_air_alert FOREIGN KEY (yan_alert_id) REFERENCES yan_alert (yan_id),
  CONSTRAINT yan_fk_air_incident FOREIGN KEY (yan_incident_id) REFERENCES yan_incident (yan_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='告警与故障关联表';

-- 来源文件：deepseek_sql_20261203_260136.sql
CREATE TABLE yan_change_alert_rel (
  yan_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  yan_change_id BIGINT NOT NULL COMMENT '变更 ID',
  yan_alert_id BIGINT NOT NULL COMMENT '告警 ID',
  yan_rel_type VARCHAR(32) NOT NULL COMMENT '关系：suspected_cause/related',
  yan_created_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '创建人',
  yan_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '修改人',
  yan_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_id),
  UNIQUE KEY yan_uk_car_pair (yan_change_id, yan_alert_id),
  KEY yan_idx_car_alert (yan_alert_id),
  CONSTRAINT yan_fk_car_change FOREIGN KEY (yan_change_id) REFERENCES yan_change (yan_id),
  CONSTRAINT yan_fk_car_alert FOREIGN KEY (yan_alert_id) REFERENCES yan_alert (yan_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='变更与告警关联表';

-- 来源文件：deepseek_sql_20261203_c4e43b.sql
CREATE TABLE yan_change_incident_rel (
  yan_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  yan_change_id BIGINT NOT NULL COMMENT '变更 ID',
  yan_incident_id BIGINT NOT NULL COMMENT '故障 ID',
  yan_rel_type VARCHAR(32) NOT NULL COMMENT '关系：suspected_cause/related',
  yan_created_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '创建人',
  yan_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '修改人',
  yan_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_id),
  UNIQUE KEY yan_uk_cir_pair (yan_change_id, yan_incident_id),
  KEY yan_idx_cir_incident (yan_incident_id),
  CONSTRAINT yan_fk_cir_change FOREIGN KEY (yan_change_id) REFERENCES yan_change (yan_id),
  CONSTRAINT yan_fk_cir_incident FOREIGN KEY (yan_incident_id) REFERENCES yan_incident (yan_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='变更与故障关联表';

-- 来源文件：deepseek_sql_20261203_9b33f7.sql
CREATE TABLE yan_service_dependency (
  yan_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  yan_upstream_node_id BIGINT NOT NULL COMMENT '上游节点 ID',
  yan_downstream_node_id BIGINT NOT NULL COMMENT '下游节点 ID',
  yan_dep_type VARCHAR(30) NOT NULL COMMENT '依赖类型：sync_call/async_message/data_read',
  yan_created_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '创建人',
  yan_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by VARCHAR(64) NOT NULL DEFAULT 'system' COMMENT '修改人',
  yan_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_id),
  UNIQUE KEY yan_uk_sd_pair (yan_upstream_node_id, yan_downstream_node_id),
  KEY yan_idx_sd_downstream (yan_downstream_node_id),
  CONSTRAINT yan_fk_sd_upstream FOREIGN KEY (yan_upstream_node_id) REFERENCES yan_service_node (yan_id),
  CONSTRAINT yan_fk_sd_downstream FOREIGN KEY (yan_downstream_node_id) REFERENCES yan_service_node (yan_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务节点依赖表';

-- 来源文件：deepseek_sql_20261203_e46be3.sql
INSERT INTO yan_agent
(yan_id, yan_agent_no, yan_agent_name, yan_agent_role, yan_model_name, yan_status, yan_description, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
(1, 'AGT-PLAN-01', '规划调度Agent', 'planner', 'DeepSeek-V3', 'active', '负责制定诊断步骤和任务分派', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(2, 'AGT-COLLECT-LOG-01', '日志证据收集Agent', 'collector', 'DeepSeek-V3', 'active', '负责查询日志并回传结构化证据', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(3, 'AGT-COLLECT-METRIC-01', '指标证据收集Agent', 'collector', 'DeepSeek-V3', 'active', '负责查询指标并回传结构化证据', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(4, 'AGT-COLLECT-CHANGE-01', '变更证据收集Agent', 'collector', 'DeepSeek-V3', 'active', '负责查询变更和发布记录', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(5, 'AGT-RCA-01', '根因推理Agent', 'reasoner', 'DeepSeek-R1', 'active', '基于证据生成假设并排除矛盾假设', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(6, 'AGT-REPORT-01', '诊断报告Agent', 'reporter', 'DeepSeek-V3', 'active', '生成带证据链的根因报告', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(7, 'AGT-KB-01', '知识检索Agent', 'collector', 'DeepSeek-V3', 'active', '检索 Runbook 和历史故障知识', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(8, 'AGT-AUDIT-01', '审计校验Agent', 'reasoner', 'DeepSeek-V3', 'active', '校验证据完整性和结论置信度', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00');

-- 来源文件：deepseek_sql_20261203_b62551.sql
INSERT INTO yan_service_node
(yan_id, yan_node_no, yan_node_name, yan_node_type, yan_env, yan_status, yan_owner_team, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
(1, 'NODE-BILLING-SVC', '计费服务', 'service', 'prod', 'normal', '计费研发组', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(2, 'NODE-ORDER-SVC', '订单服务', 'service', 'prod', 'warning', '订单研发组', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(3, 'NODE-USER-SVC', '用户中心', 'service', 'prod', 'normal', '用户平台组', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(4, 'NODE-ALERT-GW', '告警网关', 'service', 'prod', 'normal', '运维平台组', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(5, 'NODE-LOG-PLATFORM', '日志平台', 'service', 'staging', 'normal', '可观测组', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(6, 'NODE-METRIC-PLATFORM', '指标平台', 'service', 'prod', 'normal', '可观测组', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(7, 'NODE-BILLING-DB', '计费数据库', 'database', 'prod', 'critical', '数据库组', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(8, 'NODE-SESSION-CACHE', '会话缓存容器', 'container', 'prod', 'normal', '基础架构组', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00');

-- 来源文件：deepseek_sql_20261203_1a004b.sql
INSERT INTO yan_knowledge
(yan_id, yan_knowledge_no, yan_title, yan_category, yan_content, yan_tags, yan_source_ref, yan_status, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
(1, 'KB-RUNBOOK-001', '计费服务数据库连接池耗尽排查手册', 'runbook', '先检查连接池使用率，再检查慢SQL和连接泄漏，最后确认最近变更。', '数据库,连接池,计费', 'internal://runbook/001', 'published', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(2, 'KB-RUNBOOK-002', '订单服务发布回滚操作手册', 'runbook', '确认异常版本后，停止发布，回滚到上一个稳定版本，并观察实例重启次数。', '订单,发布,回滚', 'internal://runbook/002', 'published', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(3, 'KB-POST-001', '计费数据库CPU飙升故障复盘', 'incident_postmortem', '根因为慢SQL叠加连接池配置不足，后续增加慢SQL告警和连接池水位告警。', '计费,数据库,复盘', 'internal://postmortem/001', 'published', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(4, 'KB-POST-002', '告警网关消息积压故障复盘', 'incident_postmortem', 'Kafka分区不足导致消费能力受限，扩容分区并优化消费者批量处理。', '告警网关,Kafka,复盘', 'internal://postmortem/002', 'published', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(5, 'KB-POLICY-001', '生产变更审批与窗口规范', 'change_policy', '高风险变更必须双人审批，生产变更窗口避开业务高峰。', '变更,审批,规范', 'internal://policy/001', 'published', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(6, 'KB-RUNBOOK-003', 'Redis会话缓存扩容手册', 'runbook', '检查内存使用率、无TTL key占比和连接数，必要时扩容并设置淘汰策略。', 'Redis,缓存,扩容', 'internal://runbook/003', 'published', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(7, 'KB-POST-003', '日志平台磁盘写满故障复盘', 'incident_postmortem', '清理任务失败导致磁盘写满，后续增加磁盘水位告警和清理任务健康检查。', '日志平台,磁盘,复盘', 'internal://postmortem/003', 'published', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(8, 'KB-POLICY-002', '高危变更风险评估规范', 'change_policy', '涉及数据库、缓存和网关的变更需评估影响面并准备回滚方案。', '变更,风险,规范', 'internal://policy/002', 'published', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00');

-- 来源文件：deepseek_sql_20261203_837183.sql
INSERT INTO yan_alert
(yan_id, yan_alert_no, yan_title, yan_severity, yan_status, yan_source, yan_fingerprint, yan_fired_at, yan_resolved_at, yan_detail_json, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
(1, 'ALT-20261201-001', '计费数据库连接池使用率超过95%', 'critical', 'firing', 'Prometheus', 'fp-billing-db-pool-001', '2026-12-01 09:12:00', NULL, '{"metric":"db_pool_usage","value":0.97}', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(2, 'ALT-20261201-002', '计费服务P99响应时间超过2s', 'warning', 'firing', 'Prometheus', 'fp-billing-p99-002', '2026-12-01 09:18:00', NULL, '{"metric":"p99_latency_ms","value":2300}', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(3, 'ALT-20261201-003', '订单服务实例重启次数异常', 'critical', 'resolved', 'K8s Event', 'fp-order-restart-003', '2026-12-01 08:50:00', '2026-12-01 09:05:00', '{"restart_count":6,"namespace":"prod"}', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(4, 'ALT-20261201-004', '告警网关消息积压超过10万条', 'critical', 'firing', 'Kafka', 'fp-alert-gw-lag-004', '2026-12-01 10:05:00', NULL, '{"consumer_group":"alert-gateway","lag":120000}', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(5, 'ALT-20261201-005', '日志平台磁盘使用率超过85%', 'warning', 'suppressed', 'Prometheus', 'fp-log-disk-005', '2026-12-01 11:30:00', NULL, '{"disk_usage":0.86,"mount":"/data"}', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(6, 'ALT-20261202-001', 'Redis会话缓存内存使用率超过80%', 'warning', 'resolved', 'Prometheus', 'fp-redis-mem-006', '2026-12-02 14:00:00', '2026-12-02 14:40:00', '{"memory_usage":0.82}', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(7, 'ALT-20261202-002', '用户中心登录失败率升高', 'warning', 'firing', 'APM', 'fp-user-login-fail-007', '2026-12-02 15:10:00', NULL, '{"login_fail_rate":0.038}', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(8, 'ALT-20261202-003', '指标平台采集延迟超过30s', 'info', 'firing', 'Prometheus', 'fp-metric-delay-008', '2026-12-02 16:00:00', NULL, '{"collect_delay_seconds":35}', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00');

-- 来源文件：deepseek_sql_20261203_0a81a9.sql
INSERT INTO yan_incident
(yan_id, yan_incident_no, yan_title, yan_status, yan_severity, yan_started_at, yan_resolved_at, yan_root_cause_summary, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
(1, 'INC-20261201-001', '计费数据库连接池耗尽导致计费服务超时', 'open', 'critical', '2026-12-01 09:15:00', NULL, '疑似连接池配置不足叠加慢SQL', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(2, 'INC-20261201-002', '订单服务实例频繁重启', 'resolved', 'critical', '2026-12-01 08:45:00', '2026-12-01 09:20:00', '发布版本引入空指针导致Pod重启', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(3, 'INC-20261201-003', '告警网关消息积压', 'diagnosing', 'critical', '2026-12-01 10:05:00', NULL, '待确认，疑似Kafka分区不足', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(4, 'INC-20261201-004', '日志平台磁盘告警', 'open', 'warning', '2026-12-01 11:30:00', NULL, '清理任务失败导致磁盘使用率升高', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(5, 'INC-20261202-001', 'Redis缓存内存告警', 'resolved', 'warning', '2026-12-02 14:00:00', '2026-12-02 14:40:00', '缓存key未设置TTL导致内存增长', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(6, 'INC-20261202-002', '用户中心登录失败率升高', 'diagnosing', 'warning', '2026-12-02 15:10:00', NULL, '疑似限流配置变更导致', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(7, 'INC-20261202-003', '指标采集延迟', 'closed', 'info', '2026-12-02 16:00:00', '2026-12-02 16:20:00', '采集任务并发过高', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(8, 'INC-20261202-004', '计费服务P99延迟升高', 'open', 'warning', '2026-12-02 17:00:00', NULL, '待确认，疑似数据库索引缺失', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00');

-- 来源文件：deepseek_sql_20261203_b91587.sql
INSERT INTO yan_change
(yan_id, yan_change_no, yan_title, yan_version, yan_env, yan_status, yan_risk_level, yan_planned_at, yan_released_at, yan_rollback_plan, yan_approval_status, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
(1, 'CHG-20261201-001', '计费服务v2.3.1发布', 'v2.3.1', 'prod', 'released', 'medium', '2026-12-01 08:00:00', '2026-12-01 08:30:00', '回滚到v2.3.0', 'approved', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(2, 'CHG-20261201-002', '订单服务v1.8.0发布', 'v1.8.0', 'prod', 'failed', 'high', '2026-12-01 08:20:00', '2026-12-01 08:40:00', '回滚到v1.7.9', 'approved', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(3, 'CHG-20261201-003', '告警网关Kafka分区扩容', 'infra-20261201', 'prod', 'released', 'medium', '2026-12-01 10:00:00', '2026-12-01 10:10:00', '回退分区配置并重启消费者', 'approved', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(4, 'CHG-20261201-004', '日志平台磁盘清理脚本执行', 'ops-20261201', 'staging', 'released', 'low', '2026-12-01 11:00:00', '2026-12-01 11:05:00', '停止脚本并恢复保留策略', 'approved', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(5, 'CHG-20261202-001', 'Redis会话缓存参数调整', 'redis-20261202', 'prod', 'released', 'high', '2026-12-02 13:30:00', '2026-12-02 13:50:00', '恢复原maxmemory和淘汰策略', 'approved', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(6, 'CHG-20261202-002', '用户中心登录限流配置变更', 'auth-20261202', 'prod', 'approved', 'medium', '2026-12-02 15:00:00', NULL, '恢复原限流阈值', 'approved', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(7, 'CHG-20261202-003', '指标平台采集任务并发调整', 'metric-20261202', 'prod', 'released', 'low', '2026-12-02 15:50:00', '2026-12-02 16:00:00', '恢复原并发数', 'approved', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(8, 'CHG-20261202-004', '计费数据库索引优化', 'db-20261202', 'prod', 'draft', 'high', '2026-12-02 18:00:00', NULL, '删除新增索引并回滚执行计划', 'pending', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00');

-- 来源文件：deepseek_sql_20261203_8f614e.sql
INSERT INTO yan_session
(yan_id, yan_session_no, yan_incident_id, yan_agent_id, yan_status, yan_started_at, yan_ended_at, yan_token_input, yan_token_output, yan_summary, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
(1, 'SES-20261201-001', 1, 1, 'running', '2026-12-01 09:20:00', NULL, 1200, 300, '正在规划计费连接池排查路径', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(2, 'SES-20261201-002', 2, 5, 'completed', '2026-12-01 08:50:00', '2026-12-01 09:18:00', 3500, 1200, '根因为订单服务v1.8.0空指针，建议回滚', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(3, 'SES-20261201-003', 3, 2, 'completed', '2026-12-01 10:10:00', '2026-12-01 10:35:00', 2100, 800, 'Kafka消费组滞后，疑似分区不足', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(4, 'SES-20261201-004', 4, 7, 'completed', '2026-12-01 11:35:00', '2026-12-01 11:50:00', 900, 400, '日志平台磁盘清理策略缺失', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(5, 'SES-20261202-001', 5, 5, 'completed', '2026-12-02 14:05:00', '2026-12-02 14:35:00', 1800, 700, 'Redis key未设置TTL导致内存增长', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(6, 'SES-20261202-002', 6, 3, 'running', '2026-12-02 15:15:00', NULL, 1600, 500, '正在核对登录失败率与限流配置', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(7, 'SES-20261202-003', 7, 4, 'completed', '2026-12-02 16:05:00', '2026-12-02 16:18:00', 700, 250, '采集任务并发过高导致延迟', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(8, 'SES-20261202-004', 8, 6, 'failed', '2026-12-02 17:05:00', '2026-12-02 17:10:00', 300, 100, '证据不足，报告生成失败', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00');

-- 来源文件：deepseek_sql_20261203_4b2b3d.sql
INSERT INTO yan_session_message
(yan_id, yan_message_no, yan_session_id, yan_message_role, yan_tool_name, yan_tool_call_id, yan_content, yan_token_count, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
(1, 'MSG-0001', 1, 'assistant', NULL, NULL, '开始规划：先查数据库连接池指标，再查慢SQL日志和最近变更。', 120, 'seed', '2026-12-01 09:20:10', 'seed', '2026-12-01 09:20:10'),
(2, 'MSG-0002', 1, 'tool', 'metric.query', 'call-001', 'db_pool_usage=0.97, active_connections=198/200', 80, 'seed', '2026-12-01 09:21:00', 'seed', '2026-12-01 09:21:00'),
(3, 'MSG-0003', 2, 'assistant', NULL, NULL, '初步假设：订单服务重启与v1.8.0发布有关。', 90, 'seed', '2026-12-01 08:51:00', 'seed', '2026-12-01 08:51:00'),
(4, 'MSG-0004', 2, 'tool', 'change.query', 'call-002', '发现订单服务v1.8.0在08:40发布，08:45开始重启。', 110, 'seed', '2026-12-01 08:52:00', 'seed', '2026-12-01 08:52:00'),
(5, 'MSG-0005', 2, 'assistant', NULL, NULL, '根因：v1.8.0空指针异常，建议回滚到v1.7.9。', 150, 'seed', '2026-12-01 09:10:00', 'seed', '2026-12-01 09:10:00'),
(6, 'MSG-0006', 3, 'tool', 'kafka.consumer_lag', 'call-003', '消费组alert-gateway lag=120000，分区数6。', 100, 'seed', '2026-12-01 10:12:00', 'seed', '2026-12-01 10:12:00'),
(7, 'MSG-0007', 4, 'tool', 'log.query', 'call-004', '日志平台磁盘使用率86%，清理任务失败。', 95, 'seed', '2026-12-01 11:36:00', 'seed', '2026-12-01 11:36:00'),
(8, 'MSG-0008', 5, 'assistant', NULL, NULL, 'Redis内存增长与缓存key未设置TTL有关。', 85, 'seed', '2026-12-02 14:06:00', 'seed', '2026-12-02 14:06:00'),
(9, 'MSG-0009', 5, 'tool', 'cache.key_stats', 'call-005', '无TTL key占比72%。', 70, 'seed', '2026-12-02 14:08:00', 'seed', '2026-12-02 14:08:00'),
(10, 'MSG-0010', 6, 'tool', 'apm.login_rate', 'call-006', '登录失败率3.8%，限流规则命中率上升。', 90, 'seed', '2026-12-02 15:16:00', 'seed', '2026-12-02 15:16:00'),
(11, 'MSG-0011', 7, 'tool', 'metric.query', 'call-007', '采集任务并发从20提升到80，延迟35s。', 80, 'seed', '2026-12-02 16:06:00', 'seed', '2026-12-02 16:06:00'),
(12, 'MSG-0012', 8, 'assistant', NULL, NULL, '证据不足，无法形成根因结论。', 60, 'seed', '2026-12-02 17:06:00', 'seed', '2026-12-02 17:06:00'),
(13, 'MSG-0013', 1, 'assistant', NULL, NULL, '下一步查询慢SQL日志。', 90, 'seed', '2026-12-01 09:22:00', 'seed', '2026-12-01 09:22:00'),
(14, 'MSG-0014', 3, 'assistant', NULL, NULL, '建议扩容Kafka分区并检查消费者处理能力。', 110, 'seed', '2026-12-01 10:20:00', 'seed', '2026-12-01 10:20:00'),
(15, 'MSG-0015', 4, 'assistant', NULL, NULL, '建议执行磁盘清理并调整保留周期。', 100, 'seed', '2026-12-01 11:40:00', 'seed', '2026-12-01 11:40:00'),
(16, 'MSG-0016', 6, 'assistant', NULL, NULL, '正在关联最近限流配置变更。', 90, 'seed', '2026-12-02 15:20:00', 'seed', '2026-12-02 15:20:00');

-- 来源文件：deepseek_sql_20261203_4fbdc3.sql
INSERT INTO yan_alert_incident_rel
(yan_id, yan_alert_id, yan_incident_id, yan_rel_type, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
(1, 1, 1, 'primary_contributor', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(2, 2, 8, 'related', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(3, 3, 2, 'primary_contributor', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(4, 4, 3, 'primary_contributor', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(5, 5, 4, 'primary_contributor', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(6, 6, 5, 'primary_contributor', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(7, 7, 6, 'primary_contributor', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(8, 8, 7, 'primary_contributor', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00');

-- 来源文件：deepseek_sql_20261203_631d1c.sql
INSERT INTO yan_change_alert_rel
(yan_id, yan_change_id, yan_alert_id, yan_rel_type, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
(1, 1, 1, 'suspected_cause', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(2, 2, 3, 'suspected_cause', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(3, 3, 4, 'related', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(4, 4, 5, 'related', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(5, 5, 6, 'suspected_cause', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(6, 6, 7, 'suspected_cause', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(7, 7, 8, 'suspected_cause', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(8, 8, 2, 'related', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00');

-- 来源文件：deepseek_sql_20261203_33b03b.sql
INSERT INTO yan_change_incident_rel
(yan_id, yan_change_id, yan_incident_id, yan_rel_type, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
(1, 1, 1, 'suspected_cause', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(2, 2, 2, 'suspected_cause', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(3, 3, 3, 'related', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(4, 4, 4, 'related', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(5, 5, 5, 'suspected_cause', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(6, 6, 6, 'suspected_cause', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(7, 7, 7, 'suspected_cause', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(8, 8, 8, 'related', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00');

-- 来源文件：deepseek_sql_20261203_1a9486.sql
INSERT INTO yan_service_dependency
(yan_id, yan_upstream_node_id, yan_downstream_node_id, yan_dep_type, yan_created_by, yan_created_at, yan_updated_by, yan_updated_at)
VALUES
(1, 1, 7, 'data_read', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(2, 2, 7, 'data_read', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(3, 1, 8, 'data_read', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(4, 3, 8, 'data_read', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(5, 4, 6, 'async_message', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(6, 4, 5, 'async_message', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(7, 2, 1, 'sync_call', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00'),
(8, 3, 2, 'sync_call', 'seed', '2026-12-03 09:00:00', 'seed', '2026-12-03 09:00:00');
```

- 修改时间：2026-12-03 13:03:27

---

## 记录：登录令牌会话、告警 AI 简报、拓扑节点关联字段与 scrypt 口令哈希

- 修改时间：2026-12-03 15:30:00
- 涉及表：
  - yan_users：扩展 yan_password_hash 列长度
  - yan_alert、yan_incident：新增 yan_node_id 列与索引
  - yan_auth_session：新增登录令牌会话表
  - yan_alert_ai_summary：新增告警 AI 简报表
- 说明：表名、字段名、索引名、约束名均以 yan_ 开头，字符集统一 utf8mb4；口令哈希采用 Node 内置 crypto 的 scrypt 格式 `scrypt$saltHex$hashHex`，演示口令为项目约定的统一虚构演示口令（明文不在此记录）。
- 执行顺序：扩展用户列 -> 告警/故障新增节点列与索引 -> 建令牌会话表 -> 建告警 AI 简报表 -> 补拓扑外键 -> 更新用户口令哈希 -> 回填告警/故障节点关联。

```sql
-- ============================================================
-- 增量变更：登录令牌、告警 AI 简报、拓扑节点关联字段
-- 修改时间：2026-12-03 15:30:00
-- ============================================================

-- 1. 用户口令哈希列扩长，容纳 scrypt 哈希（scrypt$saltHex$hashHex）
ALTER TABLE yan_users
  MODIFY COLUMN yan_password_hash VARCHAR(255) NOT NULL COMMENT '口令哈希（scrypt 格式：scrypt$salt$hash）';

-- 2. 告警 / 故障新增拓扑节点关联列与索引
ALTER TABLE yan_alert
  ADD COLUMN yan_node_id BIGINT UNSIGNED DEFAULT NULL COMMENT '关联服务节点ID，用于拓扑关联评分',
  ADD KEY idx_yan_alert_node (yan_node_id);

ALTER TABLE yan_incident
  ADD COLUMN yan_node_id BIGINT UNSIGNED DEFAULT NULL COMMENT '关联服务节点ID，用于拓扑关联评分',
  ADD KEY idx_yan_incident_node (yan_node_id);

-- 3. 登录令牌会话表（子表，DROP 需先于 yan_users）
DROP TABLE IF EXISTS yan_auth_session;

CREATE TABLE yan_auth_session (
  yan_auth_session_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '会话令牌主键',
  yan_user_id         BIGINT UNSIGNED NOT NULL COMMENT '归属用户ID',
  yan_token_hash      CHAR(64)        NOT NULL COMMENT '令牌 SHA-256 哈希（不存明文令牌）',
  yan_expires_at      DATETIME        NOT NULL COMMENT '过期时间',
  yan_revoked         TINYINT         NOT NULL DEFAULT 0 COMMENT '是否已撤销：1已撤销 0有效',
  yan_client_ip       VARCHAR(45)              DEFAULT NULL COMMENT '客户端IP',
  yan_user_agent      VARCHAR(255)             DEFAULT NULL COMMENT '客户端UA摘要',
  yan_created_by      VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by      VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_auth_session_id),
  UNIQUE KEY uk_yan_auth_token (yan_token_hash),
  KEY idx_yan_auth_user (yan_user_id),
  KEY idx_yan_auth_expires (yan_expires_at),
  CONSTRAINT fk_yan_auth_user FOREIGN KEY (yan_user_id) REFERENCES yan_users (yan_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='登录令牌会话表';

-- 4. 告警 AI 简报表（子表，DROP 需先于 yan_alert）
DROP TABLE IF EXISTS yan_alert_ai_summary;

CREATE TABLE yan_alert_ai_summary (
  yan_summary_id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '简报主键',
  yan_alert_id              BIGINT UNSIGNED NOT NULL COMMENT '关联告警ID',
  yan_summary               TEXT                     DEFAULT NULL COMMENT 'AI 生成的告警摘要',
  yan_possible_causes       JSON                     DEFAULT NULL COMMENT '可能原因列表',
  yan_suggested_actions     JSON                     DEFAULT NULL COMMENT '建议处置动作列表',
  yan_human_review_required TINYINT         NOT NULL DEFAULT 1 COMMENT '是否需人工复核：1需要 0不需要',
  yan_status                VARCHAR(16)     NOT NULL DEFAULT 'success' COMMENT '生成状态：success/failed/pending',
  yan_model_name            VARCHAR(100)             DEFAULT NULL COMMENT '生成所用模型名称',
  yan_created_by            VARCHAR(64)              DEFAULT NULL COMMENT '创建人',
  yan_created_at            DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  yan_updated_by            VARCHAR(64)              DEFAULT NULL COMMENT '修改人',
  yan_updated_at            DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
  PRIMARY KEY (yan_summary_id),
  KEY idx_yan_ai_alert_time (yan_alert_id, yan_created_at),
  CONSTRAINT fk_yan_ai_alert FOREIGN KEY (yan_alert_id) REFERENCES yan_alert (yan_alert_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='告警 AI 简报表';

-- 5. 拓扑节点外键：yan_service_node 晚于 yan_alert / yan_incident 建表，故用 ALTER 补充
ALTER TABLE yan_alert ADD CONSTRAINT fk_yan_alert_node FOREIGN KEY (yan_node_id) REFERENCES yan_service_node (yan_node_id);
ALTER TABLE yan_incident ADD CONSTRAINT fk_yan_incident_node FOREIGN KEY (yan_node_id) REFERENCES yan_service_node (yan_node_id);

-- 6. 用户口令哈希更新（每条使用不同随机 salt 的 scrypt 哈希，演示口令为统一虚构演示口令）
UPDATE yan_users SET yan_password_hash = 'scrypt$f1799ad32d742d812c051565ddf1918c$da1d6a61e94a98a15cec7617105eb41e1e4055977f13422b333887b55f2051e3b44de2b44b25dc57f06e408c4dba65670040116a5a97076261dbb504866e5937' WHERE yan_user_id = 1;
UPDATE yan_users SET yan_password_hash = 'scrypt$a2a51cb90a256e050f7e2a9646e53dff$8231515f70a5716e6c450acec147ed106aa3fd83280d2b9fa3ce5d86cf26463431e51ac461d613e4f5044bdf12037089cd3eca22dfdbd13409a4cab9e178efac' WHERE yan_user_id = 2;
UPDATE yan_users SET yan_password_hash = 'scrypt$6f6333154fb7100dbcfa36f66022d3fe$763fa21df60654419a89a8efc87195ab4019bcb21225f95362c0616ba02738869b3fee45c3a2bf13996a0623c3248acd046b98fea35a81e024c2ec344cd219cd' WHERE yan_user_id = 3;
UPDATE yan_users SET yan_password_hash = 'scrypt$df3262f32b000c5f0191f80be4e08dff$628d7aeb4b4843e41be000a9897a71da18088a570d012009ed8d314a32111170196d9e39534dd28c1a8f969ba8b9794afb3b453297726b15c5cec6378c1ff012' WHERE yan_user_id = 4;
UPDATE yan_users SET yan_password_hash = 'scrypt$585278ddd6cd996ec539970b8677f97d$b6681e3ed9cdb4517afb59a7a88b538adfabe624e689122c18cf0f4bd46fd863959927cc21c2591b85b1859e5182ec2bc5d97118538379e725dd719bb3344a2d' WHERE yan_user_id = 5;
UPDATE yan_users SET yan_password_hash = 'scrypt$dd270fc5ced4f9044b21384f65545abd$65336e066f3445fa5212ee0055eff23fae7ad22246440f3ba52a0984f2f0285d4dad2b51f2a8f08adcd823fab120cfb3b794b74546cef9799f0c256bc346f7e5' WHERE yan_user_id = 6;
UPDATE yan_users SET yan_password_hash = 'scrypt$91f16faa0450b10186c73881dff71e48$520208ca6d0e80807570e0907e4a1994097f739c8c70a2f6a23334d7ff9c3fbbcb13ac3bd7bedd47bab094a85edeffe27c5ec504a29fe61d92207ac9241d2281' WHERE yan_user_id = 7;
UPDATE yan_users SET yan_password_hash = 'scrypt$f79b591eecaa39a7bf74252f9bac1e01$5a2dfb71f9ddca64b9e79506108abbed167f57aa995920305c56a3ea206e6d003e050317aeb2a71f5130b6825b91b5c52d8e47b466bbf2bf99882fb64189e2c1' WHERE yan_user_id = 8;
UPDATE yan_users SET yan_password_hash = 'scrypt$8a8c36d261ea0f19db887042a927d18e$510791a245957ceffbfea2297a790dab75babfde7e8a714046a3883ec3fb9f76a5785eb63b2e7171690cde465d269ebfd5bad964916857fe0d5cb0b0be1f0999' WHERE yan_user_id = 9;
UPDATE yan_users SET yan_password_hash = 'scrypt$ff99e755c672eea2bf8e6789d3fb8e5a$b256ee010bca26b8265959269a0c8072b27d2b9e86769610721b3f84a832d6d0a31554b60e3a103750dd063ff41c7d4808fd4d538e56db057645647f94ce8222' WHERE yan_user_id = 10;

-- 7. 告警拓扑节点关联回填
-- 节点：1 核心网AMF / 2 核心网UPF / 3 OTN传输 / 4 城东接入环 / 5 计费数据库
--      6 云网DNS / 7 客服工单 / 8 短信队列 / 9 边缘存储 / 10 城东动环
UPDATE yan_alert SET yan_node_id = 1 WHERE yan_alert_code = 'ALT-20261130-001';
UPDATE yan_alert SET yan_node_id = 3 WHERE yan_alert_code = 'ALT-20261130-002';
UPDATE yan_alert SET yan_node_id = 4 WHERE yan_alert_code = 'ALT-20261130-003';
UPDATE yan_alert SET yan_node_id = 5 WHERE yan_alert_code = 'ALT-20261130-004';
UPDATE yan_alert SET yan_node_id = 6 WHERE yan_alert_code = 'ALT-20261130-005';
UPDATE yan_alert SET yan_node_id = 5 WHERE yan_alert_code = 'ALT-20261130-006';
UPDATE yan_alert SET yan_node_id = 7 WHERE yan_alert_code = 'ALT-20261130-007';
UPDATE yan_alert SET yan_node_id = 10 WHERE yan_alert_code = 'ALT-20261130-008';
UPDATE yan_alert SET yan_node_id = 8 WHERE yan_alert_code = 'ALT-20261129-009';
UPDATE yan_alert SET yan_node_id = 1 WHERE yan_alert_code = 'ALT-20261129-010';
UPDATE yan_alert SET yan_node_id = 9 WHERE yan_alert_code = 'ALT-20261129-011';
UPDATE yan_alert SET yan_node_id = 3 WHERE yan_alert_code = 'ALT-20261128-012';
UPDATE yan_alert SET yan_node_id = 2 WHERE yan_alert_code = 'ALT-20261128-013';
UPDATE yan_alert SET yan_node_id = 4 WHERE yan_alert_code = 'ALT-20261127-014';

-- 8. 故障拓扑节点关联回填
UPDATE yan_incident SET yan_node_id = 1 WHERE yan_incident_code = 'INC-20261130-001';
UPDATE yan_incident SET yan_node_id = 3 WHERE yan_incident_code = 'INC-20261130-002';
UPDATE yan_incident SET yan_node_id = 4 WHERE yan_incident_code = 'INC-20261130-003';
UPDATE yan_incident SET yan_node_id = 5 WHERE yan_incident_code = 'INC-20261130-004';
UPDATE yan_incident SET yan_node_id = 6 WHERE yan_incident_code = 'INC-20261130-005';
UPDATE yan_incident SET yan_node_id = 8 WHERE yan_incident_code = 'INC-20261129-006';
UPDATE yan_incident SET yan_node_id = 1 WHERE yan_incident_code = 'INC-20261129-007';
UPDATE yan_incident SET yan_node_id = 9 WHERE yan_incident_code = 'INC-20261128-008';
UPDATE yan_incident SET yan_node_id = 2 WHERE yan_incident_code = 'INC-20261128-009';
UPDATE yan_incident SET yan_node_id = 4 WHERE yan_incident_code = 'INC-20261127-010';
```

- 修改时间：2026-12-03 15:30:00

---

## 运行时表种子说明

- `yan_auth_session` 为登录会话表，记录令牌哈希、所属用户、签发时间与过期时间，属于运行态数据；种子脚本不插入演示会话，避免假令牌进入版本库或形成可用的假登录态。
- `yan_alert_ai_summary` 为告警诊断简报表，由 `/api/alerts/:id/ai-summary` 在运行时生成并写入，同样属于运行态数据；种子脚本不插入演示简报，避免假简报污染诊断结果。
- 其余业务表（用户、文档、分类、告警、故障、变更、Agent、诊断会话、知识、拓扑、用户背景等）仍按每张表至少 8 条演示数据维护；涉及外键时按主表到从表顺序插入。
- 结合本节与上文脚本，仍仅凭 `backend/yan_database.md` 即可在新机器上完整重建数据库结构与非运行态演示数据。

- 修改时间：2026-12-03 18:00:00

---

