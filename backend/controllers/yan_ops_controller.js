/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 控制器层：运维支撑域接口的参数校验与统一响应
const {
  yan_get_overview,
  yan_get_nav_summary,
  yan_get_global_search,
  yan_get_alert_list,
  yan_get_alert_detail,
  yan_get_incident_list,
  yan_get_incident_detail,
  yan_get_change_list,
  yan_get_change_detail,
  yan_get_agent_list,
  yan_get_session_list,
  yan_get_session_detail,
  yan_get_knowledge_list,
  yan_get_knowledge_detail,
  yan_get_topology,
  yan_get_settings
} = require('../services/yan_ops_service');
const { yan_success, yan_fail, yan_list_success } = require('../utils/yan_response');

// 允许的日期时间格式：YYYY-MM-DD 或 YYYY-MM-DD HH:mm(:ss)
const YAN_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}( \d{2}:\d{2}(:\d{2})?)?$/;

// 读取查询参数并限制长度，避免超长输入
const yan_read_text = (yan_value, yan_max_length = 100) => {
  if (yan_value === undefined || yan_value === null) {
    return '';
  }

  return String(yan_value).trim().slice(0, yan_max_length);
};

// 归一化页码，最大 100 条/页
const yan_read_paging = (yan_query) => {
  const yan_page = Math.max(parseInt(yan_query.page, 10) || 1, 1);
  const yan_page_size = Math.min(Math.max(parseInt(yan_query.pageSize, 10) || 10, 1), 100);

  return { yan_page, yan_page_size };
};

// 解析路径中的正整数 ID
const yan_read_id = (yan_value) => {
  const yan_id = parseInt(yan_value, 10);

  return yan_id && yan_id > 0 ? yan_id : 0;
};

// 日期参数统一去除 T 分隔符，非法格式直接忽略
const yan_read_date = (yan_value) => {
  const yan_text = yan_read_text(yan_value, 32).replace('T', ' ');

  return YAN_DATE_PATTERN.test(yan_text) ? yan_text : '';
};

// 总览：指标卡 + 最近告警 / 活跃故障 / 最近变更
const yan_overview = async (yan_req, yan_res) => {
  try {
    const yan_data = await yan_get_overview();

    return yan_success(yan_res, yan_data, '查询成功');
  } catch (yan_err) {
    console.error('[平台总览查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '平台总览查询失败', 500);
  }
};

// 顶栏铃铛与侧边栏角标数据
const yan_nav_summary = async (yan_req, yan_res) => {
  try {
    const yan_data = await yan_get_nav_summary();

    return yan_success(yan_res, yan_data, '查询成功');
  } catch (yan_err) {
    console.error('[导航汇总查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '导航汇总查询失败', 500);
  }
};

// 告警列表
const yan_alert_list = async (yan_req, yan_res) => {
  try {
    const { yan_page, yan_page_size } = yan_read_paging(yan_req.query);
    const yan_filter = {
      keyword: yan_read_text(yan_req.query.keyword),
      severity: yan_read_text(yan_req.query.severity, 16),
      status: yan_read_text(yan_req.query.status, 16),
      startTime: yan_read_date(yan_req.query.startTime),
      endTime: yan_read_date(yan_req.query.endTime),
      incidentId: yan_read_id(yan_req.query.incidentId)
    };

    const yan_data = await yan_get_alert_list(yan_page, yan_page_size, yan_filter);

    return yan_list_success(yan_res, yan_data.list, yan_data.total, yan_data.page, yan_data.pageSize);
  } catch (yan_err) {
    console.error('[告警列表查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '告警列表查询失败', 500);
  }
};

// 告警详情
const yan_alert_detail = async (yan_req, yan_res) => {
  try {
    const yan_alert_id = yan_read_id(yan_req.params.id);

    if (!yan_alert_id) {
      return yan_fail(yan_res, 400, '告警ID参数不合法', 400);
    }

    const yan_data = await yan_get_alert_detail(yan_alert_id);

    if (!yan_data) {
      return yan_fail(yan_res, 404, '未找到指定的告警', 404);
    }

    return yan_success(yan_res, yan_data, '查询成功');
  } catch (yan_err) {
    console.error('[告警详情查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '告警详情查询失败', 500);
  }
};

// 故障列表
const yan_incident_list = async (yan_req, yan_res) => {
  try {
    const { yan_page, yan_page_size } = yan_read_paging(yan_req.query);
    const yan_filter = {
      keyword: yan_read_text(yan_req.query.keyword),
      severity: yan_read_text(yan_req.query.severity, 16),
      status: yan_read_text(yan_req.query.status, 16),
      startTime: yan_read_date(yan_req.query.startTime),
      endTime: yan_read_date(yan_req.query.endTime)
    };

    const yan_data = await yan_get_incident_list(yan_page, yan_page_size, yan_filter);

    return yan_list_success(yan_res, yan_data.list, yan_data.total, yan_data.page, yan_data.pageSize);
  } catch (yan_err) {
    console.error('[故障列表查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '故障列表查询失败', 500);
  }
};

// 故障诊断详情
const yan_incident_detail = async (yan_req, yan_res) => {
  try {
    const yan_incident_id = yan_read_id(yan_req.params.id);

    if (!yan_incident_id) {
      return yan_fail(yan_res, 400, '故障ID参数不合法', 400);
    }

    const yan_data = await yan_get_incident_detail(yan_incident_id);

    if (!yan_data) {
      return yan_fail(yan_res, 404, '未找到指定的故障', 404);
    }

    return yan_success(yan_res, yan_data, '查询成功');
  } catch (yan_err) {
    console.error('[故障详情查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '故障详情查询失败', 500);
  }
};

// 变更列表
const yan_change_list = async (yan_req, yan_res) => {
  try {
    const { yan_page, yan_page_size } = yan_read_paging(yan_req.query);
    const yan_filter = {
      keyword: yan_read_text(yan_req.query.keyword),
      env: yan_read_text(yan_req.query.env, 16),
      riskLevel: yan_read_text(yan_req.query.riskLevel, 16),
      status: yan_read_text(yan_req.query.status, 16)
    };

    const yan_data = await yan_get_change_list(yan_page, yan_page_size, yan_filter);

    return yan_list_success(yan_res, yan_data.list, yan_data.total, yan_data.page, yan_data.pageSize);
  } catch (yan_err) {
    console.error('[变更列表查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '变更列表查询失败', 500);
  }
};

// 变更详情
const yan_change_detail = async (yan_req, yan_res) => {
  try {
    const yan_change_id = yan_read_id(yan_req.params.id);

    if (!yan_change_id) {
      return yan_fail(yan_res, 400, '变更ID参数不合法', 400);
    }

    const yan_data = await yan_get_change_detail(yan_change_id);

    if (!yan_data) {
      return yan_fail(yan_res, 404, '未找到指定的变更', 404);
    }

    return yan_success(yan_res, yan_data, '查询成功');
  } catch (yan_err) {
    console.error('[变更详情查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '变更详情查询失败', 500);
  }
};

// Agent 卡片列表
const yan_agent_list = async (yan_req, yan_res) => {
  try {
    const yan_status = yan_read_text(yan_req.query.status, 16);
    const yan_list = await yan_get_agent_list(yan_status);

    return yan_list_success(yan_res, yan_list, yan_list.length, 1, yan_list.length > 0 ? yan_list.length : 10);
  } catch (yan_err) {
    console.error('[Agent 列表查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, 'Agent 列表查询失败', 500);
  }
};

// 诊断会话列表
const yan_session_list = async (yan_req, yan_res) => {
  try {
    const { yan_page, yan_page_size } = yan_read_paging(yan_req.query);
    const yan_filter = {
      keyword: yan_read_text(yan_req.query.keyword),
      status: yan_read_text(yan_req.query.status, 16),
      agentId: yan_read_id(yan_req.query.agentId),
      incidentId: yan_read_id(yan_req.query.incidentId)
    };

    const yan_data = await yan_get_session_list(yan_page, yan_page_size, yan_filter);

    return yan_list_success(yan_res, yan_data.list, yan_data.total, yan_data.page, yan_data.pageSize);
  } catch (yan_err) {
    console.error('[会话列表查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '会话列表查询失败', 500);
  }
};

// 会话详情与消息时间线
const yan_session_detail = async (yan_req, yan_res) => {
  try {
    const yan_session_id = yan_read_id(yan_req.params.id);

    if (!yan_session_id) {
      return yan_fail(yan_res, 400, '会话ID参数不合法', 400);
    }

    const yan_data = await yan_get_session_detail(yan_session_id);

    if (!yan_data) {
      return yan_fail(yan_res, 404, '未找到指定的会话', 404);
    }

    return yan_success(yan_res, yan_data, '查询成功');
  } catch (yan_err) {
    console.error('[会话详情查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '会话详情查询失败', 500);
  }
};

// 知识库列表
const yan_knowledge_list = async (yan_req, yan_res) => {
  try {
    const { yan_page, yan_page_size } = yan_read_paging(yan_req.query);
    const yan_filter = {
      keyword: yan_read_text(yan_req.query.keyword),
      category: yan_read_text(yan_req.query.category, 32),
      status: yan_read_text(yan_req.query.status, 16)
    };

    const yan_data = await yan_get_knowledge_list(yan_page, yan_page_size, yan_filter);

    return yan_list_success(yan_res, yan_data.list, yan_data.total, yan_data.page, yan_data.pageSize);
  } catch (yan_err) {
    console.error('[知识库列表查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '知识库列表查询失败', 500);
  }
};

// 知识条目详情
const yan_knowledge_detail = async (yan_req, yan_res) => {
  try {
    const yan_knowledge_id = yan_read_id(yan_req.params.id);

    if (!yan_knowledge_id) {
      return yan_fail(yan_res, 400, '知识条目ID参数不合法', 400);
    }

    const yan_data = await yan_get_knowledge_detail(yan_knowledge_id);

    if (!yan_data) {
      return yan_fail(yan_res, 404, '未找到指定的知识条目', 404);
    }

    return yan_success(yan_res, yan_data, '查询成功');
  } catch (yan_err) {
    console.error('[知识条目详情查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '知识条目详情查询失败', 500);
  }
};

// 服务拓扑：分组列表 + 依赖文本
const yan_topology = async (yan_req, yan_res) => {
  try {
    const yan_env = yan_read_text(yan_req.query.env, 16);
    const yan_node_type = yan_read_text(yan_req.query.nodeType, 16);
    const yan_data = await yan_get_topology(yan_env, yan_node_type);

    return yan_list_success(
      yan_res,
      yan_data.list,
      yan_data.total,
      1,
      yan_data.total > 0 ? yan_data.total : 10
    );
  } catch (yan_err) {
    console.error('[服务拓扑查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '服务拓扑查询失败', 500);
  }
};

// 系统设置：只读平台参数与数据库状态
const yan_settings = async (yan_req, yan_res) => {
  try {
    const yan_data = await yan_get_settings();

    return yan_success(yan_res, yan_data, '查询成功');
  } catch (yan_err) {
    console.error('[系统设置查询失败]', yan_err.message);
    return yan_fail(yan_res, 500, '系统设置查询失败', 500);
  }
};

// 全局搜索：跨告警、故障、变更、知识与文档聚合查询
const yan_search = async (yan_req, yan_res) => {
  try {
    const yan_keyword = yan_read_text(yan_req.query.keyword, 100);
    const { yan_page, yan_page_size } = yan_read_paging(yan_req.query);
    const yan_data = await yan_get_global_search(yan_keyword, yan_page, yan_page_size);

    return yan_success(yan_res, yan_data, '查询成功');
  } catch (yan_err) {
    console.error('[全局搜索失败]', yan_err.message);
    return yan_fail(yan_res, 500, '全局搜索失败', 500);
  }
};

module.exports = {
  yan_overview,
  yan_nav_summary,
  yan_search,
  yan_alert_list,
  yan_alert_detail,
  yan_incident_list,
  yan_incident_detail,
  yan_change_list,
  yan_change_detail,
  yan_agent_list,
  yan_session_list,
  yan_session_detail,
  yan_knowledge_list,
  yan_knowledge_detail,
  yan_topology,
  yan_settings
};
