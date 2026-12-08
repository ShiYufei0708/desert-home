import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Maximize2, Minimize2, Pause, Play } from 'lucide-react';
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
  thumbnailContrast?: number;
  animation?: string;
  source?: string;
};

const schemeImages: ModelImage[] = [
  { id: '03', title: '双拱顶布局', caption: '两组拱顶下分别布置卧室和起居空间。', thumbnailContrast: 1.32 },
  { id: '06', title: '拱顶双卧', caption: '两间卧室分布在卫浴两侧，餐厨与客厅沿外墙相连。' },
  { id: '10', title: '长廊连排', caption: '沿外侧布置长廊，串联卧室、餐厅和起居区。', thumbnailContrast: 1.39 },
  { id: '11', title: '拱顶夹层', caption: '拱顶下布置上下两层起居空间，入口连接前庭。', thumbnailContrast: 1.33 },
  { id: '01', title: '双体连廊', caption: '玻璃连廊连接起居和卧室两侧。', thumbnailContrast: 1.17 },
  { id: '02', title: '转角布局', caption: '卧室从起居区侧翼伸出，形成转角布局。', thumbnailContrast: 1.18 },
  { id: '04', title: '两卧分置', caption: '两间卧室分列两端，餐厨与起居空间位于中间。' },
  { id: '05', title: '侧置卧室', caption: '卧室位于一侧，餐厨、客厅和卫浴沿另一侧排布。' },
  { id: '07', title: '一卧开放起居', caption: '客厅与餐厨相通，卫浴位于卧室与起居区之间。' },
  { id: '08', title: '带独立工作区', caption: '在卧室旁布置独立工作区，餐厨与客厅相连。' },
  { id: '09', title: '一字排布', caption: '卧室、客厅和餐厨沿纵向依次排列。', width: 1448, height: 1086, thumbnailContrast: 1.23 },
  { id: '12', title: '中心起居布局', caption: '以客餐厅为中心，向外连接两间卧室和储物空间。', thumbnailContrast: 1.28 },
].map(({ id, title, caption, width = 1500, height = 1280, thumbnailContrast }) => ({
  id: `scheme-${id}`,
  src: `/showcase/schemes/${id}.webp`,
  title,
  caption,
  width,
  height,
  thumbnailContrast,
}));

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
  images: ModelImage[];
}[] = [
  {
    id: 'exterior', label: 'AI方案生成',
    images: schemeImages,
  },
  {
    id: 'interior', label: '室内与生活',
    images: [
      {
        id: 'interior-study', src: '/assets/house-interior.jpg', title: '拱顶下的室内空间',
        caption: '室内效果图展示楼梯、走廊与独立房间。', width: 1800, height: 1013,
        source: '来源：团队演示稿的三维模型与效果图',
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
    images: [
      { id: 'foundation', title: '场地与基础', caption: '预制基础吊装就位' },
      { id: 'frame', title: '钢骨架装配', caption: '弧梁吊装对位' },
      { id: 'roof', title: '屋面与围护安装', caption: '弧形屋面板就位' },
      { id: 'wall', title: '墙体填充', caption: '草质砌块嵌填' },
      { id: 'opening', title: '门窗与收边', caption: '玻璃单元对位' },
    ].map<ModelImage>((step) => ({
      ...step,
      src: `/showcase/assembly/${step.id}.webp`,
      animation: `/showcase/assembly/${step.id}.animated.webp`,
      width: 640,
      height: 480,
      source: '装配动画示意',
    })).concat({
      id: 'inspection',
      title: '现场检查',
      caption: '节点与围护核查',
      src: '/showcase/assembly/inspection-structure.webp',
      width: 640,
      height: 480,
      source: '现场检查示意',
    }),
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
  const isInspection = image.id === 'inspection';
  return (
    <figure
      className={`sh-gallery-card${expanded ? ' is-enlarged' : ''}`}
      style={expanded ? { '--sh-gallery-image-ratio': image.width / image.height } as CSSProperties : undefined}
    >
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
          style={{
            objectPosition: image.position,
            '--sh-thumbnail-contrast': image.thumbnailContrast,
          } as CSSProperties}
        />
        {isInspection && playing && (
          <span className="sh-gallery-inspection-points" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        )}
        <span className="sh-gallery-image-action" aria-hidden="true">
          {expanded && '收起'}
          <ZoomIcon size={13} />
        </span>
      </button>
      {(expanded || showTitle) && (
        <figcaption className="sh-gallery-caption">
          <strong>{image.title}</strong>
          {(expanded || image.animation || isInspection) && <p>{image.caption}</p>}
          {expanded && image.source && <small>{image.source}</small>}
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
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
