<!--
姓名：杨庆鸿 | 学号：24002120509
时间：2026-12-03（创建） | 2026-12-03（最后修改）
大模型：DeepSeek
-->

# yan_database.md

> 说明：本文件记录统一阅览 Web 平台第一版数据库重建 SQL。  
> 仅凭本文件可在新机器上完整重建数据库。  
> 数据库连接凭据由 `backend/.env` 提供，本文件不记录密码。  
> 字符集统一 `utf8mb4`，表名、字段名、索引名、约束名统一 `yan_` 前缀。

---

## 1. 建库与清理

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