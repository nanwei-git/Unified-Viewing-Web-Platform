/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 */

// 运维平台通用外壳：侧边栏、顶栏、底部状态栏、全局检索与状态轮询
// 同时提供各业务页面共用的格式化与状态渲染工具

// ============================================================
// 导航配置
// ============================================================

const YAN_NAV_GROUPS = [
  {
    title: '概览',
    items: [
      { key: 'overview', href: './index.html', icon: 'yan_dashboard', label: '平台总览' },
      { key: 'search', href: './yan_search.html', icon: 'yan_fenxiang', label: '全局搜索' }
    ]
  },
  {
    title: '运维监控',
    items: [
      { key: 'alert', href: './yan_alert_list.html', icon: 'yan_alert', label: '告警中心', badge: 'alerts' },
      { key: 'incident', href: './yan_incident_list.html', icon: 'yan_critical-role', label: '故障事件', badge: 'incidents' },
      { key: 'change', href: './yan_change_list.html', icon: 'yan_a-nav_Self-developedworkflow', label: '变更记录' },
      { key: 'topology', href: './yan_topology.html', icon: 'yan_topology', label: '服务拓扑' }
    ]
  },
  {
    title: '智能诊断',
    items: [
      { key: 'agent', href: './yan_agent_list.html', icon: 'yan_robot', label: 'Agent 管理' },
      { key: 'session', href: './yan_session_list.html', icon: 'yan_chat', label: '会话记录' }
    ]
  },
  {
    title: '知识资产',
    items: [{ key: 'knowledge', href: './yan_knowledge_list.html', icon: 'yan_knowledge', label: '知识库' }]
  },
  {
    title: '文档阅览',
    items: [
      { key: 'document', href: './yan_document_list.html', icon: 'yan_file-text', label: '文档列表' },
      { key: 'category', href: './yan_category_list.html', icon: 'yan_details', label: '分类目录' }
    ]
  },
  {
    title: '系统',
    items: [
      { key: 'settings', href: './yan_settings.html', icon: 'yan_setting', label: '系统设置' },
      { key: 'health', href: './yan_health.html', icon: 'yan_monitoring', label: '健康检查' },
      { key: 'profile', href: './yan_profile.html', icon: 'yan_user', label: '个人中心' },
      { key: 'admin', href: './yan_admin.html', icon: 'yan_setting', label: '后台管理' },
      { key: 'login', href: './yan_login.html', icon: 'yan_user', label: '登录 / 注册' }
    ]
  }
];

const YAN_PAGE_TITLES = {
  'index.html': ['平台总览', '运维驾驶舱'],
  'yan_search.html': ['全局搜索', '全平台检索'],
  'yan_alert_list.html': ['告警中心', '运维监控'],
  'yan_alert_detail.html': ['告警详情', '运维监控'],
  'yan_incident_list.html': ['故障事件', '运维监控'],
  'yan_incident_detail.html': ['故障诊断详情', '运维监控'],
  'yan_change_list.html': ['变更记录', '运维监控'],
  'yan_change_detail.html': ['变更详情', '运维监控'],
  'yan_topology.html': ['服务拓扑', '运维监控'],
  'yan_agent_list.html': ['Agent 管理', '智能诊断'],
  'yan_session_list.html': ['会话记录', '智能诊断'],
  'yan_session_detail.html': ['会话详情', '智能诊断'],
  'yan_knowledge_list.html': ['知识库', '知识资产'],
  'yan_knowledge_detail.html': ['知识条目详情', '知识资产'],
  'yan_document_list.html': ['文档列表', '文档阅览'],
  'yan_document_detail.html': ['文档详情', '文档阅览'],
  'yan_category_list.html': ['分类目录', '文档阅览'],
  'yan_settings.html': ['系统设置', '系统'],
  'yan_health.html': ['健康检查', '系统'],
  'yan_profile.html': ['个人中心', '系统'],
  'yan_admin.html': ['后台管理', '系统'],
  'yan_login.html': ['登录', '系统'],
  'yan_register.html': ['注册账号', '系统']
};

const YAN_DETAIL_PARENT = {
  'yan_alert_detail.html': 'yan_alert_list.html',
  'yan_incident_detail.html': 'yan_incident_list.html',
  'yan_change_detail.html': 'yan_change_list.html',
  'yan_session_detail.html': 'yan_session_list.html',
  'yan_knowledge_detail.html': 'yan_knowledge_list.html',
  'yan_document_detail.html': 'yan_document_list.html'
};

// ============================================================
// 通用工具
// ============================================================

const yan_escape_map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

const yan_escape_html = (yan_value) => {
  if (yan_value === null || yan_value === undefined) {
    return '';
  }

  return String(yan_value).replace(/[&<>"']/g, (yan_char) => yan_escape_map[yan_char]);
};

const yan_format_number = (yan_value) => {
  const yan_number = Number(yan_value);

  return Number.isFinite(yan_number) ? yan_number.toLocaleString('zh-CN') : '0';
};

const yan_format_datetime = (yan_value) => {
  if (!yan_value) {
    return '-';
  }

  return String(yan_value).slice(0, 16);
};

const yan_format_datetime_short = (yan_value) => {
  if (!yan_value) {
    return '-';
  }

  return String(yan_value).slice(5, 16);
};

const yan_format_duration = (yan_minutes) => {
  const yan_minutes_value = Number(yan_minutes);

  if (!Number.isFinite(yan_minutes_value) || yan_minutes_value <= 0) {
    return '不足 1 分钟';
  }

  if (yan_minutes_value < 60) {
    return `${Math.round(yan_minutes_value)} 分钟`;
  }

  const yan_hours = Math.floor(yan_minutes_value / 60);
  const yan_rest_minutes = Math.round(yan_minutes_value % 60);

  if (yan_hours < 24) {
    return yan_rest_minutes > 0 ? `${yan_hours} 小时 ${yan_rest_minutes} 分钟` : `${yan_hours} 小时`;
  }

  const yan_days = Math.floor(yan_hours / 24);
  const yan_rest_hours = yan_hours % 24;

  return yan_rest_hours > 0 ? `${yan_days} 天 ${yan_rest_hours} 小时` : `${yan_days} 天`;
};

const yan_format_token = (yan_value) => `${yan_format_number(yan_value)} tokens`;

// 复制文本到剪贴板，返回是否成功；失败时仅记录错误，不抛出
const yan_copy_text = async (yan_text) => {
  try {
    await navigator.clipboard.writeText(String(yan_text));
    return true;
  } catch (yan_err) {
    console.error('[复制失败]', yan_err.message);
    return false;
  }
};

// 读取当前地址栏查询参数，供列表页从链接带入筛选条件
const yan_read_url_param = (yan_name) => {
  return new URLSearchParams(window.location.search).get(yan_name) || '';
};

// 将当前页数据导出为 CSV：加 BOM 保证 Excel 正确识别中文
const yan_download_csv = (yan_file_name, yan_headers, yan_rows) => {
  const yan_escape_cell = (yan_value) => {
    let yan_text = yan_value === null || yan_value === undefined ? '' : String(yan_value);

    // 避免以公式字符开头的单元格被表格软件当作公式执行
    if (/^[=+\-@]/.test(yan_text)) {
      yan_text = `'${yan_text}`;
    }

    return `"${yan_text.replace(/"/g, '""')}"`;
  };

  const yan_lines = [yan_headers, ...yan_rows].map((yan_row) => yan_row.map(yan_escape_cell).join(','));
  const yan_blob = new Blob([`\uFEFF${yan_lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
  const yan_url = URL.createObjectURL(yan_blob);
  const yan_link = document.createElement('a');

  yan_link.href = yan_url;
  yan_link.download = yan_file_name;
  document.body.appendChild(yan_link);
  yan_link.click();
  yan_link.remove();
  URL.revokeObjectURL(yan_url);
};

const yan_severity_meta = {
  critical: { text: '严重', className: 'is-critical', icon: 'yan_critical-role' },
  warning: { text: '警告', className: 'is-warning', icon: 'yan_warning' },
  info: { text: '提示', className: 'is-info', icon: 'yan_info' }
};

const yan_severity_html = (yan_severity) => {
  const yan_meta = yan_severity_meta[yan_severity] || yan_severity_meta.info;

  return `<span class="yan-sev ${yan_meta.className}"><i class="yan-icon yan_${yan_meta.icon.replace('yan_', '')}"></i>${yan_meta.text}</span>`;
};

const yan_status_meta = {
  firing: { text: '告警中', className: 'is-danger', icon: 'yan_alert' },
  resolved: { text: '已恢复', className: 'is-success', icon: 'yan_check' },
  suppressed: { text: '已抑制', className: 'is-muted', icon: 'yan_info' },
  open: { text: '待处理', className: 'is-danger', icon: 'yan_alert' },
  diagnosing: { text: '诊断中', className: 'is-warning', icon: 'yan_bx-brain' },
  closed: { text: '已关闭', className: 'is-success', icon: 'yan_check' },
  running: { text: '运行中', className: 'is-warning', icon: 'yan_refresh' },
  completed: { text: '已完成', className: 'is-success', icon: 'yan_check' },
  failed: { text: '失败', className: 'is-danger', icon: 'yan_close' },
  active: { text: '在线', className: 'is-success', icon: 'yan_check' },
  inactive: { text: '离线', className: 'is-muted', icon: 'yan_close' },
  draft: { text: '草稿', className: 'is-muted', icon: 'yan_info' },
  approved: { text: '已审批', className: 'is-warning', icon: 'yan_approval' },
  released: { text: '已发布', className: 'is-success', icon: 'yan_check' },
  rolled_back: { text: '已回滚', className: 'is-warning', icon: 'yan_arrowup' },
  pending: { text: '待审批', className: 'is-warning', icon: 'yan_clock' },
  rejected: { text: '已驳回', className: 'is-danger', icon: 'yan_close' },
  normal: { text: '正常', className: 'is-success', icon: 'yan_check' },
  warning: { text: '告警中', className: 'is-warning', icon: 'yan_warning' },
  down: { text: '不可用', className: 'is-danger', icon: 'yan_close' },
  published: { text: '已发布', className: 'is-success', icon: 'yan_check' }
};

const yan_status_html = (yan_status) => {
  const yan_meta = yan_status_meta[yan_status] || { text: yan_status || '未知', className: 'is-muted', icon: 'yan_info' };

  return `<span class="yan-state ${yan_meta.className}"><i class="yan-icon ${yan_meta.icon}"></i>${yan_meta.text}</span>`;
};

const yan_risk_meta = {
  high: { text: '高风险', className: 'is-danger' },
  medium: { text: '中风险', className: 'is-warning' },
  low: { text: '低风险', className: 'is-success' }
};

const yan_risk_html = (yan_risk) => {
  const yan_meta = yan_risk_meta[yan_risk] || { text: yan_risk || '未知', className: '' };

  return `<span class="yan-tag ${yan_meta.className}">${yan_meta.text}</span>`;
};

const yan_env_text = { prod: '生产', staging: '预发', test: '测试' };

const yan_env_html = (yan_env) => {
  const yan_class = yan_env === 'prod' ? 'is-accent' : yan_env === 'staging' ? 'is-warning' : '';

  return `<span class="yan-tag ${yan_class}">${yan_env_text[yan_env] || yan_env || '-'}</span>`;
};

const yan_role_text = {
  planner: '规划调度',
  collector: '数据采集',
  reasoner: '推理分析',
  reporter: '报告生成'
};

const yan_role_html = (yan_role) => `<span class="yan-tag is-accent">${yan_role_text[yan_role] || yan_role || '-'}</span>`;

const yan_category_text = {
  runbook: '处置手册',
  incident_postmortem: '故障复盘',
  change_policy: '变更规范'
};

const yan_category_html = (yan_category) => {
  const yan_class = yan_category === 'runbook' ? 'is-accent' : yan_category === 'incident_postmortem' ? 'is-warning' : '';

  return `<span class="yan-tag ${yan_class}">${yan_category_text[yan_category] || yan_category || '-'}</span>`;
};

const yan_node_type_text = { service: '服务', database: '数据库', host: '主机', container: '容器' };

const yan_node_type_icon = {
  service: 'yan_cloud-server',
  database: 'yan_database',
  host: 'yan_cloud-server',
  container: 'yan_container'
};

const yan_dep_type_text = { sync_call: '同步调用', async_message: '异步消息', data_read: '数据读取' };

const yan_rel_type_text = {
  primary_contributor: '主要贡献',
  related: '相关',
  suspected_cause: '疑似原因',
  runbook: '处置手册',
  postmortem: '复盘',
  affected_host: '影响主机',
  affected_service: '影响服务',
  dependency: '依赖'
};

// ============================================================
// 外壳渲染
// ============================================================

const yan_get_current_page = () => {
  const yan_name = window.location.pathname.split('/').pop();

  return yan_name || 'index.html';
};

const yan_render_sidebar = () => {
  const yan_sidebar = document.getElementById('yan-sidebar');

  if (!yan_sidebar) {
    return;
  }

  const yan_current_page = yan_get_current_page();
  const yan_active_page = YAN_DETAIL_PARENT[yan_current_page] || yan_current_page;

  const yan_groups_html = YAN_NAV_GROUPS.map((yan_group) => {
    const yan_items_html = yan_group.items
      .map((yan_item) => {
        const yan_file = yan_item.href.replace('./', '');
        const yan_is_active = yan_file === yan_active_page;
        const yan_badge_html = yan_item.badge
          ? `<span class="yan-nav-badge" data-badge="${yan_item.badge}" hidden></span>`
          : '';

        // 后台管理默认隐藏，登录并确认为管理员后再显示，避免权限项闪烁
        const yan_hidden_attr = yan_item.key === 'admin' ? ' hidden' : '';

        return `
          <a class="yan-nav-item${yan_is_active ? ' is-active' : ''}" href="${yan_item.href}" data-nav-key="${yan_item.key}"${yan_hidden_attr}${yan_is_active ? ' aria-current="page"' : ''}>
            <span class="yan-nav-icon"><i class="yan-icon ${yan_item.icon}"></i></span>
            <span class="yan-nav-label">${yan_item.label}</span>
            ${yan_badge_html}
          </a>`;
      })
      .join('');

    return `
      <div class="yan-nav-group">
        <div class="yan-nav-group-title">${yan_group.title}</div>
        ${yan_items_html}
      </div>`;
  }).join('');

  yan_sidebar.innerHTML = `
    <a class="yan-sidebar-brand" href="./index.html" aria-label="返回平台总览">
      <span class="yan-brand-mark"><i class="yan-icon yan_dashboard"></i></span>
      <span class="yan-brand-text">
        <span class="yan-brand-name">统一阅览平台</span>
        <span class="yan-brand-sub">运维支撑 · 智能诊断</span>
      </span>
    </a>
    <nav aria-label="侧边导航">${yan_groups_html}</nav>
    <div class="yan-sidebar-foot">
      <a class="yan-sidebar-user" href="./yan_login.html" id="yan-sidebar-user" title="前往登录">
        <span class="yan-avatar"><i class="yan-icon yan_user"></i></span>
        <span class="yan-sidebar-user-text">
          <span class="yan-sidebar-user-name" id="yan-sidebar-user-name">未登录</span>
          <span class="yan-sidebar-user-role" id="yan-sidebar-user-role">未登录</span>
        </span>
      </a>
    </div>`;
};

const yan_render_topbar = () => {
  const yan_topbar = document.getElementById('yan-topbar');

  if (!yan_topbar) {
    return;
  }

  const yan_current_page = yan_get_current_page();
  const yan_title = YAN_PAGE_TITLES[yan_current_page] || ['统一阅览平台', '运维支撑'];

  yan_topbar.innerHTML = `
    <button class="yan-icon-btn" id="yan-sidebar-toggle" type="button" aria-label="折叠或展开侧边栏" title="折叠 / 展开">
      <i class="yan-icon yan_menu"></i>
    </button>
    <div class="yan-topbar-title">
      <strong>${yan_title[0]}</strong>
      <span>${yan_title[1]}</span>
    </div>
    <div class="yan-topbar-spacer"></div>
    <label class="yan-topbar-search">
      <i class="yan-icon yan_fenxiang"></i>
      <input class="yan-input" id="yan-topbar-search" type="search" placeholder="检索当前模块" aria-label="检索当前模块">
    </label>
    <select class="yan-select yan-topbar-select" id="yan-topbar-range" aria-label="时间范围" title="时间范围">
      <option value="all">全部时间</option>
      <option value="1h">近 1 小时</option>
      <option value="24h">近 24 小时</option>
      <option value="7d">近 7 天</option>
    </select>
    <button class="yan-icon-btn" id="yan-topbar-refresh" type="button" aria-label="刷新数据" title="刷新数据">
      <i class="yan-icon yan_refresh"></i>
    </button>
    <a class="yan-icon-btn yan-topbar-bell" id="yan-topbar-bell" href="./yan_alert_list.html?severity=critical&status=firing" aria-label="待处理严重告警" title="待处理严重告警">
      <i class="yan-icon yan_bell"></i>
      <span class="yan-bell-badge" id="yan-bell-badge"></span>
    </a>
    <button class="yan-topbar-user" id="yan-topbar-user" type="button" title="系统设置">
      <span class="yan-avatar"><i class="yan-icon yan_user"></i></span>
      <span class="yan-topbar-user-name" id="yan-topbar-user-name">加载中</span>
    </button>`;
};

const yan_render_statusbar = () => {
  const yan_statusbar = document.getElementById('yan-statusbar');

  if (!yan_statusbar) {
    return;
  }

  yan_statusbar.innerHTML = `
    <span class="yan-statusbar-item">
      <i class="yan-icon yan_clock"></i>
      数据更新时间：<span id="yan-status-updated">-</span>
    </span>
    <span class="yan-statusbar-spacer"></span>
    <span class="yan-statusbar-item">
      <i class="yan-icon yan_cloud-server"></i>
      服务端口：8509
    </span>
    <span class="yan-statusbar-item" id="yan-status-db">
      <span class="yan-status-dot"></span>
      数据库状态检查中
    </span>
    <span class="yan-statusbar-item">v1.0.0</span>`;
};

const yan_shell_mark_updated = () => {
  const yan_target = document.getElementById('yan-status-updated');

  if (yan_target) {
    yan_target.textContent = new Date().toLocaleTimeString('zh-CN', { hour12: false });
  }
};

// ============================================================
// 用户与告警角标
// ============================================================

const yan_role_map = {
  yan_admin: '平台管理员',
  yan_maintain: '运维工程师',
  yan_develop: '研发工程师',
  yan_test: '测试工程师',
  yan_viewer: '只读查阅'
};

// 按当前角色控制导航可见性：后台管理仅管理员可见，登录入口仅未登录可见
const yan_shell_apply_nav_role = (yan_role) => {
  const yan_is_admin = yan_role === 'yan_admin';
  const yan_is_authenticated = Boolean(yan_role);

  document.querySelectorAll('[data-nav-key="admin"]').forEach((yan_item) => {
    yan_item.hidden = !yan_is_admin;
  });

  document.querySelectorAll('[data-nav-key="login"]').forEach((yan_item) => {
    yan_item.hidden = yan_is_authenticated;
  });
};

const yan_shell_render_user = (yan_user) => {
  if (!yan_user) {
    return;
  }

  const yan_topbar_name = document.getElementById('yan-topbar-user-name');
  const yan_sidebar_name = document.getElementById('yan-sidebar-user-name');
  const yan_sidebar_role = document.getElementById('yan-sidebar-user-role');
  const yan_sidebar_user = document.getElementById('yan-sidebar-user');

  if (yan_topbar_name) {
    yan_topbar_name.textContent = yan_user.realName || yan_user.username || '未知用户';
  }

  if (yan_sidebar_name) {
    yan_sidebar_name.textContent = yan_user.realName || yan_user.username || '未知用户';
  }

  if (yan_sidebar_role) {
    yan_sidebar_role.textContent = yan_role_map[yan_user.role] || yan_user.deptName || '运维成员';
  }

  if (yan_sidebar_user) {
    yan_sidebar_user.href = './yan_profile.html';
    yan_sidebar_user.title = '前往个人中心';
  }

  yan_shell_apply_nav_role(yan_user.role);
};

// 未登录状态：明示未登录并提供登录入口，不再用用户列表首项冒充身份
const yan_shell_render_anonymous = () => {
  const yan_topbar_name = document.getElementById('yan-topbar-user-name');
  const yan_sidebar_name = document.getElementById('yan-sidebar-user-name');
  const yan_sidebar_role = document.getElementById('yan-sidebar-user-role');
  const yan_sidebar_user = document.getElementById('yan-sidebar-user');

  if (yan_topbar_name) {
    yan_topbar_name.textContent = '未登录';
  }

  if (yan_sidebar_name) {
    yan_sidebar_name.textContent = '未登录';
  }

  if (yan_sidebar_role) {
    yan_sidebar_role.textContent = '未登录';
  }

  if (yan_sidebar_user) {
    yan_sidebar_user.href = './yan_login.html';
    yan_sidebar_user.title = '前往登录';
  }

  yan_shell_apply_nav_role(null);
};

const yan_shell_load_user = async () => {
  // 无令牌即未登录，直接渲染匿名状态，不请求 /api/users 兜底
  if (typeof yan_is_logged_in !== 'function' || !yan_is_logged_in()) {
    yan_shell_render_anonymous();
    return;
  }

  const yan_profile = await yan_request('/api/auth/profile');

  if (yan_profile.code === 0 && yan_profile.data) {
    if (yan_profile.data.id) {
      yan_store_user_id(yan_profile.data.id);
    }

    yan_shell_render_user(yan_profile.data);
    return;
  }

  if (yan_profile.httpStatus === 401 || yan_profile.code === 401) {
    // 令牌失效：清除本地令牌，回到未登录状态
    yan_clear_auth_token();
    console.error('[身份加载失败] 登录状态已失效，请重新登录');
    yan_shell_render_anonymous();
    return;
  }

  console.error('[身份加载失败]', yan_profile.msg);
  yan_shell_render_anonymous();
};

const yan_shell_load_nav_summary = async () => {
  const yan_result = await yan_request('/api/nav/summary');

  if (yan_result.code !== 0) {
    return;
  }

  const yan_summary = yan_result.data;
  const yan_alert_badge = document.querySelector('[data-badge="alerts"]');
  const yan_incident_badge = document.querySelector('[data-badge="incidents"]');
  const yan_bell_badge = document.getElementById('yan-bell-badge');

  if (yan_alert_badge && yan_summary.firingAlerts > 0) {
    yan_alert_badge.textContent = yan_summary.firingAlerts > 99 ? '99+' : String(yan_summary.firingAlerts);
    yan_alert_badge.hidden = false;
  }

  if (yan_incident_badge && yan_summary.activeIncidents > 0) {
    yan_incident_badge.textContent =
      yan_summary.activeIncidents > 99 ? '99+' : String(yan_summary.activeIncidents);
    yan_incident_badge.hidden = false;
    yan_incident_badge.classList.add('is-warning');
  }

  if (yan_bell_badge && yan_summary.criticalAlerts > 0) {
    yan_bell_badge.textContent = yan_summary.criticalAlerts > 9 ? '9+' : String(yan_summary.criticalAlerts);
    yan_bell_badge.classList.add('is-show');
  }
};

// ============================================================
// 健康检查
// ============================================================

const yan_shell_check_health = async () => {
  const yan_target = document.getElementById('yan-status-db');

  if (!yan_target) {
    return;
  }

  const yan_result = await yan_request('/api/health');

  if (yan_result.code === 0 && yan_result.data && yan_result.data.database === 'connected') {
    yan_target.innerHTML = '<span class="yan-status-dot is-active"></span>数据库已连接';
    return;
  }

  yan_target.innerHTML = '<span class="yan-status-dot is-error"></span>数据库连接异常';
};

// 状态轮询间隔来自系统设置页，默认 60 秒，最小 15 秒
const yan_get_refresh_interval = () => {
  try {
    const yan_value = parseInt(window.localStorage.getItem('yan_refresh_interval'), 10);

    return Number.isFinite(yan_value) && yan_value >= 15 ? yan_value : 60;
  } catch (yan_err) {
    console.error('[刷新间隔读取失败]', yan_err.message);
    return 60;
  }
};

// ============================================================
// 顶栏交互
// ============================================================

const YAN_SIDEBAR_STORAGE_KEY = 'yan_sidebar_collapsed';
const YAN_TIME_RANGE_STORAGE_KEY = 'yan_time_range';

const yan_apply_sidebar_state = () => {
  try {
    if (window.localStorage.getItem(YAN_SIDEBAR_STORAGE_KEY) === '1') {
      document.body.classList.add('yan-sidebar-collapsed');
    }
  } catch (yan_err) {
    console.error('[侧边栏状态读取失败]', yan_err.message);
  }
};

const yan_toggle_sidebar = () => {
  document.body.classList.toggle('yan-sidebar-collapsed');

  try {
    window.localStorage.setItem(
      YAN_SIDEBAR_STORAGE_KEY,
      document.body.classList.contains('yan-sidebar-collapsed') ? '1' : '0'
    );
  } catch (yan_err) {
    console.error('[侧边栏状态写入失败]', yan_err.message);
  }
};

// 顶栏时间范围：列表页按此计算 startTime，详情页仅记录选择
const yan_shell_get_time_range = () => {
  const yan_select = document.getElementById('yan-topbar-range');

  return yan_select ? yan_select.value : 'all';
};

const yan_shell_time_range_start = () => {
  const yan_range = yan_shell_get_time_range();

  if (yan_range === 'all') {
    return '';
  }

  const yan_now = new Date();
  const yan_offset_ms = yan_range === '1h' ? 3600000 : yan_range === '24h' ? 86400000 : 7 * 86400000;
  const yan_start = new Date(yan_now.getTime() - yan_offset_ms);

  const yan_pad = (yan_value) => String(yan_value).padStart(2, '0');

  return `${yan_start.getFullYear()}-${yan_pad(yan_start.getMonth() + 1)}-${yan_pad(yan_start.getDate())} ${yan_pad(
    yan_start.getHours()
  )}:${yan_pad(yan_start.getMinutes())}:${yan_pad(yan_start.getSeconds())}`;
};

const yan_handle_global_search = () => {
  const yan_input = document.getElementById('yan-topbar-search');

  if (!yan_input) {
    return;
  }

  const yan_keyword = yan_input.value.trim();

  if (typeof window.yan_page_search === 'function') {
    window.yan_page_search(yan_keyword);
    return;
  }

  const yan_module = document.body.dataset.yanModule;
  const yan_module_page = {
    alert: './yan_alert_list.html',
    incident: './yan_incident_list.html',
    change: './yan_change_list.html',
    agent: './yan_agent_list.html',
    session: './yan_session_list.html',
    knowledge: './yan_knowledge_list.html',
    topology: './yan_topology.html'
  };

  const yan_target = yan_module_page[yan_module];

  if (yan_target) {
    window.location.href = yan_keyword ? `${yan_target}?keyword=${encodeURIComponent(yan_keyword)}` : yan_target;
    return;
  }

  window.location.href = yan_keyword
    ? `./yan_search.html?keyword=${encodeURIComponent(yan_keyword)}`
    : './yan_search.html';
};

const yan_handle_refresh = () => {
  const yan_button = document.getElementById('yan-topbar-refresh');
  const yan_icon = yan_button ? yan_button.querySelector('.yan-icon') : null;

  if (yan_icon) {
    yan_icon.classList.add('yan-spin');
  }

  const yan_done = () => {
    if (yan_icon) {
      yan_icon.classList.remove('yan-spin');
    }
  };

  if (typeof window.yan_page_refresh === 'function') {
    Promise.resolve(window.yan_page_refresh()).then(yan_done).catch(yan_done);
    return;
  }

  window.location.reload();
};

const yan_shell_bind_events = () => {
  const yan_toggle = document.getElementById('yan-sidebar-toggle');
  const yan_search = document.getElementById('yan-topbar-search');
  const yan_range = document.getElementById('yan-topbar-range');
  const yan_refresh = document.getElementById('yan-topbar-refresh');
  const yan_user = document.getElementById('yan-topbar-user');

  if (yan_toggle) {
    yan_toggle.addEventListener('click', yan_toggle_sidebar);
  }

  if (yan_search) {
    yan_search.addEventListener('keydown', (yan_event) => {
      if (yan_event.key === 'Enter') {
        yan_event.preventDefault();
        yan_handle_global_search();
      }
    });
  }

  if (yan_range) {
    yan_range.value = window.sessionStorage.getItem(YAN_TIME_RANGE_STORAGE_KEY) || 'all';

    yan_range.addEventListener('change', () => {
      window.sessionStorage.setItem(YAN_TIME_RANGE_STORAGE_KEY, yan_range.value);

      if (typeof window.yan_page_time_range === 'function') {
        window.yan_page_time_range(yan_range.value);
      }
    });
  }

  if (yan_refresh) {
    yan_refresh.addEventListener('click', yan_handle_refresh);
  }

  if (yan_user) {
    yan_user.addEventListener('click', () => {
      window.location.href = './yan_settings.html';
    });
  }
};

// ============================================================
// 初始化
// ============================================================

const yan_shell_init = () => {
  yan_apply_sidebar_state();
  yan_render_sidebar();
  yan_render_topbar();
  yan_render_statusbar();
  yan_shell_bind_events();

  yan_shell_mark_updated();
  yan_shell_load_user();
  yan_shell_load_nav_summary();
  yan_shell_check_health();

  window.setInterval(() => {
    yan_shell_check_health();
    yan_shell_load_nav_summary();
  }, yan_get_refresh_interval() * 1000);
};

document.addEventListener('DOMContentLoaded', yan_shell_init);
