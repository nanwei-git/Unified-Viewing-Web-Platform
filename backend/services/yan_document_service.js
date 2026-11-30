/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 业务服务层：文档列表与详情
const {
  yan_select_document_list,
  yan_select_document_detail,
  yan_select_category_list,
  yan_increase_view_count
} = require('../models/yan_document_model');

const yan_get_document_list = async (yan_page, yan_page_size, yan_keyword, yan_category_id) => {
  const yan_result = await yan_select_document_list(yan_page, yan_page_size, yan_keyword, yan_category_id);

  return {
    list: yan_result.list,
    total: yan_result.total,
    page: yan_page,
    pageSize: yan_page_size
  };
};

const yan_get_document_detail = async (yan_document_id) => {
  const yan_document = await yan_select_document_detail(yan_document_id);

  if (!yan_document) {
    return null;
  }

  await yan_increase_view_count(yan_document_id);

  return yan_document;
};

const yan_get_category_list = async () => {
  return yan_select_category_list();
};

module.exports = { yan_get_document_list, yan_get_document_detail, yan_get_category_list };
