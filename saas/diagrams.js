function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function svgIcon(name) {
  return `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
}

function reviewBox(expression, check, adjustment) {
  return `<details class="audit"><summary>人工审核</summary>
    <dl><div><dt>表达了什么</dt><dd>${expression}</dd></div>
    <div><dt>重点检查什么</dt><dd>${check}</dd></div>
    <div><dt>发现问题后改哪里</dt><dd>${adjustment}</dd></div></dl></details>`;
}

function scrollDiagram(id, label, svg, zoom = true) {
  return `<figure class="diagram">
    <figcaption><strong>${label}</strong>${zoom ? `
    <div class="zoom-controls" aria-label="调整图形尺寸">
      <button type="button" data-zoom="-1" data-target="${id}" aria-label="缩小${label}">−</button>
      <button type="button" data-zoom="1" data-target="${id}" aria-label="放大${label}">＋</button>
    </div>` : ""}</figcaption>
    <div class="diagram-scroll" id="${id}" tabindex="0" role="region" aria-label="${label}，可横向滚动">${svg}</div>
  </figure>`;
}

function diagramGraph(id, title, nodes, edges, options = {}) {
  const colGap = 170;
  const rowGap = 112;
  const nodeWidth = 138;
  const nodeHeight = 55;
  const width = Math.max(...nodes.map((node) => node.x)) * colGap + nodeWidth + 40;
  const height = Math.max(...nodes.map((node) => node.y)) * rowGap + nodeHeight + 44;
  const byId = Object.fromEntries(nodes.map((node) => [node.id, node]));
  const points = (node) => [node.x * colGap + 20, node.y * rowGap + 20];

  const paths = edges.map(([from, to, label]) => {
    const a = byId[from];
    const b = byId[to];
    const [ax, ay] = points(a);
    const [bx, by] = points(b);
    let path;
    if (a.x === b.x) {
      const down = ay < by;
      path = `M ${ax + nodeWidth / 2} ${ay + (down ? nodeHeight : 0)} L ${bx + nodeWidth / 2} ${by + (down ? -5 : nodeHeight + 5)}`;
    } else {
      const right = ax < bx;
      const start = ax + (right ? nodeWidth : 0);
      const end = bx + (right ? -5 : nodeWidth + 5);
      const middle = (start + end) / 2;
      path = `M ${start} ${ay + nodeHeight / 2} C ${middle} ${ay + nodeHeight / 2}, ${middle} ${by + nodeHeight / 2}, ${end} ${by + nodeHeight / 2}`;
    }
    const tone = options.edgeTone?.(from, to) || "";
    return `<path class="graph-edge ${tone}" d="${path}" marker-end="url(#arrow-${id})"><title>${escapeHtml(`${a.label} → ${b.label}${label ? ` · ${label}` : ""}`)}</title></path>`;
  }).join("");

  const diagramNodes = nodes.map((node) => {
    const [x, y] = points(node);
    const action = options.action ? `role="button" tabindex="0" data-action="${options.action}" data-value="${node.id}" aria-label="${escapeHtml(node.label)}" aria-pressed="${options.selected === node.id}"` : "";
    return `<g class="graph-node ${node.tone || ""} ${options.nodeTone?.(node.id) || ""}" transform="translate(${x} ${y})" ${action}>
      <rect width="${nodeWidth}" height="${nodeHeight}" rx="8"/>
      <text x="${nodeWidth / 2}" y="${node.caption ? 23 : 33}">${escapeHtml(node.label)}</text>
      ${node.caption ? `<text class="graph-caption" x="${nodeWidth / 2}" y="42">${escapeHtml(node.caption)}</text>` : ""}
    </g>`;
  }).join("");

  return scrollDiagram(id, title, `<svg class="graph" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-label="${title}">
    <defs><marker id="arrow-${id}" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z"/></marker></defs>
    ${options.boundary || ""}${paths}${diagramNodes}</svg>`);
}

function edgeList(edges, label) {
  return `<ul class="edge-list">${edges.map(([from, to, relation]) =>
    `<li><span>${escapeHtml(label(from))}</span><span class="edge-relation">${escapeHtml(relation || "→")}</span><span>${escapeHtml(label(to))}</span></li>`
  ).join("")}</ul>`;
}

function entityDiagram(mod, id, selected = "") {
  const columns = mod.entities.length > 6 ? 3 : Math.min(3, mod.entities.length);
  const entityLabel = (key) => mod.entities.find((entity) => entity[0] === key)[1];
  const nodes = mod.entities.map(([key, name], index) => ({
    id: key, label: name, x: index % columns, y: Math.floor(index / columns),
    tone: mod.focus.includes(key) ? "focus-node" : "",
  }));
  return `${diagramGraph(id, "概念实体与关系", nodes, mod.relations, {
    action: id === "entity-graph" ? "entity" : undefined, selected,
    nodeTone: (key) => key === selected ? "selected" : "",
  })}
    <p class="subnote">箭头表达图中的读取方向。基数以关系清单为准，M:N 通常在落库时拆为关联表。</p>
    <details class="inside-details"><summary>关系清单 · 基数</summary>${edgeList(mod.relations, entityLabel)}</details>
    <details class="inside-details"><summary>展开概念属性</summary><dl class="entity-attributes">
    ${mod.entities.map(([key, name, attrs]) => `<div data-entity-id="${identifiers.entity(mod, key)}" class="${mod.focus.includes(key) ? "linked-highlight" : ""}"><dt>${name}</dt><dd>${attrs}</dd></div>`).join("")}</dl></details>`;
}

function processFlow(steps, highlight = "") {
  return `<ol class="process-steps">${steps.map(([actor, label], index) => `
    <li class="${label.includes(highlight) && highlight ? "linked-highlight" : ""}"><span class="step-order">${index + 1}</span><div><b>${label}</b><small>${actor}</small></div></li>`
  ).join("")}</ol>`;
}

function swimlanes(steps, title) {
  const lanes = [...new Set(steps.map(([actor]) => actor))];
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="${title}"><table class="swimlane">
    <thead><tr><th scope="col">步骤</th>${lanes.map((lane) => `<th scope="col">${lane}</th>`).join("")}</tr></thead>
    <tbody>${steps.map(([actor, action], index) => `<tr><th scope="row">${index + 1}</th>${lanes.map((lane) =>
      `<td>${actor === lane ? `<span class="lane-action">${action}</span>` : ""}</td>`).join("")}</tr>`).join("")}</tbody>
  </table></div>`;
}

function stateDiagram(mod) {
  return mod.states ? `<ul class="transition-list">${mod.states.map(([from, event, to]) => `
    <li class="${from === "未创建" ? "state-entry linked-highlight" : ""}"><b class="state-node">${from}</b><span class="transition-event">${event}<span aria-hidden="true">⟶</span></span>
    <b class="state-node ${to === "失败" || to === "已退回" ? "failure" : ""}">${to}</b></li>`).join("")}</ul>` :
    `<p class="notice"><strong>不适用</strong> · ${mod.stateNote}</p>`;
}

function permissionsTable(rows, label) {
  return `<p class="scope-legend">${Object.entries(scopeNames).map(([key, name]) => `<span class="scope ${key}">${name}</span>`).join(" ")}</p>
  <div class="table-scroll" tabindex="0" role="region" aria-label="${label}"><table><thead><tr><th scope="col">操作</th>
  ${roles.map((role) => `<th scope="col">${role}</th>`).join("")}</tr></thead>
  <tbody>${rows.map(([action, ...scopes]) => `<tr><th scope="row">${action}</th>
    ${scopes.map((scope) => `<td><span class="scope ${scope}">${scopeNames[scope]}</span></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}

function sequenceDiagram(scene, active) {
  const spacing = 148;
  const width = scene.actors.length * spacing + 30;
  const height = scene.messages.length * 41 + 84;
  const x = (index) => 89 + index * spacing;
  const svg = `<svg class="sequence-graph" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-label="${scene.title}">
    <defs><marker id="sequence-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z"/></marker></defs>
    ${scene.actors.map((actor, index) => `<g class="sequence-actor"><rect x="${x(index) - 59}" y="12" width="118" height="36" rx="6"/>
      <text x="${x(index)}" y="35">${actor}</text><line x1="${x(index)}" y1="48" x2="${x(index)}" y2="${height - 12}"/></g>`).join("")}
    ${scene.messages.map(([from, to, label, kind], index) => {
      const y = 83 + index * 41;
      const chosen = active === index ? "current" : "";
      if (from === to) {
        const textX = Math.min(width - 234, Math.max(4, x(from) - 117));
        return `<g class="message self ${chosen}"><rect x="${textX}" y="${y - 22}" width="234" height="27" rx="5"/>
          <text x="${textX + 117}" y="${y - 4}">${index + 1}. ${label}</text></g>`;
      }
      const end = x(to) + (from < to ? -5 : 5);
      return `<g class="message ${kind || "request"} ${chosen}"><line x1="${x(from)}" y1="${y}" x2="${end}" y2="${y}" marker-end="url(#sequence-arrow)"/>
        <text x="${(x(from) + x(to)) / 2}" y="${y - 8}">${index + 1}. ${label}</text></g>`;
    }).join("")}</svg>`;
  return scrollDiagram("sequence-diagram", "消息与生命线", svg);
}
