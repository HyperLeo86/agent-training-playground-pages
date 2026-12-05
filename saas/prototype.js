const examplePoints = Array.from({ length: 230 }, (_, index) => {
  const x = ((Math.sin(index * 32.91) + Math.sin(index * 1.77)) / 2) * 4.6;
  const y = Math.abs(x) * .48 + (1 + Math.cos(index * 9.477)) * ((index % 19) / 10);
  return [x, y];
});

const plotState = {
  points: examplePoints, dataset: "内置虚拟数据", width: 680, height: 400, font: 14,
  threshold: 1, palette: "teal", saved: null, renders: 0,
};
const colors = { teal: ["#16836d", "#397ac0"], ember: ["#b34f3b", "#8266aa"], dusk: ["#7760a0", "#c18d46"] };
const demoParams = { "差异分析": "校正阈值", "样本质检": "过滤标记", "火山图输出": "画布主题" };

const prototypeState = {
  sample: { names: ["S-01", "S-02", "S-03"], plans: [] },
  project: { requests: [] },
  workflow: { nodes: ["样本质检", "差异分析"], saved: "" },
};

function plotSvg() {
  const { width, height, font, threshold, palette, points } = plotState;
  const [negative, positive] = colors[palette];
  const pad = { left: 67, right: 20, top: 35, bottom: 52 };
  const limitX = Math.max(5, Math.ceil(Math.max(...points.map(([x]) => Math.abs(x)))));
  const limitY = Math.max(6, Math.ceil(Math.max(...points.map(([, y]) => y))));
  const x = (value) => pad.left + (value + limitX) / (limitX * 2) * (width - pad.left - pad.right);
  const y = (value) => height - pad.bottom - value / limitY * (height - pad.top - pad.bottom);
  return `<svg xmlns="http://www.w3.org/2000/svg" id="volcano-plot" role="img" aria-label="教学数据示例火山图"
    width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="system-ui, sans-serif" font-size="${font}" fill="#233846">
    <rect width="${width}" height="${height}" fill="#fff"/>
    <text x="${width / 2}" y="23" text-anchor="middle" font-weight="650">Volcano plot</text>
    ${Array.from({ length: 5 }, (_, index) => limitY * index / 4).map((tick) => `<g>
      <path d="M${pad.left} ${y(tick)}H${width - pad.right}" stroke="#e2e9ee"/>
      <text x="${pad.left - 9}" y="${y(tick) + 4}" text-anchor="end">${Number(tick.toFixed(1))}</text></g>`).join("")}
    ${[-threshold, threshold].map((tick) => `<line x1="${x(tick)}" y1="${pad.top}" x2="${x(tick)}" y2="${y(0)}" stroke="#91a3ae" stroke-dasharray="4 4"/>`).join("")}
    <path d="M${pad.left} ${pad.top}V${y(0)}H${width - pad.right}" fill="none" stroke="#899ba6"/>
    ${[-limitX, -limitX / 2, 0, limitX / 2, limitX].map((tick) => `<text x="${x(tick)}" y="${y(0) + 21}" text-anchor="middle">${tick}</text>`).join("")}
    ${points.map(([px, py]) => `<circle cx="${x(px).toFixed(1)}" cy="${y(py).toFixed(1)}" r="3.15" fill="${py < 1.3 || Math.abs(px) < threshold ? "#a2b0b8" : px < 0 ? negative : positive}" opacity=".75"/>`).join("")}
    <text x="${width / 2}" y="${height - 10}" text-anchor="middle">log₂ fold change</text>
    <text transform="translate(18,${height / 2}) rotate(-90)" text-anchor="middle">−log₁₀ p-value</text>
    </svg>`;
}

function optionList(items) {
  return items.map((item) => `<option>${escapeHtml(item)}</option>`).join("");
}

function rangeControl(label, name, value, min, max, step = 1) {
  return `<label>${label} <output data-value-for="${name}">${value}</output>
    <input type="range" name="${name}" value="${value}" min="${min}" max="${max}" step="${step}"></label>`;
}

function accessFields() {
  return `<label>角色<select name="role">${optionList(roles)}</select></label>
    <label>目标归属<select name="target"><option value="own">归属本人</option><option value="other">归属他人</option></select></label>
    <label>操作<select name="operation"><option value="view">查看客户</option><option value="edit">修改客户</option></select></label>
    <label class="check-control"><input type="checkbox" name="authenticated" checked>认证有效</label>
    <label class="check-control"><input type="checkbox" name="grant">目标已显式授权（候选）</label>`;
}

function accessRead(form, mod) {
  const scope = mod.permissions[form.elements.operation.value === "view" ? 0 : 1][roles.indexOf(form.elements.role.value) + 1];
  return (key) => {
    if (key === "authenticated") return form.elements.authenticated.checked ? "yes" : "no";
    if (scope === "pending") return "unknown";
    if (key === "function") return scope === "no" ? "no" : "yes";
    return scope === "all" || (scope === "own" && (form.elements.target.value === "own" || form.elements.grant.checked)) ? "yes" : "no";
  };
}

function prototypeMarkup(mod) {
  switch (mod.slug) {
    case "render": return `
      <div class="plot-lab">
        <form class="plot-controls fields" aria-label="火山图参数">
          <label>输入文件 <small>CSV，列名 log2FoldChange,pValue，最大 250 KB</small><input name="file" type="file" accept=".csv,text/csv"></label>
          ${rangeControl("画布宽度", "width", plotState.width, 460, 1000, 20)}
          ${rangeControl("画布高度", "height", plotState.height, 280, 650, 10)}
          ${rangeControl("字体大小", "font", plotState.font, 11, 22)}
          ${rangeControl("|log₂ FC| 突出阈值", "threshold", plotState.threshold, 0, 4, .25)}
          <label>颜色主题<select name="palette"><option value="teal">海松</option><option value="ember">赤陶</option><option value="dusk">暮光</option></select></label>
          <label>导出格式<select name="format"><option>SVG</option><option>PNG</option><option disabled>PDF · 目标格式</option></select></label>
          <div class="actions"><button type="button" class="primary linked-highlight" data-demo="redraw" data-action-id="${identifiers.action(mod)}">重绘</button>
            <button type="button" data-demo="save-plot">保存</button><button type="button" data-demo="download">下载</button></div>
        </form>
        <div class="plot-view">
          <div class="plot-meta"><strong>火山图预览</strong><small data-dataset>${escapeHtml(plotState.dataset)}</small></div>
          <div id="plot-output">${plotSvg()}</div>
          <div class="plot-meta"><small>当前示例支持 SVG 与 PNG。导入数据仅在当前页面会话处理。</small>
          ${plotState.saved ? '<button type="button" data-demo="restore-plot">恢复已保存图形</button>' : ""}</div>
          <p class="live-note" data-demo-result role="status">调整参数会更新浏览器中的图形。重绘按钮演示操作触发，真实队列行为请参见时序图。</p>
        </div>
      </div>`;
    case "sample": return `<form class="demo-form fields" data-demo-form="sample">
      <label>新增样本<input name="sample" maxlength="50" placeholder="例如 S-04"></label><div><button type="button" data-demo="add-sample">添加样本</button></div>
      <label>分析方案名称<input name="plan" maxlength="80" value="处理组差异分析" required></label>
      ${["cohortA","cohortB"].map((key, index) => `<label>队列 ${index ? "B" : "A"} <small>可多选</small><select name="${key}" size="3" multiple>${optionList(prototypeState.sample.names)}</select></label>`).join("")}
      <div class="actions wide"><button class="primary" type="submit">保存方案与比较项</button></div>
      <p class="live-note wide" data-demo-result role="status">${prototypeState.sample.plans.map(escapeHtml).join("<br>") || "选择两个队列后保存，这是项目内的概念原型。"}</p>
      </form>`;
    case "access": return `<form class="demo-form fields" data-demo-form="access">${accessFields()}<p class="live-note wide" data-demo-result role="status"></p></form>`;
    case "project": return `<form class="demo-form fields" data-demo-form="project">
      <label>项目名称<input name="name" required maxlength="80" value="第二批样本分析"></label>
      <label>购买项 / 流程<select name="purchase"><option value="confirmed">示例购买项 · 差异分析</option><option value="unknown">购买待核对 · PCA</option></select></label>
      <label>导入样本清单 <small>每行一个样本编号</small><input type="file" name="samples" accept=".csv,.txt"></label>
      <label>分析参数 · 调整阈值<input name="threshold" type="number" min="0.001" max="1" step=".001" value=".05" required></label>
      <label class="check-control"><input type="checkbox" name="permit" checked>项目授权已核对</label>
      <div><button type="submit" class="primary">提交候选申请</button></div>
      <p class="live-note wide" data-demo-result role="status">${prototypeState.project.requests.map(escapeHtml).join("<br>") || "请导入样本清单。提交该原型只记录申请，不启动分析实例。"}</p></form>`;
    case "workflow": return `<form class="demo-form fields" data-demo-form="workflow">
      <label>流程名称<input name="name" required maxlength="80" value="基础差异分析"></label>
      <label>可用原子节点<select name="node">${optionList(Object.keys(demoParams))}</select></label>
      <div class="wide"><button type="button" data-demo="add-node">添加节点</button><ol class="workflow-nodes" data-workflow-list></ol></div>
      <label>参数类型<select name="type">${optionList(["文本","数字","单选","多选","布尔值","项目对象","条件二级参数","复合条件"] )}</select></label>
      <div data-param-control></div>
      <div class="actions wide"><button class="primary" type="submit">保存流程定义</button></div>
      <p class="live-note wide" data-demo-result role="status">${escapeHtml(prototypeState.workflow.saved || "只保存已确认的定义。顺序用于编排，示例未配置节点间自动传递。")}</p>
      </form>`;
    case "crm": return `<form class="demo-form fields" data-demo-form="crm">
      <label>合同状态<select name="status">${optionList(["待审核", "已审批"] )}</select></label>
      <label class="check-control"><input type="checkbox" name="permit" checked>经办人有修改权限</label>
      <label class="check-control"><input type="checkbox" name="party" checked>客户与签约主体一致</label>
      <label>项目历史价（元）<input name="price" type="number" min="0" max="100000000" value="10000" step=".01"></label>
      <label>项目优惠（元）<input name="discount" type="number" min="0" value="500" step=".01"></label>
      <label>合同折扣（%）<input name="rate" type="number" min="0" max="100" value="10" step=".01"></label>
      <label>已通过回款（元）<input name="paid" type="number" min="0" value="6000" step=".01"></label>
      <label>待审核回款（元）<input name="pending" type="number" min="0" value="1000" step=".01"></label>
      <p class="live-note wide" data-demo-result role="status"></p></form>`;
  }
}

function parsePlotInput(text) {
  const lines = text.trim().split(/\r?\n/);
  const names = (lines.shift() || "").replace(/^\uFEFF/, "").split(",").map((part) => part.trim());
  const xIndex = names.indexOf("log2FoldChange");
  const pIndex = names.indexOf("pValue");
  if (xIndex < 0 || pIndex < 0 || !lines.length || lines.length > 2500) {
    throw new Error("需要 1–2500 行数据以及 log2FoldChange、pValue 两列。");
  }
  return lines.map((line, index) => {
    const cells = line.split(",").map((part) => part.trim());
    const x = Number(cells[xIndex]);
    const p = Number(cells[pIndex]);
    if (!cells[xIndex] || !Number.isFinite(x) || Math.abs(x) > 1000 || !(p > 0 && p <= 1)) {
      throw new Error(`数据行 ${index + 1} 无效。需要有限的 fold change，pValue 在 (0, 1]。`);
    }
    return [x, -Math.log10(p)];
  });
}

function downloadBlob(blob, filename) {
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}

async function exportPlot(format) {
  const { width, height } = plotState;
  const svg = new Blob([plotSvg()], { type: "image/svg+xml;charset=utf-8" });
  if (format === "SVG") {
    downloadBlob(svg, "scale-volcano.svg");
    return;
  }
  const url = URL.createObjectURL(svg);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d").drawImage(image, 0, 0);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("浏览器未能生成 PNG。");
    downloadBlob(blob, "scale-volcano.png");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function mountPlot(host) {
  const form = host.querySelector(".plot-controls");
  const result = host.querySelector("[data-demo-result]");
  const refresh = () => {
    host.querySelector("#plot-output").innerHTML = plotSvg();
    host.querySelector("[data-dataset]").textContent = plotState.dataset;
    for (const key of ["width", "height", "font", "threshold"]) {
      form.elements[key].value = plotState[key];
      host.querySelector(`[data-value-for="${key}"]`).value = plotState[key];
    }
    form.elements.palette.value = plotState.palette;
  };
  refresh();

  form.addEventListener("input", (event) => {
    const { name, value } = event.target;
    if (name === "palette") plotState.palette = value;
    else if (["width", "height", "font", "threshold"].includes(name)) plotState[name] = Number(value);
    else return;
    refresh();
  });
  let fileRequest = 0;
  form.elements.file.addEventListener("change", async (event) => {
    const file = event.target.files[0];
    const request = ++fileRequest;
    if (!file) return;
    try {
      if (file.size > 250_000) throw new Error("文件超过 250 KB。");
      const points = parsePlotInput(await file.text());
      if (request !== fileRequest || !host.isConnected) return;
      Object.assign(plotState, { points, dataset: file.name });
      refresh();
      result.textContent = `已解析 ${points.length} 个数据点，可调整参数后重绘。`;
    } catch (error) {
      if (request === fileRequest) result.textContent = error.message;
    }
  });

  host.addEventListener("click", async (event) => {
    const command = event.target.closest("[data-demo]")?.dataset.demo;
    if (command === "redraw") {
      plotState.renders += 1;
      refresh();
      result.textContent = `重绘完成 · 当前样本 ${plotState.points.length} 点 · 本次会话第 ${plotState.renders} 次重绘。`;
    } else if (command === "save-plot") {
      const { width, height, font, threshold, palette, points, dataset } = plotState;
      plotState.saved = { width, height, font, threshold, palette, points, dataset };
      if (!host.querySelector('[data-demo="restore-plot"]')) {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.demo = "restore-plot";
        button.textContent = "恢复已保存图形";
        result.before(button);
      }
      result.textContent = "图形与参数已保存到本次页面会话。";
    } else if (command === "restore-plot" && plotState.saved) {
      Object.assign(plotState, plotState.saved);
      refresh();
      result.textContent = "已恢复保存的图形。";
    } else if (command === "download") {
      try {
        const format = form.elements.format.value;
        await exportPlot(format);
        result.textContent = `已生成 ${format} 文件。`;
      } catch (error) {
        result.textContent = `导出失败：${error.message}`;
      }
    }
  });
}

const paramControls = {
  "文本": '<label>参数值<input name="parameter" value="Treatment"></label>',
  "数字": '<label>参数值<input name="parameter" type="number" min="0" step=".001" value=".05" required></label>',
  "单选": '<label>统计方式<select name="parameter"><option>Wilcoxon</option><option>t-test</option></select></label>',
  "多选": '<label>输出内容<select name="parameter" multiple size="3"><option selected>火山图</option><option>PCA</option><option>热图</option></select></label>',
  "布尔值": '<label class="check-control"><input name="parameter" type="checkbox" value="启用过滤" checked>启用过滤</label>',
  "项目对象": '<label>选择项目对象<select name="parameter"><option>项目样本集</option><option>比较项 A / B</option></select></label>',
  "条件二级参数": '<label>校正方式<select name="parameter"><option>无校正</option><option>FDR</option></select></label><label data-conditional hidden>FDR 阈值<input name="subparameter" value="0.05" type="number" min="0" max="1" step=".01"></label>',
  "复合条件": '<label>匹配方式<select name="parameter"><option>全部条件</option><option>任一条件</option></select></label><label>子项一<input name="subparameter" value="项目成员"></label><label>子项二<input name="subparameter" value="有有效购买项"></label>',
};

function mountPrototype(mod, host) {
  if (mod.slug === "render") {
    mountPlot(host);
    return;
  }
  const form = host.querySelector("form");
  const result = host.querySelector("[data-demo-result]");
  const state = prototypeState[mod.slug];

  if (mod.slug === "access") {
    form.elements.role.value = "销售";
    const update = () => {
      const outcome = decisionResult(mod, accessRead(form, mod));
      result.textContent = `${outcome.status} · ${outcome.rows.filter((row) => row.outcome !== "yes").map((row) => row.remedy).join("；") || "角色与目标数据范围均通过"}`;
    };
    form.addEventListener("change", update);
    update();
  } else if (mod.slug === "sample") {
    form.querySelector('[data-demo="add-sample"]').onclick = () => {
      const name = form.elements.sample.value.trim();
      if (!name || state.names.includes(name)) {
        result.textContent = "请输入一个尚未存在的项目样本名称。";
        return;
      }
      state.names.push(name);
      for (const select of [form.elements.cohortA, form.elements.cohortB]) select.add(new Option(name));
      form.elements.sample.value = "";
      result.textContent = `已添加 ${name}，请为比较项选择队列。`;
    };
    form.onsubmit = (event) => {
      event.preventDefault();
      const cohort = (key) => Array.from(form.elements[key].selectedOptions, (option) => option.value);
      const a = cohort("cohortA");
      const b = cohort("cohortB");
      const values = { samples: state.names.length > 0, complete: a.length && b.length, references: true, permit: true };
      const decision = decisionResult(mod, (key) => values[key] ? "yes" : "no");
      if (!form.elements.plan.value.trim() || decision.status !== "允许") {
        result.textContent = "请命名方案并为比较项两侧各选择至少一个样本。";
        return;
      }
      state.plans.push(`${form.elements.plan.value.trim()} · A [${a.join("、")}] / B [${b.join("、")}]`);
      result.textContent = `已保存 ${state.plans.at(-1)}。${a.some((name) => b.includes(name)) ? "当前包含队列重叠，是否允许仍待审核。" : ""}`;
    };
  } else if (mod.slug === "project") {
    let sampleCount = 0;
    let checkingFile = 0;
    form.elements.samples.addEventListener("change", async () => {
      const request = ++checkingFile;
      const file = form.elements.samples.files[0];
      sampleCount = 0;
      if (!file) return;
      result.textContent = "正在检查样本清单…";
      try {
        if (file.size > 100_000) throw new Error("样本清单超过 100 KB。");
        const names = (await file.text()).split(/\r?\n/).map((name) => name.trim()).filter(Boolean);
        if (names[0]?.toLowerCase() === "sample_id") names.shift();
        if (request !== checkingFile) return;
        if (!names.length || names.some((name) => !/^[a-zA-Z0-9_.-]{1,50}$/.test(name))) {
          throw new Error("用一行一个有效编号的格式，例如 S-01。");
        }
        sampleCount = new Set(names).size;
        result.textContent = `已读取 ${sampleCount} 个样本编号，归属为示例前置条件。`;
      } catch (error) {
        if (request === checkingFile) result.textContent = error.message;
      }
    });
    form.onsubmit = (event) => {
      event.preventDefault();
      const values = {
        permit: form.elements.permit.checked ? "yes" : "no",
        purchase: form.elements.purchase.value === "confirmed" ? "yes" : "unknown",
        samples: sampleCount ? "yes" : "no",
        params: form.elements.name.value.trim() && form.elements.threshold.validity.valid ? "yes" : "no",
      };
      const decision = decisionResult(mod, (key) => values[key]);
      if (decision.status !== "允许") {
        result.textContent = `${decision.status} · ${decision.rows.filter((row) => row.outcome !== "yes").map((row) => row.remedy).join("；")}`;
        return;
      }
      state.requests.push(`${form.elements.name.value.trim()} · 已提交候选申请 · 分析实例尚未创建`);
      result.textContent = state.requests.at(-1);
    };
  } else if (mod.slug === "workflow") {
    const list = host.querySelector("[data-workflow-list]");
    const param = host.querySelector("[data-param-control]");
    const updateRows = () => {
      list.innerHTML = state.nodes.map((name, index) => `<li><details><summary>${name}</summary>
        <small>参数：${demoParams[name]} · 包含输入、执行、输出、展示、交互和报告定义。</small></details>
        <button type="button" data-move="-1" data-index="${index}" ${index === 0 ? "disabled" : ""} aria-label="上移${name}">↑</button>
        <button type="button" data-move="1" data-index="${index}" ${index === state.nodes.length - 1 ? "disabled" : ""} aria-label="下移${name}">↓</button>
        <button type="button" data-remove="${index}" aria-label="移除${name}">×</button></li>`).join("");
    };
    const updateParam = () => { param.innerHTML = paramControls[form.elements.type.value]; };
    updateRows();
    updateParam();
    form.elements.type.addEventListener("change", updateParam);
    param.addEventListener("change", () => {
      const sub = param.querySelector("[data-conditional]");
      if (sub) sub.hidden = form.elements.parameter.value !== "FDR";
    });
    form.querySelector('[data-demo="add-node"]').onclick = () => { state.nodes.push(form.elements.node.value); updateRows(); };
    list.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.hasAttribute("data-remove")) state.nodes.splice(Number(button.dataset.remove), 1);
      else {
        const index = Number(button.dataset.index);
        const next = index + Number(button.dataset.move);
        [state.nodes[index], state.nodes[next]] = [state.nodes[next], state.nodes[index]];
      }
      updateRows();
    });
    form.onsubmit = (event) => {
      event.preventDefault();
      const outcome = decisionResult(mod, (key) => ({
        nodes: state.nodes.length ? "yes" : "no",
        complete: form.elements.name.value.trim() ? "yes" : "no",
        references: "yes", permit: "yes",
      })[key]);
      if (outcome.status !== "允许") {
        result.textContent = "请输入流程名称并至少添加一个节点。";
        return;
      }
      const data = new FormData(form);
      const paramValues = [...data.getAll("parameter"), ...data.getAll("subparameter")];
      state.saved = `已确认 ${data.get("name")} · ${state.nodes.join(" → ")} · ${data.get("type")}：${paramValues.join(" / ") || "未启用"}`;
      result.textContent = state.saved;
    };
  } else if (mod.slug === "crm") {
    const money = (name) => Math.max(0, Number(form.elements[name].value) || 0);
    const yuan = (amount) => new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 }).format(amount);
    const update = () => {
      const values = {
        permit: form.elements.permit.checked ? "yes" : "no",
        party: form.elements.party.checked ? "yes" : "no",
        approved: form.elements.status.value === "已审批" ? "unknown" : "yes",
      };
      const decision = decisionResult(mod, (key) => values[key]);
      const subtotal = Math.max(0, money("price") - money("discount"));
      const contractTotal = subtotal * (1 - Math.min(100, money("rate")) / 100);
      result.textContent = `${decision.status} · ${decision.rows.filter((row) => row.outcome !== "yes").map((row) => row.remedy).join("；") || "可走候选修改流程"}。项目小计 ¥${yuan(subtotal)}，合同折扣后 ¥${yuan(contractTotal)}；示例已收 ¥${yuan(money("paid"))}，待审核 ¥${yuan(money("pending"))} 单列。待审核入账口径待确认。`;
    };
    form.addEventListener("input", update);
    update();
  }
  if (!form.onsubmit) form.onsubmit = (event) => event.preventDefault();
}
