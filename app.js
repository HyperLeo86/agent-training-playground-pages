const technologies = [
  { slug: "redis", name: "Redis", icon: "database", color: "red", category: "内存数据存储", docs: "https://redis.io/docs/latest/" },
  { slug: "postgresql", name: "PostgreSQL", icon: "table-properties", color: "blue", category: "关系型数据库", docs: "https://www.postgresql.org/docs/current/" },
  { slug: "fastapi", name: "FastAPI", icon: "braces", color: "teal", category: "Python API 框架", docs: "https://fastapi.tiangolo.com/" },
  { slug: "react", name: "React", icon: "panels-top-left", color: "indigo", category: "前端 UI 库", docs: "https://react.dev/learn" },
  { slug: "celery", name: "Celery", icon: "workflow", color: "amber", category: "分布式任务队列", docs: "https://docs.celeryq.dev/en/stable/" },
  { slug: "supabase", name: "Supabase", icon: "zap", color: "green", category: "后端服务平台", docs: "https://supabase.com/docs" },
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
                <span class="status available">已收录</span>
                <span class="row-affordance">${icon("chevron-right")}</span>
              </a>
            </li>
          `).join("")}
        </ol>
      </div>
    </section>`;
}

function learningPage(technology) {
  return `
    <section aria-labelledby="page-title">
      <a class="back-link" href="#tech">${icon("chevron-left")} 技术栈目录</a>
      <header class="topic-heading">
        <span class="tile tile-large ${technology.color}">${icon(technology.icon)}</span>
        <div>
          <h2 id="page-title" tabindex="-1">${technology.name}</h2>
          <p>技术组件认知卡 · ${dimensions.length} 个维度</p>
        </div>
        <a class="docs-link" href="${technology.docs}">${icon("book-open")} 官方文档</a>
      </header>
      ${learningList(technology)}
    </section>`;
}

function learningList(technology) {
  const notes = learningNotes[technology.slug];
  return `
    <div class="learning-layout">
      <nav class="dimensions-nav" aria-label="十维学习目录">
        <h3>学习目录</h3>
        <ol role="list">
          ${dimensions.map(([slug, , label], index) => `
            <li><a href="#tech/${technology.slug}/${slug}"><span class="number">${itemNumber(index)}</span>${label}</a></li>
          `).join("")}
        </ol>
      </nav>
      <section class="learning-list" aria-labelledby="model-title">
        <h3 id="model-title">技术组件认知模型</h3>
        <div class="dimension-header" aria-hidden="true">
          <span>序号</span><span>认知维度</span><span>必须搞清楚的问题与 ${technology.name} 示例</span>
        </div>
        <ol role="list">
          ${dimensions.map(([slug, name, label, question], index) => `
            <li class="dimension" id="dimension-${slug}" tabindex="-1">
              <span class="number">${itemNumber(index)}</span>
              <h4>${label}<small lang="en">${name}</small></h4>
              <div><p class="question">${question}</p><p class="answer">${notes[slug]}</p></div>
            </li>
          `).join("")}
        </ol>
      </section>
    </div>`;
}

function renderPage(isNavigation) {
  const [section, slug, dimension] = location.hash.slice(1).split("/");
  const isArchitecture = section === "architecture" || section === "skill";
  const group = isArchitecture && architectureGroups.find((item) => item.topics.some((topic) => topic.slug === slug));
  const architectureTopic = group && group.topics.find((topic) => topic.slug === slug);
  const technology = section === "tech" && technologies.find((item) => item.slug === slug);
  const pageName = isArchitecture ? (architectureTopic?.title || architectureTitle) : technology?.name;
  document.title = pageName ? `${pageName} · ${siteTitle}` : siteTitle;

  for (const tab of tabs) {
    if (tab.dataset.tab === (isArchitecture ? "architecture" : "tech")) {
      tab.setAttribute("aria-current", "page");
    } else {
      tab.removeAttribute("aria-current");
    }
  }

  if (isArchitecture) {
    page.innerHTML = architectureTopic ? architecturePage(architectureTopic, group) : architectureCatalog();
  } else {
    page.innerHTML = technology ? learningPage(technology) : catalog();
  }

  const target = dimension && document.getElementById(`dimension-${dimension}`);
  if (target) {
    page.querySelector(`.dimensions-nav a[href="#tech/${technology.slug}/${dimension}"]`)?.setAttribute("aria-current", "location");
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
