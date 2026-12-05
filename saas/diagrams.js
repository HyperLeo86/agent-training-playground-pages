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
  const colGap = options.cardinalities ? 213 : 170;
  const rowGap = 112;
  const nodeWidth = 138;
  const nodeHeight = 55;
  const width = Math.max(...nodes.map((node) => node.x)) * colGap + nodeWidth + 40;
  const height = Math.max(...nodes.map((node) => node.y)) * rowGap + nodeHeight + 44;
  const byId = Object.fromEntries(nodes.map((node) => [node.id, node]));
  const points = (node) => [node.x * colGap + 20, node.y * rowGap + 20];

  const ports = edges.map(([from, to]) => {
    const a = byId[from];
    const b = byId[to];
    if (a.x === b.x) return a.y < b.y ? ["bottom", "top"] : ["top", "bottom"];
    return a.x < b.x ? ["right", "left"] : ["left", "right"];
  });
  const portPosition = (index, end) => {
    const node = byId[edges[index][end]];
    const side = ports[index][end];
    const [x, y] = points(node);
    const vertical = side === "top" || side === "bottom";
    const siblings = options.cardinalities ? edges.flatMap((edge, position) => (
      (edge[0] === node.id && ports[position][0] === side) ||
      (edge[1] === node.id && ports[position][1] === side) ? [position] : []
    )) : [index];
    const offset = (siblings.indexOf(index) - (siblings.length - 1) / 2) * 19;
    return vertical
      ? { x: x + nodeWidth / 2 + offset, y: y + (side === "bottom" ? nodeHeight : 0), dx: 0, dy: side === "bottom" ? 1 : -1 }
      : { x: x + (side === "right" ? nodeWidth : 0), y: y + nodeHeight / 2 + offset, dx: side === "right" ? 1 : -1, dy: 0 };
  };

  const paths = edges.map(([from, to, label], index) => {
    const a = portPosition(index, 0);
    const b = portPosition(index, 1);
    const lead = options.cardinalities ? 16 : 0;
    const ax = a.x + a.dx * lead;
    const bx = b.x + b.dx * (options.cardinalities ? lead : 5);
    const by = b.y + b.dy * (options.cardinalities ? 0 : 5);
    const middle = (ax + bx) / 2;
    const path = a.dx === 0
      ? `M ${a.x} ${a.y} L ${b.x} ${by}`
      : `M ${a.x} ${a.y} H ${ax} C ${middle} ${a.y}, ${middle} ${b.y}, ${bx} ${b.y} H ${b.x + (options.cardinalities ? 0 : b.dx * 5)}`;
    const tone = options.edgeTone?.(from, to) || "";
    const description = `${byId[from].label} ${options.cardinalities ? "—" : "→"} ${byId[to].label}${label ? ` · ${label}` : ""}`;
    if (!options.cardinalities) {
      return `<path class="graph-edge ${tone}" d="${path}" marker-end="url(#arrow-${id})"><title>${escapeHtml(description)}</title></path>`;
    }
    const [left, right] = label.split(":");
    const endpoint = (port, value) => {
      const x = port.x + (port.dx ? port.dx * (value.length > 1 ? 21 : 13) : 8);
      const y = port.y + (port.dy ? port.dy * 16 + 4 : -7);
      return `<text class="er-cardinality" x="${x}" y="${y}" text-anchor="${port.dy ? "start" : "middle"}">${escapeHtml(value)}</text>`;
    };
    return `<g class="er-relationship" data-cardinality="${escapeHtml(label)}" aria-label="${escapeHtml(description)}">
      <title>${escapeHtml(description)}</title><path class="graph-edge" d="${path}"/>
      ${endpoint(a, left)}${endpoint(b, right)}
    </g>`;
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
  const entityLabel = (key) => mod.entities.find((entity) => entity[0] === key)[1];
  const nodes = mod.erLayout.flatMap((row, y) => row.flatMap((key, x) => key ? [{
    id: key, label: entityLabel(key), x, y, tone: mod.focus.includes(key) ? "focus-node" : "",
  }] : []));
  return `${diagramGraph(id, "概念实体与关系", nodes, mod.relations, {
    action: id === "entity-graph" ? "entity" : undefined, selected, cardinalities: true,
    nodeTone: (key) => key === selected ? "selected" : "",
  })}
    <p class="diagram-legend"><b>1:N</b> 一对多 <b>1:1</b> 一对一 <b>M:N</b> 多对多 <b>0..1</b> 可无或一条 <b>0..N</b> 可无或多条</p>
    <p class="subnote">沿连线两端读取各实体的基数。概念属性和关系清单在图下展开。</p>
    <details class="inside-details"><summary>关系清单 · 基数</summary>${edgeList(mod.relations, entityLabel)}</details>
    <details class="inside-details"><summary>展开概念属性</summary><dl class="entity-attributes">
    ${mod.entities.map(([key, name, attrs]) => `<div data-entity-id="${identifiers.entity(mod, key)}" class="${mod.focus.includes(key) ? "linked-highlight" : ""}"><dt>${name}</dt><dd>${attrs}</dd></div>`).join("")}</dl></details>`;
}

function processFlow(steps) {
  return `<ol class="process-steps">${steps.map(([actor, label], index) => `
    <li><span class="step-order">${index + 1}</span><div><b>${label}</b><small>${actor}</small></div></li>`
  ).join("")}</ol>`;
}

function flowDiagram(steps, id, title) {
  const width = 374;
  const column = 92;
  const branchColumn = 286;
  const span = 160;
  const decisionSpan = 168;
  const gap = 97;
  const yAt = (index) => 24 + index * gap;
  const marker = `flow-arrow-${id}`;
  const nodes = ["开始", ...steps.map(([, label]) => label), "结束"];

  const caption = (label, x, y, actor) => {
    const text = label.length > 11 ? [label.slice(0, 11), label.slice(11)] : [label];
    return `<text x="${x}" y="${y - (text.length === 2 ? 12 : actor ? 4 : 0)}" dominant-baseline="middle">
      ${text.map((line, index) => `<tspan x="${x}" dy="${index ? 15 : 0}">${escapeHtml(line)}</tspan>`).join("")}
    </text>${actor ? `<text class="flow-actor" x="${x}" y="${y + (text.length === 2 ? 22 : 14)}">${escapeHtml(actor)}</text>` : ""}`;
  };
  const renderNode = (label, x, y, actor, kind) => {
    const shape = kind === "decision"
      ? `<polygon points="${x},${y - 35} ${x + decisionSpan / 2},${y} ${x},${y + 35} ${x - decisionSpan / 2},${y}"/>`
      : `<rect x="${x - (kind === "terminal" ? 38 : span / 2)}" y="${y - (kind === "terminal" ? 16 : 24)}"
        width="${kind === "terminal" ? 76 : span}" height="${kind === "terminal" ? 32 : 48}" rx="${kind === "terminal" ? 16 : 5}"/>`;
    return `<g class="flow-node ${kind}">${shape}${caption(label, x, y, actor)}</g>`;
  };
  const path = (d, kind) => `<path class="flow-edge ${kind}" d="${d}" marker-end="url(#${marker})"/>`;
  const branchText = (label, x, y) => `<text class="branch-label" x="${x}" y="${y}">${label}</text>`;
  const toSvg = nodes.map((label, index) => {
    const y = yAt(index);
    if (index === 0 || index === nodes.length - 1) return renderNode(label, column, y, "", "terminal");
    const [actor, , alternative] = steps[index - 1];
    const kind = alternative ? "decision" : "action";
    return renderNode(label, column, y, actor, kind) +
      (alternative ? renderNode(alternative.label, branchColumn, y, "", "exception") : "");
  }).join("");
  const edges = nodes.slice(0, -1).map((_, index) => {
    const y = yAt(index);
    const alternative = steps[index - 1]?.[2];
    const next = steps[index]?.[2];
    const startY = y + (index === 0 ? 16 : alternative ? 35 : 24);
    const endY = yAt(index + 1) - (index + 1 === nodes.length - 1 ? 16 : next ? 35 : 24) - 4;
    let result = path(`M ${column} ${startY} V ${endY}`, alternative ? "accepted" : "forward");
    if (!alternative) return result;
    result += branchText("是", column + 12, startY + 16);
    result += path(`M ${column + decisionSpan / 2} ${y} H ${branchColumn - span / 2 - 4}`, "rejected");
    result += branchText("否", column + decisionSpan / 2 + 6, y - 8);
    if (alternative.returnTo !== undefined) {
      const end = yAt(alternative.returnTo + 1);
      const channel = width - 3;
      result += path(`M ${branchColumn + span / 2} ${y} H ${channel} V ${end} H ${column + span / 2 + 4}`, "return");
      result += branchText("修改后重试", branchColumn - 22, end - 8);
    }
    return result;
  }).join("");
  const height = yAt(nodes.length - 1) + 23;
  const svg = `<svg class="flow-graph" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-label="${escapeHtml(title)}">
    <defs><marker id="${marker}" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z"/></marker></defs>
    ${edges}${toSvg}</svg>`;
  return `${scrollDiagram(id, title, svg)}
    <p class="diagram-legend"><b>矩形</b> 操作 <b>菱形</b> 决策 <b>虚线</b> 返回修改</p>
    <details class="inside-details"><summary>流程文字说明</summary><ol class="flow-transcript">
      ${steps.map(([actor, label, alternative]) => `<li><b>${escapeHtml(label)}</b> · ${escapeHtml(actor)}
        ${alternative ? `<div>是 → 进入下一步<br>否 → ${escapeHtml(alternative.label)}${alternative.returnTo === undefined ? "" :
          `，再回到「${escapeHtml(steps[alternative.returnTo][1])}」`}。</div>` : ""}
      </li>`).join("")}
    </ol></details>`;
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
