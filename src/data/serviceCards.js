// 16 Swiss-editorial developer service & case-study poster cards
// Drawn into 512x512 WebGL textures using logical 512x434 (1.18:1) coordinates
// so circles and typography render with zero stretch on 1.18:1 tunnel quads.

export const POSTER_ASPECT = 1.18;
const LW = 512;
const LH = LW / POSTER_ASPECT; // ~433.9

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawMicroLabel(ctx, text, x, y, color = 'rgba(255,255,255,0.72)', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = '500 12px "Geist Mono Variable", "Geist Mono", ui-monospace, monospace';
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
}

const PAINTERS = {
  // 01: API Design — Electric Cobalt
  apiDesign(ctx) {
    ctx.fillStyle = '#0038ff';
    ctx.fillRect(0, 0, LW, LH);

    drawMicroLabel(ctx, 'SERVICE · 01', 34, 46, 'rgba(255,255,255,0.74)');
    drawMicroLabel(ctx, 'REST / OPENAPI', LW - 34, 46, 'rgba(255,255,255,0.74)', 'right');

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 168px "Archivo Variable", "Inter Variable", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('API', 28, 266);

    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(34, LH - 76);
    ctx.lineTo(LW - 34, LH - 76);
    ctx.stroke();

    drawMicroLabel(ctx, 'GET · POST · PATCH · DELETE', 34, LH - 42, 'rgba(255,255,255,0.88)');
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 44px "Archivo Variable", "Inter Variable", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('01', LW - 34, LH - 32);
  },

  // 02: Full-Stack Builds — Matte Obsidian
  fullStack(ctx) {
    ctx.fillStyle = '#0c0c10';
    ctx.fillRect(0, 0, LW, LH);

    drawMicroLabel(ctx, 'END-TO-END', 34, 46, 'rgba(242,241,238,0.56)');

    ctx.fillStyle = '#f2f1ee';
    ctx.font = '800 110px "Archivo Variable", "Inter Variable", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('FULL', 32, 174);
    ctx.fillStyle = '#2d81ff';
    ctx.fillText('STACK', 32, 278);

    ctx.strokeStyle = 'rgba(242,241,238,0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(34, LH - 76);
    ctx.lineTo(LW - 34, LH - 76);
    ctx.stroke();

    drawMicroLabel(ctx, 'SCHEMA → API → UI', 34, LH - 42, 'rgba(242,241,238,0.82)');
    ctx.fillStyle = '#2d81ff';
    ctx.beginPath();
    ctx.arc(LW - 42, LH - 47, 9, 0, Math.PI * 2);
    ctx.fill();
  },

  // 03: UI / UX Design — Warm Cream + Twin Cobalt Dots
  uiUx(ctx) {
    ctx.fillStyle = '#f2efe7';
    ctx.fillRect(0, 0, LW, LH);

    ctx.strokeStyle = 'rgba(16,16,20,0.12)';
    ctx.lineWidth = 2;
    roundRect(ctx, 18, 18, LW - 36, LH - 36, 18);
    ctx.stroke();

    drawMicroLabel(ctx, 'PRODUCT DESIGN', 44, 58, 'rgba(16,16,20,0.58)');

    ctx.fillStyle = '#101014';
    ctx.font = '800 164px "Archivo Variable", "Inter Variable", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('UX', 40, 266);

    ctx.fillStyle = '#0038ff';
    ctx.beginPath();
    ctx.arc(366, 158, 28, 0, Math.PI * 2);
    ctx.arc(366, 238, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(16,16,20,0.26)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(44, LH - 66);
    ctx.lineTo(LW - 44, LH - 66);
    ctx.stroke();

    drawMicroLabel(ctx, 'WIREFRAMES · FLOWS · UI / UX', 44, LH - 38, 'rgba(16,16,20,0.74)');
  },

  // 04: System Design — Deep Midnight Architecture Graph
  systemDesign(ctx) {
    ctx.fillStyle = '#040918';
    ctx.fillRect(0, 0, LW, LH);

    const glow = ctx.createRadialGradient(LW * 0.5, LH * 0.46, 20, LW * 0.5, LH * 0.46, 210);
    glow.addColorStop(0, 'rgba(45, 129, 255, 0.52)');
    glow.addColorStop(1, 'rgba(4, 9, 24, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, LW, LH);

    drawMicroLabel(ctx, 'ARCHITECTURE', 34, 46, 'rgba(186,216,255,0.78)');

    // Clean distributed-system node diagram
    const nodes = [
      [112, 168],
      [256, 128],
      [256, 214],
      [400, 168],
    ];
    const edges = [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [1, 2],
    ];

    ctx.strokeStyle = 'rgba(116, 170, 255, 0.65)';
    ctx.lineWidth = 3;
    edges.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(nodes[a][0], nodes[a][1]);
      ctx.lineTo(nodes[b][0], nodes[b][1]);
      ctx.stroke();
    });

    nodes.forEach(([x, y], i) => {
      ctx.fillStyle = i === 0 || i === 3 ? '#2d81ff' : '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, i === 0 || i === 3 ? 20 : 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#040918';
      ctx.lineWidth = 3;
      ctx.stroke();
    });

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 54px "Archivo Variable", "Inter Variable", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SYSTEM', 34, LH - 78);
    ctx.fillStyle = '#74aaff';
    ctx.font = '700 40px "Archivo Variable", "Inter Variable", system-ui, sans-serif';
    ctx.fillText('DESIGN', 34, LH - 34);
    drawMicroLabel(ctx, 'CACHE · SCALE', LW - 34, LH - 38, 'rgba(186,216,255,0.78)', 'right');
  },

  // 05: FastAPI & Python — Bold Vermilion Ribbon
  fastApi(ctx) {
    ctx.fillStyle = '#e82d12';
    ctx.fillRect(0, 0, LW, LH);

    ctx.strokeStyle = '#0d0d10';
    ctx.lineWidth = 66;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-40, LH * 0.86);
    ctx.bezierCurveTo(LW * 0.3, LH * 0.14, LW * 0.72, LH * 0.92, LW + 40, LH * 0.18);
    ctx.stroke();

    drawMicroLabel(ctx, 'PYTHON BACKEND', 34, 48, 'rgba(255,255,255,0.9)');

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(LW - 92, 28, 60, 60);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 96px "Archivo Variable", "Inter Variable", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('FAST', 32, LH - 42);

    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ctx.font = '500 22px "Geist Mono Variable", "Geist Mono", ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('API', LW - 34, LH - 44);
  },

  // 06: UX Flows & Prototyping — Pale Stone Architectural Grid
  uxResearch(ctx) {
    ctx.fillStyle = '#e6e3dc';
    ctx.fillRect(0, 0, LW, LH);

    drawMicroLabel(ctx, 'USER EXPERIENCE', 34, 46, 'rgba(16,16,20,0.58)');

    // Minimal wireframe card layout illustration
    roundRect(ctx, 42, 74, 200, 232, 16);
    ctx.fillStyle = '#f6f4ef';
    ctx.fill();
    ctx.strokeStyle = 'rgba(16,16,20,0.18)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#101014';
    roundRect(ctx, 64, 98, 156, 72, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(16,16,20,0.22)';
    ctx.fillRect(64, 192, 118, 12);
    ctx.fillRect(64, 218, 150, 10);
    ctx.fillRect(64, 240, 134, 10);
    ctx.fillStyle = '#0038ff';
    roundRect(ctx, 64, 266, 86, 22, 6);
    ctx.fill();

    // Right flow blocks connected by clean curve
    roundRect(ctx, 294, 96, 172, 74, 12);
    ctx.fillStyle = '#101014';
    ctx.fill();
    drawMicroLabel(ctx, 'DISCOVER', 380, 138, '#f6f4ef', 'center');

    roundRect(ctx, 294, 212, 172, 74, 12);
    ctx.fillStyle = '#f6f4ef';
    ctx.fill();
    ctx.strokeStyle = '#101014';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawMicroLabel(ctx, 'PROTOTYPE', 380, 254, '#101014', 'center');

    ctx.strokeStyle = '#0038ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(242, 134);
    ctx.lineTo(294, 134);
    ctx.moveTo(380, 170);
    ctx.lineTo(380, 212);
    ctx.stroke();

    drawMicroLabel(ctx, 'FLOWS · A11Y · TESTING', 34, LH - 38, 'rgba(16,16,20,0.72)');
  },

  // 07: PostgreSQL — Deep Navy Glowing Cylinder
  postgres(ctx) {
    ctx.fillStyle = '#040814';
    ctx.fillRect(0, 0, LW, LH);

    const cx = LW * 0.54;
    const cy = LH * 0.48;
    const glow = ctx.createRadialGradient(cx, cy, 18, cx, cy, 200);
    glow.addColorStop(0, 'rgba(45, 129, 255, 0.78)');
    glow.addColorStop(0.45, 'rgba(10, 56, 210, 0.36)');
    glow.addColorStop(1, 'rgba(4, 8, 20, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, LW, LH);

    [0, 1, 2].forEach((i) => {
      const y = cy - 50 + i * 50;
      ctx.strokeStyle = i === 0 ? '#a8d1ff' : 'rgba(92,168,255,0.68)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(cx, y, 90, 28, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.strokeStyle = 'rgba(140,196,255,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 90, cy - 50);
    ctx.lineTo(cx - 90, cy + 50);
    ctx.moveTo(cx + 90, cy - 50);
    ctx.lineTo(cx + 90, cy + 50);
    ctx.stroke();

    drawMicroLabel(ctx, 'RELATIONAL DB', 34, 46, 'rgba(200,224,255,0.74)');
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 46px "Archivo Variable", "Inter Variable", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SQL', 34, LH - 36);
    drawMicroLabel(ctx, 'POSTGRESQL', LW - 34, LH - 40, 'rgba(168,209,255,0.85)', 'right');
  },

  // 08: MONVE Case Study — Pure Monochrome Luxury
  monve(ctx) {
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, LW, LH);

    const grad = ctx.createLinearGradient(0, 0, LW, LH);
    grad.addColorStop(0, 'rgba(255,255,255,0.12)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.02)');
    grad.addColorStop(1, 'rgba(255,255,255,0.08)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LW, LH);

    drawMicroLabel(ctx, 'CASE STUDY · 02', 34, 46, 'rgba(255,255,255,0.55)');

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(LW * 0.5, LH * 0.44, 68, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#09090b';
    ctx.font = '800 72px "Archivo Variable", "Inter Variable", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('M', LW * 0.5, LH * 0.45);

    ctx.fillStyle = '#ffffff';
    ctx.font = '600 32px "Archivo Variable", "Inter Variable", system-ui, sans-serif';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('M O N V E', LW * 0.5, LH - 82);

    drawMicroLabel(ctx, 'E-COMMERCE · CLICK TO OPEN', LW * 0.5, LH - 40, 'rgba(255,255,255,0.64)', 'center');
  },

  // 09: Auth, JWT & Security — Deep Forest Emerald
  authSecurity(ctx) {
    ctx.fillStyle = '#0c382a';
    ctx.fillRect(0, 0, LW, LH);

    ctx.strokeStyle = '#f2efe6';
    ctx.lineWidth = 28;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(LW * 0.5, 174, 58, Math.PI, 0);
    ctx.stroke();

    roundRect(ctx, LW * 0.5 - 90, 170, 180, 130, 22);
    ctx.fillStyle = '#f2efe6';
    ctx.fill();

    ctx.fillStyle = '#0c382a';
    ctx.beginPath();
    ctx.arc(LW * 0.5, 228, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(LW * 0.5 - 6, 234, 12, 34);

    drawMicroLabel(ctx, 'SECURITY', 34, 46, 'rgba(242,239,230,0.7)');
    drawMicroLabel(ctx, 'JWT · RBAC · OAUTH', LW * 0.5, LH - 36, 'rgba(242,239,230,0.88)', 'center');
  },

  // 10: Node.js & Systems — Swiss Dot Matrix
  nodeSystems(ctx) {
    ctx.fillStyle = '#e9e5da';
    ctx.fillRect(0, 0, LW, LH);

    drawMicroLabel(ctx, 'NODE.JS · API', 28, 38, 'rgba(16,16,20,0.58)');
    drawMicroLabel(ctx, '01—16', LW - 28, LH - 24, 'rgba(16,16,20,0.58)', 'right');
    drawMicroLabel(ctx, 'ASYNC RUNTIME', 28, LH - 24, 'rgba(16,16,20,0.58)');

    const cols = [LW * 0.17, LW * 0.39, LW * 0.61, LW * 0.83];
    const rows = [LH * 0.24, LH * 0.42, LH * 0.60, LH * 0.78];
    const kinds = [
      ['circle', 'ring', 'circle', 'pill'],
      ['pill', 'circle', 'pill', 'circle'],
      ['circle', 'ring', 'circle', 'ring'],
      ['pill', 'circle', 'pill', 'circle'],
    ];

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const cx = cols[c];
        const cy = rows[r];
        const t = kinds[r][c];
        ctx.fillStyle = '#0f0f12';
        if (t === 'circle') {
          ctx.beginPath();
          ctx.arc(cx, cy, 25, 0, Math.PI * 2);
          ctx.fill();
        } else if (t === 'ring') {
          ctx.beginPath();
          ctx.arc(cx, cy, 26, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#e9e5da';
          ctx.beginPath();
          ctx.arc(cx, cy, 11, 0, Math.PI * 2);
          ctx.fill();
        } else {
          roundRect(ctx, cx - 35, cy - 15, 70, 30, 15);
          ctx.fill();
        }
      }
    }
  },

  // 11: FlowStock Case Study — Electric Cobalt Concentric Rings
  flowstock(ctx) {
    ctx.fillStyle = '#0038ff';
    ctx.fillRect(0, 0, LW, LH);

    const cx = LW * 0.56;
    const cy = LH * 0.46;
    [225, 178, 134, 90, 48].forEach((r, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? '#ffffff' : '#0038ff';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#0038ff';
    ctx.fillRect(0, LH - 78, LW, 78);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 34px "Archivo Variable", "Inter Variable", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('FLOWSTOCK', 28, LH - 34);
    drawMicroLabel(ctx, 'ERP · CLICK TO OPEN', LW - 28, LH - 36, 'rgba(255,255,255,0.88)', 'right');
  },

  // 12: Clean Architecture — Deep Crimson / Burnt Amber
  cleanCode(ctx) {
    const bg = ctx.createLinearGradient(0, 0, LW, LH);
    bg.addColorStop(0, '#160402');
    bg.addColorStop(0.5, '#7c1a0a');
    bg.addColorStop(1, '#1a0402');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, LW, LH);

    const glow = ctx.createRadialGradient(LW * 0.5, LH * 0.48, 16, LW * 0.5, LH * 0.48, 195);
    glow.addColorStop(0, 'rgba(255, 136, 56, 0.58)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, LW, LH);

    ctx.fillStyle = '#ffe5cf';
    ctx.font = '700 136px "Geist Mono Variable", "Geist Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('</>', LW * 0.5, LH * 0.48);

    ctx.textBaseline = 'alphabetic';
    drawMicroLabel(ctx, 'CLEAN ARCHITECTURE', LW * 0.5, LH - 36, 'rgba(255,229,207,0.84)', 'center');
  },

  // 13: Real-Time & Webhooks — Pale Stone + Kinetic Bars
  webhooks(ctx) {
    ctx.fillStyle = '#d8d6d0';
    ctx.fillRect(0, 0, LW, LH);

    const m = 22;
    roundRect(ctx, m, m, LW - m * 2, LH - m * 2, 16);
    ctx.fillStyle = '#efece4';
    ctx.fill();

    drawMicroLabel(ctx, 'SYNC · EVENTS · QUEUES', m + 22, m + 30, 'rgba(16,16,20,0.58)');

    ctx.strokeStyle = '#101014';
    ctx.lineWidth = 22;
    roundRect(ctx, 84, 126, 118, 170, 54);
    ctx.stroke();

    ctx.fillStyle = '#101014';
    ctx.fillRect(256, 118, 178, 36);
    ctx.fillRect(256, 192, 152, 34);
    ctx.fillRect(256, 266, 178, 36);

    ctx.strokeStyle = 'rgba(16,16,20,0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(m + 22, LH - m - 42);
    ctx.lineTo(LW - m - 22, LH - m - 42);
    ctx.stroke();
    drawMicroLabel(ctx, 'HMAC WEBHOOKS · IDEMPOTENCY', m + 22, LH - m - 18, 'rgba(16,16,20,0.68)');
  },

  // 14: Design Systems — Deep Slate
  designSystems(ctx) {
    ctx.fillStyle = '#0c1224';
    ctx.fillRect(0, 0, LW, LH);

    drawMicroLabel(ctx, 'TOKENS · TAILWIND', 34, 46, 'rgba(255,255,255,0.64)');

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 132px "Archivo Variable", "Inter Variable", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('UI', 32, 238);

    ctx.fillStyle = '#2d81ff';
    ctx.font = '700 62px "Archivo Variable", "Inter Variable", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('SYS', LW - 34, 238);

    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(34, 276, LW - 68, 2);

    drawMicroLabel(ctx, 'DESIGN SYSTEMS · DARK MODE', 34, LH - 38, 'rgba(200,218,255,0.82)');
  },

  // 15: Ship & Deploy — Vermilion Swiss Arrow
  shipDeploy(ctx) {
    ctx.fillStyle = '#ea3814';
    ctx.fillRect(0, 0, LW, LH);

    drawMicroLabel(ctx, 'CI / CD · VERCEL · DOCKER', 34, 46, 'rgba(255,255,255,0.86)');

    ctx.fillStyle = '#f7f5ef';
    ctx.fillRect(LW * 0.5 - 24, 134, 48, 184);
    ctx.beginPath();
    ctx.moveTo(LW * 0.5, 92);
    ctx.lineTo(LW * 0.5 + 90, 182);
    ctx.lineTo(LW * 0.5 - 90, 182);
    ctx.closePath();
    ctx.fill();

    drawMicroLabel(ctx, 'BUILD · TEST · SHIP', LW * 0.5, LH - 34, '#ffffff', 'center');
  },

  // 16: Open to Work 2027 — Obsidian + Cobalt Dot
  openToWork(ctx) {
    ctx.fillStyle = '#0d0d11';
    ctx.fillRect(0, 0, LW, LH);

    drawMicroLabel(ctx, 'AVAILABLE', 34, 46, 'rgba(242,241,238,0.62)');

    ctx.fillStyle = '#2d81ff';
    ctx.beginPath();
    ctx.arc(LW - 42, 41, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 132px "Archivo Variable", "Inter Variable", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('2027', 30, 248);

    ctx.strokeStyle = 'rgba(242,241,238,0.2)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(34, LH - 74);
    ctx.lineTo(LW - 34, LH - 74);
    ctx.stroke();

    drawMicroLabel(ctx, 'INTERNSHIPS · FREELANCE', 34, LH - 40, 'rgba(242,241,238,0.82)');
    drawMicroLabel(ctx, 'CONTACT →', LW - 34, LH - 40, '#74aaff', 'right');
  },
};

export const SERVICE_TUNNEL_ITEMS = [
  { id: 'api-design', indexLabel: '01', projectName: 'API Design', label: 'REST & OpenAPI', category: 'Service', targetHash: '#contact', painter: PAINTERS.apiDesign },
  { id: 'full-stack', indexLabel: '02', projectName: 'Full-Stack Apps', label: 'End-to-End Builds', category: 'Service', targetHash: '#projects', painter: PAINTERS.fullStack },
  { id: 'ui-ux', indexLabel: '03', projectName: 'UI / UX Design', label: 'Wireframes & Flows', category: 'Service', targetHash: '#contact', painter: PAINTERS.uiUx },
  { id: 'system-design', indexLabel: '04', projectName: 'System Design', label: 'Architecture & Scale', category: 'Service', targetHash: '#projects', painter: PAINTERS.systemDesign },
  { id: 'fastapi', indexLabel: '05', projectName: 'FastAPI', label: 'Async Python APIs', category: 'Stack', targetHash: '#skills', painter: PAINTERS.fastApi },
  { id: 'ux-research', indexLabel: '06', projectName: 'UX & Prototyping', label: 'Flows & Accessibility', category: 'Service', targetHash: '#contact', painter: PAINTERS.uxResearch },
  { id: 'postgres', indexLabel: '07', projectName: 'PostgreSQL', label: 'Database Design', category: 'Service', targetHash: '#skills', painter: PAINTERS.postgres },
  { id: 'monve-card', indexLabel: '08', projectName: 'MONVE', label: 'E-Commerce Case Study', category: 'Project', projectSlug: 'monve', painter: PAINTERS.monve },
  { id: 'auth-rbac', indexLabel: '09', projectName: 'Auth & Security', label: 'JWT · RBAC · Cookies', category: 'Service', targetHash: '#contact', painter: PAINTERS.authSecurity },
  { id: 'node-systems', indexLabel: '10', projectName: 'Node.js APIs', label: 'Backend Services', category: 'Service', targetHash: '#skills', painter: PAINTERS.nodeSystems },
  { id: 'flowstock-card', indexLabel: '11', projectName: 'FlowStock', label: 'Inventory ERP Case Study', category: 'Project', projectSlug: 'flowstock', painter: PAINTERS.flowstock },
  { id: 'clean-code', indexLabel: '12', projectName: 'Clean Architecture', label: 'Maintainable Code', category: 'Service', targetHash: '#projects', painter: PAINTERS.cleanCode },
  { id: 'webhooks', indexLabel: '13', projectName: 'Webhooks & Sync', label: 'Idempotent Pipelines', category: 'Service', targetHash: '#contact', painter: PAINTERS.webhooks },
  { id: 'design-systems', indexLabel: '14', projectName: 'Design Systems', label: 'Tokens & Dark Mode', category: 'Service', targetHash: '#skills', painter: PAINTERS.designSystems },
  { id: 'ship-deploy', indexLabel: '15', projectName: 'Build & Deploy', label: 'CI/CD · Vercel · Docker', category: 'Service', targetHash: '#contact', painter: PAINTERS.shipDeploy },
  { id: 'open-to-work', indexLabel: '16', projectName: 'Open to Work', label: '2027 Internships', category: 'Hire', targetHash: '#contact', painter: PAINTERS.openToWork },
];

export function renderPosterCanvas(painter) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.save();
  ctx.scale(1, 512 / LH);
  painter(ctx);
  ctx.restore();
  return c;
}
