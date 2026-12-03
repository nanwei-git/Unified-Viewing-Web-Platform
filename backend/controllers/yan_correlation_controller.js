/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 控制器层：告警关联评分接口的参数校验与统一响应
const { rankCandidates } = require('../services/yan_correlation_service');
const { yan_success, yan_fail } = require('../utils/yan_response');

// 解析路径中的正整数 ID
const yan_read_positive_id = (yan_value) => {
  const yan_id = Number(yan_value);

  return Number.isInteger(yan_id) && yan_id > 0 ? yan_id : 0;
};

// 告警关联评分：返回时间窗内变更 / 故障的排序结果
const yan_alert_correlations = async (yan_req, yan_res) => {
  const yan_alert_id = yan_read_positive_id(yan_req.params.id);

  if (!yan_alert_id) {
    return yan_fail(yan_res, 400, '告警 ID 不合法', 400);
  }

  try {
    const yan_data = await rankCandidates(yan_alert_id);

    if (!yan_data) {
      return yan_fail(yan_res, 404, '告警不存在', 404);
    }

    return yan_success(yan_res, yan_data, '查询成功');
  } catch (yan_err) {
    console.error('[告警关联评分失败]', yan_err.message);
    return yan_fail(yan_res, 500, '告警关联评分失败', 500);
  }
};

module.exports = { yan_alert_correlations };
