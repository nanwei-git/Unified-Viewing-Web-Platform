/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 数据访问层：用户背景图记录，全部参数化查询
const { yan_query } = require('../config/yan_db');

// 查询用户当前启用的背景记录
const yan_select_active_background = async (yan_user_id) => {
  const yan_rows = await yan_query(
    `SELECT yan_background_id AS id,
            yan_user_id AS userId,
            yan_file_name AS fileName,
            yan_origin_name AS originName,
            yan_file_path AS filePath,
            yan_file_type AS fileType,
            yan_file_size AS fileSize,
            yan_created_at AS createdAt
       FROM yan_user_backgrounds
      WHERE yan_user_id = ? AND yan_is_active = 1
      ORDER BY yan_background_id DESC
      LIMIT 1`,
    [yan_user_id]
  );

  return yan_rows.length > 0 ? yan_rows[0] : null;
};

// 查询用户全部背景记录
const yan_select_background_list = async (yan_user_id) => {
  const yan_rows = await yan_query(
    `SELECT yan_background_id AS id,
            yan_file_name AS fileName,
            yan_origin_name AS originName,
            yan_file_path AS filePath,
            yan_file_type AS fileType,
            yan_file_size AS fileSize,
            yan_is_active AS isActive,
            yan_created_at AS createdAt
       FROM yan_user_backgrounds
      WHERE yan_user_id = ?
      ORDER BY yan_background_id DESC`,
    [yan_user_id]
  );

  return yan_rows;
};

// 将用户原有背景记录置为历史
const yan_deactivate_background = async (yan_user_id) => {
  await yan_query(
    'UPDATE yan_user_backgrounds SET yan_is_active = 0 WHERE yan_user_id = ? AND yan_is_active = 1',
    [yan_user_id]
  );
};

// 新增背景记录
const yan_insert_background = async (yan_user_id, yan_file_name, yan_origin_name, yan_file_path, yan_file_type, yan_file_size) => {
  const yan_result = await yan_query(
    `INSERT INTO yan_user_backgrounds
      (yan_user_id, yan_file_name, yan_origin_name, yan_file_path, yan_file_type, yan_file_size,
       yan_is_active, yan_created_by, yan_updated_by)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    [yan_user_id, yan_file_name, yan_origin_name, yan_file_path, yan_file_type, yan_file_size, String(yan_user_id), String(yan_user_id)]
  );

  return yan_result.insertId;
};

// 删除用户全部背景记录
const yan_delete_background = async (yan_user_id) => {
  await yan_query('DELETE FROM yan_user_backgrounds WHERE yan_user_id = ?', [yan_user_id]);
};

module.exports = {
  yan_select_active_background,
  yan_select_background_list,
  yan_deactivate_background,
  yan_insert_background,
  yan_delete_background
};
