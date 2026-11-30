/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 控制器层：文档列表、文档详情、分类列表
const {
  yan_get_document_list,
  yan_get_document_detail,
  yan_get_category_list
} = require('../services/yan_document_service');
const { yan_success, yan_fail, yan_list_success } = require('../utils/yan_response');

// 文档列表：分页 + 关键字 + 分类过滤
const yan_document_list = async (yan_req, yan_res) => {
  try {
    const yan_page = Math.max(parseInt(yan_req.query.page, 10) || 1, 1);
    const yan_page_size = Math.min(Math.max(parseInt(yan_req.query.pageSize, 10) || 10, 1), 100);
    const yan_keyword = yan_req.query.keyword ? String(yan_req.query.keyword).trim() : '';
    const yan_category_id = yan_req.query.categoryId ? parseInt(yan_req.query.categoryId, 10) : 0;

    const yan_data = await yan_get_document_list(yan_page, yan_page_size, yan_keyword, yan_category_id);

    return yan_list_success(
      yan_res,
      yan_data.list,
      yan_data.total,
      yan_data.page,
      yan_data.pageSize,
      '查询成功'
    );
  } catch (yan_err) {
    console.error('[文档列表查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '文档列表查询失败', 500);
  }
};

// 文档详情
const yan_document_detail = async (yan_req, yan_res) => {
  try {
    const yan_document_id = parseInt(yan_req.params.id, 10);

    if (!yan_document_id || yan_document_id <= 0) {
      return yan_fail(yan_res, 400, '文档ID参数不合法', 400);
    }

    const yan_data = await yan_get_document_detail(yan_document_id);

    if (!yan_data) {
      return yan_fail(yan_res, 404, '未找到指定的文档', 404);
    }

    return yan_success(yan_res, yan_data, '查询成功');
  } catch (yan_err) {
    console.error('[文档详情查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '文档详情查询失败', 500);
  }
};

// 分类列表
const yan_category_list = async (yan_req, yan_res) => {
  try {
    const yan_data = await yan_get_category_list();

    return yan_success(yan_res, yan_data, '查询成功');
  } catch (yan_err) {
    console.error('[分类列表查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '分类列表查询失败', 500);
  }
};

module.exports = { yan_document_list, yan_document_detail, yan_category_list };
