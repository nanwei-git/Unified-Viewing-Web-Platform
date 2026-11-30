/*
 * 姓名：杨庆鸿
 * 学号：24002120509
 * 时间：创建日期 2026-11-30，最后修改日期 2026-11-30
 * 大模型：Space Bunny
 */

// 首页 Canvas 粒子连线背景动画
// 纯原生 JavaScript 实现，不依赖任何第三方库

const yan_canvas_config = {
  particleCount: 90,          // 粒子数量
  linkDistance: 140,          // 连线最大距离（像素）
  particleSpeed: 0.35,        // 粒子移动速度
  mouseRadius: 180,           // 鼠标影响半径
  particleSizeRange: [1.2, 2.8] // 粒子半径范围
};

// Canvas 初始化
const yan_init_canvas = () => {
  const yan_canvas = document.getElementById('yan-bg-canvas');

  if (!yan_canvas) {
    return;
  }

  const yan_ctx = yan_canvas.getContext('2d');
  const yan_particles = [];
  const yan_mouse = { x: null, y: null };
  let yan_width = 0;
  let yan_height = 0;
  let yan_frame_id = null;

  // 适配窗口尺寸与高分屏
  const yan_resize = () => {
    yan_width = window.innerWidth;
    yan_height = window.innerHeight;
    const yan_dpr = window.devicePixelRatio || 1;

    yan_canvas.width = yan_width * yan_dpr;
    yan_canvas.height = yan_height * yan_dpr;
    yan_canvas.style.width = yan_width + 'px';
    yan_canvas.style.height = yan_height + 'px';
    yan_ctx.setTransform(yan_dpr, 0, 0, yan_dpr, 0, 0);
  };

  // 创建单个粒子
  const yan_create_particle = () => {
    const yan_min = yan_canvas_config.particleSizeRange[0];
    const yan_max = yan_canvas_config.particleSizeRange[1];

    return {
      x: Math.random() * yan_width,
      y: Math.random() * yan_height,
      vx: (Math.random() - 0.5) * yan_canvas_config.particleSpeed * 2,
      vy: (Math.random() - 0.5) * yan_canvas_config.particleSpeed * 2,
      radius: yan_min + Math.random() * (yan_max - yan_min),
      opacity: 0.35 + Math.random() * 0.45
    };
  };

  // 初始化粒子集合
  const yan_init_particles = () => {
    yan_particles.length = 0;
    for (let yan_i = 0; yan_i < yan_canvas_config.particleCount; yan_i++) {
      yan_particles.push(yan_create_particle());
    }
  };

  // 绘制单个粒子
  const yan_draw_particle = (yan_particle) => {
    yan_ctx.beginPath();
    yan_ctx.arc(yan_particle.x, yan_particle.y, yan_particle.radius, 0, Math.PI * 2);
    yan_ctx.fillStyle = 'rgba(255, 255, 255, ' + yan_particle.opacity + ')';
    yan_ctx.fill();
  };

  // 绘制两粒子之间的连线
  const yan_draw_link = (yan_p1, yan_p2, yan_distance, yan_max_distance) => {
    const yan_ratio = 1 - yan_distance / yan_max_distance;
    yan_ctx.beginPath();
    yan_ctx.moveTo(yan_p1.x, yan_p1.y);
    yan_ctx.lineTo(yan_p2.x, yan_p2.y);
    yan_ctx.strokeStyle = 'rgba(126, 186, 255, ' + yan_ratio * 0.45 + ')';
    yan_ctx.lineWidth = 1;
    yan_ctx.stroke();
  };

  // 绘制粒子与鼠标之间的连线
  const yan_draw_mouse_link = (yan_particle) => {
    if (yan_mouse.x === null || yan_mouse.y === null) {
      return;
    }

    const yan_dx = yan_mouse.x - yan_particle.x;
    const yan_dy = yan_mouse.y - yan_particle.y;
    const yan_distance = Math.sqrt(yan_dx * yan_dx + yan_dy * yan_dy);

    if (yan_distance < yan_canvas_config.mouseRadius) {
      const yan_ratio = 1 - yan_distance / yan_canvas_config.mouseRadius;
      yan_ctx.beginPath();
      yan_ctx.moveTo(yan_particle.x, yan_particle.y);
      yan_ctx.lineTo(yan_mouse.x, yan_mouse.y);
      yan_ctx.strokeStyle = 'rgba(255, 214, 140, ' + yan_ratio * 0.35 + ')';
      yan_ctx.lineWidth = 1;
      yan_ctx.stroke();
    }
  };

  // 动画主循环
  const yan_draw = () => {
    yan_ctx.clearRect(0, 0, yan_width, yan_height);

    // 粒子之间两两连线
    for (let yan_i = 0; yan_i < yan_particles.length; yan_i++) {
      for (let yan_j = yan_i + 1; yan_j < yan_particles.length; yan_j++) {
        const yan_dx = yan_particles[yan_i].x - yan_particles[yan_j].x;
        const yan_dy = yan_particles[yan_i].y - yan_particles[yan_j].y;
        const yan_distance = Math.sqrt(yan_dx * yan_dx + yan_dy * yan_dy);

        if (yan_distance < yan_canvas_config.linkDistance) {
          yan_draw_link(yan_particles[yan_i], yan_particles[yan_j], yan_distance, yan_canvas_config.linkDistance);
        }
      }
    }

    // 绘制粒子并更新位置
    for (let yan_i = 0; yan_i < yan_particles.length; yan_i++) {
      const yan_particle = yan_particles[yan_i];

      yan_draw_particle(yan_particle);
      yan_draw_mouse_link(yan_particle);

      yan_particle.x += yan_particle.vx;
      yan_particle.y += yan_particle.vy;

      // 边界反弹
      if (yan_particle.x < 0 || yan_particle.x > yan_width) {
        yan_particle.vx *= -1;
      }
      if (yan_particle.y < 0 || yan_particle.y > yan_height) {
        yan_particle.vy *= -1;
      }
    }

    yan_frame_id = requestAnimationFrame(yan_draw);
  };

  // 停止动画
  const yan_stop = () => {
    if (yan_frame_id) {
      cancelAnimationFrame(yan_frame_id);
      yan_frame_id = null;
    }
  };

  // 启动动画
  const yan_start = () => {
    if (!yan_frame_id) {
      yan_frame_id = requestAnimationFrame(yan_draw);
    }
  };

  // 响应背景动画开关：display 为 none 时暂停绘制
  const yan_watch_visibility = () => {
    const yan_canvas = document.getElementById('yan-bg-canvas');

    if (!yan_canvas) {
      return;
    }

    if (yan_canvas.style.display === 'none') {
      yan_stop();
    } else {
      yan_start();
    }
  };

  const yan_observer = new MutationObserver(yan_watch_visibility);
  yan_observer.observe(document.body, {
    attributes: true,
    attributeFilter: ['style'],
    subtree: true,
    childList: true
  });

  // 监听窗口尺寸变化
  window.addEventListener('resize', () => {
    yan_resize();
    yan_init_particles();
  });

  // 监听鼠标移动
  window.addEventListener('mousemove', (yan_event) => {
    yan_mouse.x = yan_event.clientX;
    yan_mouse.y = yan_event.clientY;
  });

  // 鼠标移出窗口后清空位置
  window.addEventListener('mouseout', () => {
    yan_mouse.x = null;
    yan_mouse.y = null;
  });

  yan_resize();
  yan_init_particles();
  yan_draw();
};

document.addEventListener('DOMContentLoaded', yan_init_canvas);
