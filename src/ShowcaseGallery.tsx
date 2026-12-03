import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ImagePlus, Maximize2, Minimize2, Pause, Play } from 'lucide-react';
import { publicAsset } from './config';
import './showcase-gallery.css';

type ModelImage = {
  id: string;
  src: string;
  title: string;
  caption: string;
  width: number;
  height: number;
  position?: string;
  animation?: string;
  source?: string;
};

const schemeReferences: ModelImage[] = [
  {
    id: 'desert-context', src: '/showcase/field-house.webp', title: '建筑与沙漠环境',
    caption: '从沙地看拱顶牧居的体量和入口。', width: 1700, height: 953,
    position: 'center 38%', source: '团队演示稿项目影像，第 15 页',
  },
  {
    id: 'desert-elevation', src: '/showcase/desert-elevation.webp', title: '沙丘中的牧居外观',
    caption: '从远处看牧居、沙丘与进场道路的关系。', width: 1500, height: 999,
    position: 'center 50%', source: '团队演示稿项目影像，第 21 页',
  },
  {
    id: 'night-scene', src: '/assets/house-night.jpg', title: '夜间建筑场景',
    caption: '夜色中，室内灯光透过拱顶住宅的围护。', width: 1800, height: 1350,
    position: 'center 76%', source: '团队演示稿项目影像，第 19 页',
  },
];

const pendingSchemeImages = 9 - schemeReferences.length;

const interiorScenes = [
  { id: 'living', title: '客厅', caption: '低矮沙发与木几靠近落地窗，拱顶下留出共享的起居空间。' },
  { id: 'dining', title: '餐厅', caption: '木质长桌与长凳围合出一家人用餐的空间。' },
  { id: 'kitchen', title: '厨房', caption: '沿墙布置台面、水槽和收纳，让中央通道保持开敞。' },
  { id: 'bedroom', title: '卧室', caption: '木床靠近侧窗，柔和的日光照亮夯土色墙面与织物。' },
  { id: 'storage', title: '储物间', caption: '沿墙的搁板与挂钩收纳工具和日常用品，中央留出取用通道。' },
  { id: 'stair', title: '楼梯与平台', caption: '从楼梯中段观察上层平台、细钢栏杆和拱顶采光带。' },
  { id: 'vestibule', title: '入口门斗', caption: '换鞋凳与挂钩靠近入口，两道门之间留出过渡空间。' },
  { id: 'reading', title: '上层阅读角', caption: '低座和书架布置在上层拱顶下，利用天窗引入的自然光。' },
  { id: 'washroom', title: '盥洗室', caption: '洗手台和淋浴区安排在紧凑的空间里。' },
  { id: 'laundry', title: '洗衣区', caption: '洗衣机、水槽和晾衣杆集中布置，方便洗涤和晾晒。' },
  { id: 'workbench', title: '工具维修角', caption: '工作台、台钳和挂放的手工具，为日常修理留出一角。' },
];

const chapters: {
  id: string;
  label: string;
  summary: string;
  images: ModelImage[];
}[] = [
  {
    id: 'exterior', label: 'AI方案生成',
    summary: '从场地条件和居住需求出发，比较不同的牧居方案。这里先展示团队的建筑参考图。',
    images: schemeReferences,
  },
  {
    id: 'interior', label: '室内与生活',
    summary: '从客厅、厨房到卧室和储物间，看看拱顶下的日常空间如何布置。',
    images: [
      {
        id: 'interior-study', src: '/assets/house-interior.jpg', title: '拱顶下的室内空间',
        caption: '室内效果图展示楼梯、走廊与独立房间。', width: 1800, height: 1013,
      },
      ...interiorScenes.map(({ id, title, caption }) => ({
        id: `interior-${id}`,
        src: `/assets/interior/${id}.webp`,
        title,
        caption,
        width: 1280,
        height: 720,
        source: 'AI 生成室内效果示意',
      })),
    ],
  },
  {
    id: 'assembly', label: '装配过程',
    summary: '从场地与基础到现场检查，用六段动图了解主要的装配与检查节点。',
    images: [
      { id: 'foundation', title: '场地与基础', caption: '预制基础构件吊至基础网格，与相邻构件对位。' },
      { id: 'frame', title: '钢骨架装配', caption: '弧形钢梁吊至柱顶，与前排柱头对位。' },
      { id: 'roof', title: '屋面与围护安装', caption: '两片弧形金属屋面板依次落位。' },
      { id: 'wall', title: '墙体填充', caption: '草质填充块依次进入钢骨架墙格。' },
      { id: 'opening', title: '门窗与收边', caption: '玻璃单元扶正后，与洞口对齐并落位。' },
      { id: 'inspection', title: '现场检查', caption: '沿门窗下沿展开卷尺，示意交付前的收口量测。' },
    ].map((step) => ({
      ...step,
      src: `/showcase/assembly/${step.id}.webp`,
      animation: `/showcase/assembly/${step.id}.animated.webp`,
      width: 640,
      height: 480,
      source: '装配动画示意',
    })),
  },
];

type ZoomHandler = (id: string, button: HTMLButtonElement) => void;

function GalleryImage({ image, expanded, showTitle, playing, onToggle }: {
  image: ModelImage;
  expanded: boolean;
  showTitle: boolean;
  playing: boolean;
  onToggle: ZoomHandler;
}) {
  const ZoomIcon = expanded ? Minimize2 : Maximize2;
  const src = playing && image.animation ? image.animation : image.src;
  return (
    <figure className={`sh-gallery-card${expanded ? ' is-enlarged' : ''}`}>
      <button
        type="button"
        className="sh-gallery-image-button"
        aria-label={`${expanded ? '收起' : '放大'}：${image.title}`}
        aria-expanded={expanded}
        onClick={(event) => onToggle(image.id, event.currentTarget)}
      >
        <img
          src={publicAsset(src)}
          alt={image.title}
          width={image.width}
          height={image.height}
          loading="lazy"
          decoding="async"
          style={{ objectPosition: image.position }}
        />
        <span className="sh-gallery-image-action" aria-hidden="true">
          {expanded && '收起'}
          <ZoomIcon size={13} />
        </span>
      </button>
      {(expanded || showTitle) && (
        <figcaption className="sh-gallery-caption">
          <strong>{image.title}</strong>
          {(expanded || image.animation) && <p>{image.caption}</p>}
          {expanded && <small>{image.source ?? '来源：团队演示稿的三维模型与效果图'}</small>}
        </figcaption>
      )}
    </figure>
  );
}

export default function ShowcaseGallery() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPlaying(!preference.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  function toggleZoom(id: string, button: HTMLButtonElement) {
    button.focus({ preventScroll: true });
    setExpandedId((previous) => previous === id ? null : id);
    requestAnimationFrame(() => button.scrollIntoView({ block: 'nearest', behavior: 'instant' }));
  }

  return (
    <section
      id="gallery"
      className="sh-gallery"
      aria-labelledby="sh-gallery-heading"
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && expandedId) {
          event.preventDefault();
          setExpandedId(null);
          const focused = document.activeElement;
          if (focused instanceof HTMLButtonElement) {
            requestAnimationFrame(() => focused.scrollIntoView({ block: 'nearest', behavior: 'instant' }));
          }
        }
      }}
    >
      <div className="sh-shell">
        <header className="sh-gallery-heading-row">
          <div>
            <p className="sh-section-label">建筑展示</p>
            <h2 id="sh-gallery-heading">牧居的空间与建造</h2>
          </div>
          <p className="sh-gallery-intro">从设计方案和室内空间，看到牧居如何装配。</p>
        </header>

        <div className="sh-gallery-chapters">
          {chapters.map((chapter, index) => (
            <article id={`model-${chapter.id}`} className="sh-gallery-chapter" key={chapter.id} tabIndex={-1} aria-labelledby={`model-${chapter.id}-heading`}>
              <div className="sh-gallery-chapter-copy">
                <span className="sh-gallery-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <h3 id={`model-${chapter.id}-heading`}>{chapter.label}</h3>
                <p>{chapter.summary}</p>
                {chapter.id === 'exterior' && (
                  <Link className="sh-gallery-records-link" to="/needs">体验方案生成 <span aria-hidden="true">↗</span></Link>
                )}
                {chapter.id === 'assembly' && (
                  <div className="sh-gallery-actions">
                    <button className="sh-gallery-play" type="button" onClick={() => setPlaying(!playing)}>
                      {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                      {playing ? '暂停动图' : '播放动图'}
                    </button>
                    <Link className="sh-gallery-records-link" to="/acceptance">查看施工记录 <span aria-hidden="true">↗</span></Link>
                  </div>
                )}
              </div>
              <div className={`sh-gallery-grid is-${chapter.id}`}>
                {chapter.images.map((image) => (
                  <GalleryImage
                    key={image.id}
                    image={image}
                    expanded={expandedId === image.id}
                    showTitle={chapter.id !== 'interior'}
                    playing={playing}
                    onToggle={toggleZoom}
                  />
                ))}
                {chapter.id === 'exterior' && Array.from({ length: pendingSchemeImages }, (_, index) => (
                  <div className="sh-gallery-card sh-scheme-placeholder" key={index} aria-hidden="true">
                    <div><ImagePlus size={22} strokeWidth={1.5} /></div>
                    <p>方案图待补</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
