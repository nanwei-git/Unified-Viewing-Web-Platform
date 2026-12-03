/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 数据访问层：账号、资料与登录会话，全部使用参数化查询
const { yan_query } = require('../config/yan_db');

// 用户表统一查询列，供内部读取口令哈希等字段
const yan_user_columns = `yan_user_id, yan_username, yan_real_name, yan_password_hash,
       yan_role, yan_dept_name, yan_email, yan_status, yan_created_at, yan_updated_at`;

// 按账号查询用户（含口令哈希）
const yan_find_user_by_username = async (yan_username) => {
  const yan_rows = await yan_query(
    `SELECT ${yan_user_columns} FROM yan_users WHERE yan_username = ? LIMIT 1`,
    [yan_username]
  );

  return yan_rows.length > 0 ? yan_rows[0] : null;
};

// 按主键查询用户（含口令哈希）
const yan_find_user_by_id = async (yan_user_id) => {
  const yan_rows = await yan_query(
    `SELECT ${yan_user_columns} FROM yan_users WHERE yan_user_id = ? LIMIT 1`,
    [yan_user_id]
  );

  return yan_rows.length > 0 ? yan_rows[0] : null;
};

// 按主键查询启用状态的用户
const yan_find_active_user_by_id = async (yan_user_id) => {
  const yan_rows = await yan_query(
    `SELECT ${yan_user_columns}
       FROM yan_users
      WHERE yan_user_id = ? AND yan_status = 1
      LIMIT 1`,
    [yan_user_id]
  );

  return yan_rows.length > 0 ? yan_rows[0] : null;
};

// 新增用户，返回新主键
const yan_create_user = async ({ username, realName, passwordHash, role, deptName, email }) => {
  const yan_result = await yan_query(
    `INSERT INTO yan_users
      (yan_username, yan_real_name, yan_password_hash, yan_role, yan_dept_name, yan_email,
       yan_status, yan_created_by, yan_updated_by)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    [username, realName, passwordHash, role, deptName, email, username, username]
  );

  return yan_result.insertId;
};

// 更新用户资料
const yan_update_profile = async (yan_user_id, { realName, deptName, email }) => {
  await yan_query(
    `UPDATE yan_users
        SET yan_real_name = ?,
            yan_dept_name = ?,
            yan_email = ?,
            yan_updated_by = ?
      WHERE yan_user_id = ?`,
    [realName, deptName, email, String(yan_user_id), yan_user_id]
  );
};

// 更新用户口令哈希
const yan_update_password = async (yan_user_id, yan_password_hash) => {
  await yan_query(
    `UPDATE yan_users
        SET yan_password_hash = ?,
            yan_updated_by = ?
      WHERE yan_user_id = ?`,
    [yan_password_hash, String(yan_user_id), yan_user_id]
  );
};

// 写入登录会话
const yan_insert_session = async ({ userId, tokenHash, expiresAt, clientIp, userAgent }) => {
  const yan_result = await yan_query(
    `INSERT INTO yan_auth_session
      (yan_user_id, yan_token_hash, yan_client_ip, yan_user_agent, yan_expires_at, yan_revoked)
     VALUES (?, ?, ?, ?, ?, 0)`,
    [userId, tokenHash, clientIp, userAgent, expiresAt]
  );

  return yan_result.insertId;
};

// 按令牌摘要查询未吊销且未过期的会话
const yan_find_session_by_hash = async (yan_token_hash) => {
  const yan_rows = await yan_query(
    `SELECT yan_auth_session_id, yan_user_id, yan_token_hash, yan_expires_at
       FROM yan_auth_session
      WHERE yan_token_hash = ?
        AND yan_revoked = 0
        AND yan_expires_at > NOW()
      LIMIT 1`,
    [yan_token_hash]
  );

  return yan_rows.length > 0 ? yan_rows[0] : null;
};

// 吊销单个令牌
const yan_revoke_session = async (yan_token_hash) => {
  await yan_query(
    'UPDATE yan_auth_session SET yan_revoked = 1 WHERE yan_token_hash = ? AND yan_revoked = 0',
    [yan_token_hash]
  );
};

// 吊销该用户其它未吊销令牌，可保留当前令牌
const yan_revoke_user_sessions = async (yan_user_id, yan_except_token_hash) => {
  if (yan_except_token_hash) {
    await yan_query(
      `UPDATE yan_auth_session
          SET yan_revoked = 1
        WHERE yan_user_id = ?
          AND yan_revoked = 0
          AND yan_token_hash <> ?`,
      [yan_user_id, yan_except_token_hash]
    );
    return;
  }

  await yan_query(
    'UPDATE yan_auth_session SET yan_revoked = 1 WHERE yan_user_id = ? AND yan_revoked = 0',
    [yan_user_id]
  );
};

module.exports = {
  yan_find_user_by_username,
  yan_find_user_by_id,
  yan_find_active_user_by_id,
  yan_create_user,
  yan_update_profile,
  yan_update_password,
  yan_insert_session,
  yan_find_session_by_hash,
  yan_revoke_session,
  yan_revoke_user_sessions
};
