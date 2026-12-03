/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 业务服务层：告警 ↔ 变更 / 故障 / 拓扑关联评分
// 时间分采用指数衰减，拓扑分采用无向依赖图 BFS 跳数映射，最终加权求和
const {
  yan_select_alert_brief,
  yan_select_candidate_changes,
  yan_select_candidate_incidents,
  yan_select_change_node_ids,
  yan_select_incident_node_ids,
  yan_select_dependency_edges
} = require('../models/yan_correlation_model');

// 默认参数：时间衰减 60 分钟、时间/拓扑权重 0.6/0.4、候选前后 360 分钟
const YAN_DEFAULT_OPTIONS = Object.freeze({
  tauMinutes: 60,
  wTime: 0.6,
  wTopology: 0.4,
  topN: 3,
  threshold: 0.2,
  windowMinutes: 360
});

// 保留指定小数位
const yan_round = (yan_value, yan_digits) => {
  const yan_factor = Math.pow(10, yan_digits);

  return Math.round(yan_value * yan_factor) / yan_factor;
};

// 正数参数校验，非法值回退默认
const yan_positive_number = (yan_value, yan_fallback) => {
  const yan_number = Number(yan_value);

  return Number.isFinite(yan_number) && yan_number > 0 ? yan_number : yan_fallback;
};

// 非负数参数校验，非法值回退默认
const yan_non_negative_number = (yan_value, yan_fallback) => {
  const yan_number = Number(yan_value);

  return Number.isFinite(yan_number) && yan_number >= 0 ? yan_number : yan_fallback;
};

// 归一化评分参数
const yan_normalize_options = (yan_options) => {
  const yan_source = yan_options || {};

  return {
    tauMinutes: yan_positive_number(yan_source.tauMinutes, YAN_DEFAULT_OPTIONS.tauMinutes),
    wTime: yan_non_negative_number(yan_source.wTime, YAN_DEFAULT_OPTIONS.wTime),
    wTopology: yan_non_negative_number(yan_source.wTopology, YAN_DEFAULT_OPTIONS.wTopology),
    topN: Math.max(1, Math.floor(yan_positive_number(yan_source.topN, YAN_DEFAULT_OPTIONS.topN))),
    threshold: yan_non_negative_number(yan_source.threshold, YAN_DEFAULT_OPTIONS.threshold),
    windowMinutes: yan_positive_number(yan_source.windowMinutes, YAN_DEFAULT_OPTIONS.windowMinutes)
  };
};

// 补零
const yan_pad_2 = (yan_value) => String(yan_value).padStart(2, '0');

// 统一输出 YYYY-MM-DD HH:mm:ss，供数据库时间窗查询使用
const yan_format_datetime = (yan_date) => {
  return (
    `${yan_date.getFullYear()}-${yan_pad_2(yan_date.getMonth() + 1)}-${yan_pad_2(yan_date.getDate())} ` +
    `${yan_pad_2(yan_date.getHours())}:${yan_pad_2(yan_date.getMinutes())}:${yan_pad_2(yan_date.getSeconds())}`
  );
};

// 解析数据库返回的本地时间字符串
const yan_parse_datetime = (yan_text) => {
  if (!yan_text) {
    return null;
  }

  const yan_date = new Date(String(yan_text).replace(' ', 'T'));

  return Number.isNaN(yan_date.getTime()) ? null : yan_date;
};

// 节点 ID 统一转字符串作为 Map 键，兼容 BIGINT 数字/字符串返回
const yan_node_key = (yan_value) => {
  return yan_value === null || yan_value === undefined ? null : String(yan_value);
};

// 构造无向邻接表
const yan_build_adjacency = (yan_edges) => {
  const yan_adjacency = new Map();

  const yan_add_edge = (yan_from, yan_to) => {
    if (!yan_adjacency.has(yan_from)) {
      yan_adjacency.set(yan_from, []);
    }
    yan_adjacency.get(yan_from).push(yan_to);
  };

  for (const yan_edge of yan_edges) {
    const yan_upstream = yan_node_key(yan_edge.upstreamId);
    const yan_downstream = yan_node_key(yan_edge.downstreamId);

    if (yan_upstream === null || yan_downstream === null) {
      continue;
    }

    yan_add_edge(yan_upstream, yan_downstream);
    yan_add_edge(yan_downstream, yan_upstream);
  }

  return yan_adjacency;
};

// 从起始节点做 BFS，返回节点到起始节点的最短跳数
const yan_bfs_distances = (yan_adjacency, yan_start_key) => {
  const yan_distances = new Map();

  if (yan_start_key === null) {
    return yan_distances;
  }

  yan_distances.set(yan_start_key, 0);
  const yan_queue = [yan_start_key];
  let yan_head = 0;

  while (yan_head < yan_queue.length) {
    const yan_current = yan_queue[yan_head];
    const yan_next_distance = yan_distances.get(yan_current) + 1;
    const yan_neighbors = yan_adjacency.get(yan_current) || [];

    for (const yan_neighbor of yan_neighbors) {
      if (!yan_distances.has(yan_neighbor)) {
        yan_distances.set(yan_neighbor, yan_next_distance);
        yan_queue.push(yan_neighbor);
      }
    }

    yan_head += 1;
  }

  return yan_distances;
};

// 跳数 → 拓扑亲和度：0 跳 1.0，1 跳 0.7，2 跳 0.4，其它/不可达 0
const yan_affinity = (yan_distances, yan_node_id) => {
  const yan_key = yan_node_key(yan_node_id);

  if (yan_key === null) {
    return 0;
  }

  const yan_distance = yan_distances.get(yan_key);

  if (yan_distance === 0) {
    return 1.0;
  }
  if (yan_distance === 1) {
    return 0.7;
  }
  if (yan_distance === 2) {
    return 0.4;
  }

  return 0;
};

// 把 { 实体ID, nodeId } 行按实体归组，便于取最大亲和度
const yan_group_node_ids = (yan_rows, yan_id_field) => {
  const yan_groups = new Map();

  for (const yan_row of yan_rows) {
    const yan_entity_key = yan_node_key(yan_row[yan_id_field]);
    const yan_node_id = yan_node_key(yan_row.nodeId);

    if (yan_entity_key === null || yan_node_id === null) {
      continue;
    }

    if (!yan_groups.has(yan_entity_key)) {
      yan_groups.set(yan_entity_key, new Set());
    }
    yan_groups.get(yan_entity_key).add(yan_node_id);
  }

  return yan_groups;
};

// 取实体所有受影响节点中的最大拓扑亲和度
const yan_max_affinity = (yan_node_set, yan_distances) => {
  if (!yan_node_set || yan_node_set.size === 0) {
    return 0;
  }

  let yan_best = 0;

  for (const yan_node_id of yan_node_set) {
    const yan_score = yan_affinity(yan_distances, yan_node_id);

    if (yan_score > yan_best) {
      yan_best = yan_score;
    }
  }

  return yan_best;
};

// 计算时间分：deltaMinutes 保留 1 位小数，S_time = exp(-|delta|/tau)
const yan_time_scores = (yan_base, yan_happened, yan_tau_minutes) => {
  const yan_delta_minutes = yan_happened
    ? yan_round((yan_happened.getTime() - yan_base.getTime()) / 60000, 1)
    : 0;
  const yan_time_score = yan_round(Math.exp(-Math.abs(yan_delta_minutes) / yan_tau_minutes), 4);

  return { deltaMinutes: yan_delta_minutes, timeScore: yan_time_score };
};

// 按总分降序取前 topN
const yan_sort_top = (yan_list, yan_top_n) => {
  return yan_list.sort((yan_left, yan_right) => yan_right.totalScore - yan_left.totalScore).slice(0, yan_top_n);
};

// 对单个告警排序候选变更与故障
const rankCandidates = async (yan_alert_id, yan_options) => {
  const yan_params = yan_normalize_options(yan_options);

  const yan_alert = await yan_select_alert_brief(yan_alert_id);

  if (!yan_alert) {
    return null;
  }

  const yan_base = yan_parse_datetime(yan_alert.firedAt) || new Date();
  const yan_from_text = yan_format_datetime(new Date(yan_base.getTime() - yan_params.windowMinutes * 60000));
  const yan_to_text = yan_format_datetime(new Date(yan_base.getTime() + yan_params.windowMinutes * 60000));

  const [yan_changes, yan_incidents, yan_edges] = await Promise.all([
    yan_select_candidate_changes(yan_from_text, yan_to_text),
    yan_select_candidate_incidents(yan_from_text, yan_to_text),
    yan_select_dependency_edges()
  ]);

  const yan_distances = yan_bfs_distances(yan_build_adjacency(yan_edges), yan_node_key(yan_alert.nodeId));

  const [yan_change_node_rows, yan_incident_node_rows] = await Promise.all([
    yan_select_change_node_ids(yan_changes.map((yan_change) => yan_change.id)),
    yan_select_incident_node_ids(yan_incidents.map((yan_incident) => yan_incident.id))
  ]);

  const yan_change_nodes = yan_group_node_ids(yan_change_node_rows, 'changeId');
  const yan_incident_nodes = yan_group_node_ids(yan_incident_node_rows, 'incidentId');

  const yan_scored_changes = yan_changes.map((yan_change) => {
    const { deltaMinutes, timeScore } = yan_time_scores(
      yan_base,
      yan_parse_datetime(yan_change.happenedAt),
      yan_params.tauMinutes
    );
    const yan_topology_score = yan_max_affinity(yan_change_nodes.get(yan_node_key(yan_change.id)), yan_distances);

    return {
      id: yan_change.id,
      code: yan_change.code,
      title: yan_change.title,
      status: yan_change.status,
      version: yan_change.version,
      env: yan_change.env,
      riskLevel: yan_change.riskLevel,
      happenedAt: yan_change.happenedAt,
      deltaMinutes,
      timeScore,
      topologyScore: yan_topology_score,
      totalScore: yan_round(yan_params.wTime * timeScore + yan_params.wTopology * yan_topology_score, 4)
    };
  });

  const yan_scored_incidents = yan_incidents.map((yan_incident) => {
    const { deltaMinutes, timeScore } = yan_time_scores(
      yan_base,
      yan_parse_datetime(yan_incident.happenedAt),
      yan_params.tauMinutes
    );
    const yan_topology_score = yan_max_affinity(yan_incident_nodes.get(yan_node_key(yan_incident.id)), yan_distances);

    return {
      id: yan_incident.id,
      code: yan_incident.code,
      title: yan_incident.title,
      status: yan_incident.status,
      severity: yan_incident.severity,
      rootCauseSummary: yan_incident.rootCauseSummary,
      happenedAt: yan_incident.happenedAt,
      deltaMinutes,
      timeScore,
      topologyScore: yan_topology_score,
      totalScore: yan_round(yan_params.wTime * timeScore + yan_params.wTopology * yan_topology_score, 4)
    };
  });

  const yan_has_strong_evidence = yan_scored_changes
    .concat(yan_scored_incidents)
    .some((yan_item) => yan_item.totalScore >= yan_params.threshold);

  return {
    alertId: yan_alert.id,
    params: {
      tauMinutes: yan_params.tauMinutes,
      wTime: yan_params.wTime,
      wTopology: yan_params.wTopology,
      topN: yan_params.topN,
      threshold: yan_params.threshold,
      windowMinutes: yan_params.windowMinutes
    },
    hasStrongEvidence: yan_has_strong_evidence,
    changes: yan_sort_top(yan_scored_changes, yan_params.topN),
    incidents: yan_sort_top(yan_scored_incidents, yan_params.topN)
  };
};

module.exports = { rankCandidates };
