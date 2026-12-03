/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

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