/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 业务服务层：运维支撑域数据编排
// 指标卡的趋势文案统一由后端计算，前端只负责渲染
const {
  yan_select_overview_metrics,
  yan_select_recent_alerts,
  yan_select_active_incidents,
  yan_select_recent_changes,
  yan_select_nav_summary,
  yan_select_alert_list,
  yan_select_alert_detail,
  yan_select_alert_incidents,
  yan_select_alert_changes,
  yan_select_incident_list,
  yan_select_incident_detail,
  yan_select_incident_sessions,
  yan_select_incident_alerts,
  yan_select_incident_changes,
  yan_select_incident_knowledge,
  yan_select_change_list,
  yan_select_change_detail,
  yan_select_change_nodes,
  yan_select_node_dependencies,
  yan_select_change_alerts,
  yan_select_change_incidents,
  yan_select_agent_list,
  yan_select_session_list,
  yan_select_session_detail,
  yan_select_session_messages,
  yan_select_knowledge_list,
  yan_select_knowledge_detail,
  yan_select_knowledge_incidents,
  yan_select_topology_nodes,
  yan_select_topology_dependencies
} = require('../models/yan_ops_model');
const { yan_check_db } = require('../models/yan_health_model');
const { yan_get_document_list } = require('./yan_document_service');

// 计算环比方向与文案，供指标卡直接展示
const yan_build_trend = (yan_current, yan_previous, yan_label) => {
  const yan_now = Number(yan_current) || 0;
  const yan_before = Number(yan_previous) || 0;

  if (yan_before === 0) {
    if (yan_now === 0) {
      return { direction: 'flat', text: `较${yan_label}持平` };
    }

    return { direction: 'up', text: `较${yan_label}新增 ${yan_now} 条` };
  }

  const yan_ratio = ((yan_now - yan_before) / yan_before) * 100;
  const yan_direction = yan_ratio > 0 ? 'up' : yan_ratio < 0 ? 'down' : 'flat';
  const yan_sign = yan_ratio > 0 ? '+' : '';

  return { direction: yan_direction, text: `较${yan_label} ${yan_sign}${yan_ratio.toFixed(1)}%` };
};

const yan_get_overview = async () => {
  const yan_metrics = await yan_select_overview_metrics();

  const yan_recent_alerts = await yan_select_recent_alerts(8);
  const yan_active_incidents = await yan_select_active_incidents(5);
  const yan_recent_changes = await yan_select_recent_changes(5);

  const yan_alert_trend = yan_build_trend(yan_metrics.todayAlerts, yan_metrics.yesterdayAlerts, '昨日');
  const yan_incident_trend = yan_build_trend(yan_metrics.newIncidents, yan_metrics.prevIncidents, '前一日');
  const yan_change_trend = yan_build_trend(yan_metrics.recentChanges, yan_metrics.prevChanges, '前 7 天');

  return {
    metrics: {
      alert: {
        label: '今日告警数',
        value: Number(yan_metrics.todayAlerts) || 0,
        unit: '条',
        trend: yan_alert_trend
      },
      incident: {
        label: '活跃故障',
        value: Number(yan_metrics.activeIncidents) || 0,
        unit: '起',
        trend: {
          direction: yan_incident_trend.direction,
          text: `近 24 小时新增 ${Number(yan_metrics.newIncidents) || 0} 起`
        }
      },
      change: {
        label: '近 7 天变更',
        value: Number(yan_metrics.recentChanges) || 0,
        unit: '次',
        trend: yan_change_trend
      },
      agent: {
        label: '在线 Agent',
        value: Number(yan_metrics.activeAgents) || 0,
        unit: '个',
        trend: {
          direction: 'flat',
          text: `运行中会话 ${Number(yan_metrics.runningSessions) || 0} 个`
        }
      }
    },
    recentAlerts: yan_recent_alerts,
    activeIncidents: yan_active_incidents,
    recentChanges: yan_recent_changes
  };
};

const yan_get_nav_summary = async () => {
  const yan_summary = await yan_select_nav_summary();

  return {
    firingAlerts: Number(yan_summary.firingAlerts) || 0,
    criticalAlerts: Number(yan_summary.criticalAlerts) || 0,
    activeIncidents: Number(yan_summary.activeIncidents) || 0
  };
};

// ============================================================
// 告警
// ============================================================

const yan_get_alert_list = async (yan_page, yan_page_size, yan_filter) => {
  const yan_result = await yan_select_alert_list(
    yan_page,
    yan_page_size,
    yan_filter.keyword,
    yan_filter.severity,
    yan_filter.status,
    yan_filter.startTime,
    yan_filter.endTime,
    yan_filter.incidentId
  );

  return {
    list: yan_result.list,
    total: yan_result.total,
    page: yan_page,
    pageSize: yan_page_size
  };
};

// JSON 字段可能由驱动直接解析，也可能返回字符串，统一兼容
const yan_parse_alert_detail = (yan_detail_json) => {
  if (!yan_detail_json) {
    return { logs: [], metrics: [] };
  }

  if (typeof yan_detail_json === 'object') {
    return {
      logs: Array.isArray(yan_detail_json.logs) ? yan_detail_json.logs : [],
      metrics: Array.isArray(yan_detail_json.metrics) ? yan_detail_json.metrics : []
    };
  }

  try {
    const yan_parsed = JSON.parse(yan_detail_json);

    return {
      logs: Array.isArray(yan_parsed.logs) ? yan_parsed.logs : [],
      metrics: Array.isArray(yan_parsed.metrics) ? yan_parsed.metrics : []
    };
  } catch (yan_err) {
    console.error('[告警载荷解析失败]', yan_err.message);
    return { logs: [], metrics: [] };
  }
};

const yan_get_alert_detail = async (yan_alert_id) => {
  const yan_alert = await yan_select_alert_detail(yan_alert_id);

  if (!yan_alert) {
    return null;
  }

  const yan_detail = yan_parse_alert_detail(yan_alert.detailJson);

  delete yan_alert.detailJson;

  const yan_incidents = await yan_select_alert_incidents(yan_alert_id);
  const yan_changes = await yan_select_alert_changes(yan_alert_id);

  return {
    ...yan_alert,
    evidence: yan_detail,
    relatedIncidents: yan_incidents,
    relatedChanges: yan_changes
  };
};

// ============================================================
// 故障
// ============================================================

const yan_get_incident_list = async (yan_page, yan_page_size, yan_filter) => {
  const yan_result = await yan_select_incident_list(
    yan_page,
    yan_page_size,
    yan_filter.keyword,
    yan_filter.severity,
    yan_filter.status,
    yan_filter.startTime,
    yan_filter.endTime
  );

  return {
    list: yan_result.list,
    total: yan_result.total,
    page: yan_page,
    pageSize: yan_page_size
  };
};

const yan_get_incident_detail = async (yan_incident_id) => {
  const yan_incident = await yan_select_incident_detail(yan_incident_id);

  if (!yan_incident) {
    return null;
  }

  const yan_sessions = await yan_select_incident_sessions(yan_incident_id);
  const yan_alerts = await yan_select_incident_alerts(yan_incident_id);
  const yan_changes = await yan_select_incident_changes(yan_incident_id);
  const yan_knowledge = await yan_select_incident_knowledge(yan_incident_id);

  return {
    ...yan_incident,
    sessions: yan_sessions,
    relatedAlerts: yan_alerts,
    relatedChanges: yan_changes,
    relatedKnowledge: yan_knowledge
  };
};

// ============================================================
// 变更
// ============================================================

const yan_get_change_list = async (yan_page, yan_page_size, yan_filter) => {
  const yan_result = await yan_select_change_list(
    yan_page,
    yan_page_size,
    yan_filter.keyword,
    yan_filter.env,
    yan_filter.riskLevel,
    yan_filter.status
  );

  return {
    list: yan_result.list,
    total: yan_result.total,
    page: yan_page,
    pageSize: yan_page_size
  };
};

const yan_get_change_detail = async (yan_change_id) => {
  const yan_change = await yan_select_change_detail(yan_change_id);

  if (!yan_change) {
    return null;
  }

  const yan_nodes = await yan_select_change_nodes(yan_change_id);
  const yan_node_ids = yan_nodes.map((yan_node) => yan_node.id);
  const yan_dependencies = await yan_select_node_dependencies(yan_node_ids);
  const yan_alerts = await yan_select_change_alerts(yan_change_id);
  const yan_incidents = await yan_select_change_incidents(yan_change_id);

  return {
    ...yan_change,
    affectedNodes: yan_nodes,
    dependencies: yan_dependencies,
    relatedAlerts: yan_alerts,
    relatedIncidents: yan_incidents
  };
};

// ============================================================
// Agent 与会话
// ============================================================

const yan_get_agent_list = async (yan_status) => {
  return yan_select_agent_list(yan_status);
};

const yan_get_session_list = async (yan_page, yan_page_size, yan_filter) => {
  const yan_result = await yan_select_session_list(
    yan_page,
    yan_page_size,
    yan_filter.keyword,
    yan_filter.status,
    yan_filter.agentId,
    yan_filter.incidentId
  );

  return {
    list: yan_result.list,
    total: yan_result.total,
    page: yan_page,
    pageSize: yan_page_size
  };
};

const yan_get_session_detail = async (yan_session_id) => {
  const yan_session = await yan_select_session_detail(yan_session_id);

  if (!yan_session) {
    return null;
  }

  const yan_messages = await yan_select_session_messages(yan_session_id);

  return {
    ...yan_session,
    messages: yan_messages
  };
};

// ============================================================
// 知识库
// ============================================================

const yan_get_knowledge_list = async (yan_page, yan_page_size, yan_filter) => {
  const yan_result = await yan_select_knowledge_list(
    yan_page,
    yan_page_size,
    yan_filter.keyword,
    yan_filter.category,
    yan_filter.status
  );

  return {
    list: yan_result.list,
    total: yan_result.total,
    page: yan_page,
    pageSize: yan_page_size
  };
};

const yan_get_knowledge_detail = async (yan_knowledge_id) => {
  const yan_knowledge = await yan_select_knowledge_detail(yan_knowledge_id);

  if (!yan_knowledge) {
    return null;
  }

  const yan_incidents = await yan_select_knowledge_incidents(yan_knowledge_id);

  return {
    ...yan_knowledge,
    relatedIncidents: yan_incidents
  };
};

// ============================================================
// 服务拓扑
// ============================================================

const yan_get_topology = async (yan_env, yan_node_type) => {
  const yan_nodes = await yan_select_topology_nodes(yan_env, yan_node_type);
  const yan_all_dependencies = await yan_select_topology_dependencies();

  const yan_node_map = new Map();
  yan_nodes.forEach((yan_node) => {
    yan_node_map.set(yan_node.id, {
      ...yan_node,
      dependencies: [],
      dependents: []
    });
  });

  yan_all_dependencies.forEach((yan_dependency) => {
    const yan_upstream = yan_node_map.get(yan_dependency.upstreamId);
    const yan_downstream = yan_node_map.get(yan_dependency.downstreamId);

    if (yan_upstream && yan_downstream) {
      yan_upstream.dependencies.push({
        id: yan_downstream.id,
        name: yan_downstream.name,
        depType: yan_dependency.depType
      });

      yan_downstream.dependents.push({
        id: yan_upstream.id,
        name: yan_upstream.name,
        depType: yan_dependency.depType
      });
    }
  });

  return {
    list: Array.from(yan_node_map.values()),
    total: yan_nodes.length,
    env: yan_env || 'all',
    nodeType: yan_node_type || 'all'
  };
};

// ============================================================
// 设置
// ============================================================

const yan_get_settings = async () => {
  const yan_db_ok = await yan_check_db();

  return {
    platformName: '统一阅览 Web 平台',
    platformSubtitle: '电信研发运维统一阅览与诊断支撑平台',
    version: '1.0.0',
    port: 8509,
    refreshInterval: 30,
    defaultRange: '24h',
    database: yan_db_ok ? 'connected' : 'disconnected',
    serverTime: new Date().toISOString()
  };
};

// ============================================================
// 全局搜索
// ============================================================

// 搜索告警、故障、变更、知识与文档，统一为可排序的结果条目
const yan_get_global_search = async (yan_keyword, yan_page, yan_page_size) => {
  const yan_keyword_text = String(yan_keyword || '').trim();

  if (!yan_keyword_text) {
    return {
      keyword: '',
      list: [],
      total: 0,
      page: 1,
      pageSize: yan_page_size,
      counts: { alert: 0, incident: 0, change: 0, knowledge: 0, document: 0 }
    };
  }

  const [yan_alerts, yan_incidents, yan_changes, yan_knowledge, yan_documents] = await Promise.all([
    yan_get_alert_list(1, 100, {
      keyword: yan_keyword_text,
      severity: '',
      status: '',
      startTime: '',
      endTime: '',
      incidentId: 0
    }),
    yan_get_incident_list(1, 100, {
      keyword: yan_keyword_text,
      severity: '',
      status: '',
      startTime: '',
      endTime: ''
    }),
    yan_get_change_list(1, 100, {
      keyword: yan_keyword_text,
      env: '',
      riskLevel: '',
      status: ''
    }),
    yan_get_knowledge_list(1, 100, {
      keyword: yan_keyword_text,
      category: '',
      status: ''
    }),
    yan_get_document_list(1, 100, yan_keyword_text, 0)
  ]);

  const yan_items = [];

  yan_alerts.list.forEach((yan_item) => {
    yan_items.push({
      type: 'alert',
      typeLabel: '告警',
      id: yan_item.id,
      title: yan_item.title,
      code: yan_item.code,
      status: yan_item.status,
      subtitle: `来源 ${yan_item.source || '-'} · ${yan_item.firedAt || '-'}`,
      sortTime: yan_item.firedAt || ''
    });
  });

  yan_incidents.list.forEach((yan_item) => {
    yan_items.push({
      type: 'incident',
      typeLabel: '故障',
      id: yan_item.id,
      title: yan_item.title,
      code: yan_item.code,
      status: yan_item.status,
      subtitle: `${yan_item.severity || '-'} · 开始于 ${yan_item.startedAt || '-'}`,
      sortTime: yan_item.startedAt || ''
    });
  });

  yan_changes.list.forEach((yan_item) => {
    yan_items.push({
      type: 'change',
      typeLabel: '变更',
      id: yan_item.id,
      title: yan_item.title,
      code: yan_item.code,
      status: yan_item.status,
      subtitle: `${yan_item.env || '-'} · ${yan_item.version || '-'} · ${yan_item.releasedAt || yan_item.plannedAt || '-'}`,
      sortTime: yan_item.releasedAt || yan_item.plannedAt || ''
    });
  });

  yan_knowledge.list.forEach((yan_item) => {
    yan_items.push({
      type: 'knowledge',
      typeLabel: '知识',
      id: yan_item.id,
      title: yan_item.title,
      code: '',
      status: yan_item.status,
      subtitle: `${yan_item.category || '-'} · 更新于 ${yan_item.updatedAt || '-'}`,
      sortTime: yan_item.updatedAt || ''
    });
  });

  yan_documents.list.forEach((yan_item) => {
    yan_items.push({
      type: 'document',
      typeLabel: '文档',
      id: yan_item.id,
      title: yan_item.title,
      code: '',
      status: yan_item.status,
      subtitle: `${yan_item.categoryName || '未分类'} · ${yan_item.publishDate || '未发布'}`,
      sortTime: yan_item.publishDate ? `${yan_item.publishDate} 00:00:00` : ''
    });
  });

  yan_items.sort((yan_left, yan_right) => String(yan_right.sortTime).localeCompare(String(yan_left.sortTime)));

  const yan_start = (yan_page - 1) * yan_page_size;

  return {
    keyword: yan_keyword_text,
    list: yan_items.slice(yan_start, yan_start + yan_page_size),
    total: yan_items.length,
    page: yan_page,
    pageSize: yan_page_size,
    counts: {
      alert: yan_alerts.total,
      incident: yan_incidents.total,
      change: yan_changes.total,
      knowledge: yan_knowledge.total,
      document: yan_documents.total
    }
  };
};

module.exports = {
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
};
