const sections = [
  ["overview", "方法论总览"], ["system", "系统级建模"], ["modules", "模块级建模"], ["review", "通用审核工具"], ["practice", "实践方法"],
];
const systemIds = ["capabilities", "context", "container", "dependencies", "global-flow", "sequence"];
const workspaceTitle = document.title;
const byId = (id) => document.getElementById(id);
const moduleFor = (slug) => modules.find((mod) => mod.slug === slug);
const getTool = (key) => toolsCatalog.find((tool) => tool[1] === key);
const moduleHash = (mod, view) => `#modules/${mod.slug}/${view}`;
const viewName = (id) => views.find((view) => view[0] === id)?.[1];
const toolHash = (key) => viewName(key) ? `#compare/${key}` : `#${key}`;
const sequenceOwner = (scene) => modules.find((mod) => mod.sequences.includes(scene));
const sectionById = Object.fromEntries(sections);
const systemTitles = Object.fromEntries(systemIds.map((key) => [key, getTool(key)[2]]));
let selectedModule = moduleFor("render");
let selectedView = "prototype";
let selectedScene = "render-redraw";
let selectedEntity = "";
let selectedDependency = "";
let swimlaneMode = false;
let sequenceStep = 0;
let sequenceTimer;
let activeSection;

function systemCard(key, body) {
  const [code, , name, english, question, , , check, difference] = getTool(key);
  return `<article id="${key}" tabindex="-1" class="card system-card">
    <header class="card-heading"><span class="code">${code}</span><div><h3>${name}</h3><p lang="en">${english}</p></div></header>
    <p class="question-line">${question}</p>${body}
    ${reviewBox(difference, check, {
      capabilities: "回到业务范围，补充遗漏能力或合并重复能力，再核对责任方。",
      context: "重画系统边界并给每条外部交互注明数据与责任。",
      container: "检查 API、认证、存储和异步路径各自职责，记录实际部署的待核实项。",
      dependencies: "回到模块接口与归属，确认反向影响范围并补回归用例。",
      "global-flow": "和责任人核对缺失步骤或交接条件，把并行支线单独说明。",
      sequence: "在同一场景的接口、任务状态或分支规则中同步修改，并补异常用例。",
    }[key])}</article>`;
}

function capabilityView() {
  return `<div class="capability-groups">${capabilityGroups.map(([name, color, entries], index) => `
    <div class="capability-group tone-${color}"><h4><span>S${index + 1}</span> ${name}</h4><div class="capability-items">
      ${entries.map(([entry], position) => `<button type="button" data-action="capability" data-value="${index}/${position}" aria-pressed="${index === 0 && position === 0}">${entry}</button>`).join("")}
    </div></div>`).join("")}</div>
    <div class="detail-panel" id="capability-detail" aria-live="polite"></div>
    <p class="subnote">能力表示业务可以实现的结果，多个模块可能共同支持一项能力。</p>`;
}

const capabilityDetails = [
  ["采集、管理项目样本及归属信息","配置统计比较项、样本引用及分析目标","按定义执行专业数据分析","向授权客户展示分析结果","把分析结果整理为可交付报告","基于授权范围提交新的分析申请"],
  ["维护客户归属与档案","记录合同、折扣和签约主体","关联购买项与业务交接","定义当前可售分析产品","登记金额与回款审核","管理开票资料和分摊"],
  ["维护账号、身份及相关档案","限定操作及可访问的数据范围","将业务状态变化通知责任方","管理输入、报告及文件下载","追溯关键操作及其经办人","跟踪排队、运行、成功和失败"],
  ["构建类型化、条件化参数定义","封装可重用的专业执行节点","用节点组合可保存的分析流程","将数据和参数转换为可查看图形","组织报告内容并输出文件","调度分析任务并记录运行结果"],
  ["验证访问者身份","持久化业务实体和任务数据","保存输入、输出及其访问边界","隔离前端提交和后台执行的节奏","监测可用性及分析耗时","支持意外后的恢复和验证"],
];

function showCapability(value) {
  const [groupIndex, index] = value.split("/").map(Number);
  const [name, route] = capabilityGroups[groupIndex][2][index];
  const mod = moduleFor(route);
  for (const button of byId("capabilities").querySelectorAll('[data-action="capability"]')) {
    button.setAttribute("aria-pressed", String(button.dataset.value === value));
  }
  byId("capability-detail").innerHTML = `<strong>${name}</strong><span>${capabilityDetails[groupIndex][index]}</span>
    <a href="${mod ? moduleHash(mod, "prototype") : `#${route}`}">${mod ? mod.name : systemTitles[route] || sectionById[route]}</a>`;
}

function contextView() {
  const people = contextActors.map(([label, caption], index) => ({
    x: 17 + index * 140, y: 15, w: 124, h: 65, label, caption, tone: "blue",
  }));
  const system = { x: 221, y: 151, w: 270, h: 88, label: "Scale 云端 SaaS", caption: "本次建模的系统边界", tone: "blue emphasis" };
  const systems = contextSystems.map(([label, caption], index) => ({
    x: 44 + index * 230, y: 340, w: 172, h: 66, label, caption, tone: "neutral",
  }));
  const lines = people.map((node, index) => {
    const startX = node.x + node.w / 2;
    const endX = 244 + index * 56;
    const middle = 101 + (index % 2) * 16;
    return { points: [[startX, 80], [startX, middle], [endX, middle], [endX, 151]] };
  });
  for (const [index, node] of systems.entries()) {
    const startX = 265 + index * 91;
    const endX = node.x + node.w / 2;
    lines.push({ points: [[startX, 239], [startX, 297], [endX, 297], [endX, 340]],
      label: contextSystems[index][2], labelAt: [(startX + endX) / 2, 286] });
  }
  return `${mapDiagram("context-graph", "角色、Scale 系统边界与外部系统", 718, 425, [...people, system, ...systems], lines)}
    <p class="subnote">上方是使用系统的角色，下方是对接系统。Scale 的业务范围包括生信分析、经营与交付，候选对接按原笔记标注。</p>`;
}

function containerView() {
  const nodes = containers.map(([, label, caption, , tone, x, y, w, h]) => ({ label, caption, tone, x, y, w, h }));
  const lines = containerLinks.map(([, , label, points, labelAt, tone]) => ({ label, points, labelAt, tone }));
  const boundary = '<g class="map-boundary"><rect x="24" y="77" width="646" height="546" rx="14"/><text x="43" y="99">Scale 云端系统边界</text></g>';
  return `${mapDiagram("container-graph", "云端运行单元与本地边界", 703, 760, nodes, lines, boundary)}
    <p class="subnote">Redis、Celery 为计划组件，脚本由 Worker 调用。Docker Compose 是候选部署方式，实际部署与本地回传协议待核实。</p>
    <div class="container-key">${containers.map(([, label, description, status]) => `<div><b>${label}</b><span>${description}</span><small>${status}</small></div>`).join("")}</div>
    <details class="inside-details"><summary>展开通信契约</summary>${edgeList(containerLinks, (id) => containers.find((item) => item[0] === id)[1])}</details>
    <p class="subnote"><a href="https://c4model.com/diagrams/container">C4 Container 的定义</a></p>`;
}

function dependencyView() {
  const nodes = dependencies.map(([id, label, x, y, tone]) => ({ id, label, x, y, w: 150, h: 50, tone }));
  const edges = dependencies.flatMap(([id, , , , , targets]) => targets.map((target) => [id, target, "依赖"]));
  const label = (id) => nodes.find((node) => node.id === id).label;
  const direct = new Set(edges.filter(([from]) => from === selectedDependency).map(([, to]) => to));
  const reverse = new Set(edges.filter(([, to]) => to === selectedDependency).map(([from]) => from));
  const impacted = new Set();
  const pending = selectedDependency ? [selectedDependency] : [];
  while (pending.length) {
    const current = pending.pop();
    for (const [from, to] of edges) {
      if (to !== current || from === selectedDependency || impacted.has(from)) continue;
      impacted.add(from);
      pending.push(from);
    }
  }
  const list = (items) => [...items].map(label).join("、") || "无";
  const selected = selectedDependency && `<div class="detail-panel" aria-live="polite"><strong>${label(selectedDependency)}</strong>
    <span>直接依赖：${list(direct)}</span><span>直接影响：${list(reverse)}</span>
    <span>潜在间接影响：${list([...impacted].filter((id) => !reverse.has(id)))}</span></div>`;
  const connections = edges.map(([from, to]) => {
    const a = nodes.find((node) => node.id === from);
    const b = nodes.find((node) => node.id === to);
    const key = `${from}/${to}`;
    const route = dependencyRoutes[key] || [[a.x + 75, a.y + a.h], [b.x + 75, b.y]];
    const text = {
      "delivery/execution": ["依赖结果", [388, 91]],
      "instance/business": ["项目归属", [221, 274]],
      "instance/workflow": ["流程定义", [486, 274]],
    }[key];
    const emphasis = !selectedDependency ? "" : from === selectedDependency || to === selectedDependency ? "strong" : "muted";
    return { points: route, tone: `${emphasis} ${to === "parameter" && from === "rendering" ? "dashed" : ""}`, label: text?.[0], labelAt: text?.[1] };
  });
  const selectable = nodes.map((node) => ({
    ...node, action: "dependency", key: node.id, selected: node.id === selectedDependency,
    tone: `${node.tone} ${direct.has(node.id) ? "direct" : reverse.has(node.id) ? "dependent" :
      impacted.has(node.id) ? "indirect" : selectedDependency && node.id !== selectedDependency ? "muted" : ""}`,
  }));
  return `<div class="actions"><button type="button" data-action="dependency" data-value="parameter">试查参数定义</button><button type="button" data-action="dependency" data-value="">恢复完整视图</button></div>
    ${mapDiagram("dependency-graph", "箭头由依赖方指向被依赖方", 696, 590, selectable, connections)}
    <p class="dependency-legend"><span class="tone-blue">商务模块</span><span class="tone-teal">核心业务</span><span class="tone-gold">专业引擎</span><span class="tone-purple">认证与权限跨模块适用</span></p>
    ${selected || ""}
    <p class="subnote">高亮显示直接依赖、直接影响和间接影响。潜在影响范围用于复核，实际代码改动仍需查证。</p>
    <details class="inside-details"><summary>展开完整依赖清单</summary>${edgeList(edges, label)}</details>`;
}

function sequenceBody() {
  const scene = sequences[selectedScene];
  const owner = sequenceOwner(selectedScene);
  const step = scene.messages[sequenceStep];
  return `<div class="sequence-controls">
    <label>时序场景<select id="sequence-select">${modules.map((mod) => `<optgroup label="${mod.name}">${mod.sequences.map((key) =>
      `<option value="${key}" ${key === selectedScene ? "selected" : ""}>${sequences[key].title}</option>`).join("")}</optgroup>`).join("")}</select></label>
    <div class="actions">
      <button type="button" data-action="sequence" data-value="prev" ${sequenceStep === 0 ? "disabled" : ""}>上一步</button>
      <button type="button" data-action="sequence" data-value="next" ${sequenceStep + 1 === scene.messages.length ? "disabled" : ""}>下一步</button>
      <button type="button" data-action="sequence" data-value="play">${sequenceTimer ? "暂停" : "播放"}</button>
      <button type="button" data-action="sequence" data-value="restart">重新播放</button>
    </div>
  </div>
  <div class="step-readout" aria-live="polite"><b>${sequenceStep + 1} / ${scene.messages.length}</b><span>${scene.actors[step[0]]} ${step[0] === step[1] ? "·" : `→ ${scene.actors[step[1]]}`} · ${step[2]}</span></div>
  ${sequenceDiagram(scene, sequenceStep)}
  <p class="subnote">实线请求 · 虚线响应 · 点线异步消息 · 框内自处理。播放使用示例消息。</p>
  <p class="notice"><strong>异常分支</strong> · ${scene.exception}</p>
  <a class="text-link" href="${moduleHash(owner, "prototype")}">回到${owner.name}原型</a>`;
}

function showSequence(previousFocus) {
  const target = byId("sequence-content");
  const scroll = target.querySelector(".diagram-scroll")?.scrollLeft || 0;
  const width = target.querySelector("svg.sequence-graph")?.style.width || "";
  target.innerHTML = sequenceBody();
  target.querySelector(".diagram-scroll").scrollLeft = scroll;
  if (width) target.querySelector("svg.sequence-graph").style.width = width;
  if (previousFocus) {
    const button = target.querySelector(`[data-value="${previousFocus}"]:not(:disabled)`);
    (button || target.querySelector('[data-value="play"]')).focus({ preventScroll: true });
  }
}

function stopPlayback() {
  clearInterval(sequenceTimer);
  sequenceTimer = undefined;
}

function sequenceCommand(command) {
  const last = sequences[selectedScene].messages.length - 1;
  if (command === "prev" || command === "next") {
    stopPlayback();
    sequenceStep = Math.max(0, Math.min(last, sequenceStep + (command === "next" ? 1 : -1)));
  } else if (sequenceTimer && command === "play") {
    stopPlayback();
  } else {
    stopPlayback();
    if (command === "restart" || sequenceStep === last) sequenceStep = 0;
    sequenceTimer = setInterval(() => {
      ++sequenceStep;
      if (sequenceStep >= last) stopPlayback();
      showSequence(document.activeElement?.dataset.action === "sequence" ? document.activeElement.dataset.value : "");
    }, 950);
  }
  showSequence(command);
}

function initSystem() {
  byId("system-models").innerHTML = [
    systemCard("capabilities", capabilityView()),
    systemCard("context", contextView()),
    systemCard("container", containerView()),
    systemCard("dependencies", '<div id="dependency-content"></div>'),
    systemCard("global-flow", `${swimlanes(globalFlow, "global-lanes", "全局业务流程泳道", globalFlowBranches)}<p class="notice"><strong>并行商务支线</strong> · 回款与开票按合同条件分别开展。客户重分析反馈至方案配置；具体审批与交接待确认。</p>`),
    systemCard("sequence", '<div id="sequence-content"></div>'),
  ].join("");
  showCapability("0/0");
  byId("dependency-content").innerHTML = dependencyView();
  showSequence();
}

function toolsView() {
  return `<h3>可视化工具目录</h3><p>根据要审核的问题选图，展开条目查看用途、边界及案例入口。</p>
    <div class="tool-index">${toolsCatalog.map(([code, key, label, en, question, situation, example, check, difference, limit]) => `
      <details><summary><span class="code">${code}</span><strong>${label}</strong><small lang="en">${en}</small></summary>
      <div class="tool-detail"><p><b>${question}</b> ${situation}</p>
        <dl><div><dt>Scale 实例</dt><dd>${example}</dd></div><div><dt>人工审核</dt><dd>${check}</dd></div>
        <div><dt>区别</dt><dd>${difference}</dd></div><div><dt>局限</dt><dd>${limit}</dd></div></dl>
        <a class="text-link" href="${toolHash(key)}">查看${viewName(key) ? "同类模型" : "案例"}</a></div>
      </details>`).join("")}</div>`;
}

function tabLinks(items, activeKey, label) {
  return `<nav class="view-tabs" aria-label="${label}">${items.map(([key, href, title]) =>
    `<a href="${href}" ${key === activeKey ? 'aria-current="page"' : ""}>${title}</a>`).join("")}</nav>`;
}

function tracePanel(mod, selected = null) {
  const [kind, key] = selected || [];
  const entity = kind === "entity" && mod.entities.find((item) => item[0] === key);
  const rule = kind === "rule" && mod.rules[Number(key)];
  const title = entity ? entity[1] : rule ? rule[1] : mod.scenario;
  const id = entity ? identifiers.entity(mod, key) : rule ? identifiers.rule(mod, Number(key)) : identifiers.scene(mod);
  const description = entity ? entity[2] : rule ? rule[2] : mod.acceptance;
  return `<h4>场景与关联</h4>
    <div class="trace-title"><span class="code">${id}</span><strong>${title}</strong></div>
    <p>${description}</p>
    <dl>
      <div><dt>业务场景</dt><dd>${mod.name} · ${mod.scenario}</dd></div>
      <div><dt>重点对象</dt><dd>${mod.focus.map((item) => mod.entities.find(([entityKey]) => entityKey === item)[1]).join("、")}</dd></div>
      <div><dt>动作与规则</dt><dd>${mod.action} · <a href="${moduleHash(mod, "decision")}">${mod.decision}</a></dd></div>
      <div><dt>接口示例</dt><dd data-model-id="${identifiers.api(mod)}">${mod.api}</dd></div>
      <div><dt>验收场景</dt><dd data-model-id="${identifiers.test(mod)}">${mod.acceptance}</dd></div>
    </dl>
    <div class="compact-links" aria-label="关联视图">${["prototype","er","flow","state","decision","permissions"].map((view) =>
      `<a href="${moduleHash(mod, view)}" data-model-id="${identifiers.view(mod, view)}">${viewName(view)}</a>`).join("")}</div>
    <div class="compact-links">${mod.sequences.map((scene) => `<a href="#sequence/${scene}">${sequences[scene].title}</a>`).join("")}</div>`;
}

function decisionTable(mod, result = null) {
  const rows = mod.rules.map(([, label, remedy], index) => {
    const row = result?.rows[index];
    const state = row ? { yes: "通过", no: "未通过", unknown: "待确认" }[row.outcome] : "";
    const scope = { yes: "all", no: "no", unknown: "pending" }[row?.outcome];
    return `<tr><th scope="row">${label}</th><td>${remedy}</td>${row ? `<td><span class="matrix-cell ${scope}">${state}</span></td>
      <td><button type="button" data-action="rule" data-value="${index}" data-rule-id="${identifiers.rule(mod, index)}">${identifiers.rule(mod, index)}</button></td>` : ""}</tr>`;
  }).join("");
  return `<div class="table-scroll decision-table" tabindex="0" role="region" aria-label="子决策条件表"><table>
    <thead><tr><th scope="col">判定条件</th><th scope="col">未满足时怎么处理</th>
    ${result ? '<th scope="col">当前结果</th><th scope="col">规则</th>' : ""}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

function decisionMarkup(mod) {
  return `<div id="decision-diagram"></div>
    <p class="diagram-legend"><b>蓝色</b> 最终决策 <b>金色</b> 子决策 <b>椭圆</b> 输入数据</p>
    <div class="decision-simulator">
      <form id="decision-form" class="fields">
        <h4>决策模拟器</h4>
        <p class="subnote">改变输入，观察决策结果和图中的子决策状态。</p>
        <div class="compact-links preset-buttons">${[["pass","成功"],["one","单条件失败"],["many","多条件失败"],["edge","边界"],["reset","恢复默认"]].map(([key, title]) =>
          `<button type="button" data-action="preset" data-value="${key}">${title}</button>`).join("")}</div>
        ${mod.slug === "access" ? accessFields() : mod.rules.map(([key, label]) => `<fieldset class="signal-row"><legend>${label}</legend><div>
          ${[["yes","是"],["no","否"],["unknown","待确认"]].map(([value, name]) =>
            `<label><input type="radio" name="${key}" value="${value}" ${value === "yes" ? "checked" : ""}><span>${name}</span></label>`).join("")}
        </div></fieldset>`).join("")}
      </form>
      <div id="decision-reading"></div>
    </div><p class="subnote"><a href="https://www.omg.org/dmn/">了解 OMG DMN 标准</a> · 图与规则表为教学示例，供设计审核。</p>`;
}

function updateDecision(mod) {
  const form = byId("decision-form");
  const result = decisionResult(mod, mod.slug === "access" ? accessRead(form, mod) : (key) => form.elements[key].value);
  const failed = result.rows.filter((row) => row.outcome !== "yes");
  replaceDiagram(byId("decision-diagram"), () => decisionRequirements(mod, `drd-${mod.slug}`, result));
  byId("decision-reading").innerHTML = `<div class="decision-status ${result.status === "允许" ? "allow" : result.status === "拒绝" ? "deny" : "uncertain"}" role="status">
    <small>最终决策</small><strong>${result.status}</strong><span>${failed.length ? failed.map((row) => row.remedy).join(" · ") : `可以执行「${mod.action}」的教学路径。`}</span>
    </div>${decisionTable(mod, result)}`;
}

function decisionPreset(mod, preset) {
  const form = byId("decision-form");
  form.reset();
  if (mod.slug === "access") {
    form.elements.role.value = preset === "edge" ? "运营" : "销售";
    if (preset === "one" || preset === "many") form.elements.target.value = "other";
    if (preset === "many") form.elements.authenticated.checked = false;
  } else {
    mod.rules.forEach(([key], index) => {
      if (preset === "one" && index === 0 || preset === "many" && index < 2) form.elements[key].value = "no";
      if (preset === "edge" && index === mod.rules.length - 1) form.elements[key].value = "unknown";
    });
  }
  updateDecision(mod);
}

const moduleAdjustments = {
  prototype: "修正表单反馈或操作顺序，同步更新验收步骤。",
  er: "确认概念归属及关系两端最小/最大基数；确认后再映射数据表。",
  flow: "补齐责任人、分支和恢复路径，再对照时序图。",
  state: "增删状态前写清触发条件、终态及恢复动作。",
  decision: "更新同一份规则定义和边界用例，再比对权限与时序。",
  permissions: "分别调整功能与数据范围，补充跨归属及未授权测试。",
};

function moduleViewMarkup(mod, view, comparison = false) {
  if (view === "prototype") return comparison ? `<p>${mod.summary}</p><p><strong>操作场景：</strong>${mod.scenario}</p>` : `<div id="prototype">${prototypeMarkup(mod)}</div>`;
  if (view === "er") return entityDiagram(mod, comparison ? `compare-er-${mod.slug}` : "entity-graph", comparison ? "" : selectedEntity);
  if (view === "flow") return `${comparison ? "" : `<div class="actions flow-switch">
    <button type="button" data-action="flow-mode" data-value="flow" aria-pressed="${!swimlaneMode}">流程图</button>
    <button type="button" data-action="flow-mode" data-value="lanes" aria-pressed="${swimlaneMode}">泳道图</button></div>`}
    ${swimlaneMode && !comparison ? swimlanes(mod.flow, `lanes-${mod.slug}`, `${mod.name} · 泳道图`) : flowDiagram(mod.flow, `flow-${mod.slug}`, mod.scenario)}
    <p class="notice"><b>异常路径</b> · ${mod.exception}</p>`;
  if (view === "state") return stateDiagram(mod);
  if (view === "decision") return comparison ? `${decisionRequirements(mod, `compare-drd-${mod.slug}`)}${decisionTable(mod)}` : decisionMarkup(mod);
  return permissionsTable(mod.permissions, `${mod.name}权限矩阵`);
}

function showModule(mod, view, compare = false) {
  const moduleSwitch = tabLinks([
    ["modules", moduleHash(selectedModule, selectedView), "按业务模块"],
    ["compare", `#compare/${view}`, "按工具类型"],
  ], compare ? "compare" : "modules", "索引方式");
  const tabs = tabLinks(views.map(([key, name]) =>
    [key, compare ? `#compare/${key}` : moduleHash(mod, key), name]), view, "模型视图");

  if (compare) {
    byId("module-browser").innerHTML = `${moduleSwitch}${tabs}
      <div id="module-focus" class="comparison" tabindex="-1">
      ${modules.map((item) => `<article class="card"><h3>${item.name} · ${viewName(view)}</h3>
        ${moduleViewMarkup(item, view, true)}
        <a class="text-link" href="${moduleHash(item, view)}">打开${item.name}的${viewName(view)}</a></article>`).join("")}</div>`;
    return;
  }

  byId("module-browser").innerHTML = `${moduleSwitch}
    <nav class="module-picker" aria-label="业务模块">${modules.map((item) => `
      <a class="tone-${item.tone}" href="${moduleHash(item, view)}" ${item === mod ? 'aria-current="page"' : ""}>
        ${svgIcon(item.icon)}<strong>${item.name}</strong></a>`).join("")}</nav>
    <header class="module-header" data-module-id="${identifiers.module(mod)}">
      <div><h3>${mod.name}</h3><p>${mod.summary}</p></div><span class="status-chip">${mod.status}</span>
    </header>
    <div class="scene-band" data-scenario-id="${identifiers.scene(mod)}"><strong>当前场景</strong><span>${mod.scenario}</span><a href="#sequence/${mod.sequences[mod.slug === "render" ? 1 : 0]}">查看相关时序图</a></div>
    ${tabs}
    <div class="module-grid">
      <article class="card model-content" id="module-focus" tabindex="-1" data-view-id="${identifiers.view(mod, view)}">
        <header class="card-heading"><div><h3>${viewName(view)}</h3><p lang="en">${views.find((item) => item[0] === view)[2]}</p></div></header>
        <div id="view-content">${moduleViewMarkup(mod, view)}</div>
        ${reviewBox(`${mod.scenario}中的${viewName(view)}。`, mod.review, moduleAdjustments[view])}
        <p class="subnote">${mod.pending}</p>
      </article>
      <aside class="card trace-panel" aria-label="关联面板" id="trace-panel">${tracePanel(mod)}</aside>
    </div>`;

  if (view === "prototype") mountPrototype(mod, byId("prototype"));
  if (view === "decision") {
    const form = byId("decision-form");
    form.addEventListener("submit", (event) => event.preventDefault());
    form.addEventListener("change", () => updateDecision(mod));
    decisionPreset(mod, "reset");
  }
}

function reviewTools() {
  return `<article class="card"><h3>跨模块权限矩阵</h3>
    <p>统一看功能权限和数据范围。待确认项需要业务负责人裁决。</p>
    ${permissionsTable(modules.flatMap((mod) => mod.permissions.map(([action, ...values]) => [`${mod.name} · ${action}`, ...values])), "跨模块权限矩阵")}
    ${reviewBox("各角色执行操作的授权范围。","逐项检查归属和跨客户隔离。","把裁决同步到接口鉴权和验收用例。")}</article>
    <article class="card"><h3>从规则追到一次业务操作</h3>
    ${processFlow([["场景","客户发起重绘"],["规则","归属与参数合法"],["对象","渲染任务 + 参数快照"],["接口","创建任务并返回 ID"],["验收","拒绝越权与未就绪输入"]])}
    <div class="compact-links">
      <a href="#modules/render/decision">检查重绘规则</a><a href="#modules/render/er">查看任务和快照</a><a href="#sequence/render-redraw">对照重绘时序</a><a href="#dependencies">定位潜在变更范围</a>
    </div><p class="notice"><strong>变更示例</strong> · 如果新增取消规则，先核对已有任务状态及可取消时机，再更新决策、权限、时序、异常分支与验收。</p></article>`;
}

function practiceView() {
  return `<article class="card"><h3>从系统理解到验收</h3>
    ${processFlow([["范围","系统认知与模块选择"],["设计","走查交互原型"],["数据","检查对象、归属与关系"],["行为","审核流程与状态"],["约束","审核决策及权限"],["契约","定义消息、接口与异常"],["交付","实现、验收并回看模型"]])}
    <p class="notice">发现缺失或冲突时，回到对应视图修订，带同一个场景 ID 重新走查。现场记录「事实 / 假设 / 待确认」、审批人和通过条件。</p>
    <dl class="practice-checks">
      <div><dt>审核前</dt><dd>锁定业务场景和评审责任人。列清数据、业务边界与现有约束。</dd></div>
      <div><dt>审核中</dt><dd>分别验证成功、权限拒绝、条件不足、超时和重复提交。</dd></div>
      <div><dt>审核后</dt><dd>记录规则编号、关联模型与验收证据。实现发生变更时回写笔记。</dd></div>
    </dl></article>`;
}

function initNavigation() {
  const links = sections.map(([key, title]) => `<a href="#${key}" data-nav="${key}">${title}</a>`).join("");
  byId("side-nav").innerHTML = links;
  byId("mobile-nav").innerHTML = links;
  const observation = new IntersectionObserver((entries) => {
    const visible = entries.find((entry) => entry.isIntersecting);
    if (visible && visible.target.id !== activeSection) highlightNavigation(visible.target.id, sectionById[visible.target.id]);
  }, { rootMargin: "-19% 0px -65% 0px" });
  for (const [id] of sections) observation.observe(byId(id));
}

function highlightNavigation(section, label) {
  activeSection = section;
  byId("location-label").textContent = label;
  for (const link of document.querySelectorAll("[data-nav]")) {
    if (link.dataset.nav === section) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

let moduleRoute = "";
function routeFromHash(scroll = true) {
  const [root, id, view, mode] = location.hash.slice(1).split("/");
  let section = sectionById[root] ? root : "overview";
  let title = sectionById[section];
  let target = byId(section);
  if (root === "modules" || root === "compare") {
    section = "modules";
    const compares = root === "compare";
    const mod = moduleFor(id) || selectedModule;
    const activeView = compares ? (viewName(id) ? id : "er") : (viewName(view) ? view : "prototype");
    const lanes = !compares && activeView === "flow" && mode === "lanes";
    const nextRoute = `${root}/${mod.slug}/${activeView}${lanes ? "/lanes" : ""}`;
    if (moduleRoute !== nextRoute) {
      selectedEntity = "";
      swimlaneMode = lanes;
      if (!compares) {
        selectedModule = mod;
        selectedView = activeView;
      }
      showModule(mod, activeView, compares);
      moduleRoute = nextRoute;
    }
    title = compares ? `工具比较 · ${viewName(activeView)}` : `${mod.name} · ${lanes ? "泳道图" : viewName(activeView)}`;
    target = byId(id ? "module-focus" : "modules");
  } else if (systemIds.includes(root)) {
    section = "system";
    title = systemTitles[root];
    target = byId(root);
    if (root === "sequence" && sequences[id] && selectedScene !== id) {
      stopPlayback();
      selectedScene = id;
      sequenceStep = 0;
      showSequence();
    }
  }
  if (root !== "sequence" && sequenceTimer) {
    stopPlayback();
    showSequence();
  }
  highlightNavigation(section, title);
  document.title = root && root !== "overview" ? `${title} · ${workspaceTitle}` : workspaceTitle;
  if (scroll && root) {
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start" });
  }
}

function replaceDiagram(container, view, selected, value) {
  const before = container.querySelector(".diagram-scroll");
  const offset = before?.scrollLeft || 0;
  const width = before?.querySelector("svg").style.width;
  container.innerHTML = view();
  const after = container.querySelector(".diagram-scroll");
  if (after && before) {
    if (width) after.querySelector("svg").style.width = width;
    after.scrollLeft = offset;
  }
  if (selected && value) container.querySelector(`[data-action="${selected}"][data-value="${value}"]`)?.focus({ preventScroll: true });
}

function handleAction(element) {
  const { action, value } = element.dataset;
  if (action === "capability") showCapability(value);
  else if (action === "dependency") {
    selectedDependency = value;
    replaceDiagram(byId("dependency-content"), dependencyView, "dependency", value);
    if (!value) byId("dependency-content").querySelector('[data-value=""]').focus({ preventScroll: true });
  } else if (action === "entity") {
    selectedEntity = value;
    replaceDiagram(byId("view-content"), () => entityDiagram(selectedModule, "entity-graph", selectedEntity), "entity", value);
    byId("trace-panel").innerHTML = tracePanel(selectedModule, ["entity", value]);
  } else if (action === "rule") {
    byId("trace-panel").innerHTML = tracePanel(selectedModule, ["rule", value]);
  } else if (action === "sequence") sequenceCommand(value);
  else if (action === "preset") decisionPreset(selectedModule, value);
  else if (action === "flow-mode") {
    location.hash = `${moduleHash(selectedModule, "flow")}${value === "lanes" ? "/lanes" : ""}`;
  }
}

document.addEventListener("click", (event) => {
  const zoom = event.target.closest("[data-zoom]");
  if (zoom) {
    const svg = byId(zoom.dataset.target).querySelector("svg");
    const natural = Number(svg.getAttribute("width"));
    const current = Number.parseFloat(svg.style.width) || natural;
    svg.style.width = `${Math.max(natural * .65, Math.min(natural * 2, current + Number(zoom.dataset.zoom) * natural * .2))}px`;
    return;
  }
  const action = event.target.closest("[data-action]");
  if (action) handleAction(action);
  if (event.target.closest(".mobile-nav a")) document.querySelector(".mobile-nav").open = false;
});

document.addEventListener("keydown", (event) => {
  if (!["Enter", " "].includes(event.key) || !event.target.matches("g[data-action]")) return;
  event.preventDefault();
  handleAction(event.target);
});

document.addEventListener("change", (event) => {
  if (event.target.id !== "sequence-select") return;
  location.hash = `sequence/${event.target.value}`;
});

initNavigation();
byId("tool-catalog").innerHTML = toolsView();
initSystem();
byId("review-tools").innerHTML = reviewTools();
byId("practice-workflow").innerHTML = practiceView();
showModule(selectedModule, selectedView);
routeFromHash(Boolean(location.hash));
window.addEventListener("hashchange", () => routeFromHash());
