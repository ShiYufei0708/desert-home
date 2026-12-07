import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Menu, RotateCcw, X } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { publicAsset } from "./config";
import ShowcaseGallery from "./ShowcaseGallery";
import ShowcaseMaterials from "./ShowcaseMaterials";
import ShowcaseMethod from "./ShowcaseMethod";
import "./project-showcase.css";

const showcaseLinks = [
  { id: "overview", label: "项目概览" },
  { id: "method", label: "设计流程" },
  { id: "gallery", label: "建筑展示" },
  { id: "materials", label: "材料推荐" },
  { id: "research", label: "研究依据" },
];

const workflowLinks = [
  { path: "/needs", label: "需求输入" },
  { path: "/design", label: "方案比较" },
  { path: "/build", label: "建设资料" },
  { path: "/suppliers", label: "厂家材料" },
  { path: "/acceptance", label: "施工记录" },
];

export function ShowcaseHeader({ onReset }: { onReset: () => void }) {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const [menu, setMenu] = useState(false);
  const [activeSection, setActiveSection] = useState("");

  useEffect(() => setMenu(false), [location.key]);

  useEffect(() => {
    if (!menu) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenu(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menu]);

  useEffect(() => {
    if (!isHome) return;
    let frame = 0;
    function update() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const readingLine = Math.max(132, Math.min(360, window.innerHeight * 0.34));
        const current = [...showcaseLinks].reverse().find(({ id }) => {
          const section = document.getElementById(id);
          return section && section.getBoundingClientRect().top <= readingLine;
        });
        setActiveSection(current?.id ?? "");
      });
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [isHome]);

  return (
    <header className="sh-header">
      <a className="sh-skip" href="#main-content">跳到主要内容</a>
      <div className="sh-header-inner">
        <Link to="/" className="sh-brand" aria-label="沙漠里的家，返回首页">
          <img src={publicAsset("/brand/dunes-mark.png")} alt="" width="352" height="193" />
          <span>沙漠里的家</span>
        </Link>
        <nav id="site-navigation" className={`sh-nav${menu ? " is-open" : ""}`} aria-label={isHome ? "项目导航" : "建房流程"}>
          {isHome ? showcaseLinks.map(({ id, label }) => (
            <Link key={id} to={`/#${id}`} aria-current={activeSection === id ? "location" : undefined} onClick={() => setMenu(false)}>
              {label}
            </Link>
          )) : workflowLinks.map(({ path, label }) => (
            <NavLink key={path} to={path} onClick={() => setMenu(false)}>{label}</NavLink>
          ))}
        </nav>
        <div className="sh-header-actions">
          {isHome ? (
            <Link className="sh-header-start" to="/needs">开始设计 <ArrowUpRight size={15} /></Link>
          ) : (
            <button type="button" className="sh-header-reset" onClick={onReset} aria-label="重置本地演示">
              <RotateCcw size={15} /><span>重置演示</span>
            </button>
          )}
          <button type="button" className="sh-menu-toggle" aria-controls="site-navigation" aria-expanded={menu} aria-label={menu ? "关闭导航" : "展开导航"} onClick={() => setMenu(!menu)}>
            {menu ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
    </header>
  );
}

const papers = [
  {
    journal: "Built Heritage",
    year: "2024",
    title: "沙尘天气下，沙漠民居入口空间对室内空气质量的影响",
    image: "/showcase/paper-built-heritage-2024-first-page.png",
    url: "https://doi.org/10.1186/s43238-024-00149-w",
  },
  {
    journal: "西部人居环境学刊",
    year: "2019",
    title: "巴丹吉林嘎查乡土建筑“空间志”考察报告",
    image: "/showcase/paper-field-report-2019-first-page.png",
    url: "https://doi.org/10.13791/j.cnki.hsfwest.20190112",
  },
];

function CursorGlow() {
  const glow = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = glow.current;
    if (!element) return;
    const supportsGlow = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    let x = 0;
    let y = 0;

    function hide() {
      window.cancelAnimationFrame(frame);
      frame = 0;
      if (element) element.dataset.visible = "false";
    }

    function move(event: PointerEvent) {
      if (!supportsGlow.matches || event.pointerType !== "mouse") return;
      x = event.clientX;
      y = event.clientY;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        if (!element) return;
        element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        element.dataset.visible = "true";
      });
    }

    function pointerOut(event: PointerEvent) {
      if (!event.relatedTarget) hide();
    }

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerout", pointerOut);
    window.addEventListener("blur", hide);
    supportsGlow.addEventListener("change", hide);
    return () => {
      hide();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", pointerOut);
      window.removeEventListener("blur", hide);
      supportsGlow.removeEventListener("change", hide);
    };
  }, []);

  return <span ref={glow} className="sh-cursor-glow" aria-hidden="true" />;
}

export default function ProjectShowcase() {
  return (
    <div className="sh-showcase">
      <CursorGlow />
      <section className="sh-hero sh-shell" id="top" aria-labelledby="showcase-title" tabIndex={-1}>
        <div className="sh-hero-copy">
          <div>
            <p className="sh-hero-type"><span />牧区装配式住宅</p>
            <h1 id="showcase-title">沙漠里的家</h1>
          </div>
          <div className="sh-hero-summary">
            <p className="sh-hero-lead">从牧区生活出发，设计可装配的家。</p>
            <p className="sh-hero-description">说说需要哪些空间，比较四套候选方案。选好方案后，按材料找厂家，并记录施工进度。</p>
            <div className="sh-hero-actions">
              <Link className="sh-primary" to="/needs">开始设计 <ArrowRight size={19} /></Link>
              <Link className="sh-text-link" to="/#gallery">浏览建筑展示 <ArrowDown size={17} /></Link>
            </div>
          </div>
        </div>
        <figure className="sh-hero-figure">
          <img
            className="sh-hero-photo"
            src={publicAsset("/showcase/hero-architectural-cutaway.webp")}
            alt="牧居的三维剖视图，展示拱形围护、上下层起居空间和入口庭院"
            width="1800"
            height="1536"
            fetchPriority="high"
          />
          <figcaption><span>牧居建筑剖视图</span><span>项目三维示意</span></figcaption>
        </figure>
      </section>

      <section className="sh-overview sh-shell" id="overview" aria-labelledby="showcase-overview-title" tabIndex={-1}>
        <div className="sh-overview-top">
          <div>
            <p className="sh-section-label">项目概览</p>
            <h2 id="showcase-overview-title">把生活和生产<br />放进同一套方案</h2>
          </div>
          <p>牧区住宅还要安放工具、饲草和牲畜。平台把这些日常需求整理成可组合的空间，再把选定方案与材料清单、厂家信息和施工记录衔接起来。</p>
        </div>
        <dl className="sh-overview-facts">
          <div><dt>6<span>类</span></dt><dd>可选生活与生产模块</dd></div>
          <div><dt>4<span>套</span></dt><dd>可比较的候选方案</dd></div>
          <div><dt>5<span>阶段</span></dt><dd>施工检查与记录</dd></div>
        </dl>
      </section>

      <ShowcaseMethod />
      <ShowcaseGallery />
      <ShowcaseMaterials />

      <section className="sh-research" id="research" aria-labelledby="showcase-research-title" tabIndex={-1}>
        <div className="sh-shell">
          <p className="sh-section-label">研究依据</p>
          <div className="sh-research-heading">
            <h2 id="showcase-research-title">从在地研究出发</h2>
            <p>在地建筑调研和民居环境研究，为空间组织、入口过渡和防风沙设计提供参考。</p>
          </div>
          <div className="sh-research-list">
            {papers.map((paper) => (
              <a key={paper.url} className="sh-paper" href={paper.url} target="_blank" rel="noreferrer">
                <img src={publicAsset(paper.image)} alt={`${paper.journal}论文首页`} width="64" height="89" loading="lazy" />
                <span><span className="sh-paper-meta">{paper.year} · 论文</span><strong>{paper.journal}</strong><span className="sh-paper-title">{paper.title}</span></span>
                <ArrowUpRight size={20} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <footer className="sh-footer">
        <div className="sh-shell sh-footer-content">
          <div>
            <h2>有了建房想法，就从需求开始。</h2>
            <p>交互演示使用预设候选方案和示例厂家，工程实施需专业团队确认。</p>
          </div>
          <Link to="/needs" className="sh-primary">开始设计 <ArrowRight size={19} /></Link>
        </div>
        <div className="sh-shell sh-footer-bottom">
          <span>沙漠里的家</span>
          <Link to="/#top">返回顶部 <ArrowUp size={15} /></Link>
        </div>
      </footer>
    </div>
  );
}
