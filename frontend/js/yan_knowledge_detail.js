/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 知识条目详情：分类、标签、来源、纯文本正文与关联故障

let yan_knowledge_source_ref = '';

const yan_knowledge_detail_incidents = (yan_list) => {
  const yan_target = document.getElementById('yan-related-incidents');

  if (!yan_list || yan_list.length === 0) {
    yan_target.innerHTML = '<div class="yan-empty-box">暂无关联故障</div>';
    return;
  }

  yan_target.innerHTML = `<div class="yan-link-list">${yan_list
    .map(
      (yan_item) => `
      <a class="yan-link-row" href="./yan_incident_detail.html?id=${yan_item.id}">
        ${yan_severity_html(yan_item.severity)}
        <span class="yan-link-row-title">${yan_escape_html(yan_item.title)}</span>
        <span class="yan-tag">${yan_escape_html(yan_rel_type_text[yan_item.relType] || yan_item.relType)}</span>
        ${yan_status_html(yan_item.status)}
      </a>`
    )
    .join('')}</div>`;
};

const yan_load_knowledge_detail = async () => {
  const yan_alert = document.getElementById('yan-detail-alert');
  const yan_knowledge_id = parseInt(yan_read_url_param('id'), 10);

  if (!yan_knowledge_id || yan_knowledge_id <= 0) {
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '缺少有效的知识条目 ID，请从知识库列表进入详情页';
    document.getElementById('yan-detail-title').textContent = '未找到知识条目';
    return;
  }

  const yan_result = await yan_request(`/api/knowledge/${yan_knowledge_id}`);

  if (yan_result.code !== 0) {
    console.error('[知识条目详情加载失败]', yan_result.msg);
    yan_alert.className = 'yan-alert is-show is-error';
    yan_alert.textContent = '知识条目详情加载失败：' + yan_result.msg;
    document.getElementById('yan-detail-title').textContent = '未找到知识条目';
    return;
  }

  yan_alert.className = 'yan-alert';
  yan_alert.textContent = '';

  const yan_data = yan_result.data;
  yan_knowledge_source_ref = yan_data.sourceRef || '';

  document.getElementById('yan-detail-title').textContent = yan_data.title;
  document.getElementById('yan-detail-category').innerHTML = yan_category_html(yan_data.category);
  document.getElementById('yan-detail-status').innerHTML = yan_status_html(yan_data.status);
  document.getElementById('yan-detail-updated').textContent = yan_format_datetime(yan_data.updatedAt);
  document.getElementById('yan-detail-source').innerHTML = yan_data.sourceRef
    ? `<span class="yan-mono">${yan_escape_html(yan_data.sourceRef)}</span>`
    : '<span class="yan-muted">未登记来源</span>';

  const yan_tags = (yan_data.tags || '')
    .split(',')
    .map((yan_tag) => yan_tag.trim())
    .filter(Boolean);

  document.getElementById('yan-detail-tags').innerHTML = yan_tags.length
    ? yan_tags.map((yan_tag) => `<span class="yan-tag is-accent">${yan_escape_html(yan_tag)}</span>`).join('')
    : '<span class="yan-muted">暂无标签</span>';

  document.getElementById('yan-knowledge-content').textContent = yan_data.content || '暂无正文';

  yan_knowledge_detail_incidents(yan_data.relatedIncidents);
  yan_shell_mark_updated();
};

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('yan-copy-source').addEventListener('click', async () => {
    const yan_alert = document.getElementById('yan-detail-alert');

    if (!yan_knowledge_source_ref) {
      yan_alert.className = 'yan-alert is-show is-info';
      yan_alert.textContent = '当前条目没有来源引用可复制';
      return;
    }

    const yan_ok = await yan_copy_text(yan_knowledge_source_ref);

    yan_alert.className = `yan-alert is-show ${yan_ok ? 'is-success' : 'is-error'}`;
    yan_alert.textContent = yan_ok ? '来源引用已复制到剪贴板' : '复制失败，请手动选择来源引用复制';
  });

  window.yan_page_refresh = yan_load_knowledge_detail;
  yan_load_knowledge_detail();
});
