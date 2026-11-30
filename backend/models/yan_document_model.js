/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 数据访问层：文档列表与详情，全部使用参数化查询
const { yan_query } = require('../config/yan_db');

// 分页查询文档列表：支持关键字与分类过滤
const yan_select_document_list = async (yan_page, yan_page_size, yan_keyword, yan_category_id) => {
  const yan_offset = (yan_page - 1) * yan_page_size;
  const yan_where = [];
  const yan_params = [];

  if (yan_keyword) {
    yan_where.push('d.yan_title LIKE ?');
    yan_params.push(`%${yan_keyword}%`);
  }

  if (yan_category_id) {
    yan_where.push('d.yan_category_id = ?');
    yan_params.push(yan_category_id);
  }

  const yan_where_sql = yan_where.length > 0 ? `WHERE ${yan_where.join(' AND ')}` : '';

  // 列表字段名保持前端可读性，不加 yan_ 前缀，与数据库字段映射关系见 yan_interface.md
  const yan_rows = await yan_query(
    `SELECT d.yan_document_id AS id,
            d.yan_title AS title,
            d.yan_file_type AS fileType,
            d.yan_file_size AS fileSize,
            d.yan_view_count AS viewCount,
            d.yan_status AS status,
            DATE_FORMAT(d.yan_publish_date, '%Y-%m-%d') AS publishDate,
            DATE_FORMAT(d.yan_created_at, '%Y-%m-%d %H:%i:%s') AS createdAt,
            c.yan_category_name AS categoryName,
            u.yan_real_name AS ownerName
       FROM yan_documents d
       LEFT JOIN yan_document_categories c ON d.yan_category_id = c.yan_category_id
       LEFT JOIN yan_users u ON d.yan_owner_id = u.yan_user_id
       ${yan_where_sql}
       ORDER BY d.yan_document_id ASC
       LIMIT ? OFFSET ?`,
    [...yan_params, yan_page_size, yan_offset]
  );

  const yan_total_rows = await yan_query(
    `SELECT COUNT(*) AS total FROM yan_documents d ${yan_where_sql}`,
    yan_params
  );

  return {
    list: yan_rows,
    total: yan_total_rows.length > 0 ? yan_total_rows[0].total : 0
  };
};

// 查询文档详情
const yan_select_document_detail = async (yan_document_id) => {
  const yan_rows = await yan_query(
    `SELECT d.yan_document_id AS id,
            d.yan_title AS title,
            d.yan_file_name AS fileName,
            d.yan_file_type AS fileType,
            d.yan_file_size AS fileSize,
            d.yan_storage_path AS storagePath,
            d.yan_view_count AS viewCount,
            d.yan_status AS status,
            d.yan_audience_level AS audienceLevel,
            DATE_FORMAT(d.yan_publish_date, '%Y-%m-%d') AS publishDate,
            DATE_FORMAT(d.yan_created_at, '%Y-%m-%d %H:%i:%s') AS createdAt,
            DATE_FORMAT(d.yan_updated_at, '%Y-%m-%d %H:%i:%s') AS updatedAt,
            c.yan_category_name AS categoryName,
            u.yan_real_name AS ownerName
       FROM yan_documents d
       LEFT JOIN yan_document_categories c ON d.yan_category_id = c.yan_category_id
       LEFT JOIN yan_users u ON d.yan_owner_id = u.yan_user_id
      WHERE d.yan_document_id = ?`,
    [yan_document_id]
  );

  return yan_rows.length > 0 ? yan_rows[0] : null;
};

// 查询分类列表（用于前端筛选）
const yan_select_category_list = async () => {
  const yan_rows = await yan_query(
    `SELECT yan_category_id AS id, yan_category_name AS name
       FROM yan_document_categories
      WHERE yan_status = 1
      ORDER BY yan_sort_order ASC, yan_category_id ASC`
  );

  return yan_rows;
};

// 累加阅览次数
const yan_increase_view_count = async (yan_document_id) => {
  await yan_query(
    'UPDATE yan_documents SET yan_view_count = yan_view_count + 1 WHERE yan_document_id = ?',
    [yan_document_id]
  );
};

module.exports = {
  yan_select_document_list,
  yan_select_document_detail,
  yan_select_category_list,
  yan_increase_view_count
};
