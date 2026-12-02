const technologies = [
  { slug: "redis", name: "Redis", icon: "database", color: "red", category: "内存数据存储" },
  { slug: "postgresql", name: "PostgreSQL", icon: "table-properties", color: "blue", category: "关系型数据库" },
  { slug: "fastapi", name: "FastAPI", icon: "braces", color: "teal", category: "Python API 框架" },
  { slug: "react", name: "React", icon: "panels-top-left", color: "indigo", category: "前端 UI 库" },
  { slug: "celery", name: "Celery", icon: "workflow", color: "amber", category: "分布式任务队列" },
  { slug: "supabase", name: "Supabase", icon: "zap", color: "green", category: "后端服务平台" },
];

const redisDimensions = [
  ["positioning", "Positioning", "产品定位", "它是什么？解决什么问题？属于哪个架构层？",
    "以内存为主的数据存储服务，通常放在应用与主数据库之间，用来加速读取或共享短期状态。"],
  ["capability", "Capability", "能力边界", "它能做什么？不能做什么？",
    "适合缓存、临时状态、计数及部分消息队列场景。复杂多表关联查询通常交给关系型数据库。"],
  ["runtime", "Runtime", "运行形态", "它是库、进程、容器、CLI，还是云端服务？",
    "Redis 是独立服务进程，可以运行在容器中。redis-cli 和各语言客户端负责连接服务。"],
  ["deployment", "Deployment", "部署方式", "怎么安装、启动、停止、重启？",
    "本地可用 Docker Compose 管理启动、停止和重启，也可以选用云托管实例。"],
  ["interface", "Interface", "接口契约", "通过什么协议、SDK、API、端口调用？",
    "通过 Redis 序列化协议（RESP）访问，常用 redis-cli 或 Python 的 redis-py，默认端口为 6379。"],
  ["configuration", "Configuration", "配置管理", "需要哪些 URL、密钥、环境变量和配置文件？",
    "客户端需要连接地址和认证信息。服务端需要配置内存上限、键淘汰策略与持久化策略。"],
  ["state", "State", "数据与状态", "数据存在哪里？是否持久化？如何备份？",
    "数据主要保存在内存。可以用 RDB 保存快照、用 AOF 记录写操作，并定期验证备份可恢复。"],
  ["security", "Security", "安全模型", "谁能访问？如何认证？如何隔离权限？",
    "将服务放在私有网络，用 ACL 限制用户可执行的命令和可访问的键，需要加密传输时启用 TLS。"],
  ["integration", "Integration", "集成与验证", "怎样接入业务？如何证明运行成功？",
    "先验证 PING，再从应用执行带过期时间的写入和读取。检查键是否按时过期，并测试断线与重连。"],
  ["lifecycle", "Lifecycle", "生命周期", "如何升级、维护、排错、替换和迁移？",
    "监控内存、延迟和淘汰，保留配置与数据备份。升级或迁移前演练恢复，切换后复查应用读写。"],
];

const page = document.querySelector("#page");
const tabs = document.querySelectorAll("[data-tab]");
const siteTitle = document.querySelector("#site-title").textContent;

function icon(name) {
  return `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
}

function itemNumber(index) {
  return String(index + 1).padStart(2, "0");
}

function catalog() {
  return `
    <section aria-labelledby="page-title">
      <header class="page-heading">
        <h2 id="page-title" tabindex="-1">技术栈目录</h2>
        <p>按技术组件浏览学习清单，用十个维度梳理每个组件。</p>
      </header>
      <div class="catalog">
        <div class="catalog-header" aria-hidden="true">
          <span>序号</span><span>技术组件</span><span>状态</span><span></span>
        </div>
        <ol class="catalog-list" aria-label="技术组件" role="list">
          ${technologies.map((technology, index) => `
            <li>
              <a class="catalog-row" href="#tech/${technology.slug}">
                <span class="number">${itemNumber(index)}</span>
                <span class="technology">
                  <span class="tile ${technology.color}">${icon(technology.icon)}</span>
                  <span class="technology-label"><strong>${technology.name}</strong><small>${technology.category}</small></span>
                </span>
                ${technology.slug === "redis"
                  ? '<span class="status available">已收录</span>'
                  : '<span class="status">待整理</span>'}
                <span class="row-affordance">${icon("chevron-right")}</span>
              </a>
            </li>
          `).join("")}
        </ol>
      </div>
    </section>`;
}

function learningPage(technology) {
  const ready = technology.slug === "redis";
  return `
    <section aria-labelledby="page-title">
      <a class="back-link" href="#tech">${icon("chevron-left")} 技术栈目录</a>
      <header class="topic-heading">
        <span class="tile tile-large ${technology.color}">${icon(technology.icon)}</span>
        <div>
          <h2 id="page-title" tabindex="-1">${technology.name}</h2>
          <p>${ready ? "技术组件认知卡 · 10 个维度" : technology.category}</p>
        </div>
        ${ready ? `<a class="docs-link" href="https://redis.io/docs/latest/">${icon("book-open")} 官方文档</a>` : ""}
      </header>
      ${ready ? redisLearningList() : '<p class="empty">学习清单待整理。</p>'}
    </section>`;
}

function redisLearningList() {
  return `
    <div class="learning-layout">
      <nav class="dimensions-nav" aria-label="十维学习目录">
        <h3>学习目录</h3>
        <ol role="list">
          ${redisDimensions.map(([slug, , label], index) => `
            <li><a href="#tech/redis/${slug}"><span class="number">${itemNumber(index)}</span>${label}</a></li>
          `).join("")}
        </ol>
      </nav>
      <section class="learning-list" aria-labelledby="model-title">
        <h3 id="model-title">技术组件认知模型</h3>
        <div class="dimension-header" aria-hidden="true">
          <span>序号</span><span>认知维度</span><span>必须搞清楚的问题与 Redis 示例</span>
        </div>
        <ol role="list">
          ${redisDimensions.map(([slug, name, label, question, answer], index) => `
            <li class="dimension" id="dimension-${slug}" tabindex="-1">
              <span class="number">${itemNumber(index)}</span>
              <h4>${label}<small lang="en">${name}</small></h4>
              <div><p class="question">${question}</p><p class="answer">${answer}</p></div>
            </li>
          `).join("")}
        </ol>
      </section>
    </div>`;
}

function renderPage(isNavigation) {
  const [section, slug, dimension] = location.hash.slice(1).split("/");
  const isSkill = section === "skill";
  const technology = section === "tech" && technologies.find((item) => item.slug === slug);
  const pageName = isSkill ? "Skill" : technology?.name;
  document.title = pageName ? `${pageName} · ${siteTitle}` : siteTitle;

  for (const tab of tabs) {
    if (tab.dataset.tab === (isSkill ? "skill" : "tech")) {
      tab.setAttribute("aria-current", "page");
    } else {
      tab.removeAttribute("aria-current");
    }
  }

  if (isSkill) {
    page.innerHTML = `
      <section aria-labelledby="page-title">
        <header class="page-heading"><h2 id="page-title" tabindex="-1">Skill</h2></header>
        <p class="empty">暂无 Skill。</p>
      </section>`;
  } else {
    page.innerHTML = technology ? learningPage(technology) : catalog();
  }

  const target = dimension && document.getElementById(`dimension-${dimension}`);
  if (target) {
    page.querySelector(`.dimensions-nav a[href="${location.hash}"]`)?.setAttribute("aria-current", "location");
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start" });
  } else if (isNavigation) {
    document.querySelector("#page-title").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

document.querySelector(".skip-link").addEventListener("click", (event) => {
  event.preventDefault();
  document.querySelector("#content").focus();
});
window.addEventListener("hashchange", () => renderPage(true));
renderPage(false);
