/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 控制器层：告警智能诊断简报接口的参数校验与统一响应
const { yan_get_summary, yan_generate_summary } = require('../services/yan_ai_service');
const { yan_llm_is_configured } = require('../services/yan_llm_client');
const { yan_select_alert_detail } = require('../models/yan_ops_model');
const { yan_success, yan_fail } = require('../utils/yan_response');

// 解析路径中的正整数 ID
const yan_read_id = (yan_value) => {
  const yan_id = parseInt(yan_value, 10);

  return yan_id && yan_id > 0 ? yan_id : 0;
};

// 读取生成人：未登录时回落 anonymous
const yan_read_operator = (yan_req) => (
  yan_req.yan_current_user && yan_req.yan_current_user.yan_username
    ? yan_req.yan_current_user.yan_username
    : 'anonymous'
);

// 查询最近一次简报：没有则 data=null，告警不存在返回 404
const yan_alert_ai_summary_get = async (yan_req, yan_res) => {
  try {
    const yan_alert_id = yan_read_id(yan_req.params.id);

    if (!yan_alert_id) {
      return yan_fail(yan_res, 400, '告警ID参数不合法', 400);
    }

    const yan_alert = await yan_select_alert_detail(yan_alert_id);

    if (!yan_alert) {
      return yan_fail(yan_res, 404, '告警不存在', 404);
    }

    const yan_data = await yan_get_summary(yan_alert_id);

    return yan_success(yan_res, yan_data, yan_data ? '查询成功' : '暂无智能诊断简报');
  } catch (yan_err) {
    console.error('[告警智能诊断简报查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '智能诊断简报查询失败', 500);
  }
};

// 生成简报：refresh=true 强制重新生成；缺密钥返回 503
const yan_alert_ai_summary_generate = async (yan_req, yan_res) => {
  try {
    const yan_alert_id = yan_read_id(yan_req.params.id);

    if (!yan_alert_id) {
      return yan_fail(yan_res, 400, '告警ID参数不合法', 400);
    }

    const yan_refresh = Boolean(
      (yan_req.body && yan_req.body.refresh === true) ||
      (yan_req.query && yan_req.query.refresh === '1')
    );

    if (!yan_llm_is_configured()) {
      return yan_fail(yan_res, 503, '大模型服务未配置', 503);
    }

    const yan_alert = await yan_select_alert_detail(yan_alert_id);

    if (!yan_alert) {
      return yan_fail(yan_res, 404, '告警不存在', 404);
    }

    const yan_data = await yan_generate_summary(yan_alert_id, yan_read_operator(yan_req), yan_refresh);

    return yan_success(yan_res, yan_data, '生成成功');
  } catch (yan_err) {
    if (yan_err.code === 'YAN_LLM_NOT_CONFIGURED') {
      return yan_fail(yan_res, 503, '大模型服务未配置', 503);
    }

    console.error('[告警智能诊断简报生成失败]', yan_err.message);
    return yan_fail(yan_res, 500, '智能诊断简报生成失败', 500);
  }
};

module.exports = {
  yan_alert_ai_summary_get,
  yan_alert_ai_summary_generate
};
