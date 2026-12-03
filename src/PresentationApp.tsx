import { useEffect, useRef, useState } from "react";
import {
  Link,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useNavigationType,
} from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  X,
  House,
  Sparkles,
  MapPin,
  Users,
  Wallet,
  Layers,
  Sun,
  MessageSquare,
  Box,
  Package,
  FileText,
  Download,
  Building2,
  Truck,
  ShieldCheck,
  ClipboardCheck,
  BookOpen,
  GitCompareArrows,
  Settings2,
  CheckCheck,
  Contact,
  CircleHelp,
} from "lucide-react";
import { publicAsset } from "./config";
import FloorPlan from "./FloorPlan";
import KnowledgeDrawer from "./KnowledgeDrawer";
import ProjectShowcase, { ShowcaseHeader } from "./ProjectShowcase";
import {
  schemes,
  suppliers,
  materialsForProject,
  phases,
  regions,
  moduleOptions,
  priorityOptions,
  materialCategories,
  useHerderProject,
  updateNeeds,
  generateSchemes,
  chooseScheme,
  prepareConstruction,
  toggleSupplier,
  toggleTask,
  acceptPhase,
  updateStageNote,
  updateRecorder,
  projectSummary,
} from "./demo-v2";
import type { Project, PlanId, Supplier, Scheme } from "./demo-v2";
import "./presentation.css";
import "./showcase-suppliers.css";
const steps = [
  { path: "/needs", name: "表达需求" },
  { path: "/design", name: "AI生成方案" },
  { path: "/design", name: "选择方案" },
  { path: "/build", name: "生成建设方案" },
  { path: "/suppliers", name: "厂家与材料" },
  { path: "/acceptance", name: "施工验收" },
];
function saveFile(name: string, content: string, type = "text/plain") {
  const url = URL.createObjectURL(
    new Blob([content], { type: type + ";charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
export default function PresentationApp() {
  const { project, setProject, resetProject, storageError } =
    useHerderProject();
  const [toast, setToast] = useState("");
  const [reset, setReset] = useState(false);
  const [knowledge, setKnowledge] = useState("");
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const isShowcase = location.pathname === "/";
  useEffect(() => {
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target) {
      const smoothScroll = navigationType !== "POP" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ block: "start", behavior: smoothScroll ? "smooth" : "instant" });
      if (target.tabIndex === -1) target.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash, location.key, navigationType]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3800);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setReset(false);
        setKnowledge("");
      }
    }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  useEffect(() => {
    if (!generating) return;
    setProgress(12);
    const timers = [
      setTimeout(() => setProgress(42), 400),
      setTimeout(() => setProgress(76), 900),
      setTimeout(() => setProgress(100), 1500),
      setTimeout(() => {
        if (setProject(generateSchemes(project))) {
          setGenerating(false);
          navigate("/design");
          setToast("已生成4个候选方案，请比较选择");
        } else {
          setGenerating(false);
          setToast("浏览器存储不可用，生成结果未保存");
        }
      }, 1900),
    ];
    return () => timers.forEach(clearTimeout);
  }, [generating]);
  function commit(next: Project, message?: string) {
    const ok = setProject(next);
    if (ok && message) setToast(message);
    if (!ok) setToast("本地存储失败，请保留当前内容后重试");
    return ok;
  }
  const context = {
    project,
    commit,
    notify: setToast,
    openKnowledge: setKnowledge,
  };
  return (
    <div className="p-app sh-app">
      <ShowcaseHeader onReset={() => setReset(true)} />
      <main className={isShowcase ? "p-main p-main--showcase" : "p-main"} id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<ProjectShowcase />} />
          <Route
            path="/needs"
            element={
              <NeedsPage {...context} generate={() => setGenerating(true)} />
            }
          />
          <Route path="/design" element={<DesignPage {...context} />} />
          <Route path="/build" element={<BuildPage {...context} />} />
          <Route path="/suppliers" element={<SuppliersPage {...context} />} />
          <Route path="/acceptance" element={<AcceptancePage {...context} />} />
          <Route
            path="*"
            element={
              <div className="p-not-found">
                <h1>这一段建造旅程还未展开</h1>
                <p>回到平台首页，从需求开始选择。</p>
                <Link className="p-button yellow" to="/">
                  返回首页
                  <ArrowRight size={16} />
                </Link>
              </div>
            }
          />
        </Routes>
        {!isShowcase && (
          <div className="p-disclaimer">
            交互演示 ·
            AI使用预设方案与规则，尺寸、构造、费用及验收均需专业团队结合场地确认
          </div>
        )}
      </main>
      {knowledge && (
        <KnowledgeDrawer id={knowledge} onClose={() => setKnowledge("")} />
      )}{" "}
      {reset && (
        <Modal title="重新开始本地演示？" onClose={() => setReset(false)}>
          <p>
            将清除当前浏览器保存的需求、方案选择、厂家对接和施工记录。不会修改原始资料。
          </p>
          <div className="p-actions">
            <button className="p-button light" onClick={() => setReset(false)}>
              取消
            </button>
            <button
              className="p-button dark"
              onClick={() => {
                if (resetProject()) {
                  setReset(false);
                  navigate("/");
                  setToast("已重置本地演示");
                } else setToast("重置未能保存，请稍后重试");
              }}
            >
              确认重置
            </button>
          </div>
        </Modal>
      )}
      {generating && (
        <div
          className="p-generation"
          role="dialog"
          aria-modal="true"
          aria-label="AI生成方案中"
        >
          <section className="p-generation-card">
            <div className="p-generation-symbol">
              <Sparkles size={30} />
            </div>
            <h2>AI 正在生成建筑方案</h2>
            <p>
              归纳家庭与生产需求，匹配空间组合，
              <br />
              整理4个可比较的候选方案。
            </p>
            <div className="p-progress">
              <span style={{ width: progress + "%" }} />
            </div>
            <div className="p-generation-steps">
              <span>需求解析</span>
              <span>知识匹配</span>
              <span>方案组合</span>
            </div>
            <small>预设方案生成演示 · 未连接真实AI模型</small>
          </section>
        </div>
      )}
      {(toast || storageError) && (
        <div className="p-toast" role="status">
          <CheckCircle2 size={16} />
          {toast || storageError}
        </div>
      )}
    </div>
  );
}
type PageProps = {
  project: Project;
  commit: (p: Project, message?: string) => boolean;
  notify: (s: string) => void;
  openKnowledge: (s: string) => void;
};
function Stepper({ current }: { current: number }) {
  return (
    <div className="p-stepper" aria-label="建筑方案流程">
      {steps.map((s, i) => (
        <Link
          key={i}
          to={s.path}
          className={current === i ? "current" : current > i ? "complete" : ""}
        >
          <span>{current > i ? <Check size={11} /> : i + 1}</span>
          <b>{s.name}</b>
          {i < 5 && <ChevronRight size={12} />}
        </Link>
      ))}
    </div>
  );
}
function Heading({
  step,
  title,
  description,
  note,
}: {
  step: number;
  title: string;
  description: string;
  note?: string;
}) {
  return (
    <>
      <Stepper current={step} />
      <div className="p-heading">
        <div>
          <span className="p-eyebrow">STEP 0{step + 1} / BUILD YOUR WAY</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {note && (
          <span className="p-heading-note">
            <CircleHelp size={12} />
            {note}
          </span>
        )}
      </div>
    </>
  );
}
function NeedsPage({
  project,
  commit,
  generate,
}: PageProps & { generate: () => void }) {
  const needs = project.needs;
  const update = (patch: Partial<Project["needs"]>) =>
    commit(updateNeeds(project, patch));
  const toggleModule = (id: string) =>
    update({
      modules: needs.modules.includes(id)
        ? needs.modules.filter((x) => x !== id)
        : [...needs.modules, id],
    });
  const icons = [House, Building2, Package, Box, Users, Sun];
  return (
    <>
      <Heading
        step={0}
        title="选择建造需求，交给AI组合方案"
        description="先选生活与生产模块，再确认家庭条件；每一项选择都会保留到后续方案中。"
        note="6个需求模块 · 可多选"
      />
      <div className="p-needs-grid">
        {moduleOptions.map((m, i) => {
          const Icon = icons[i] || House;
          return (
            <section
              key={m.id}
              className={
                "p-panel p-need-module " +
                (needs.modules.includes(m.id) ? "chosen" : "")
              }
            >
              <div className="p-module-title">
                <span>
                  <Icon size={19} />
                </span>
                <h2>{m.name}</h2>
                <small>MODULE 0{i + 1}</small>
              </div>
              <p>{m.description}</p>
              <button
                className={
                  "p-option " + (needs.modules.includes(m.id) ? "selected" : "")
                }
                onClick={() => toggleModule(m.id)}
              >
                {needs.modules.includes(m.id) ? (
                  <Check size={12} />
                ) : (
                  <PlusIcon />
                )}
                {needs.modules.includes(m.id)
                  ? "已加入建造需求"
                  : "加入建造需求"}
              </button>
              {i === 0 && (
                <div className="p-module-inline">
                  <span>家庭人数</span>
                  {[2, 4, 6].map((n) => (
                    <button
                      key={n}
                      className={needs.people === n ? "active" : ""}
                      onClick={() => update({ people: n })}
                    >
                      {n}人
                    </button>
                  ))}
                </div>
              )}
              {i === 5 && (
                <div className="p-module-inline">
                  <span>地区</span>
                  <select
                    aria-label="建造地区"
                    value={needs.region}
                    onChange={(e) =>
                      update({
                        region: e.target.value as Project["needs"]["region"],
                      })
                    }
                  >
                    {regions.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </section>
          );
        })}
      </div>
      <div className="p-needs-settings p-panel">
        <div className="p-needs-setting">
          <label>优先考虑</label>
          <div className="p-option-row">
            {priorityOptions.map((p) => (
              <button
                key={p}
                className={
                  "p-option " + (needs.priorities.includes(p) ? "selected" : "")
                }
                onClick={() =>
                  update({
                    priorities: needs.priorities.includes(p)
                      ? needs.priorities.filter((x) => x !== p)
                      : [...needs.priorities, p],
                  })
                }
              >
                {needs.priorities.includes(p) && <Check size={11} />} {p}
              </button>
            ))}
          </div>
        </div>
        <div className="p-needs-setting">
          <label htmlFor="needs-budget">投入偏好</label>
          <select
            id="needs-budget"
            value={needs.budget}
            onChange={(e) =>
              update({ budget: e.target.value as Project["needs"]["budget"] })
            }
          >
            <option value="basic">实用优先</option>
            <option value="balanced">均衡配置</option>
            <option value="comfort">舒适提升</option>
          </select>
        </div>
        <div className="p-needs-setting description">
          <label htmlFor="needs-description">补充一句需求</label>
          <input
            id="needs-description"
            value={needs.description}
            onChange={(e) => update({ description: e.target.value })}
            placeholder="如：冬天暖和一些，饲草与农具有独立储藏空间"
          />
        </div>
      </div>
      <div className="p-bottom-bar">
        <p>
          <BookOpen size={14} />
          AI按需求匹配预设空间组合，方案不等同于施工图；后续仍需场地与专业复核。
        </p>
        <button
          className="p-button yellow"
          onClick={generate}
          disabled={!needs.modules.length}
        >
          <Sparkles size={16} />
          生成4个候选方案
          <ArrowRight size={16} />
        </button>
      </div>
    </>
  );
}
function PlusIcon() {
  return <span aria-hidden="true">＋</span>;
}
function PlanGraphic({
  plan,
  compact = false,
}: {
  plan: Scheme;
  compact?: boolean;
}) {
  return (
    <div className={compact ? "p-plan-graphic compact" : "p-plan-graphic"}>
      <FloorPlan {...plan.layout} />
    </div>
  );
}
function DesignPage({ project, commit, notify, openKnowledge }: PageProps) {
  const [selected, setSelected] = useState<PlanId>(
    project.selectedPlanId || "A",
  );
  const [compared, setCompared] = useState<PlanId[]>([]);
  const [compare, setCompare] = useState(false);
  const navigate = useNavigate();
  const plan = schemes.find((s) => s.id === selected) || schemes[0];
  useEffect(() => {
    if (project.selectedPlanId) setSelected(project.selectedPlanId);
  }, [project.selectedPlanId]);
  function select(id: PlanId) {
    setSelected(id);
    commit(chooseScheme(project, id));
  }
  function toggleCompare(id: PlanId) {
    if (compared.includes(id)) setCompared(compared.filter((x) => x !== id));
    else if (compared.length < 2) setCompared([...compared, id]);
    else notify("方案比较最多选择2个");
  }
  return (
    <>
      <Heading
        step={project.selectedPlanId ? 2 : 1}
        title="4个候选方案，选出适合你的组合"
        description={
          project.generated
            ? "已根据当前需求整理候选方案。点击卡片，比较平面与功能组合。"
            : "先浏览4个预设示例，也可以返回需求页重新生成。"
        }
        note="平面为概念示意 · 非施工图"
      />
      <div className="p-plan-grid">
        {schemes.map((s) => (
          <article
            key={s.id}
            className={
              "p-panel p-plan-card " +
              (project.selectedPlanId === s.id ? "active" : "")
            }
          >
            <button
              className="p-plan-card-select"
              onClick={() => select(s.id)}
              aria-label={"选择" + s.name}
            >
              <PlanGraphic plan={s} compact />
              <div className="p-plan-card-content">
                <div className="p-plan-card-top">
                  <span>方案 {s.id}</span>
                  <em>
                    {s.id === "A"
                      ? "冬季保温"
                      : s.id === "B"
                        ? "灵活组合"
                        : s.id === "C"
                          ? "生产优先"
                          : "配套完善"}
                  </em>
                </div>
                <h2>{s.name}</h2>
                <p>{s.tagline}</p>
                <div className="p-plan-card-tags">
                  {s.features.slice(0, 2).map((f) => (
                    <span key={f}>{f}</span>
                  ))}
                </div>
              </div>
            </button>
            <button
              className={
                "p-compare-toggle " + (compared.includes(s.id) ? "on" : "")
              }
              onClick={() => toggleCompare(s.id)}
            >
              <span>{compared.includes(s.id) ? "✓" : "＋"}</span>加入比较
            </button>
          </article>
        ))}
      </div>
      <section className="p-panel p-design-detail">
        <div className="p-design-info">
          <span className="p-eyebrow">
            {project.selectedPlanId ? "已选择" : "方案预览"} / {plan.id}
          </span>
          <h2>{plan.name}</h2>
          <p>{plan.reason}</p>
          <div className="p-design-meta">
            <span>
              <strong>{plan.area}㎡</strong>示意面积
            </span>
            <span>
              <strong>{plan.rooms}</strong>空间配置
            </span>
          </div>
          <button
            className="p-source-button"
            onClick={() => openKnowledge(plan.knowledgeId)}
          >
            <BookOpen size={13} />
            查看来源依据 {plan.knowledgeId}
            <ArrowUpRight size={12} />
          </button>
        </div>
        <div className="p-mini-floor">
          <PlanGraphic plan={plan} />
          <span className="p-mini-floor-caption">
            空间关系示意 · 尺寸待核对
          </span>
        </div>
        <div className="p-design-features">
          <h3>当前方案重点</h3>
          <ul>
            {plan.features.map((f) => (
              <li key={f}>
                <CheckCircle2 size={12} />
                {f}
              </li>
            ))}
          </ul>
          <img
            className="p-detail-reference"
            src={publicAsset(plan.image)}
            alt="既有项目参考影像，不是AI新生成的方案效果图"
          />
          <small>既有项目参考影像 · 非AI生成效果图</small>
          <button
            className="p-button dark full"
            onClick={() => {
              const next = chooseScheme(project, plan.id);
              if (commit(prepareConstruction(next), "建设资料包已准备"))
                navigate("/build");
            }}
          >
            选用方案，生成建设资料
            <ArrowRight size={15} />
          </button>
        </div>
      </section>
      <div className="p-bottom-bar">
        <Link className="p-button ghost" to="/needs">
          <ArrowLeft size={13} />
          修改需求，重新生成
        </Link>
        <button
          className="p-button"
          disabled={compared.length !== 2}
          onClick={() => setCompare(true)}
        >
          <GitCompareArrows size={15} />
          比较方案（{compared.length}/2）
        </button>
      </div>
      {compare && (
        <Modal
          title="两种方案，放在一起看"
          onClose={() => setCompare(false)}
          wide
        >
          <div className="p-compare-schemes">
            {compared.map((id) => {
              const s = schemes.find((s) => s.id === id)!;
              return (
                <div key={id}>
                  <h3>
                    方案 {id} · {s.name}
                  </h3>
                  <PlanGraphic plan={s} />
                  <p>{s.tagline}</p>
                  <p>
                    {s.area}㎡示意面积 · {s.rooms}
                  </p>
                  {s.features.map((f) => (
                    <span className="p-tag" key={f}>
                      {f}
                    </span>
                  ))}
                  <button
                    className="p-button dark full"
                    onClick={() => {
                      select(id);
                      setCompare(false);
                    }}
                  >
                    选择这个方案
                    <Check size={14} />
                  </button>
                </div>
              );
            })}
          </div>
          <p>面积与空间组合为演示方案参数，不代表原始资料中的已建工程数据。</p>
        </Modal>
      )}
    </>
  );
}
function BuildPage({ project, commit, notify, openKnowledge }: PageProps) {
  const materials = materialsForProject(project);
  const navigate = useNavigate();
  const plan =
    schemes.find((s) => s.id === project.selectedPlanId) || schemes[0];
  const [materialsOpen, setMaterialsOpen] = useState(false);
  function exportPackage() {
    saveFile(
      "牧区建设方案-" + plan.id + ".json",
      JSON.stringify(
        {
          summary: projectSummary(project),
          scheme: plan,
          materials,
          phases,
          notice: "概念建设资料包，尺寸、结构、材料数量及费用需专业复核",
        },
        null,
        2,
      ),
      "application/json",
    );
    notify("已导出建设资料包 JSON");
  }
  return (
    <>
      <Heading
        step={3}
        title="从空间方案，走向可衔接的建设资料"
        description="把选中的方案整理成装配顺序、材料清单和实施要点，带着同一份信息对接厂家。"
        note="概念资料包 · 不替代施工设计"
      />
      <PreparationNotice project={project} commit={commit} />
      <div className="p-build-grid">
        <section className="p-panel p-build-preview">
          <div className="p-panel-head">
            <h2>{plan.name} · 建造预览</h2>
            <span>方案 {plan.id}</span>
          </div>
          <div className="p-build-images">
            <figure>
              <img src={publicAsset("/assets/assembly-frame.jpg")} alt="装配结构既有示意图" />
              <figcaption>装配结构参考 · 节点待专业确认</figcaption>
            </figure>
            <figure>
              <img
                src={publicAsset("/assets/assembly-envelope.jpg")}
                alt="围护系统既有示意图"
              />
              <figcaption>围护系统参考 · 选材因地复核</figcaption>
            </figure>
          </div>
          <div className="p-build-summary">
            <span>
              <strong>{plan.area}㎡</strong>方案示意面积
            </span>
            <span>
              <strong>{materials.length}项</strong>材料清单条目
            </span>
            <span>
              <strong>{phases.length}阶段</strong>施工记录节点
            </span>
          </div>
          <button
            className="p-source-button"
            style={{ marginTop: 18 }}
            onClick={() => openKnowledge("K14")}
          >
            <BookOpen size={13} />
            查看围护构造资料来源
            <ArrowUpRight size={12} />
          </button>
        </section>
        <div className="p-package-list">
          {[
            {
              icon: Layers,
              title: "空间与装配方案",
              text: "功能平面、模块组合和装配顺序",
              action: () => {
                if (commit(prepareConstruction(project), "方案包已准备"))
                  saveFile(
                    "空间装配方案.txt",
                    projectSummary(project) +
                      "\n\n" +
                      phases
                        .map((p) => p.name + "：" + p.description)
                        .join("\n"),
                  );
              },
            },
            {
              icon: Package,
              title: "材料需求清单",
              text: "围护、结构、能源与配套材料",
              action: () => setMaterialsOpen(true),
            },
            {
              icon: ClipboardCheck,
              title: "施工与阶段记录",
              text: "按阶段核对节点，形成现场记录",
              action: () => navigate("/acceptance"),
            },
            {
              icon: FileText,
              title: "完整建设资料包",
              text: "统一导出方案、材料与阶段清单",
              action: exportPackage,
            },
          ].map((p, i) => (
            <button
              key={p.title}
              className="p-panel p-package-item"
              disabled={!project.constructionReady && i !== 1}
              onClick={p.action}
            >
              <span className="p-package-icon">
                <p.icon size={21} />
              </span>
              <div>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </div>
              <span>
                {i === 1 ? "查看清单" : i === 2 ? "开始记录" : "导出资料"}
              </span>
              <ArrowUpRight size={16} />
            </button>
          ))}
        </div>
      </div>
      <p className="p-build-warning">
        装配图为项目参考资料；本次资料包用于沟通方案与识别待确认项，不承诺精确用量、工程造价或建造性能。
      </p>
      <div className="p-bottom-bar">
        <Link to="/design" className="p-button ghost">
          <ArrowLeft size={13} />
          返回方案选择
        </Link>
        <button
          className="p-button yellow"
          onClick={() => {
            if (!project.selectedPlanId) {
              navigate("/design");
              return;
            }
            if (commit(prepareConstruction(project))) navigate("/suppliers");
          }}
        >
          选择厂家，衔接材料
          <ArrowRight size={16} />
        </button>
      </div>
      {materialsOpen && (
        <Modal
          title="这份方案，需要哪些材料"
          onClose={() => setMaterialsOpen(false)}
          wide
        >
          <div className="p-material-list">
            {materials.map((m) => (
              <div key={m.id}>
                <Package size={19} />
                <div>
                  <h3>{m.name}</h3>
                  <p>{m.purpose}</p>
                  <small>{m.confirmation}</small>
                </div>
                <span>{m.quantityLabel}</span>
              </div>
            ))}
          </div>
          <div className="p-actions">
            <button
              className="p-button dark"
              onClick={() => {
                saveFile(
                  "材料需求清单.json",
                  JSON.stringify(materials, null, 2),
                  "application/json",
                );
                notify("已导出材料清单");
              }}
            >
              <Download size={14} />
              导出材料清单
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
function SuppliersPage({ project, commit, notify }: PageProps) {
  const { search } = useLocation();
  const projectMaterials = materialsForProject(project);
  const requestedId = new URLSearchParams(search).get("material");
  const linkedMaterial = projectMaterials.find((material) => material.id === requestedId);
  const linkedMaterialId = linkedMaterial?.id ?? "";
  const linkedCategory = linkedMaterial?.category ?? "all";
  const resourceHeadingRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);
  const [details, setDetails] = useState<Supplier | null>(null);
  const [materialFilter, setMaterialFilter] = useState("all");
  const [materialSort, setMaterialSort] = useState("recommended");
  const [activeMaterialId, setActiveMaterialId] = useState(linkedMaterialId);
  const [category, setCategory] = useState<string>(linkedCategory);
  const [region, setRegion] = useState("all");
  const [installation, setInstallation] = useState(false);
  const [compared, setCompared] = useState<string[]>([]);
  const [compare, setCompare] = useState(false);
  const [handoff, setHandoff] = useState(false);
  const [success, setSuccess] = useState(false);
  const [name, setName] = useState(project.request?.name || "");
  const [contact, setContact] = useState(project.request?.contact || "");
  const [note, setNote] = useState(project.request?.note || "");
  const [error, setError] = useState("");
  const selected = suppliers.filter((s) =>
    project.selectedSupplierIds.includes(s.id),
  );
  const result = suppliers.filter(
    (s) =>
      (category === "all" || s.category === category) &&
      (region === "all" || s.region === region || s.region === "northwest") &&
      (!installation || s.installSupport),
  );
  const activeMaterial = projectMaterials.find((m) => m.id === activeMaterialId);
  const resourcesForMaterial = (materialCategory: Supplier["category"]) =>
    suppliers.filter(
      (s) =>
        s.category === materialCategory &&
        (region === "all" || s.region === region || s.region === "northwest") &&
        (!installation || s.installSupport),
    );
  const visibleMaterials = projectMaterials
    .filter((m) => materialFilter === "all" || m.category === materialFilter)
    .sort((a, b) => {
      if (materialSort === "resources")
        return resourcesForMaterial(b.category).length - resourcesForMaterial(a.category).length;
      if (materialSort === "name") return a.name.localeCompare(b.name, "zh-CN");
      return 0;
    });
  useEffect(() => {
    setActiveMaterialId(linkedMaterialId);
    setCategory(linkedCategory);
  }, [linkedMaterialId, linkedCategory]);
  useEffect(() => setPage(1), [category, region, installation, activeMaterialId]);
  const pageCount = Math.max(1, Math.ceil(result.length / 3));
  const visible = result.slice((page - 1) * 3, page * 3);
  const selectedScheme = schemes.find((s) => s.id === project.selectedPlanId);
  function toggleCompare(id: string) {
    if (compared.includes(id)) setCompared(compared.filter((x) => x !== id));
    else if (compared.length < 3) setCompared([...compared, id]);
    else notify("厂家比较最多选择3家");
  }
  function submit() {
    if (!name.trim() || !contact.trim()) {
      setError("请填写称呼与联系方式，便于保留这份本地对接记录。");
      return;
    }
    const request = {
      id: "DEMO-" + Date.now().toString().slice(-7),
      name: name.trim(),
      contact: contact.trim(),
      note: note.trim(),
      createdAt: new Date().toISOString(),
    };
    if (commit({ ...project, request }, "对接意向已保存在当前浏览器"))
      setSuccess(true);
  }
  return (
    <div className="sh-suppliers-page">
      <Heading
        step={4}
        title="先选材料，再看谁能提供"
        description="先了解要用什么、用在哪里，再比较同类供应方与安装协作。"
        note="全部为示例资源 · 尚未发送询价"
      />
      <PreparationNotice project={project} commit={commit} />
      <section className="sh-suppliers-materials" aria-labelledby="sh-suppliers-materials-title">
        <div className="sh-suppliers-materials-heading">
          <div>
            <span className="sh-suppliers-eyebrow">{project.constructionReady ? "随建设方案带入" : "按当前需求预览"}</span>
            <h2 id="sh-suppliers-materials-title">当前推荐材料</h2>
            <p>点选材料，查看对应类别的供应方。</p>
          </div>
          <span className="sh-suppliers-materials-count">{projectMaterials.length} 项材料参考</span>
        </div>
        <div className="sh-suppliers-materials-toolbar">
          <div className="sh-suppliers-material-filters" role="group" aria-label="推荐材料类别">
            {[{ id: "all", name: "全部材料" }, ...materialCategories].map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={materialFilter === c.id}
                className={materialFilter === c.id ? "active" : ""}
                onClick={() => setMaterialFilter(c.id)}
              >{c.name}</button>
            ))}
          </div>
          <select aria-label="推荐材料排序" value={materialSort} onChange={(e) => setMaterialSort(e.target.value)}>
            <option value="recommended">按方案顺序</option>
            <option value="resources">可咨询资源较多</option>
            <option value="name">按材料名称</option>
          </select>
        </div>
        <div className="sh-suppliers-material-list">
          {visibleMaterials.map((m) => {
            const resources = resourcesForMaterial(m.category);
            const MaterialIcon = { wall: Layers, structure: Box, envelope: House, energy: Sun }[m.category];
            const isActive = activeMaterialId === m.id && category === m.category;
            return (
              <button
                type="button"
                key={m.id}
                className={"sh-suppliers-material" + (isActive ? " active" : "")}
                aria-pressed={isActive}
                aria-controls="sh-suppliers-resources"
                onClick={() => {
                  setActiveMaterialId(m.id);
                  setCategory(m.category);
                  window.requestAnimationFrame(() => {
                    resourceHeadingRef.current?.focus({ preventScroll: true });
                    resourceHeadingRef.current?.scrollIntoView({
                      block: "start",
                      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
                    });
                  });
                }}
              >
                <span className={"sh-suppliers-material-icon " + m.category}><MaterialIcon size={26} strokeWidth={1.5} aria-hidden="true" /></span>
                <span className="sh-suppliers-material-copy">
                  <strong>{m.name}</strong>
                  <span className="sh-suppliers-material-purpose">{m.purpose}</span>
                  <span className="sh-suppliers-material-tags">
                    <span>{materialCategories.find((c) => c.id === m.category)?.name}</span>
                    <span>{resources.length ? `${resources.length} 家示例资源` : "当前条件暂无资源"}</span>
                    {resources.some((s) => s.installSupport) && <span>可咨询安装</span>}
                  </span>
                </span>
                <span className="sh-suppliers-material-action">{isActive ? <><Check size={15} />已查看</> : "看供应方"}</span>
              </button>
            );
          })}
        </div>
        {!visibleMaterials.length && <p className="sh-suppliers-no-materials">当前需求未包含此类材料。可以先浏览其他材料，或在需求页补充能源设备。</p>}
        <p className="sh-suppliers-materials-note">{project.constructionReady ? "具体规格、用量和报价，需结合图纸与供货条件确认。" : "现在可以浏览与比较，确认建设方案后即可加入对接清单。"}</p>
      </section>
      <div className="p-supplier-layout">
        <div>
          <div id="sh-suppliers-resources" ref={resourceHeadingRef} tabIndex={-1} className="sh-suppliers-resource-heading" aria-live="polite">
            <div>
              <span className="sh-suppliers-eyebrow">材料之后，再看供应</span>
              <h2>{activeMaterial && category === activeMaterial.category ? `${activeMaterial.name}的供应方` : "可咨询的供应方"}</h2>
              <p>按供给类别关联示例资源，实际材料与服务范围待沟通。</p>
            </div>
            {activeMaterial && category === activeMaterial.category && (
              <button type="button" className="sh-suppliers-show-all" onClick={() => { setActiveMaterialId(""); setCategory("all"); }}>查看全部供应方</button>
            )}
          </div>
          <div className="p-supplier-filters">
            <select aria-label="供应材料类别筛选" value={category} onChange={(e) => { setCategory(e.target.value); setActiveMaterialId(""); }}>
              <option value="all">全部供给类别</option>
              {materialCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select
              aria-label="厂家地区筛选"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
            >
              <option value="all">全部地区</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.short}
                </option>
              ))}
            </select>
            <label className="p-install-filter">
              <input
                type="checkbox"
                checked={installation}
                onChange={(e) => setInstallation(e.target.checked)}
              />
              可衔接安装
            </label>
            <span>{result.length}家示例资源</span>
          </div>
          <div className="p-supplier-grid">
            {visible.map((s) => (
              <article
                key={s.id}
                className={
                  "p-panel p-supplier-card " +
                  (project.selectedSupplierIds.includes(s.id) ? "selected" : "")
                }
              >
                <div className="p-supplier-head">
                  <span className="p-supplier-logo">{s.initials}</span>
                  <div>
                    <h3>{s.name}</h3>
                    <p>
                      <MapPin size={10} />
                      {s.location} · {s.kind}
                    </p>
                  </div>
                  <span className="p-tag">示例资源</span>
                </div>
                <div className="p-supplier-tags">
                  <span>
                    {materialCategories.find((c) => c.id === s.category)?.name}
                  </span>
                  <span>示例资源</span>
                </div>
                <p className="p-supplier-desc">{s.summary}</p>
                <dl className="p-supplier-facts">
                  <dt>供给</dt>
                  <dd>{s.items.slice(0, 2).join("、")}</dd>
                  <dt>物流</dt>
                  <dd>配送、运费与交期待核实</dd>
                  <dt>安装</dt>
                  <dd>
                    {s.installSupport ? "可沟通安装协作" : "安装资源另行确认"}
                  </dd>
                  <dt>报价</dt>
                  <dd>按方案与清单沟通，待确认</dd>
                </dl>
                <button
                  className="p-supplier-details-button"
                  onClick={() => setDetails(s)}
                >
                  查看完整资源信息
                  <ArrowUpRight size={13} />
                </button>
                <div className="p-supplier-card-bottom">
                  <button onClick={() => toggleCompare(s.id)}>
                    <GitCompareArrows size={12} />
                    {compared.includes(s.id) ? "已加入比较" : "加入比较"}
                  </button>
                  <button
                    disabled={!project.constructionReady}
                    onClick={() => commit(toggleSupplier(project, s.id))}
                  >
                    {project.selectedSupplierIds.includes(s.id) ? (
                      <Check size={12} />
                    ) : (
                      <PlusIcon />
                    )}
                    {project.selectedSupplierIds.includes(s.id)
                      ? "已选对接"
                      : "选择对接"}
                  </button>
                </div>
              </article>
            ))}
          </div>
          {!result.length && (
            <div className="p-empty-suppliers">
              <p>暂无符合筛选条件的示例资源。</p>
              <button
                className="p-button"
                onClick={() => {
                  setCategory("all");
                  setRegion("all");
                  setInstallation(false);
                  setActiveMaterialId("");
                }}
              >
                清除筛选
              </button>
            </div>
          )}
          {result.length > 0 && (
            <div className="p-supplier-pagination">
              <span>
                第 {page} / {pageCount} 页 · 共 {result.length} 家
              </span>
              <div>
                {Array.from({ length: pageCount }, (_, i) => (
                  <button
                    key={i}
                    className={page === i + 1 ? "active" : ""}
                    aria-label={"厂家第" + (i + 1) + "页"}
                    aria-current={page === i + 1 ? "page" : undefined}
                    onClick={() => setPage(i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <small>跨页保留比较与对接选择</small>
            </div>
          )}
          <div className="p-bottom-bar">
            <button
              className="p-button"
              disabled={compared.length < 2}
              onClick={() => setCompare(true)}
            >
              <GitCompareArrows size={15} />
              比较厂家（{compared.length}/3）
            </button>
            <span className="p-build-warning">
              价格、交期与运输方式均待实际沟通。
            </span>
          </div>
        </div>
        <aside className="p-panel p-supplier-aside">
          <div className="p-supplier-project">
            <span>随方案带入</span>
            <strong>
              {selectedScheme ? selectedScheme.name : "尚未选择方案"}
            </strong>
            <p>
              当前材料清单 <b>{projectMaterials.length} 项</b>
            </p>
          </div>
          <h2>
            我的对接清单 <span>{selected.length}</span>
          </h2>
          <p>可多选厂家与服务方向，带着同一份建设需求沟通。</p>
          {selected.length ? (
            selected.map((s) => (
              <div className="p-selected-supplier" key={s.id}>
                <span>{s.name}</span>
                <button
                  aria-label={"移除" + s.name}
                  onClick={() => commit(toggleSupplier(project, s.id))}
                >
                  <X size={13} />
                </button>
              </div>
            ))
          ) : (
            <div className="p-empty-selection">先选择感兴趣的材料厂家</div>
          )}
          <button
            className="p-button dark full"
            disabled={!project.constructionReady || !selected.length}
            onClick={() => {
              setSuccess(false);
              setError("");
              setHandoff(true);
            }}
          >
            <Contact size={15} />
            {project.request ? "查看 / 更新对接记录" : "带方案发起对接"}
          </button>
          <Link className="p-button light full" to="/acceptance">
            进入施工阶段记录
            <ArrowRight size={14} />
          </Link>
          <small>
            仅生成本地对接记录，不发送消息、不建立订单，不代表认证或已合作。
          </small>
        </aside>
      </div>
      {details && (
        <Modal title={details.name} onClose={() => setDetails(null)}>
          <span className="p-tag">场景示例资源 · 未核验实际企业</span>
          <p>
            {details.location} · {details.kind}
          </p>
          <p>{details.summary}</p>
          <div className="p-resource-detail">
            <h3>供应内容</h3>
            <p>{details.items.join("、")}</p>
            <h3>服务与资料</h3>
            <p>{details.features.join("、")}</p>
            <h3>供货与物流</h3>
            <p>{details.delivery}</p>
            <h3>安装衔接</h3>
            <p>
              {details.installSupport
                ? "可沟通安装协作，具体范围与条件待核实"
                : "安装资源需另行确认"}
            </p>
            <h3>合作条件</h3>
            <p>{details.cooperation}</p>
            <h3>报价</h3>
            <p>尚无实际报价，需依据建设方案、材料清单和运输条件确认。</p>
          </div>
          <div className="p-actions">
            <button
              className="p-button light"
              onClick={() => toggleCompare(details.id)}
            >
              {compared.includes(details.id) ? "已加入比较" : "加入比较"}
            </button>
            <button
              className="p-button dark"
              disabled={!project.constructionReady}
              onClick={() => commit(toggleSupplier(project, details.id))}
            >
              {project.selectedSupplierIds.includes(details.id)
                ? "已选对接"
                : "选择对接"}
            </button>
          </div>
        </Modal>
      )}
      {compare && (
        <Modal
          title="把供货与合作条件放在一起看"
          onClose={() => setCompare(false)}
          wide
        >
          <div className="p-supplier-compare">
            {compared.map((id) => {
              const s = suppliers.find((s) => s.id === id)!;
              return (
                <div key={id}>
                  <span className="p-tag">示例资源</span>
                  <h3>{s.name}</h3>
                  <p>{s.items.join(" / ")}</p>
                  <label>供货与物流</label>
                  <p>{s.delivery}</p>
                  <label>安装衔接</label>
                  <p>
                    {s.installSupport
                      ? "可沟通安装协作，条件待核实"
                      : "需另行确认"}
                  </p>
                  <label>合作条件</label>
                  <p>{s.cooperation}</p>
                  <button
                    className="p-button dark full"
                    disabled={!project.constructionReady}
                    onClick={() => commit(toggleSupplier(project, s.id))}
                  >
                    {project.selectedSupplierIds.includes(id)
                      ? "已选对接"
                      : "选择对接"}
                    <Check size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        </Modal>
      )}
      {handoff && (
        <Modal
          title={success ? "对接意向已记录" : "带着建设方案，留下对接意向"}
          onClose={() => setHandoff(false)}
        >
          {success ? (
            <div className="p-handoff-success">
              <CheckCircle2 size={43} />
              <strong>下一步，和团队一起确认</strong>
              <p>
                你的方案与{selected.length}
                家示例资源已组成对接清单，保存在此浏览器中。未向任何厂家发送。
              </p>
              <span className="p-tag">{project.request?.id}</span>
              <div className="p-actions">
                <button
                  className="p-button light"
                  onClick={() =>
                    saveFile(
                      "厂家对接意向.txt",
                      projectSummary(project) +
                        "\n\n厂家：" +
                        selected.map((s) => s.name).join("、") +
                        "\n称呼：" +
                        name +
                        "\n联系：" +
                        contact +
                        "\n备注：" +
                        note,
                    )
                  }
                >
                  导出对接记录
                </button>
                <Link
                  className="p-button dark"
                  to="/acceptance"
                  onClick={() => setHandoff(false)}
                >
                  进入施工记录
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ) : (
            <>
              <p>
                当前方案：
                {schemes.find((s) => s.id === project.selectedPlanId)?.name ||
                  "待确认方案"}
                <br />
                意向资源：{selected.map((s) => s.name).join("、")}
                <br />
                材料清单：{projectMaterials.length}项 ·{" "}
                {projectMaterials.map((m) => m.name).join("、")}
              </p>
              <label>
                你的称呼
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例如：王先生"
                />
              </label>
              <label>
                联系方式
                <input
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="电话或其他联系渠道，仅本地保存"
                />
              </label>
              <label>
                补充说明
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="希望先了解材料、安装或运输条件"
                />
              </label>
              {error && (
                <p className="p-error" role="alert">
                  {error}
                </p>
              )}
              <p>本演示不会发送真实询价或订单，联系方式仅保留在当前浏览器。</p>
              <div className="p-actions">
                <button
                  className="p-button light"
                  onClick={() => setHandoff(false)}
                >
                  取消
                </button>
                <button className="p-button dark" onClick={submit}>
                  保存本地对接记录
                  <ArrowRight size={14} />
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
function AcceptancePage({ project, commit, notify }: PageProps) {
  const [selected, setSelected] = useState(phases[0].id);
  const phase = phases.find((p) => p.id === selected) || phases[0];
  const tasks = phases.flatMap((p) => p.checks.map((_, i) => p.id + ":" + i));
  const completed = tasks.filter((id) =>
    project.checkedTasks.includes(id),
  ).length;
  const phaseComplete = phase.checks.every((_, i) =>
    project.checkedTasks.includes(phase.id + ":" + i),
  );
  const recorded = project.acceptedPhaseIds.includes(phase.id);
  function saveStage() {
    if (!project.constructionReady) {
      notify("请先生成建设包，再保存施工阶段记录");
      return;
    }
    if (!phaseComplete) {
      notify("请先逐项确认本阶段清单，再保存阶段记录");
      return;
    }
    if (!project.recorder.trim()) {
      notify("请填写记录人，再保存阶段记录");
      return;
    }
    commit(
      {
        ...acceptPhase(project, phase.id),
        acceptanceSavedAt: new Date().toISOString(),
      },
      "阶段记录已保存，待专业确认",
    );
  }
  return (
    <>
      <Heading
        step={5}
        title="按阶段核对，让建造过程留有记录"
        description="逐项查看施工要点，记录现场确认情况；阶段记录由专业人员进一步核实。"
        note="记录不等同于验收合格"
      />
      <PreparationNotice project={project} commit={commit} />
      <div className="p-acceptance-layout">
        <aside className="p-panel p-acceptance-summary">
          <h2>施工记录进度</h2>
          <div
            className="p-completion-ring"
            style={
              {
                "--p": (completed / tasks.length) * 100 + "%",
              } as React.CSSProperties
            }
          >
            <div>
              <strong>
                {completed}/{tasks.length}
              </strong>
              <span>清单项目已勾选</span>
            </div>
          </div>
          <p>
            已记录 {project.acceptedPhaseIds.length} / {phases.length} 个阶段
            <br />
            所有记录均待专业确认。
          </p>
          <button
            className="p-button dark full"
            disabled={!project.constructionReady}
            onClick={() => {
              saveFile(
                "施工阶段记录.json",
                JSON.stringify(
                  {
                    summary: projectSummary(project),
                    recorder: project.recorder,
                    checkedTasks: project.checkedTasks,
                    acceptedPhaseIds: project.acceptedPhaseIds,
                    stageNotes: project.stageNotes,
                    savedAt: project.acceptanceSavedAt,
                    notice: "本地阶段记录，不能代替专业验收",
                  },
                  null,
                  2,
                ),
                "application/json",
              );
              notify("已导出本地施工阶段记录");
            }}
          >
            <Download size={14} />
            导出阶段记录
          </button>
          <div className="p-phase-nav">
            {phases.map((p, i) => (
              <button
                key={p.id}
                className={selected === p.id ? "active" : ""}
                onClick={() => setSelected(p.id)}
              >
                <span>
                  {project.acceptedPhaseIds.includes(p.id) ? (
                    <Check size={10} />
                  ) : (
                    i + 1
                  )}
                </span>
                {p.short}
              </button>
            ))}
          </div>
        </aside>
        <section className="p-panel p-active-phase">
          <div className="p-panel-head">
            <div>
              <span className="p-eyebrow">
                PHASE 0{phases.findIndex((p) => p.id === phase.id) + 1}
              </span>
              <h2>{phase.name}</h2>
            </div>
            <span className={"p-tag " + (recorded ? "recorded" : "")}>
              {recorded ? "已记录，待专业确认" : "本阶段待记录"}
            </span>
          </div>
          <div className="p-phase-visual">
            <img src={publicAsset(phase.image)} alt={phase.name + "参考图"} />
            <div>
              <h3>{phase.short}</h3>
              <p>{phase.description}</p>
              <small>参考图用于识别施工环节，不作为现场完成证明。</small>
            </div>
          </div>
          <div className="p-checklist">
            {phase.checks.map((check, i) => {
              const id = phase.id + ":" + i;
              return (
                <label
                  className={
                    "p-check-item " +
                    (project.checkedTasks.includes(id) ? "checked" : "")
                  }
                  key={id}
                >
                  <input
                    type="checkbox"
                    disabled={!project.constructionReady}
                    checked={project.checkedTasks.includes(id)}
                    onChange={() => commit(toggleTask(project, id))}
                  />
                  <span>
                    <strong>{check}</strong>
                    <small>由现场相关人员核对，具体标准以专业文件为准。</small>
                  </span>
                </label>
              );
            })}
          </div>
          <div className="p-stage-form">
            <label>
              记录人
              <input
                disabled={!project.constructionReady}
                value={project.recorder}
                onChange={(e) =>
                  commit(updateRecorder(project, e.target.value))
                }
                placeholder="填写本次记录人"
              />
            </label>
            <label>
              本阶段备注
              <textarea
                disabled={!project.constructionReady}
                value={project.stageNotes[phase.id] || ""}
                onChange={(e) =>
                  commit(updateStageNote(project, phase.id, e.target.value))
                }
                placeholder="现场情况、待补资料或需要专业确认的问题"
              />
            </label>
          </div>
          <div className="p-stage-footer">
            <span>
              {recorded
                ? "已保存在当前浏览器，待专业确认"
                : "勾选全部清单并填写记录人后，可保存本阶段。"}
            </span>
            <button
              className="p-button dark"
              disabled={
                !project.constructionReady ||
                !phaseComplete ||
                !project.recorder.trim()
              }
              onClick={saveStage}
            >
              <ClipboardCheck size={15} />
              保存阶段记录
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
function PreparationNotice({
  project,
  commit,
}: {
  project: Project;
  commit: PageProps["commit"];
}) {
  if (project.constructionReady) return null;
  return (
    <div className="p-preparation-notice">
      <div>
        <strong>当前为资料预览，尚未生成建设包。</strong>
        <p>先选择方案继续，或明确载入一份示例建设包再体验厂家与施工流程。</p>
      </div>
      <div className="p-actions">
        <Link className="p-button small" to="/design">
          去选择方案
          <ArrowRight size={12} />
        </Link>
        <button
          className="p-button light small"
          onClick={() =>
            commit(
              prepareConstruction(chooseScheme(generateSchemes(project), "A")),
              "已载入方案A的示例建设包",
            )
          }
        >
          载入示例建设包
        </button>
      </div>
    </div>
  );
}
function Modal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [onClose]);
  return (
    <div className="p-modal-backdrop" onClick={onClose}>
      <section
        className={"p-modal " + (wide ? "wide" : "")}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-modal-title">
          <h2>{title}</h2>
          <button aria-label="关闭对话框" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
