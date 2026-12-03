import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, Check, Pause, Play, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import "./showcase-method.css";

const compactLayout = "(max-width: 760px)";
const reducedMotionLayout = "(prefers-reduced-motion: reduce)";

const journey = [
  {
    id: "needs",
    label: "填写需求",
    summary: "地区、人数和所需空间",
    title: "先说说你想建什么样的家",
    description: "填写家庭和场地条件，选出日常生活与牧业生产需要的空间。",
    tasks: [
      { title: "家庭与场地", detail: "填写建造地区、家庭人数和投入偏好。" },
      { title: "生活与生产", detail: "勾选居住、储藏、牲畜棚圈等模块，再补充你在意的条件。" },
    ],
    carry: "需求清单用于整理下一步的四套候选方案。",
    graphicLabel: "居住、储藏和棚圈三个需求组合成空间模块。",
    route: "/needs",
    action: "开始填写需求",
  },
  {
    id: "design",
    label: "比较方案",
    summary: "看平面，选适合的一套",
    title: "从四套候选中选出合适的方案",
    description: "看懂每套方案怎样安排起居、过渡空间和储藏，再决定更喜欢哪一种。",
    tasks: [
      { title: "看各套的区别", detail: "查看平面和方案说明，了解空间布局与推荐依据。" },
      { title: "并排比较", detail: "选两套一起看，确认后带着选定方案进入建设资料。" },
    ],
    carry: "把选定的方案和原有需求一起带到建设资料。",
    graphicLabel: "逐一展开四种平面组合，标出选中的候选方案。",
    route: "/design",
    action: "查看候选方案",
  },
  {
    id: "build",
    label: "建设资料",
    summary: "看装配图与材料清单",
    title: "把选定的方案整理成建设资料",
    description: "按方案查看装配示意、建设阶段和所需材料，为后续沟通准备同一份资料。",
    tasks: [
      { title: "看怎样建", detail: "查看装配阶段，以及需要结合场地确认的事项。" },
      { title: "拿到材料清单", detail: "查看各材料的用途，导出建设资料供后续核对。" },
    ],
    carry: "材料清单随方案带到厂家材料页。",
    graphicLabel: "选中平面分解为基础、钢骨架和围护三层装配示意。",
    route: "/build",
    action: "查看建设资料",
  },
  {
    id: "suppliers",
    label: "对接厂家",
    summary: "点材料，查看示例供应方",
    title: "先选材料，再找供应方",
    description: "从当前方案需要的材料出发，按类别找到可进一步咨询的示例资源。",
    tasks: [
      { title: "从材料名出发", detail: "查看材料用途，点击材料筛选对应类别的供应方。" },
      { title: "带着方案去比较", detail: "比较供货和安装条件，把意向资源存入本地对接清单。" },
    ],
    carry: "保留方案与材料对接记录，供后续沟通。",
    graphicLabel: "从同一份方案的围护、骨架、填充材料匹配到三类供应方。",
    route: "/suppliers",
    action: "浏览厂家材料",
  },
  {
    id: "acceptance",
    label: "施工记录",
    summary: "按阶段记录待确认事项",
    title: "把施工现场的信息按阶段记下来",
    description: "对照阶段清单留存进度和问题，方便之后回看并交给专业人员确认。",
    tasks: [
      { title: "逐项核对", detail: "查看五个施工阶段的检查项，记录经手人和现场备注。" },
      { title: "留存阶段记录", detail: "查看已记录阶段并导出，便于整理后续需要复核的事项。" },
    ],
    carry: "汇总施工记录，交给专业团队复核。",
    graphicLabel: "在平面上依次标记基础、主体和收边部位的检查记录。",
    route: "/acceptance",
    action: "查看施工记录",
  },
] as const;

const spaces = ["居住", "储藏", "棚圈"];
const variants = [0, 1, 2, 3];

function Plan({ variation = 0 }: { variation?: number }) {
  return (
    <div className={`method-plan method-plan--${variation}`}>
      {spaces.map((space) => <span key={space} />)}
    </div>
  );
}

function FlowDiagram({ stage }: { stage: (typeof journey)[number]["id"] }) {
  switch (stage) {
    case "needs":
      return (
        <div className="method-needs">
          <div className="method-needs__inputs">
            {spaces.map((space) => <span key={space}>{space}</span>)}
          </div>
          <ArrowRight size={23} />
          <Plan />
        </div>
      );
    case "design":
      return (
        <div className="method-variants">
          {variants.map((index) => (
            <div className="method-variant" key={index}>
              <Plan variation={index} />
              <span>方案 {index + 1}{index === 1 && <Check size={14} />}</span>
            </div>
          ))}
        </div>
      );
    case "build":
      return (
        <div className="method-assembly">
          <div className="method-assembly__layers">
            <div className="method-assembly__layer method-assembly__layer--base"><Plan variation={1} /></div>
            <div className="method-assembly__layer method-assembly__layer--frame"><Plan variation={1} /></div>
            <div className="method-assembly__layer method-assembly__layer--cover"><Plan variation={1} /></div>
          </div>
          <div className="method-assembly__labels"><span>屋面围护</span><span>主体骨架</span><span>选定平面</span></div>
        </div>
      );
    case "suppliers":
      return (
        <div className="method-suppliers">
          <span>所需材料</span><span>供应方类别</span>
          {[["轻钢型材", "结构构件"], ["屋面板", "围护板材"], ["草质填充块", "保温填充"]].map(([material, supplier]) => (
            <div className="method-supplier" key={material}>
              <span>{material}</span><i /><span>{supplier}</span>
            </div>
          ))}
        </div>
      );
    case "acceptance":
      return (
        <div className="method-review">
          <div className="method-review__plan">
            <Plan variation={1} />
            {[1, 2, 3].map((point) => <span className="method-review__point" key={point}>{point}</span>)}
          </div>
          <div className="method-review__checks">
            {["场地与基础", "主体与围护", "收边与交付"].map((phase) => <span key={phase}><Check size={15} />{phase}</span>)}
          </div>
        </div>
      );
  }
}

function MethodAnimation({ step }: { step: (typeof journey)[number] }) {
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(reducedMotionLayout).matches);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(!reducedMotion);
  const [finished, setFinished] = useState(false);
  const [instance, setInstance] = useState(0);
  const figure = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = figure.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setVisible(true);
      observer.disconnect();
    }, { threshold: .28 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const query = window.matchMedia(reducedMotionLayout);
    const update = () => {
      setReducedMotion(query.matches);
      setPlaying(!query.matches);
      setFinished(false);
      setInstance((previous) => previous + 1);
    };
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  function togglePlayback() {
    if (finished) {
      setInstance((previous) => previous + 1);
      setFinished(false);
      setPlaying(true);
    } else {
      setPlaying((previous) => !previous);
    }
  }

  const playbackLabel = finished ? "重播" : playing ? "暂停" : "继续播放";

  return (
    <figure className="showcase-method__figure" ref={figure}>
      <div className="showcase-method__graphic" key={instance} data-playing={visible && playing}>
        <div className="showcase-method__canvas" role="img" aria-label={step.graphicLabel}>
          <div aria-hidden="true"><FlowDiagram stage={step.id} /></div>
        </div>
        {!reducedMotion && (
          <div className="showcase-method__track" aria-hidden="true">
            <span onAnimationEnd={() => { setFinished(true); setPlaying(false); }} />
          </div>
        )}
      </div>
      <figcaption>
        {step.label}<span>流程示意</span>
        {!reducedMotion && (
          <button type="button" className="showcase-method__playback" onClick={togglePlayback}>
            {finished ? <RotateCcw size={14} /> : playing ? <Pause size={14} /> : <Play size={14} />}
            {playbackLabel}
          </button>
        )}
      </figcaption>
    </figure>
  );
}

export default function ShowcaseMethod() {
  const [selected, setSelected] = useState(0);
  const [compact, setCompact] = useState(() => window.matchMedia(compactLayout).matches);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const panel = useRef<HTMLDivElement>(null);
  const componentId = useId();
  const panelId = `${componentId}-panel`;
  const step = journey[selected];
  const previous = journey[selected - 1];
  const next = journey[selected + 1];

  useEffect(() => {
    const query = window.matchMedia(compactLayout);
    const update = () => setCompact(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  function selectStep(index: number, focus = false) {
    setSelected(index);
    if (focus) tabs.current[index]?.focus({ preventScroll: true });
  }

  function continueFromPanel(index: number) {
    selectStep(index);
    if (!panel.current) return;
    panel.current.focus({ preventScroll: true });
    if (panel.current.getBoundingClientRect().top < 80) {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      panel.current.scrollIntoView({ block: "start", behavior: reducedMotion ? "auto" : "smooth" });
    }
  }

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const before = compact ? "ArrowLeft" : "ArrowUp";
    const after = compact ? "ArrowRight" : "ArrowDown";
    const last = journey.length - 1;
    let target = index;
    if (event.key === before) target = (index + last) % journey.length;
    else if (event.key === after) target = (index + 1) % journey.length;
    else if (event.key === "Home") target = 0;
    else if (event.key === "End") target = last;
    else return;
    event.preventDefault();
    selectStep(target, true);
  }

  return (
    <section id="method" className="showcase-method" tabIndex={-1} aria-labelledby={`${componentId}-heading`}>
      <div className="sh-shell">
        <header className="showcase-method__header">
          <div>
            <p className="sh-section-label">使用流程</p>
            <h2 id={`${componentId}-heading`}>从建房需求到施工记录</h2>
          </div>
          <p>从一份建房需求出发，跟着同一套方案看空间组合、材料对接和现场记录。</p>
        </header>

        <div className="showcase-method__guide">
          <div className="showcase-method__steps" role="tablist" aria-label="建房流程" aria-orientation={compact ? "horizontal" : "vertical"}>
            {journey.map((item, index) => (
              <button
                key={item.id}
                ref={(element) => { tabs.current[index] = element; }}
                id={`${componentId}-tab-${item.id}`}
                className="showcase-method__tab"
                type="button"
                role="tab"
                aria-selected={selected === index}
                aria-controls={panelId}
                tabIndex={selected === index ? 0 : -1}
                onClick={() => selectStep(index)}
                onKeyDown={(event) => handleTabKey(event, index)}
              >
                <span className="showcase-method__number" aria-hidden="true">{index + 1}</span>
                <span className="showcase-method__tab-copy">
                  <strong>{item.label}</strong>
                  <span>{item.summary}</span>
                </span>
              </button>
            ))}
          </div>

          <div
            className="showcase-method__panel"
            ref={panel}
            id={panelId}
            role="tabpanel"
            aria-labelledby={`${componentId}-tab-${step.id}`}
            tabIndex={0}
          >
            <div className="showcase-method__detail" key={step.id}>
              <div className="showcase-method__copy">
                <h3>{step.title}</h3>
                <p className="showcase-method__description">{step.description}</p>
                <dl className="showcase-method__tasks">
                  {step.tasks.map((task) => (
                    <div key={task.title}><dt>{task.title}</dt><dd>{task.detail}</dd></div>
                  ))}
                </dl>
                <p className="showcase-method__carry"><Check size={16} aria-hidden="true" />{step.carry}</p>
                <Link className="sh-primary showcase-method__action" to={step.route}>
                  {step.action}<ArrowRight size={17} aria-hidden="true" />
                </Link>
              </div>
              <MethodAnimation step={step} />
            </div>

            <div className="showcase-method__sequential">
              {previous ? (
                <button type="button" onClick={() => continueFromPanel(selected - 1)}>
                  <ArrowLeft size={16} aria-hidden="true" /><span>{previous.label}</span>
                </button>
              ) : <span />}
              {next && (
                <button type="button" onClick={() => continueFromPanel(selected + 1)}>
                  <span>下一步：{next.label}</span><ArrowRight size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
