/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 会话详情：会话概要 + 按时间升序的消息时间线

const yan_message_role_meta = {
  assistant: { label: 'Agent 推理', icon: 'yan_robot', className: '' },
  tool: { label: '工具调用', icon: 'yan_link', className: 'is-tool' },
  system: { label: '系统消息', icon: 'yan_info', className: '' }
};

const yan_format_duration_ms = (yan_ms) => {
  const yan_value = Number(yan_ms) || 0;

  if (yan_value <= 0) {
    return '';
  }

  return yan_value >= 1000 ? `${(yan_value / 1000).toFixed(1)} 秒` : `${yan_value} 毫秒`;
};

const yan_session_detail_messages = (yan_list) => {
  const yan_target = document.getElementById('yan-message-timeline');

  document.getElementById('yan-message-count').textContent = `${yan_list ? yan_list.length : 0} 条消息`;

  if (!yan_list || yan_list.length === 0) {
    yan_target.innerHTML = '<div class="yan-empty-box">暂无过程消息</div>';
    return;
  }

  yan_target.innerHTML = yan_list
    .map((yan_item) => {
      const yan_meta = yan_message_role_meta[yan_item.role] || {
        label: yan_item.role,
        icon: 'yan_info',
        className: ''
      };
      const yan_tool_html = yan_item.toolName
        ? `<span class="yan-timeline-tool">${yan_escape_html(yan_item.toolName)}</span>`
        : '';
      const yan_duration_text = yan_format_duration_ms(yan_item.durationMs);
      const yan_duration_html = yan_duration_text ? `<span>耗时 ${yan_duration_text}</span>` : '';
      const yan_call_id_html = yan_item.toolCallId
        ? `<span class="yan-mono">${yan_escape_html(yan_item.toolCallId)}</span>`
        : '';

      return `
        <div class="yan-timeline-item ${yan_meta.className}">
          <span class="yan-timeline-dot"><i class="yan-icon ${yan_meta.icon}"></i></span>
          <div class="yan-timeline-body">
            <div class="yan-timeline-head">
              <span class="yan-timeline-role">${yan_meta.label}</span>
              ${yan_tool_html}
              <span>${yan_format_datetime(yan_item.createdAt)}</span>
              <span>${yan_format_number(yan_item.tokenCount)} tokens</span>
              ${yan_duration_html}
              ${yan_call_id_html}
            </div>
            <div class="yan-timeline-content">${yan_escape_html(yan_item.content || '')}</div>
          </div>
        </div>`;
    })
    .join('');
};

const yan_load_session_detail = async () => {
  const yan_alert = document.getElementById('yan-detail-alert');
  const yan_session_id = parseInt(yan_read_url_param('id'), 10);

  if (!yan_session_id || yan_session_id <= 0) {
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '缺少有效的会话 ID，请从会话记录列表进入详情页';
    document.getElementById('yan-detail-title').textContent = '未找到会话';
    return;
  }

  const yan_result = await yan_request(`/api/sessions/${yan_session_id}`);

  if (yan_result.code !== 0) {
    console.error('[会话详情加载失败]', yan_result.msg);
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '会话详情加载失败：' + yan_result.msg;
    document.getElementById('yan-detail-title').textContent = '未找到会话';
    return;
  }

  yan_alert.className = 'yan-alert';
  yan_alert.textContent = '';

  const yan_data = yan_result.data;

  document.getElementById('yan-detail-title').textContent = yan_data.agentName;
  document.getElementById('yan-detail-status').innerHTML = yan_status_html(yan_data.status);
  document.getElementById('yan-detail-role').innerHTML = yan_role_html(yan_data.agentRole);
  document.getElementById('yan-detail-code').textContent = yan_data.code;
  document.getElementById('yan-open-incident').href = `./yan_incident_detail.html?id=${yan_data.incidentId}`;

  document.getElementById('yan-detail-kv').innerHTML = `
    <dt>会话编号</dt><dd class="yan-mono">${yan_escape_html(yan_data.code)}</dd>
    <dt>关联故障</dt><dd><a class="yan-link-action" href="./yan_incident_detail.html?id=${yan_data.incidentId}">${yan_escape_html(
      yan_data.incidentTitle
    )}</a></dd>
    <dt>执行 Agent</dt><dd>${yan_escape_html(yan_data.agentName)}</dd>
    <dt>使用模型</dt><dd>${yan_escape_html(yan_data.modelName)}</dd>
    <dt>开始时间</dt><dd>${yan_format_datetime(yan_data.startedAt)}</dd>
    <dt>结束时间</dt><dd>${yan_format_datetime(yan_data.endedAt)}</dd>
    <dt>耗时</dt><dd>${yan_data.endedAt ? yan_format_duration(yan_data.durationMinutes) : '运行中'}</dd>
    <dt>Token 输入</dt><dd>${yan_format_number(yan_data.tokenInput)}</dd>
    <dt>Token 输出</dt><dd>${yan_format_number(yan_data.tokenOutput)}</dd>
    <dt>Token 合计</dt><dd>${yan_format_number(yan_data.tokenTotal)}</dd>`;

  document.getElementById('yan-session-summary').textContent = yan_data.summary || '暂无结论摘要';

  yan_session_detail_messages(yan_data.messages);
  yan_shell_mark_updated();
};

document.addEventListener('DOMContentLoaded', () => {
  window.yan_page_refresh = yan_load_session_detail;
  yan_load_session_detail();
});
