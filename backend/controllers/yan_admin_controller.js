/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 控制器层：后台管理 CRUD（告警 / 故障 / 变更）
const {
  yan_admin_list_alerts,
  yan_admin_get_alert,
  yan_admin_create_alert,
  yan_admin_update_alert,
  yan_admin_remove_alert,
  yan_admin_list_incidents,
  yan_admin_get_incident,
  yan_admin_create_incident,
  yan_admin_update_incident,
  yan_admin_remove_incident,
  yan_admin_list_changes,
  yan_admin_get_change,
  yan_admin_create_change,
  yan_admin_update_change,
  yan_admin_remove_change
} = require('../services/yan_admin_service');
const { yan_success, yan_fail, yan_list_success } = require('../utils/yan_response');

// 业务错误归一化为统一响应；不输出堆栈与数据库连接信息
const yan_handle_admin_error = (yan_res, yan_err, yan_default_message) => {
  const yan_code = yan_err && yan_err.code ? yan_err.code : 'YAN_UNKNOWN';
  const yan_message = yan_err && yan_err.message ? yan_err.message : '未知错误';

  console.error('[后台管理操作失败]', yan_code, yan_message);

  if (yan_code === 'YAN_INVALID_INPUT') {
    return yan_fail(yan_res, 400, yan_message, 400);
  }

  if (yan_code === 'YAN_NOT_FOUND') {
    return yan_fail(yan_res, 404, yan_message, 404);
  }

  if (yan_code === 'YAN_DUPLICATE') {
    return yan_fail(yan_res, 409, yan_message, 409);
  }

  return yan_fail(yan_res, 500, yan_default_message, 500);
};

// 路径主键：必须为正整数
const yan_parse_id = (yan_value, yan_label) => {
  const yan_id = Number.parseInt(yan_value, 10);

  if (!Number.isInteger(yan_id) || yan_id <= 0) {
    const yan_err = new Error(`${yan_label}不合法`);
    yan_err.code = 'YAN_INVALID_INPUT';
    throw yan_err;
  }

  return yan_id;
};

// 分页参数：page ≥ 1，pageSize 限制 1-100，keyword 截断 100 字
const yan_parse_pagination = (yan_query) => {
  const yan_page = Math.max(Number.parseInt(yan_query.page, 10) || 1, 1);
  const yan_page_size = Math.min(Math.max(Number.parseInt(yan_query.pageSize, 10) || 10, 1), 100);
  const yan_keyword = yan_query.keyword ? String(yan_query.keyword).trim().slice(0, 100) : '';

  return { yan_page, yan_page_size, yan_keyword };
};

// 可选过滤条件：统一转字符串并去空白
const yan_parse_filter = (yan_value) => (yan_value ? String(yan_value).trim() : '');

// 操作人：取当前登录用户的账号，未登录时为空
const yan_resolve_operator = (yan_req) => {
  const yan_user = yan_req.yan_current_user;
  const yan_username = yan_user && yan_user.yan_username ? String(yan_user.yan_username).trim() : '';
  return yan_username.slice(0, 64);
};

// 将操作人合并进请求体，供服务层写入审计字段
const yan_with_operator = (yan_req) => {
  return Object.assign({}, yan_req.body || {}, { operator: yan_resolve_operator(yan_req) });
};

// ============================================================
// 告警
// ============================================================

const yan_admin_alert_list = async (yan_req, yan_res) => {
  try {
    const { yan_page, yan_page_size, yan_keyword } = yan_parse_pagination(yan_req.query);
    const yan_data = await yan_admin_list_alerts(yan_page, yan_page_size, {
      keyword: yan_keyword,
      severity: yan_parse_filter(yan_req.query.severity),
      status: yan_parse_filter(yan_req.query.status)
    });

    return yan_list_success(yan_res, yan_data.list, yan_data.total, yan_page, yan_page_size, '查询成功');
  } catch (yan_err) {
    return yan_handle_admin_error(yan_res, yan_err, '告警列表查询失败');
  }
};

const yan_admin_alert_detail = async (yan_req, yan_res) => {
  try {
    const yan_id = yan_parse_id(yan_req.params.id, '告警ID');
    const yan_data = await yan_admin_get_alert(yan_id);

    if (!yan_data) {
      return yan_fail(yan_res, 404, '告警不存在', 404);
    }

    return yan_success(yan_res, yan_data, '查询成功');
  } catch (yan_err) {
    return yan_handle_admin_error(yan_res, yan_err, '告警详情查询失败');
  }
};

const yan_admin_alert_create = async (yan_req, yan_res) => {
  try {
    const yan_data = await yan_admin_create_alert(yan_with_operator(yan_req));
    return yan_success(yan_res, yan_data, '创建成功');
  } catch (yan_err) {
    return yan_handle_admin_error(yan_res, yan_err, '创建告警失败');
  }
};

const yan_admin_alert_update = async (yan_req, yan_res) => {
  try {
    const yan_id = yan_parse_id(yan_req.params.id, '告警ID');
    const yan_data = await yan_admin_update_alert(yan_id, yan_with_operator(yan_req));
    return yan_success(yan_res, yan_data, '更新成功');
  } catch (yan_err) {
    return yan_handle_admin_error(yan_res, yan_err, '更新告警失败');
  }
};

const yan_admin_alert_delete = async (yan_req, yan_res) => {
  try {
    const yan_id = yan_parse_id(yan_req.params.id, '告警ID');
    const yan_data = await yan_admin_remove_alert(yan_id);
    return yan_success(yan_res, yan_data, '删除成功');
  } catch (yan_err) {
    return yan_handle_admin_error(yan_res, yan_err, '删除告警失败');
  }
};

// ============================================================
// 故障
// ============================================================

const yan_admin_incident_list = async (yan_req, yan_res) => {
  try {
    const { yan_page, yan_page_size, yan_keyword } = yan_parse_pagination(yan_req.query);
    const yan_data = await yan_admin_list_incidents(yan_page, yan_page_size, {
      keyword: yan_keyword,
      severity: yan_parse_filter(yan_req.query.severity),
      status: yan_parse_filter(yan_req.query.status)
    });

    return yan_list_success(yan_res, yan_data.list, yan_data.total, yan_page, yan_page_size, '查询成功');
  } catch (yan_err) {
    return yan_handle_admin_error(yan_res, yan_err, '故障列表查询失败');
  }
};

const yan_admin_incident_detail = async (yan_req, yan_res) => {
  try {
    const yan_id = yan_parse_id(yan_req.params.id, '故障ID');
    const yan_data = await yan_admin_get_incident(yan_id);

    if (!yan_data) {
      return yan_fail(yan_res, 404, '故障不存在', 404);
    }

    return yan_success(yan_res, yan_data, '查询成功');
  } catch (yan_err) {
    return yan_handle_admin_error(yan_res, yan_err, '故障详情查询失败');
  }
};

const yan_admin_incident_create = async (yan_req, yan_res) => {
  try {
    const yan_data = await yan_admin_create_incident(yan_with_operator(yan_req));
    return yan_success(yan_res, yan_data, '创建成功');
  } catch (yan_err) {
    return yan_handle_admin_error(yan_res, yan_err, '创建故障失败');
  }
};

const yan_admin_incident_update = async (yan_req, yan_res) => {
  try {
    const yan_id = yan_parse_id(yan_req.params.id, '故障ID');
    const yan_data = await yan_admin_update_incident(yan_id, yan_with_operator(yan_req));
    return yan_success(yan_res, yan_data, '更新成功');
  } catch (yan_err) {
    return yan_handle_admin_error(yan_res, yan_err, '更新故障失败');
  }
};

const yan_admin_incident_delete = async (yan_req, yan_res) => {
  try {
    const yan_id = yan_parse_id(yan_req.params.id, '故障ID');
    const yan_data = await yan_admin_remove_incident(yan_id);
    return yan_success(yan_res, yan_data, '删除成功');
  } catch (yan_err) {
    return yan_handle_admin_error(yan_res, yan_err, '删除故障失败');
  }
};

// ============================================================
// 变更
// ============================================================

const yan_admin_change_list = async (yan_req, yan_res) => {
  try {
    const { yan_page, yan_page_size, yan_keyword } = yan_parse_pagination(yan_req.query);
    const yan_data = await yan_admin_list_changes(yan_page, yan_page_size, {
      keyword: yan_keyword,
      env: yan_parse_filter(yan_req.query.env),
      status: yan_parse_filter(yan_req.query.status),
      riskLevel: yan_parse_filter(yan_req.query.riskLevel)
    });

    return yan_list_success(yan_res, yan_data.list, yan_data.total, yan_page, yan_page_size, '查询成功');
  } catch (yan_err) {
    return yan_handle_admin_error(yan_res, yan_err, '变更列表查询失败');
  }
};

const yan_admin_change_detail = async (yan_req, yan_res) => {
  try {
    const yan_id = yan_parse_id(yan_req.params.id, '变更ID');
    const yan_data = await yan_admin_get_change(yan_id);

    if (!yan_data) {
      return yan_fail(yan_res, 404, '变更不存在', 404);
    }

    return yan_success(yan_res, yan_data, '查询成功');
  } catch (yan_err) {
    return yan_handle_admin_error(yan_res, yan_err, '变更详情查询失败');
  }
};

const yan_admin_change_create = async (yan_req, yan_res) => {
  try {
    const yan_data = await yan_admin_create_change(yan_with_operator(yan_req));
    return yan_success(yan_res, yan_data, '创建成功');
  } catch (yan_err) {
    return yan_handle_admin_error(yan_res, yan_err, '创建变更失败');
  }
};

const yan_admin_change_update = async (yan_req, yan_res) => {
  try {
    const yan_id = yan_parse_id(yan_req.params.id, '变更ID');
    const yan_data = await yan_admin_update_change(yan_id, yan_with_operator(yan_req));
    return yan_success(yan_res, yan_data, '更新成功');
  } catch (yan_err) {
    return yan_handle_admin_error(yan_res, yan_err, '更新变更失败');
  }
};

const yan_admin_change_delete = async (yan_req, yan_res) => {
  try {
    const yan_id = yan_parse_id(yan_req.params.id, '变更ID');
    const yan_data = await yan_admin_remove_change(yan_id);
    return yan_success(yan_res, yan_data, '删除成功');
  } catch (yan_err) {
    return yan_handle_admin_error(yan_res, yan_err, '删除变更失败');
  }
};

module.exports = {
  yan_admin_alert_list,
  yan_admin_alert_detail,
  yan_admin_alert_create,
  yan_admin_alert_update,
  yan_admin_alert_delete,
  yan_admin_incident_list,
  yan_admin_incident_detail,
  yan_admin_incident_create,
  yan_admin_incident_update,
  yan_admin_incident_delete,
  yan_admin_change_list,
  yan_admin_change_detail,
  yan_admin_change_create,
  yan_admin_change_update,
  yan_admin_change_delete
};
