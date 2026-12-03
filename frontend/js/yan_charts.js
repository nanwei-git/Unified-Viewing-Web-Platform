/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-12-03，最后修改日期 2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 */

// 仪表盘原生 SVG 图表：堆叠柱状图与环形图
// 仅使用原生 SVG 与系统语义色，不引入任何第三方图表库，不使用彩色发光

const yan_chart_colors = {
  critical: '#FF453A',
  warning: '#FF9F0A',
  info: '#0A84FF',
  success: '#30D158',
  muted: '#8E8E93'
};

// SVG 文本统一转义，避免标签注入
const yan_chart_escape = (yan_value) => {
  const yan_text = yan_value === null || yan_value === undefined ? '' : String(yan_value);

  return yan_text.replace(/[&<>"']/g, (yan_char) => {
    const yan_map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return yan_map[yan_char];
  });
};

const yan_chart_fill = (yan_container, yan_html) => {
  if (!yan_container) {
    return;
  }

  yan_container.classList.add('yan-chart-box');
  yan_container.innerHTML = yan_html;
};

const yan_chart_show_empty = (yan_container, yan_message) => {
  yan_chart_fill(yan_container, `<div class="yan-chart-empty">${yan_chart_escape(yan_message)}</div>`);
};

// 纵轴刻度：4 段等分，步长取整避免出现小数计数
const yan_chart_axis = (yan_max_value) => {
  if (!Number.isFinite(yan_max_value) || yan_max_value <= 4) {
    return { max: 4, step: 1 };
  }

  const yan_step = Math.ceil(yan_max_value / 4);

  return { max: yan_step * 4, step: yan_step };
};

// 堆叠柱状图：critical / warning / info 三段，含 x 轴日期、y 轴刻度与图例
const yan_render_stacked_bar_chart = (yan_container_id, yan_points, yan_options = {}) => {
  const yan_container = document.getElementById(yan_container_id);

  if (!yan_container) {
    return;
  }

  if (!Array.isArray(yan_points) || yan_points.length === 0) {
    yan_chart_show_empty(yan_container, yan_options.emptyText || '暂无告警数据');
    return;
  }

  const yan_items = yan_points.map((yan_point) => {
    const yan_critical = Number(yan_point.critical) || 0;
    const yan_warning = Number(yan_point.warning) || 0;
    const yan_info = Number(yan_point.info) || 0;

    return {
      date: yan_point.date || '',
      critical: yan_critical,
      warning: yan_warning,
      info: yan_info,
      total: yan_critical + yan_warning + yan_info
    };
  });

  const yan_max_total = Math.max(...yan_items.map((yan_item) => yan_item.total));

  if (yan_max_total <= 0) {
    yan_chart_show_empty(yan_container, yan_options.emptyText || '所选区间暂无告警数据');
    return;
  }

  const yan_width = 680;
  const yan_height = 260;
  const yan_margin = { top: 34, right: 18, bottom: 34, left: 46 };
  const yan_plot_width = yan_width - yan_margin.left - yan_margin.right;
  const yan_plot_height = yan_height - yan_margin.top - yan_margin.bottom;
  const yan_baseline = yan_margin.top + yan_plot_height;
  const yan_axis = yan_chart_axis(yan_max_total);

  const yan_band = yan_plot_width / yan_items.length;
  const yan_bar_width = Math.max(8, Math.min(30, yan_band * 0.5));

  const yan_parts = [];

  // y 轴刻度与网格线
  for (let yan_index = 0; yan_index <= 4; yan_index += 1) {
    const yan_value = yan_axis.step * yan_index;
    const yan_y = yan_baseline - (yan_value / yan_axis.max) * yan_plot_height;

    yan_parts.push(
      `<line x1="${yan_margin.left}" y1="${yan_y.toFixed(2)}" x2="${yan_width - yan_margin.right}" y2="${yan_y.toFixed(
        2
      )}" stroke="rgba(255,255,255,0.08)" stroke-width="1"></line>`,
      `<text x="${yan_margin.left - 8}" y="${(yan_y + 4).toFixed(
        2
      )}" text-anchor="end" font-size="11" fill="rgba(235,235,245,0.55)">${yan_value}</text>`
    );
  }

  // 每日堆叠柱：自下而上 critical / warning / info
  yan_items.forEach((yan_item, yan_index) => {
    const yan_center_x = yan_margin.left + yan_band * yan_index + yan_band / 2;
    const yan_x = yan_center_x - yan_bar_width / 2;
    let yan_cursor = yan_baseline;

    const yan_segments = [
      { value: yan_item.critical, color: yan_chart_colors.critical },
      { value: yan_item.warning, color: yan_chart_colors.warning },
      { value: yan_item.info, color: yan_chart_colors.info }
    ];

    yan_segments.forEach((yan_segment) => {
      if (yan_segment.value <= 0) {
        return;
      }

      const yan_segment_height = (yan_segment.value / yan_axis.max) * yan_plot_height;
      yan_cursor -= yan_segment_height;

      yan_parts.push(
        `<rect x="${yan_x.toFixed(2)}" y="${yan_cursor.toFixed(2)}" width="${yan_bar_width.toFixed(
          2
        )}" height="${yan_segment_height.toFixed(2)}" rx="1.5" fill="${yan_segment.color}"></rect>`
      );
    });

    const yan_label = yan_item.date ? String(yan_item.date).slice(5) : '-';

    yan_parts.push(
      `<text x="${yan_center_x.toFixed(2)}" y="${(yan_baseline + 20).toFixed(
        2
      )}" text-anchor="middle" font-size="10.5" fill="rgba(235,235,245,0.55)">${yan_chart_escape(yan_label)}</text>`
    );
  });

  // 图例
  const yan_legend = [
    { label: '严重', color: yan_chart_colors.critical },
    { label: '警告', color: yan_chart_colors.warning },
    { label: '提示', color: yan_chart_colors.info }
  ];

  const yan_legend_parts = yan_legend.map((yan_entry, yan_index) => {
    const yan_x = yan_margin.left + yan_index * 78;

    return `<g class="yan-chart-legend"><rect x="${yan_x}" y="9" width="9" height="9" rx="2" fill="${
      yan_entry.color
    }"></rect><text x="${yan_x + 14}" y="17" font-size="12" fill="rgba(235,235,245,0.7)">${yan_entry.label}</text></g>`;
  });

  const yan_svg = `<svg class="yan-chart-svg" viewBox="0 0 ${yan_width} ${yan_height}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="告警趋势堆叠柱状图">
    ${yan_legend_parts.join('')}
    ${yan_parts.join('')}
  </svg>`;

  yan_chart_fill(yan_container, yan_svg);
};

// 环形图：中心显示总数，右侧图例含名称与数量
const yan_render_donut_chart = (yan_container_id, yan_segments, yan_options = {}) => {
  const yan_container = document.getElementById(yan_container_id);

  if (!yan_container) {
    return;
  }

  if (!Array.isArray(yan_segments) || yan_segments.length === 0) {
    yan_chart_show_empty(yan_container, yan_options.emptyText || '暂无数据');
    return;
  }

  const yan_items = yan_segments.map((yan_segment, yan_index) => ({
    label: yan_segment && yan_segment.label !== undefined ? String(yan_segment.label) : `分组 ${yan_index + 1}`,
    value: Number(yan_segment && yan_segment.value) || 0,
    color: (yan_segment && yan_segment.color) || yan_chart_colors.muted
  }));

  const yan_total = yan_items.reduce((yan_sum, yan_item) => yan_sum + yan_item.value, 0);

  if (yan_total <= 0) {
    yan_chart_show_empty(yan_container, yan_options.emptyText || '所选区间暂无告警数据');
    return;
  }

  const yan_width = 440;
  const yan_height = 240;
  const yan_center_x = 112;
  const yan_center_y = 120;
  const yan_radius = 64;
  const yan_stroke = 26;
  const yan_circumference = 2 * Math.PI * yan_radius;

  const yan_parts = [
    `<circle cx="${yan_center_x}" cy="${yan_center_y}" r="${yan_radius}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="${yan_stroke}"></circle>`
  ];

  let yan_offset = 0;

  yan_items.forEach((yan_item) => {
    if (yan_item.value <= 0) {
      return;
    }

    const yan_dash = (yan_item.value / yan_total) * yan_circumference;

    yan_parts.push(
      `<circle cx="${yan_center_x}" cy="${yan_center_y}" r="${yan_radius}" fill="none" stroke="${
        yan_item.color
      }" stroke-width="${yan_stroke}" stroke-dasharray="${yan_dash.toFixed(2)} ${(
        yan_circumference - yan_dash
      ).toFixed(2)}" stroke-dashoffset="${(-yan_offset).toFixed(
        2
      )}" transform="rotate(-90 ${yan_center_x} ${yan_center_y})"></circle>`
    );

    yan_offset += yan_dash;
  });

  // 中心总数
  yan_parts.push(
    `<text x="${yan_center_x}" y="${yan_center_y - 2}" text-anchor="middle" font-size="26" font-weight="700" fill="rgba(255,255,255,0.92)">${yan_total.toLocaleString(
      'zh-CN'
    )}</text>`,
    `<text x="${yan_center_x}" y="${yan_center_y + 20}" text-anchor="middle" font-size="12" fill="rgba(235,235,245,0.6)">告警总数</text>`
  );

  // 右侧图例
  const yan_legend_x = 224;
  const yan_row_gap = 30;
  const yan_row_start = yan_center_y - ((yan_items.length - 1) * yan_row_gap) / 2;

  yan_items.forEach((yan_item, yan_index) => {
    const yan_y = yan_row_start + yan_index * yan_row_gap;

    yan_parts.push(
      `<g class="yan-chart-legend"><rect x="${yan_legend_x}" y="${(yan_y - 9).toFixed(
        2
      )}" width="10" height="10" rx="2" fill="${yan_item.color}"></rect><text x="${
        yan_legend_x + 18
      }" y="${yan_y.toFixed(2)}" font-size="13" fill="rgba(235,235,245,0.82)">${yan_chart_escape(
        yan_item.label
      )}</text><text x="${yan_width - 16}" y="${yan_y.toFixed(
        2
      )}" text-anchor="end" font-size="13" font-weight="600" fill="rgba(255,255,255,0.9)">${yan_item.value.toLocaleString(
        'zh-CN'
      )}</text></g>`
    );
  });

  const yan_svg = `<svg class="yan-chart-svg" viewBox="0 0 ${yan_width} ${yan_height}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="告警级别分布环形图">
    ${yan_parts.join('')}
  </svg>`;

  yan_chart_fill(yan_container, yan_svg);
};
