function architectureCatalog() {
  return `
    <section aria-labelledby="page-title">
      <header class="page-heading architecture-heading">
        <div>
          <h2 id="page-title" tabindex="-1">${architectureTitle}</h2>
          <p>用「从签约到项目交付」的同一案例，学习如何描述、设计和运行软件系统。</p>
        </div>
        <span class="architecture-count">${architectureGroups.length} 个主题 · ${architectureGroups.flatMap((group) => group.topics).length} 篇笔记</span>
      </header>
      <div class="architecture-grid">
        ${architectureGroups.map((group, index) => `
          <section class="architecture-group" aria-labelledby="architecture-group-${index}">
            <header class="group-heading">
              <span class="tile ${group.color}">${icon(group.icon)}</span>
              <h3 id="architecture-group-${index}">${group.title}</h3>
            </header>
            <ol role="list">
              ${group.topics.map((topic) => `
                <li>
                  <a class="architecture-row" href="#architecture/${topic.slug}">
                    <span><strong>${topic.title}</strong><small>${topic.summary}</small></span>
                    <span class="row-affordance">${icon("chevron-right")}</span>
                  </a>
                </li>
              `).join("")}
            </ol>
          </section>
        `).join("")}
      </div>
    </section>`;
}

function architecturePage(topic, group) {
  return `
    <article class="architecture-note" aria-labelledby="page-title">
      <a class="back-link" href="#architecture">${icon("chevron-left")} ${architectureTitle}</a>
      <header class="topic-heading">
        <span class="tile tile-large ${group.color}">${icon(group.icon)}</span>
        <div>
          <p class="note-category">${group.title}</p>
          <h2 id="page-title" tabindex="-1">${topic.title}</h2>
          <p>${topic.summary}</p>
        </div>
      </header>
      <div class="note-content">
        <div class="note-intro">
          <section><h3>怎么理解</h3><p>${topic.concept}</p></section>
          <section><h3>什么时候用</h3><p>${topic.usage}</p></section>
        </div>
        <section>
          <h3>案例 · 从签约到项目交付</h3>
          <p>${topic.example}</p>
          ${topic.diagram ? architectureDiagrams[topic.diagram]() : ""}
        </section>
        <section class="note-check"><h3>自检</h3><p>${topic.check}</p></section>
      </div>
      <nav class="related-notes" aria-label="相关笔记与资料">
        <h3>接着读</h3>
        <ul>
          ${topic.related.map(relatedNoteLink).join("")}
          ${topic.source ? `<li><a href="${topic.source[1]}">${icon("book-open")}${topic.source[0]}</a></li>` : ""}
        </ul>
      </nav>
    </article>`;
}

function relatedNoteLink(slug) {
  if (slug.startsWith("tech/")) {
    const technology = technologies.find((item) => item.slug === slug.slice(5));
    return `<li><a href="#${slug}">${icon(technology.icon)}${technology.name}</a></li>`;
  }

  const topic = architectureGroups.flatMap((group) => group.topics).find((item) => item.slug === slug);
  return `<li><a href="#architecture/${slug}">${icon("book-open")}${topic.title}</a></li>`;
}

function diagram(title, body, caption, scrolls = false) {
  return `
    <figure class="note-diagram">
      <figcaption>
        <strong>${title}</strong><span>${caption}</span>
        ${scrolls ? '<span class="diagram-scroll-hint">小屏可横向滑动查看完整图示。</span>' : ""}
      </figcaption>
      ${scrolls ? `<div class="diagram-scroll" role="region" aria-label="${title}" tabindex="0">${body}</div>` : body}
    </figure>`;
}

function diagramFlow(nodes) {
  return `
    <ol class="diagram-flow" role="list">
      ${nodes.map((node, index) => `
        <li>
          ${index ? '<span class="diagram-arrow" aria-hidden="true"></span>' : ""}
          <span class="diagram-node">${node}</span>
        </li>
      `).join("")}
    </ol>`;
}

const architectureDiagrams = {
  states: () => diagram(
    "项目状态转换 · 主路径",
    diagramFlow(["待启动", "进行中", "待验收", "已交付"]),
    "验收被拒绝时，从「待验收」回到「进行中」。",
  ),
  system: () => diagram(
    "交付系统 · 主要组件与依赖",
    `
      ${diagramFlow(["浏览器 · React", "HTTPS 网关", "业务 API · FastAPI"])}
      <ul class="system-dependencies" aria-label="业务 API 的依赖">
        <li><strong>认证服务</strong><span>公布验签信息，API 用于验证访问令牌</span></li>
        <li><strong>PostgreSQL</strong><span>API 查询和更新合同与项目</span></li>
        <li><strong>任务队列与 Worker</strong><span>API 发布任务，Celery Worker 生成报告</span></li>
      </ul>`,
    "先读请求入口，再看业务 API 跨出的三条依赖。",
  ),
  c4: () => {
    const views = [
      ["C1", "System Context · 系统上下文", "角色与相邻系统", ["销售、交付人员", "交付系统", "外部身份服务、通知服务"]],
      ["C2", "Container · 容器", "应用与数据存储", ["React Web", "FastAPI 应用", "PostgreSQL、队列与 Worker"]],
      ["C3", "Component · 组件", "展开 FastAPI 容器", ["HTTP 路由", "项目应用服务", "仓储端口与数据库适配器"]],
      ["C4", "Code · 代码", "展开项目创建服务", ["CreateProject.execute()", "Contract.is_active()", "ProjectRepository.save()"]],
    ];
    return diagram(
      "C4 模型 · 四个观察尺度",
      `<div class="c4-views">
        ${views.map(([level, title, focus, nodes], index) => `
          <details name="c4-level" ${index === 0 ? "open" : ""}>
            <summary><span class="c4-level">${level}</span><strong>${title}</strong></summary>
            <div><p>${focus}</p>${diagramFlow(nodes)}</div>
          </details>
        `).join("")}
      </div>`,
      "选择一个尺度，查看这一层关心的对象。",
    );
  },
  layers: () => diagram(
    "项目创建 · 逻辑分层",
    `<ol class="diagram-layers" role="list">
      <li><strong>表示层</strong><span>React 表单与交互</span></li>
      <li><strong>接口层</strong><span>FastAPI 路由、参数解析、身份入口</span></li>
      <li><strong>应用层</strong><span>创建项目用例，协调合同读取、规则检查与保存</span></li>
      <li><strong>领域层</strong><span>合同有效性、项目创建约束</span></li>
      <li><strong>基础设施适配器</strong><span>实现业务所需的仓储端口，访问 PostgreSQL</span></li>
    </ol>`,
    "调用从表示层进入应用。领域规则独立于存储，适配器依赖并实现内层定义的接口。",
  ),
  er: () => diagram(
    "客户、合同与项目 · 概念 ER 图",
    `<div class="er-map">
      <strong class="diagram-node" style="grid-area:1 / 3">销售人员</strong>
      <span class="er-edge vertical" style="grid-area:2 / 3" aria-label="销售人员与客户，一对多">1:N</span>
      <strong class="diagram-node" style="grid-area:3 / 3">客户</strong>
      <span class="er-edge horizontal" style="grid-area:3 / 4" aria-label="客户与开票信息，一对多">1:N</span>
      <strong class="diagram-node" style="grid-area:3 / 5">开票信息</strong>
      <span class="er-edge vertical" style="grid-area:4 / 3" aria-label="客户与合同，一对多">1:N</span>
      <strong class="diagram-node" style="grid-area:5 / 1">回款</strong>
      <span class="er-edge horizontal" style="grid-area:5 / 2" aria-label="回款与合同，多对多">M:N</span>
      <strong class="diagram-node" style="grid-area:5 / 3">合同</strong>
      <span class="er-edge horizontal" style="grid-area:5 / 4" aria-label="合同与发票，多对多">M:N</span>
      <strong class="diagram-node" style="grid-area:5 / 5">发票</strong>
      <span class="er-edge vertical" style="grid-area:6 / 3" aria-label="合同与项目，一对多">1:N</span>
      <strong class="diagram-node" style="grid-area:7 / 3">项目</strong>
      <span class="er-edge horizontal" style="grid-area:7 / 4" aria-label="项目与运行实例，一对多">1:N</span>
      <strong class="diagram-node" style="grid-area:7 / 5">运行实例</strong>
    </div>`,
    "1:N 表示一对多，M:N 表示多对多。落库前再确认每端的最小数量与外键约束。",
    true,
  ),
  sequence: () => {
    const actors = ["React", "Auth", "FastAPI", "PostgreSQL"];
    const messages = [
      [1, 2, "① 登录请求", "request"],
      [2, 1, "② 返回访问令牌", "reply"],
      [1, 3, "③ 携带令牌请求项目", "request"],
      [3, 3, "④ 验证令牌和业务权限", "action"],
      [3, 4, "⑤ 查询授权数据", "request"],
      [4, 3, "⑥ 返回项目记录", "reply"],
      [3, 1, "⑦ 返回 JSON", "reply"],
    ];
    return diagram(
      "账号认证与项目访问 · 成功路径",
      `<div class="sequence">
        <div class="sequence-actors">${actors.map((actor) => `<strong class="diagram-node">${actor}</strong>`).join("")}</div>
        <ol class="sequence-body" role="list">
          ${messages.map(([from, to, label, type], index) => `
            <li class="sequence-message ${type} ${from > to ? "reverse" : ""}"
                style="grid-column:${Math.min(from, to)} / ${Math.max(from, to) + 1};grid-row:${index + 1};--lifeline-offset:${50 / (Math.abs(from - to) + 1)}%">
              <span class="sr-only">${actors[from - 1]}${from === to ? " 执行 " : ` 向 ${actors[to - 1]} 发送 `}</span>
              <span>${label}</span>
            </li>
          `).join("")}
        </ol>
      </div>`,
      "实线表示请求，虚线表示返回。步骤④同时考虑身份有效性和业务授权。",
      true,
    );
  },
  deployment: () => diagram(
    "生产环境 · 运行和网络边界",
    `<ol class="diagram-layers" role="list">
      <li><strong>用户设备</strong><span>浏览器加载前端并通过 HTTPS 请求 API</span></li>
      <li><strong>公网入口</strong><span>CDN 提供静态资源，网关转发 API 请求</span></li>
      <li><strong>私网应用节点</strong><span>容器运行 FastAPI 与 Celery Worker，选择性独立扩容</span></li>
      <li><strong>受控数据服务</strong><span>PostgreSQL、消息代理和对象存储分别管理状态</span></li>
    </ol>`,
    "应用节点可以重新部署。数据库及报告文件由独立服务保存和备份。",
  ),
};
