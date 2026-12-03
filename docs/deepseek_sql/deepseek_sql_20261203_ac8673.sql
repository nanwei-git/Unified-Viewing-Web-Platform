/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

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