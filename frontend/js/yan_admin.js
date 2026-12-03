/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 后台管理：告警 / 故障 / 变更三实体的列表、筛选、分页、新增、编辑、删除
// 所有后台接口均要求登录，401 时清除令牌并跳转登录页

let yan_admin_entity = 'alerts';
let yan_admin_page = 1;
let yan_admin_edit_id = 0;
let yan_admin_list_cache = [];
let yan_admin_alert_timer = 0;

const YAN_ADMIN_PAGE_SIZE = 10;
const YAN_ADMIN_LOGIN_REDIRECT = './yan_login.html?redirect=yan_admin.html';

// ============================================================
// 选项配置
// ============================================================

const YAN_ADMIN_SEVERITY_OPTIONS = [
  { value: 'critical', text: '严重' },
  { value: 'warning', text: '警告' },
  { value: 'info', text: '提示' }
];

const YAN_ADMIN_ALERT_STATUS_OPTIONS = [
  { value: 'firing', text: '告警中' },
  { value: 'resolved', text: '已恢复' },
  { value: 'suppressed', text: '已抑制' }
];

const YAN_ADMIN_INCIDENT_STATUS_OPTIONS = [
  { value: 'open', text: '待处理' },
  { value: 'diagnosing', text: '诊断中' },
  { value: 'resolved', text: '已恢复' },
  { value: 'closed', text: '已关闭' }
];

const YAN_ADMIN_ENV_OPTIONS = [
  { value: 'test', text: '测试' },
  { value: 'staging', text: '预发' },
  { value: 'prod', text: '生产' }
];

const YAN_ADMIN_CHANGE_STATUS_OPTIONS = [
  { value: 'draft', text: '草稿' },
  { value: 'approved', text: '已审批' },
  { value: 'released', text: '已发布' },
  { value: 'failed', text: '失败' },
  { value: 'rolled_back', text: '已回滚' }
];

const YAN_ADMIN_RISK_OPTIONS = [
  { value: 'high', text: '高风险' },
  { value: 'medium', text: '中风险' },
  { value: 'low', text: '低风险' }
];

const YAN_ADMIN_APPROVAL_OPTIONS = [
  { value: 'pending', text: '待审批' },
  { value: 'approved', text: '已通过' },
  { value: 'rejected', text: '已驳回' }
];

// ============================================================
// 通用小工具
// ============================================================

const yan_admin_read_value = (yan_element_id) => {
  const yan_element = document.getElementById(yan_element_id);
  return yan_element ? yan_element.value.trim() : '';
};

// datetime-local（YYYY-MM-DDTHH:mm）转接口要求的 YYYY-MM-DD HH:mm:ss
const yan_admin_datetime_to_payload = (yan_value) => {
  if (!yan_value) {
    return null;
  }

  const yan_text = yan_value.replace('T', ' ');
  return `${yan_text.slice(0, 16)}:00`;
};

// 接口返回的 YYYY-MM-DD HH:mm:ss 转 datetime-local 可识别格式
const yan_admin_datetime_to_input = (yan_value) => {
  if (!yan_value) {
    return '';
  }

  return String(yan_value).slice(0, 16).replace(' ', 'T');
};

const yan_admin_actions_html = (yan_id) => {
  const yan_safe_id = yan_escape_html(yan_id);

  return `
    <div class="yan-table-actions">
      <button class="yan-icon-action" type="button" data-yan-action="edit" data-yan-id="${yan_safe_id}" title="编辑" aria-label="编辑">
        <i class="yan-icon yan_edit"></i>
      </button>
      <button class="yan-icon-action is-danger" type="button" data-yan-action="delete" data-yan-id="${yan_safe_id}" title="删除" aria-label="删除">
        <i class="yan-icon yan_delete"></i>
      </button>
    </div>`;
};

// 后端错误按 HTTP 状态归类：400/404/409 显示后端 msg，500 统一提示，不泄露内部信息
const yan_admin_error_message = (yan_result, yan_action) => {
  if (yan_result.httpStatus === 400 || yan_result.httpStatus === 404 || yan_result.httpStatus === 409) {
    return yan_result.msg || '请求参数有误';
  }

  if (yan_result.httpStatus === 500) {
    return `${yan_action}失败，请稍后重试`;
  }

  if (yan_result.httpStatus === 0) {
    return '网络请求失败，请检查后端服务是否已启动';
  }

  return yan_result.msg || `${yan_action}失败`;
};

// ============================================================
// 实体配置：接口、筛选、表头、行渲染、表单字段
// ============================================================

const YAN_ADMIN_ENTITIES = {
  alerts: {
    name: '告警',
    endpoint: '/api/admin/alerts',
    filter_ids: ['yan-admin-alert-severity', 'yan-admin-alert-status'],
    build_filters: () => ({
      severity: yan_admin_read_value('yan-admin-alert-severity'),
      status: yan_admin_read_value('yan-admin-alert-status')
    }),
    columns: [
      { label: '级别', width: '96px' },
      { label: '告警标题' },
      { label: '来源系统', width: '180px' },
      { label: '状态', width: '108px' },
      { label: '发生时间', width: '150px' },
      { label: '恢复时间', width: '150px' },
      { label: '操作', width: '88px' }
    ],
    render_row: (yan_item) => `
      <tr>
        <td>${yan_severity_html(yan_item.severity)}</td>
        <td class="yan-cell-title">
          <div class="yan-cell-clip" title="${yan_escape_html(yan_item.title)}">${yan_escape_html(yan_item.title)}</div>
          <div class="yan-cell-sub yan-mono">${yan_escape_html(yan_item.code)}</div>
          <div class="yan-cell-sub yan-mono">指纹：${yan_escape_html(yan_item.fingerprint)}</div>
        </td>
        <td>
          ${yan_escape_html(yan_item.source)}
          <div class="yan-cell-sub">${yan_item.nodeId ? `节点 #${yan_escape_html(yan_item.nodeId)}` : '未关联节点'}</div>
        </td>
        <td>${yan_status_html(yan_item.status)}</td>
        <td class="is-nowrap">${yan_format_datetime(yan_item.firedAt)}</td>
        <td class="is-nowrap">${yan_format_datetime(yan_item.resolvedAt)}</td>
        <td>${yan_admin_actions_html(yan_item.id)}</td>
      </tr>`,
    fields: [
      { key: 'code', label: '告警编号', type: 'text', required: true, maxlength: 64 },
      { key: 'title', label: '告警标题', type: 'text', required: true, maxlength: 200 },
      { key: 'severity', label: '级别', type: 'select', options: YAN_ADMIN_SEVERITY_OPTIONS, default: 'warning' },
      { key: 'status', label: '状态', type: 'select', options: YAN_ADMIN_ALERT_STATUS_OPTIONS, default: 'firing' },
      { key: 'source', label: '来源系统', type: 'text', required: true, maxlength: 64 },
      { key: 'fingerprint', label: '告警指纹', type: 'text', required: true, maxlength: 128 },
      { key: 'firedAt', label: '发生时间', type: 'datetime-local', required: true },
      { key: 'resolvedAt', label: '恢复时间', type: 'datetime-local' },
      { key: 'nodeId', label: '服务节点 ID', type: 'number', placeholder: '可空，正整数' }
    ]
  },

  incidents: {
    name: '故障',
    endpoint: '/api/admin/incidents',
    filter_ids: ['yan-admin-incident-severity', 'yan-admin-incident-status'],
    build_filters: () => ({
      severity: yan_admin_read_value('yan-admin-incident-severity'),
      status: yan_admin_read_value('yan-admin-incident-status')
    }),
    columns: [
      { label: '级别', width: '96px' },
      { label: '故障标题' },
      { label: '状态', width: '108px' },
      { label: '开始时间', width: '150px' },
      { label: '恢复时间', width: '150px' },
      { label: '根因摘要', width: '200px' },
      { label: '操作', width: '88px' }
    ],
    render_row: (yan_item) => `
      <tr>
        <td>${yan_severity_html(yan_item.severity)}</td>
        <td class="yan-cell-title">
          <div class="yan-cell-clip" title="${yan_escape_html(yan_item.title)}">${yan_escape_html(yan_item.title)}</div>
          <div class="yan-cell-sub yan-mono">${yan_escape_html(yan_item.code)}</div>
          <div class="yan-cell-sub">${yan_item.nodeId ? `节点 #${yan_escape_html(yan_item.nodeId)}` : '未关联节点'}</div>
        </td>
        <td>${yan_status_html(yan_item.status)}</td>
        <td class="is-nowrap">${yan_format_datetime(yan_item.startedAt)}</td>
        <td class="is-nowrap">${yan_format_datetime(yan_item.resolvedAt)}</td>
        <td><div class="yan-cell-clip" title="${yan_escape_html(yan_item.rootCauseSummary || '')}">${yan_escape_html(yan_item.rootCauseSummary || '-')}</div></td>
        <td>${yan_admin_actions_html(yan_item.id)}</td>
      </tr>`,
    fields: [
      { key: 'code', label: '故障编号', type: 'text', required: true, maxlength: 64 },
      { key: 'title', label: '故障标题', type: 'text', required: true, maxlength: 200 },
      { key: 'status', label: '状态', type: 'select', options: YAN_ADMIN_INCIDENT_STATUS_OPTIONS, default: 'open' },
      { key: 'severity', label: '级别', type: 'select', options: YAN_ADMIN_SEVERITY_OPTIONS, default: 'warning' },
      { key: 'startedAt', label: '开始时间', type: 'datetime-local', required: true },
      { key: 'resolvedAt', label: '恢复时间', type: 'datetime-local' },
      { key: 'rootCauseSummary', label: '根因摘要', type: 'textarea', full: true, placeholder: '可空，简要说明根因与影响范围' },
      { key: 'nodeId', label: '服务节点 ID', type: 'number', placeholder: '可空，正整数' }
    ]
  },

  changes: {
    name: '变更',
    endpoint: '/api/admin/changes',
    filter_ids: ['yan-admin-change-env', 'yan-admin-change-risk', 'yan-admin-change-status'],
    build_filters: () => ({
      env: yan_admin_read_value('yan-admin-change-env'),
      riskLevel: yan_admin_read_value('yan-admin-change-risk'),
      status: yan_admin_read_value('yan-admin-change-status')
    }),
    columns: [
      { label: '环境', width: '84px' },
      { label: '变更标题' },
      { label: '风险', width: '92px' },
      { label: '状态', width: '108px' },
      { label: '审批', width: '108px' },
      { label: '计划时间', width: '150px' },
      { label: '发布时间', width: '150px' },
      { label: '回滚方案', width: '200px' },
      { label: '操作', width: '88px' }
    ],
    render_row: (yan_item) => `
      <tr>
        <td>${yan_env_html(yan_item.env)}</td>
        <td class="yan-cell-title">
          <div class="yan-cell-clip" title="${yan_escape_html(yan_item.title)}">${yan_escape_html(yan_item.title)}</div>
          <div class="yan-cell-sub yan-mono">${yan_escape_html(yan_item.code)} · ${yan_escape_html(yan_item.version)}</div>
        </td>
        <td>${yan_risk_html(yan_item.riskLevel)}</td>
        <td>${yan_status_html(yan_item.status)}</td>
        <td>${yan_status_html(yan_item.approvalStatus)}</td>
        <td class="is-nowrap">${yan_format_datetime(yan_item.plannedAt)}</td>
        <td class="is-nowrap">${yan_format_datetime(yan_item.releasedAt)}</td>
        <td><div class="yan-cell-clip" title="${yan_escape_html(yan_item.rollbackPlan || '')}">${yan_escape_html(yan_item.rollbackPlan || '-')}</div></td>
        <td>${yan_admin_actions_html(yan_item.id)}</td>
      </tr>`,
    fields: [
      { key: 'code', label: '变更编号', type: 'text', required: true, maxlength: 64 },
      { key: 'title', label: '变更标题', type: 'text', required: true, maxlength: 200 },
      { key: 'version', label: '版本号', type: 'text', required: true, maxlength: 64 },
      { key: 'env', label: '环境', type: 'select', options: YAN_ADMIN_ENV_OPTIONS, default: 'prod' },
      { key: 'status', label: '状态', type: 'select', options: YAN_ADMIN_CHANGE_STATUS_OPTIONS, default: 'draft' },
      { key: 'riskLevel', label: '风险等级', type: 'select', options: YAN_ADMIN_RISK_OPTIONS, default: 'medium' },
      { key: 'plannedAt', label: '计划时间', type: 'datetime-local' },
      { key: 'releasedAt', label: '发布时间', type: 'datetime-local' },
      { key: 'rollbackPlan', label: '回滚方案', type: 'textarea', full: true, placeholder: '可空，说明回滚步骤与验证方式' },
      { key: 'approvalStatus', label: '审批状态', type: 'select', options: YAN_ADMIN_APPROVAL_OPTIONS, default: 'pending' }
    ]
  }
};

// ============================================================
// 提示与弹窗
// ============================================================

const yan_admin_show_alert = (yan_message, yan_type) => {
  const yan_target = document.getElementById('yan-admin-alert');

  if (!yan_target) {
    return;
  }

  yan_target.className = `yan-alert is-show is-${yan_type}`;
  yan_target.textContent = yan_message;

  if (yan_admin_alert_timer) {
    window.clearTimeout(yan_admin_alert_timer);
  }

  if (yan_type !== 'error') {
    yan_admin_alert_timer = window.setTimeout(() => {
      yan_target.className = 'yan-alert';
      yan_target.textContent = '';
    }, 4000);
  }
};

const yan_admin_clear_alert = () => {
  const yan_target = document.getElementById('yan-admin-alert');

  if (yan_target) {
    yan_target.className = 'yan-alert';
    yan_target.textContent = '';
  }
};

const yan_admin_show_form_alert = (yan_message) => {
  const yan_target = document.getElementById('yan-admin-form-alert');

  if (yan_target) {
    yan_target.className = 'yan-alert is-show is-error';
    yan_target.textContent = yan_message;
  }
};

const yan_admin_clear_form_alert = () => {
  const yan_target = document.getElementById('yan-admin-form-alert');

  if (yan_target) {
    yan_target.className = 'yan-alert';
    yan_target.textContent = '';
  }
};

const yan_admin_close_modal = () => {
  const yan_modal = document.getElementById('yan-admin-modal');

  if (yan_modal) {
    yan_modal.hidden = true;
  }

  yan_admin_edit_id = 0;

  const yan_form = document.getElementById('yan-admin-form');

  if (yan_form) {
    yan_form.innerHTML = '';
  }

  yan_admin_clear_form_alert();
};

// ============================================================
// 表单渲染与取值
// ============================================================

const yan_admin_field_value = (yan_field, yan_item) => {
  if (!yan_item) {
    return yan_field.default !== undefined ? yan_field.default : '';
  }

  const yan_value = yan_item[yan_field.key];

  if (yan_field.type === 'datetime-local') {
    return yan_admin_datetime_to_input(yan_value);
  }

  return yan_value === null || yan_value === undefined ? '' : String(yan_value);
};

const yan_admin_field_html = (yan_field, yan_item) => {
  const yan_value = yan_admin_field_value(yan_field, yan_item);
  const yan_label = `${yan_escape_html(yan_field.label)}${
    yan_field.required ? '<span class="yan-form-required"> *</span>' : ''
  }`;
  let yan_control = '';
  let yan_field_key = yan_field.key;

  if (yan_field.type === 'select') {
    const yan_options_html = yan_field.options
      .map(
        (yan_option) =>
          `<option value="${yan_escape_html(yan_option.value)}"${
            String(yan_option.value) === String(yan_value) ? ' selected' : ''
          }>${yan_escape_html(yan_option.text)}</option>`
      )
      .join('');

    yan_control = `<select class="yan-select" data-yan-field="${yan_field_key}">${yan_options_html}</select>`;
  } else if (yan_field.type === 'textarea') {
    yan_control = `<textarea class="yan-form-textarea" data-yan-field="${yan_field_key}" rows="4" placeholder="${yan_escape_html(
      yan_field.placeholder || ''
    )}">${yan_escape_html(yan_value)}</textarea>`;
  } else {
    const yan_type = yan_field.type === 'number' ? 'number' : yan_field.type === 'datetime-local' ? 'datetime-local' : 'text';
    const yan_maxlength = yan_field.maxlength ? ` maxlength="${yan_field.maxlength}"` : '';
    const yan_number_attr = yan_field.type === 'number' ? ' min="1" step="1"' : '';
    const yan_placeholder = yan_field.placeholder ? ` placeholder="${yan_escape_html(yan_field.placeholder)}"` : '';

    yan_control = `<input class="yan-input" data-yan-field="${yan_field_key}" type="${yan_type}"${yan_maxlength}${yan_number_attr}${yan_placeholder} value="${yan_escape_html(
      yan_value
    )}">`;
  }

  return `<label class="yan-form-field${yan_field.full ? ' is-full' : ''}"><span>${yan_label}</span>${yan_control}</label>`;
};

// 收集表单值：必填校验 + 日期格式转换 + 空值归一为 null
const yan_admin_collect_payload = (yan_fields) => {
  const yan_form = document.getElementById('yan-admin-form');
  const yan_payload = {};

  for (let yan_index = 0; yan_index < yan_fields.length; yan_index += 1) {
    const yan_field = yan_fields[yan_index];
    const yan_node = yan_form.querySelector(`[data-yan-field="${yan_field.key}"]`);
    let yan_value = yan_node ? yan_node.value : '';

    if (yan_field.type === 'datetime-local') {
      yan_value = yan_admin_datetime_to_payload(yan_value);
    } else if (yan_field.type === 'number') {
      const yan_text = String(yan_value).trim();

      if (yan_text) {
        const yan_number = Number(yan_text);

        if (!Number.isInteger(yan_number) || yan_number <= 0) {
          return { ok: false, message: `${yan_field.label}需为正整数` };
        }

        yan_value = yan_number;
      } else {
        yan_value = null;
      }
    } else if (yan_field.type === 'textarea') {
      const yan_text = String(yan_value).trim();
      yan_value = yan_text ? yan_text : null;
    } else {
      const yan_text = String(yan_value).trim();
      yan_value = yan_text ? yan_text : null;
    }

    if (yan_field.required && (yan_value === null || yan_value === '')) {
      return { ok: false, message: `${yan_field.label}不能为空` };
    }

    yan_payload[yan_field.key] = yan_value;
  }

  return { ok: true, payload: yan_payload };
};

const yan_admin_open_modal = (yan_item) => {
  const yan_entity = YAN_ADMIN_ENTITIES[yan_admin_entity];
  const yan_form = document.getElementById('yan-admin-form');
  const yan_title = document.getElementById('yan-admin-modal-title');
  const yan_modal = document.getElementById('yan-admin-modal');

  yan_admin_edit_id = yan_item ? Number(yan_item.id) : 0;

  yan_title.textContent = `${yan_item ? '编辑' : '新增'}${yan_entity.name}`;
  yan_form.innerHTML = yan_entity.fields.map((yan_field) => yan_admin_field_html(yan_field, yan_item)).join('');
  yan_admin_clear_form_alert();

  yan_modal.hidden = false;

  const yan_first = yan_form.querySelector('[data-yan-field]');

  if (yan_first) {
    yan_first.focus();
  }
};

// ============================================================
// 请求封装与 401 处理
// ============================================================

const yan_admin_redirect_login = () => {
  window.location.href = YAN_ADMIN_LOGIN_REDIRECT;
};

const yan_admin_request = async (yan_url, yan_options) => {
  const yan_result = await yan_request(yan_url, yan_options);

  if (yan_result.httpStatus === 401 || yan_result.code === 401) {
    yan_clear_auth_token();
    yan_admin_show_alert('登录已过期，请重新登录', 'error');
    window.setTimeout(yan_admin_redirect_login, 1200);
    return null;
  }

  return yan_result;
};

// ============================================================
// 列表加载与渲染
// ============================================================

const yan_admin_load_list = async () => {
  if (!yan_get_auth_token()) {
    return;
  }

  const yan_entity = YAN_ADMIN_ENTITIES[yan_admin_entity];
  const yan_request_entity = yan_admin_entity;
  const yan_request_page = yan_admin_page;
  const yan_tbody = document.getElementById('yan-admin-tbody');
  const yan_colspan = yan_entity.columns.length;

  yan_admin_clear_alert();
  yan_tbody.innerHTML = `<tr><td colspan="${yan_colspan}" class="yan-table-empty">加载中...</td></tr>`;

  const yan_params = new URLSearchParams();
  yan_params.set('page', String(yan_admin_page));
  yan_params.set('pageSize', String(YAN_ADMIN_PAGE_SIZE));

  const yan_keyword = yan_admin_read_value('yan-admin-keyword');

  if (yan_keyword) {
    yan_params.set('keyword', yan_keyword);
  }

  const yan_filters = yan_entity.build_filters();

  Object.keys(yan_filters).forEach((yan_key) => {
    if (yan_filters[yan_key]) {
      yan_params.set(yan_key, yan_filters[yan_key]);
    }
  });

  const yan_result = await yan_admin_request(`${yan_entity.endpoint}?${yan_params.toString()}`);

  // 请求期间切换实体或翻页时丢弃过期响应，避免旧数据覆盖新视图
  if (yan_request_entity !== yan_admin_entity || yan_request_page !== yan_admin_page) {
    return;
  }

  if (!yan_result) {
    yan_tbody.innerHTML = `<tr><td colspan="${yan_colspan}" class="yan-table-empty">未登录或登录已过期</td></tr>`;
    return;
  }

  if (yan_result.code !== 0) {
    console.error('[后台管理列表加载失败]', yan_entity.endpoint, yan_result.httpStatus);
    yan_admin_show_alert(yan_admin_error_message(yan_result, '加载'), 'error');
    yan_tbody.innerHTML = `<tr><td colspan="${yan_colspan}" class="yan-table-empty">加载失败，请稍后重试</td></tr>`;
    return;
  }

  const yan_data = yan_result.data;
  const yan_total = Number(yan_data.total) || 0;
  const yan_page_size = Number(yan_data.pageSize) || YAN_ADMIN_PAGE_SIZE;
  const yan_total_page = Math.max(Math.ceil(yan_total / yan_page_size), 1);

  // 删除或筛选后当前页可能越界，回退到最后一页重新加载
  if (yan_admin_page > yan_total_page) {
    yan_admin_page = yan_total_page;
    await yan_admin_load_list();
    return;
  }

  yan_admin_list_cache = Array.isArray(yan_data.list) ? yan_data.list : [];

  if (yan_admin_list_cache.length === 0) {
    yan_tbody.innerHTML = `<tr><td colspan="${yan_colspan}" class="yan-table-empty">暂无符合条件的${yan_entity.name}数据</td></tr>`;
  } else {
    yan_tbody.innerHTML = yan_admin_list_cache.map((yan_item) => yan_entity.render_row(yan_item)).join('');
  }

  document.getElementById('yan-admin-total-text').textContent = `共 ${yan_format_number(yan_total)} 条`;
  document.getElementById('yan-admin-list-summary').textContent = `共 ${yan_format_number(yan_total)} 条`;
  document.getElementById('yan-admin-page-text').textContent = `第 ${yan_admin_page} / ${yan_total_page} 页`;
  document.getElementById('yan-admin-prev').disabled = yan_admin_page <= 1;
  document.getElementById('yan-admin-next').disabled = yan_admin_page >= yan_total_page;

  yan_shell_mark_updated();
};

// ============================================================
// 实体切换与筛选
// ============================================================

const yan_admin_render_entity = () => {
  const yan_entity = YAN_ADMIN_ENTITIES[yan_admin_entity];

  document.querySelectorAll('.yan-tab').forEach((yan_tab) => {
    const yan_active = yan_tab.dataset.yanEntity === yan_admin_entity;

    yan_tab.classList.toggle('is-active', yan_active);
    yan_tab.setAttribute('aria-selected', yan_active ? 'true' : 'false');
  });

  document.querySelectorAll('[data-yan-filter-group]').forEach((yan_group) => {
    yan_group.hidden = yan_group.dataset.yanFilterGroup !== yan_admin_entity;
  });

  document.getElementById('yan-admin-entity-note').textContent = `当前：${yan_entity.name}管理`;
  document.getElementById('yan-admin-list-title').textContent = `${yan_entity.name}列表`;

  document.getElementById('yan-admin-thead').innerHTML = `<tr>${yan_entity.columns
    .map((yan_column) => `<th${yan_column.width ? ` style="width: ${yan_column.width}"` : ''}>${yan_escape_html(yan_column.label)}</th>`)
    .join('')}</tr>`;
};

const yan_admin_switch_entity = (yan_entity_key) => {
  if (!YAN_ADMIN_ENTITIES[yan_entity_key] || yan_entity_key === yan_admin_entity) {
    return;
  }

  yan_admin_entity = yan_entity_key;
  yan_admin_page = 1;
  yan_admin_list_cache = [];
  yan_admin_render_entity();

  document.getElementById('yan-admin-tbody').innerHTML = `<tr><td colspan="${
    YAN_ADMIN_ENTITIES[yan_admin_entity].columns.length
  }" class="yan-table-empty">加载中...</td></tr>`;

  yan_admin_load_list();
};

const yan_admin_reset_filters = () => {
  const yan_entity = YAN_ADMIN_ENTITIES[yan_admin_entity];

  document.getElementById('yan-admin-keyword').value = '';

  yan_entity.filter_ids.forEach((yan_id) => {
    const yan_element = document.getElementById(yan_id);

    if (yan_element) {
      yan_element.value = '';
    }
  });

  yan_admin_page = 1;
  yan_admin_load_list();
};

// ============================================================
// 新增 / 编辑 / 删除
// ============================================================

const yan_admin_submit = async () => {
  const yan_entity = YAN_ADMIN_ENTITIES[yan_admin_entity];
  const yan_collected = yan_admin_collect_payload(yan_entity.fields);

  if (!yan_collected.ok) {
    yan_admin_show_form_alert(yan_collected.message);
    return;
  }

  const yan_is_edit = Boolean(yan_admin_edit_id);
  const yan_url = yan_is_edit ? `${yan_entity.endpoint}/${yan_admin_edit_id}` : yan_entity.endpoint;
  const yan_method = yan_is_edit ? 'PUT' : 'POST';
  const yan_submit_btn = document.getElementById('yan-admin-submit');

  yan_admin_clear_form_alert();
  yan_submit_btn.disabled = true;

  const yan_result = await yan_admin_request(yan_url, { method: yan_method, body: yan_collected.payload });

  yan_submit_btn.disabled = false;

  if (!yan_result) {
    return;
  }

  if (yan_result.code !== 0) {
    yan_admin_show_form_alert(yan_admin_error_message(yan_result, '保存'));
    return;
  }

  yan_admin_close_modal();

  if (!yan_is_edit) {
    yan_admin_page = 1;
  }

  await yan_admin_load_list();
  yan_admin_show_alert(`${yan_entity.name}${yan_is_edit ? '更新' : '创建'}成功`, 'success');
};

const yan_admin_open_edit = (yan_id) => {
  const yan_item = yan_admin_list_cache.find((yan_row) => Number(yan_row.id) === yan_id);

  if (!yan_item) {
    yan_admin_show_alert('未找到待编辑的记录，请刷新列表后重试', 'error');
    return;
  }

  yan_admin_open_modal(yan_item);
};

const yan_admin_delete = async (yan_id) => {
  const yan_entity = YAN_ADMIN_ENTITIES[yan_admin_entity];
  const yan_item = yan_admin_list_cache.find((yan_row) => Number(yan_row.id) === yan_id);
  const yan_label = yan_item ? `${yan_item.title}（${yan_item.code}）` : `#${yan_id}`;

  if (!window.confirm(`确定删除${yan_entity.name} ${yan_label} 吗？此操作不可撤销。`)) {
    return;
  }

  const yan_result = await yan_admin_request(`${yan_entity.endpoint}/${yan_id}`, { method: 'DELETE' });

  if (!yan_result) {
    return;
  }

  if (yan_result.code !== 0) {
    yan_admin_show_alert(yan_admin_error_message(yan_result, '删除'), 'error');
    return;
  }

  await yan_admin_load_list();
  yan_admin_show_alert(`${yan_entity.name}删除成功`, 'success');
};

// ============================================================
// 事件绑定与初始化
// ============================================================

const yan_admin_bind_events = () => {
  document.querySelectorAll('.yan-tab').forEach((yan_tab) => {
    yan_tab.addEventListener('click', () => {
      yan_admin_switch_entity(yan_tab.dataset.yanEntity);
    });
  });

  document.getElementById('yan-admin-search').addEventListener('click', () => {
    yan_admin_page = 1;
    yan_admin_load_list();
  });

  document.getElementById('yan-admin-keyword').addEventListener('keydown', (yan_event) => {
    if (yan_event.key === 'Enter') {
      yan_event.preventDefault();
      yan_admin_page = 1;
      yan_admin_load_list();
    }
  });

  document.getElementById('yan-admin-reset').addEventListener('click', yan_admin_reset_filters);
  document.getElementById('yan-admin-create').addEventListener('click', () => yan_admin_open_modal(null));
  document.getElementById('yan-admin-submit').addEventListener('click', yan_admin_submit);

  document.getElementById('yan-admin-prev').addEventListener('click', () => {
    if (yan_admin_page > 1) {
      yan_admin_page -= 1;
      yan_admin_load_list();
    }
  });

  document.getElementById('yan-admin-next').addEventListener('click', () => {
    yan_admin_page += 1;
    yan_admin_load_list();
  });

  document.getElementById('yan-admin-tbody').addEventListener('click', (yan_event) => {
    const yan_button = yan_event.target.closest('[data-yan-action]');

    if (!yan_button) {
      return;
    }

    const yan_id = Number(yan_button.dataset.yanId);

    if (!yan_id) {
      return;
    }

    if (yan_button.dataset.yanAction === 'edit') {
      yan_admin_open_edit(yan_id);
      return;
    }

    if (yan_button.dataset.yanAction === 'delete') {
      yan_admin_delete(yan_id);
    }
  });

  document.querySelectorAll('[data-yan-modal-close]').forEach((yan_close) => {
    yan_close.addEventListener('click', yan_admin_close_modal);
  });

  document.addEventListener('keydown', (yan_event) => {
    if (yan_event.key === 'Escape' && !document.getElementById('yan-admin-modal').hidden) {
      yan_admin_close_modal();
    }
  });

  window.yan_page_refresh = yan_admin_load_list;

  window.yan_page_search = (yan_value) => {
    document.getElementById('yan-admin-keyword').value = yan_value;
    yan_admin_page = 1;
    yan_admin_load_list();
  };
};

const yan_admin_init = () => {
  yan_admin_bind_events();
  yan_admin_render_entity();

  if (!yan_get_auth_token()) {
    document.getElementById('yan-admin-guest').hidden = false;
    document.getElementById('yan-admin-main').hidden = true;
    return;
  }

  document.getElementById('yan-admin-guest').hidden = true;
  document.getElementById('yan-admin-main').hidden = false;
  yan_admin_load_list();
};

document.addEventListener('DOMContentLoaded', yan_admin_init);
