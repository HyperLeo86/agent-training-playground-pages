const technologies = [
  { slug: "redis", name: "Redis", icon: "database", color: "red", category: "内存数据存储", docs: "https://redis.io/docs/latest/" },
  { slug: "postgresql", name: "PostgreSQL", icon: "table-properties", color: "blue", category: "关系型数据库", docs: "https://www.postgresql.org/docs/current/" },
  { slug: "fastapi", name: "FastAPI", icon: "braces", color: "teal", category: "Python API 框架", docs: "https://fastapi.tiangolo.com/" },
  { slug: "react", name: "React", icon: "panels-top-left", color: "indigo", category: "前端 UI 库", docs: "https://react.dev/learn" },
  { slug: "celery", name: "Celery", icon: "workflow", color: "amber", category: "分布式任务队列", docs: "https://docs.celeryq.dev/en/stable/" },
  { slug: "supabase", name: "Supabase", icon: "zap", color: "green", category: "后端服务平台", docs: "https://supabase.com/docs" },
  ...additionalStack.map(([slug, name, category, docs, notes]) => ({ slug, name, category, docs, notes })),
];
const stackBySlug = new Map(technologies.map((technology) => [technology.slug, technology]));

const page = document.querySelector("#page");
const tabs = document.querySelectorAll("[data-tab]");
const siteTitle = document.querySelector("#site-title").textContent;

function icon(name) {
  return `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
}

function itemNumber(index) {
  return String(index + 1).padStart(2, "0");
}

function catalog(isProduction) {
  const groups = isProduction ? productionStackGroups : referenceStackGroups;
  return `
    <section aria-labelledby="page-title">
      <header class="page-heading">
        <h2 id="page-title" tabindex="-1">技术栈目录</h2>
        <p>按 SRA-01 的架构层级浏览。点开卡片查看十维学习清单和参考资料。</p>
      </header>
      <nav class="stack-views" aria-label="技术栈视图">
        <a href="#tech" ${isProduction ? "" : 'aria-current="location"'}>参考架构</a>
        <a href="#tech/production" ${isProduction ? 'aria-current="location"' : ""}>生产演进</a>
      </nav>
      <div class="stack-groups">
        ${groups.map(([title, subtitle, description, color, glyph, slugs], index) => `
          <section class="stack-group ${color}" aria-labelledby="stack-group-${index}">
            <header class="stack-group-heading">
              <h3 id="stack-group-${index}">${title}<small lang="en">${subtitle}</small></h3>
              <p>${description}</p>
            </header>
            <ul class="stack-cards" role="list">
              ${slugs.map((slug) => {
                const technology = stackBySlug.get(slug);
                return `<li>
                  <a class="catalog-row" href="#tech/${slug}">
                    <span class="tile ${technology.color || color}">${icon(technology.icon || glyph)}</span>
                    <span class="technology-label"><strong>${technology.name}</strong><small>${technology.category}</small></span>
                    <span class="row-affordance">${icon("chevron-right")}</span>
                  </a>
                </li>`;
              }).join("")}
            </ul>
          </section>
        `).join("")}
      </div>
    </section>`;
}

function learningPage(technology) {
  return `
    <section aria-labelledby="page-title">
      <a class="back-link" href="#tech">${icon("chevron-left")} 技术栈目录</a>
      <header class="topic-heading">
        <span class="tile tile-large ${technology.color || "teal"}">${icon(technology.icon || "layers")}</span>
        <div>
          <h2 id="page-title" tabindex="-1">${technology.name}</h2>
          <p>技术组件认知卡 · ${dimensions.length} 个维度</p>
        </div>
        <a class="docs-link" href="${technology.docs}">${icon("book-open")} ${technology.notes ? "参考资料" : "官方文档"}</a>
      </header>
      ${learningList(technology)}
    </section>`;
}

function learningList(technology) {
  const notes = learningNotes[technology.slug];
  return `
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
            <div><p class="question">${question}</p><p class="answer">${technology.notes?.[index] ?? notes[slug]}</p></div>
          </li>
        `).join("")}
      </ol>
    </section>`;
}

function renderPage(isNavigation) {
  const [section, slug, dimension] = location.hash.slice(1).split("/");
  const isArchitecture = section === "architecture" || section === "skill";
  const activeTab = isArchitecture ? "architecture" : section === "ui" ? "ui" : "tech";
  const group = isArchitecture && architectureGroups.find((item) => item.topics.some((topic) => topic.slug === slug));
  const architectureTopic = group && group.topics.find((topic) => topic.slug === slug);
  const technology = section === "tech" && stackBySlug.get(slug);
  const pageName = { architecture: architectureTopic?.title || architectureTitle, ui: "UI 组件库", tech: technology?.name }[activeTab];
  document.title = pageName ? `${pageName} · ${siteTitle}` : siteTitle;

  for (const tab of tabs) {
    if (tab.dataset.tab === activeTab) {
      tab.setAttribute("aria-current", "page");
    } else {
      tab.removeAttribute("aria-current");
    }
  }

  if (activeTab === "ui") {
    showUiLibrary(page, slug, isNavigation);
    return;
  }

  if (isArchitecture) {
    page.innerHTML = architectureTopic ? architecturePage(architectureTopic, group) : architectureCatalog();
  } else {
    page.innerHTML = technology ? learningPage(technology) : catalog(section === "tech" && slug === "production");
  }

  const target = dimension && document.getElementById(`dimension-${dimension}`);
  if (target) {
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
