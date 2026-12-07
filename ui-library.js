const uiThemeGroups = [
  ["AI 与开发者工具", [
    ["codex", "Codex 风格", "白底、细边框和亮蓝色主操作，适合清晰直白的工具界面。"],
    ["claude", "Claude 暖纸", "暖纸色、陶土橙和衬线标题，适合写作、研究与长文阅读。", "https://www.shadcnblocks.com/theme/claude"],
    ["geist", "Geist 黑白", "高对比黑白、细边框与等宽编号，适合部署和开发者控制台。", "https://vercel.com/geist/introduction"],
    ["primer", "Primer 工程", "浅灰底、绿色主按钮和等宽编号，适合代码协作、任务与评审。", "https://primer.style/product/"],
  ]],
  ["现代商业 SaaS", [
    ["linear", "Linear 夜色", "石墨底、低对比边框和淡紫色强调，适合项目管理与高频操作。", "https://linear.app/now/how-we-redesigned-the-linear-ui"],
    ["stripe", "Stripe 靛蓝", "浅蓝紫底、靛蓝主操作和柔和阴影，适合支付、账单与财务 SaaS。", "https://docs.stripe.com/elements/appearance-api"],
    ["radix", "Radix 橄榄绿", "橄榄绿搭配暖灰、圆润控件和浅底选中态，适合内容与协作工作台。", "https://www.radix-ui.com/themes/playground"],
  ]],
  ["企业与运营后台", [
    ["ant", "Ant 企业蓝", "明亮蓝色选中态、紧凑控件和浅蓝表头，适合 CRM 与审批后台。", "https://ant.design/docs/spec/introduce/"],
    ["carbon", "Carbon 数据", "方角、短行距和高对比表头，适合数据平台和运维监控。", "https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines"],
    ["polaris", "Polaris 商家后台", "灰色工作区、圆润白卡片与深色主按钮，适合订单、商品与商家运营。", "https://shopify.dev/docs/api/app-home/latest/web-components"],
  ]],
];

const uiThemes = uiThemeGroups.flatMap(([, themes]) => themes);

const uiReferences = [
  ["接近 Claude 的暖色风格", [
    ["tweakcn · Claude", "奶油白、陶土橙与柔和边框。可在主题编辑器里试配色和圆角。", "https://tweakcn.com/"],
    ["Shadcnblocks · Claude", "可直接查看暖纸色、陶土色、衬线字体和组件状态。", "https://www.shadcnblocks.com/theme/claude"],
    ["Radix Themes · Playground", "可试配沙色灰阶、棕色强调色和圆角，做一套自己的暖色主题。", "https://www.radix-ui.com/themes/playground"],
  ]],
  ["常用 React 组件库", [
    ["shadcn/ui", "视觉简洁，组件源码可定制。适合现代 SaaS 和开发者工具。", "https://ui.shadcn.com/docs/components"],
    ["Ant Design", "表格、表单和筛选控件丰富。适合 CRM 和运营后台。", "https://ant.design/components/overview/"],
    ["Material UI", "成熟的 Material Design 组件体系。适合通用业务系统。", "https://mui.com/material-ui/all-components/"],
    ["Mantine", "表单、日期与应用布局配套。适合中小型 SaaS。", "https://mantine.dev/core/package/"],
    ["Radix Primitives", "无预设视觉样式的交互原语。适合自建一套设计系统。", "https://www.radix-ui.com/primitives/docs/overview/introduction"],
  ]],
];

const uiExampleTabs = [
  ["projects", "项目", "2 个分析项目，1 个已交付。"],
  ["contracts", "合同", "2 份合同，1 份待签署。"],
  ["payments", "回款", "1 笔回款已到账。"],
];

function uiExamples() {
  return `
    <section class="ui-sheet ui-examples" data-ui-theme="codex" aria-labelledby="ui-style-title">
      <header class="ui-sheet-header ui-style-header">
        <div>
          <h3 id="ui-style-title" tabindex="-1"></h3>
          <p id="ui-style-description"></p>
        </div>
        <a class="ui-style-source" hidden>设计参考 <span aria-hidden="true">↗</span></a>
      </header>
      <div class="ui-cards">
        <section class="ui-card" aria-labelledby="ui-button-title">
          <h4 id="ui-button-title">Button <span>· 按钮</span></h4>
          <div class="ui-actions">
            <button class="ui-primary" type="button" data-ui-confirm aria-haspopup="dialog">提交审批</button>
            <button type="button" id="ui-cancel-button">取消</button>
          </div>
          <p class="ui-feedback" role="status"></p>
        </section>
        <section class="ui-card" aria-labelledby="ui-input-title">
          <h4 id="ui-input-title">Input <span>· 输入框</span></h4>
          <input type="text" id="ui-project-name" aria-label="项目名称" placeholder="请输入项目名称" autocomplete="off">
        </section>
        <section class="ui-card" aria-labelledby="ui-select-title">
          <h4 id="ui-select-title">Select <span>· 下拉选择器</span></h4>
          <select id="ui-analysis-type" aria-label="分析类型">
            <option>蛋白质组学</option>
            <option>代谢组学</option>
            <option>转录组学</option>
          </select>
        </section>
        <section class="ui-card" aria-labelledby="ui-tabs-title">
          <h4 id="ui-tabs-title">Tabs <span>· 标签页</span></h4>
          <div class="ui-demo-tabs" role="tablist" aria-label="业务分类">
            ${uiExampleTabs.map(([id, label], index) => `
              <button type="button" role="tab" id="ui-tab-${id}" aria-selected="${index === 0}" aria-controls="ui-panel-${id}" tabindex="${index === 0 ? 0 : -1}">${label}</button>
            `).join("")}
          </div>
          ${uiExampleTabs.map(([id, , summary], index) => `
            <p class="ui-tab-panel" role="tabpanel" id="ui-panel-${id}" aria-labelledby="ui-tab-${id}" tabindex="0" ${index ? "hidden" : ""}>${summary}</p>
          `).join("")}
        </section>
        <section class="ui-card ui-table-card" aria-labelledby="ui-table-title">
          <h4 id="ui-table-title">Table <span>· 数据表格</span></h4>
          <table aria-labelledby="ui-table-title">
            <thead><tr>
              <th scope="col" aria-sort="ascending"><button type="button" id="ui-sort">项目编号 <span aria-hidden="true">↑</span></button></th>
              <th scope="col">分析类型</th><th scope="col">状态</th>
            </tr></thead>
            <tbody>
              <tr><td>SK-001</td><td>蛋白质组学</td><td class="ui-delivered">已交付</td></tr>
              <tr><td>SK-002</td><td>代谢组学</td><td class="ui-processing">分析中</td></tr>
            </tbody>
          </table>
        </section>
        <section class="ui-card" aria-labelledby="ui-dialog-title">
          <h4 id="ui-dialog-title">Dialog <span>· 弹窗</span></h4>
          <p><strong>确认提交？</strong></p>
          <p class="ui-support">提交后进入审核流程。</p>
          <div class="ui-actions"><button type="button" data-ui-confirm aria-haspopup="dialog">打开确认弹窗</button></div>
          <p class="ui-feedback" role="status"></p>
        </section>
        <section class="ui-card" aria-labelledby="ui-progress-title">
          <h4 id="ui-progress-title">Progress <span>· 进度条</span></h4>
          <p class="ui-progress-value" id="ui-progress-value" aria-hidden="true">75%</p>
          <progress id="ui-progress" aria-label="分析结果上传进度" max="100" value="75"></progress>
          <p class="ui-support" id="ui-progress-status" role="status">等待继续上传</p>
          <div class="ui-actions">
            <button type="button" id="ui-start-upload">模拟上传</button>
            <button type="button" id="ui-reset-upload">重置</button>
          </div>
        </section>
      </div>
      <dialog class="ui-dialog" aria-labelledby="ui-modal-title" aria-describedby="ui-modal-description">
        <form method="dialog">
          <h4 id="ui-modal-title">确认提交？</h4>
          <p id="ui-modal-description"></p>
          <div class="ui-actions">
            <button value="cancel" autofocus>取消</button>
            <button value="confirm" class="ui-primary">确认</button>
          </div>
        </form>
      </dialog>
    </section>`;
}

function uiLibraryPage() {
  return `
    <section class="ui-library" aria-labelledby="page-title">
      <header class="page-heading">
        <h2 id="page-title" tabindex="-1">UI 组件库</h2>
        <p>用同一组可操作的组件对比不同风格。切换时保留当前演示状态。</p>
      </header>
      <div class="learning-layout">
        <nav class="dimensions-nav ui-sidebar" aria-label="UI 风格导航">
          ${uiThemeGroups.map(([label, themes]) => `
            <div class="ui-sidebar-group">
              <h3>${label}</h3>
              ${themes.map(([id, name]) => `
                <a href="#ui/${id}" data-ui-link="${id}" data-ui-theme="${id}"><span class="ui-swatch" aria-hidden="true"></span>${name}</a>
              `).join("")}
            </div>
          `).join("")}
          <div class="ui-sidebar-group ui-sidebar-references">
            <a href="#ui/references" data-ui-link="references">参考资源</a>
          </div>
        </nav>
        <div>
          ${uiExamples()}
          <section class="ui-sheet ui-references" aria-labelledby="ui-references-title" hidden>
            <header class="ui-sheet-header"><h3 id="ui-references-title" tabindex="-1">参考资源</h3></header>
            ${uiReferences.map(([title, entries]) => `
              <section class="ui-reference-group">
                <h4>${title}</h4>
                <ul role="list">
                  ${entries.map(([name, description, url]) => `
                    <li><a href="${url}"><strong>${name} <span aria-hidden="true">↗</span></strong><span>${description}</span></a></li>
                  `).join("")}
                </ul>
              </section>
            `).join("")}
          </section>
        </div>
      </div>
    </section>`;
}

function showUiLibrary(container, slug, isNavigation) {
  const entering = !container.querySelector(".ui-library");
  if (entering) {
    container.innerHTML = uiLibraryPage();
    bindUiExamples(container.querySelector(".ui-examples"));
  }

  const examples = container.querySelector(".ui-examples");
  const references = container.querySelector(".ui-references");
  const showReferences = slug === "references";
  const [id, name, description, url] = uiThemes.find(([themeId]) => themeId === slug) || uiThemes[0];

  if (showReferences) {
    const dialog = examples.querySelector("dialog[open]");
    if (dialog) dialog.close("cancel");
  } else {
    examples.dataset.uiTheme = id;
    examples.querySelector("#ui-style-title").textContent = name;
    examples.querySelector("#ui-style-description").textContent = description;
    const source = examples.querySelector(".ui-style-source");
    source.hidden = !url;
    if (url) source.href = url;
    else source.removeAttribute("href");
  }

  examples.hidden = showReferences;
  references.hidden = !showReferences;
  const view = showReferences ? "references" : id;
  for (const link of container.querySelectorAll("[data-ui-link]")) {
    if (link.dataset.uiLink === view) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }

  if (isNavigation && entering) {
    container.querySelector("#page-title").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  } else if (isNavigation) {
    (showReferences ? references : examples).querySelector("h3").focus();
  }
}

function bindUiExamples(panel) {
  const query = (selector) => panel.querySelector(selector);
  const dialog = query("dialog");
  const project = query("#ui-project-name");
  const analysis = query("#ui-analysis-type");
  let feedback;

  for (const trigger of panel.querySelectorAll("[data-ui-confirm]")) {
    trigger.addEventListener("click", () => {
      feedback = trigger.closest(".ui-card").querySelector(".ui-feedback");
      feedback.textContent = "";
      const projectName = project.value.trim() || "示例项目";
      query("#ui-modal-description").textContent = `「${projectName}」的${analysis.value}分析将进入审核流程（演示）。`;
      dialog.returnValue = "";
      dialog.showModal();
    });
  }
  dialog.addEventListener("close", () => {
    feedback.textContent = dialog.returnValue === "confirm" ? "已提交审批（演示）" : "已取消";
  });
  const cancel = query("#ui-cancel-button");
  cancel.addEventListener("click", () => {
    cancel.closest(".ui-card").querySelector(".ui-feedback").textContent = "已取消";
  });

  const tablist = query("[role=tablist]");
  const exampleTabs = Array.from(tablist.querySelectorAll("[role=tab]"));
  function selectTab(active) {
    for (const tab of exampleTabs) {
      const selected = tab === active;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      query(`#${tab.getAttribute("aria-controls")}`).hidden = !selected;
    }
  }
  tablist.addEventListener("click", (event) => {
    const tab = event.target.closest("[role=tab]");
    if (tab) selectTab(tab);
  });
  tablist.addEventListener("keydown", (event) => {
    const index = exampleTabs.indexOf(event.target);
    if (index < 0) return;
    const next = {
      ArrowLeft: (index - 1 + exampleTabs.length) % exampleTabs.length,
      ArrowRight: (index + 1) % exampleTabs.length,
      Home: 0,
      End: exampleTabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectTab(exampleTabs[next]);
    exampleTabs[next].focus();
  });

  const sort = query("#ui-sort");
  const rows = query("tbody");
  sort.addEventListener("click", () => {
    const header = sort.closest("th");
    const descending = header.getAttribute("aria-sort") === "ascending";
    header.setAttribute("aria-sort", descending ? "descending" : "ascending");
    sort.querySelector("span").textContent = descending ? "↓" : "↑";
    rows.append(...Array.from(rows.rows).reverse());
  });

  const progress = query("#ui-progress");
  const progressValue = query("#ui-progress-value");
  const progressStatus = query("#ui-progress-status");
  const start = query("#ui-start-upload");
  let timer;
  function setProgress(value) {
    progress.value = value;
    progressValue.textContent = `${value}%`;
  }
  start.addEventListener("click", () => {
    if (progress.value === progress.max) setProgress(0);
    start.disabled = true;
    progressStatus.textContent = "分析结果上传中";
    timer = window.setInterval(() => {
      setProgress(Math.min(progress.value + 5, progress.max));
      if (progress.value === progress.max) {
        window.clearInterval(timer);
        progressStatus.textContent = "上传完成（演示）";
        start.textContent = "重新上传";
        start.disabled = false;
      }
    }, 140);
  });
  query("#ui-reset-upload").addEventListener("click", () => {
    window.clearInterval(timer);
    setProgress(75);
    progressStatus.textContent = "等待继续上传";
    start.textContent = "模拟上传";
    start.disabled = false;
  });
}
