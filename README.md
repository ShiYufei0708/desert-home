# 沙漠里的家 · 牧民端

用于项目讲解、现场演示和 PPT 截图的可交互前端。采用 React 19、TypeScript、Vite、React Router 与 Tailwind CSS，以本地预设方案和浏览器存储串联需求、设计、材料对接与施工阶段记录。

## 安装与启动

```sh
npm install
npm run dev
```

打开 `http://localhost:5180/`。开发服务器仅监听本机 `127.0.0.1`。

```sh
npm run build
```

构建先执行 TypeScript 检查，再生成静态站点 `dist/`。

## GitHub Pages

仓库的 Pages 发布来源为 **GitHub Actions**。推送到 `main` 后，[发布工作流](.github/workflows/pages.yml)会安装依赖、根据仓库路径构建页面，并发布产物。工作流也可在 Actions 中手动运行。

本地验证仓库子路径可运行 `npm run build -- --mode pages --base /desert-home/`。工作流会为五个子页面各写入一个静态入口，使直接访问和刷新都能加载应用。

## 六个页面与演示流程

| 路由 | 页面 | 可演示内容 |
| --- | --- | --- |
| `/` | 平台首页 | 牧居三维模型、牧区生活、分步流程、建筑展示、材料推荐与研究依据 |
| `/needs` | 需求输入 | 六类生活与生产模块多选，地区、人数、投入偏好、关注点与补充描述 |
| `/design` | AI 方案 | 生成过程演示、四个候选方案、两方案比较、概念平面和资料依据、确认方案 |
| `/build` | 建设方案 | 当前方案的装配参考、按需求筛选的材料清单、建设资料导出 |
| `/suppliers` | 厂家与材料 | 按材料查看关联供应方及产品公开资料，支持比较及保存和导出本地对接记录 |
| `/acceptance` | 施工验收 | 五阶段的清单、记录人、备注、阶段保存及 JSON 导出；状态均待专业确认 |

主流程为 **输入需求 → AI 生成四个候选方案 → 比较并选择 → 生成建设资料 → 选择厂家与材料并整理对接意向 → 施工阶段记录**。生成与选方案共同使用 `/design`，六步流程对应首页加五个工作页面。

四个预设候选为暖居缓冲型、团聚起居型、生产储物型、灵活组合型，分别展示入口缓冲、开阔起居、生产储物和空间组合的取舍。平面可点击查看房间说明；面积和布局均为概念示意。

未生成建设包时可预览相关页面；选择供应方和填写施工记录需要先确认方案并生成建设包。页面也提供明确的“载入示例建设包”入口。材料清单随是否选择能源配套而调整。

## 本地保存与状态衔接

- 需求、方案、建设包、供应方选择、本地对接记录和施工记录保存在 localStorage，键名为 `desert-home-herder-showcase-v2`；刷新后恢复当前浏览器状态。
- 修改需求或更换方案会清除相应后续资料；改变供应方会清除旧对接单及后续记录。
- 修改阶段清单或备注会撤销该阶段的已记录标识；修改记录人会撤销所有阶段的已记录标识，需重新保存。
- 重置演示需确认，确认后恢复初始需求并清除当前流程记录。存储失败会提示，不显示保存成功。
- TXT 和 JSON 下载均由浏览器生成，不上传服务器。不同浏览器、设备和访问地址不会共享这些记录。

## 数据与演示边界

`src/demo-v2.ts` 定义预设方案、材料目录、供应方公开资料、五个施工记录阶段及状态变更；`src/PresentationApp.tsx` 和 `src/presentation.css` 实现当前六页展示。没有真实模型推理、自动施工图生成、实时库存或报价，也不发送询价、不创建订单。

`src/knowledge.json` 与 `public/evidence/` 保留种子知识记录、证据附件、待团队复核状态和候选规则。方案依据关联 K16 缓冲空间、K17 空间组合；围护构造关联 K14。不能把模拟说明当作实测结论，也不能据此保证适用于具体场地。

建筑和装配图取自团队项目展示或根据其素材制作。建筑影像为既有项目参考，不是本次 AI 生成的新效果图；施工图片不代表用户项目已经完成。新疆为场景示例。企业及产品可查阅公开资料，实际供货和合作情况由项目单独确认。材料规格、数量、费用、结构与验收需专业团队确认。

## 配套知识管理端地址

GitHub Pages 版直接在来源抽屉中展示图文证据。若已有独立托管的知识管理端，可在 GitHub 仓库的 Actions 变量中配置 `VITE_KNOWLEDGE_URL`，重新部署后展示对应的记录链接。本地开发仍可连接同一主机的 5181 端口。

## 首页素材与画廊

首页 `#overview`、`#method`、`#gallery`、`#materials`、`#research` 可直接链接。使用流程用动态图解展示需求、候选方案、建设资料、厂家对接和施工记录的变化。AI 方案生成展区沿用 `#model-exterior` 链接，按四列三行展示项目团队提供的十二张方案剖视图，可点击放大。展区参考 [RoboHome 的 Method 与 Gallery](https://roboparty.github.io/RoboHome/#gallery)。室内右侧按四列三行展示原效果图与十一张室内空间示意。

装配过程以三列两行展示场地与基础、钢骨架、屋面围护、墙体填充、门窗收边和现场检查。前五组使用 WebP 动图，现场检查用高亮依次标出检查部位。图片位于 `public/showcase/assembly/`，六组演示可整体切换播放。系统启用减少动态效果时默认显示封面。建筑展示的图片在页内点击放大，再次点击或按 Escape 收起。装配区可跳转施工记录。

首页材料推荐在每项左侧展示三维小图，右侧保留材料分类、名称、用途和核对提示。`浏览全部材料` 从右侧打开单列目录，点选材料在目录内展开对应厂商、所在地与产品资料。首页推荐卡片可跳转到完整厂家页，链接形如 `/suppliers?material=M01#sh-suppliers-resources`。室内截图见根目录 `screenshots/herder-inline-20261203/`，装配截图见 `screenshots/herder-gallery-20261203/`，材料截图见 `screenshots/herder-assembly-20261203/`。

### 首屏封面

`public/showcase/hero-desert-cutaway-transparent.webp` 由内置 ImageGen 以用户提供的建筑剖视图和上一版有羊群、皮卡、草砖的封面为参考制作。最终封面使用带透明通道的 WebP，直接透出页面的暖白底色。

> Edit reference 1, the supplied three-dimensional desert-home architectural cutaway, for use as the website hero. Keep the original building geometry, materials, exact three-quarter viewpoint, semicircular forecourt wall, exposed two living levels, stair, both tables and their furniture, and the pale transparent blue arched technical shell and blue wireframe closely faithful. Keep the entire building and courtyard visible. Extend the ground outward to a moderately wide landscape composition about 3:2 with sufficient breathing room, without distorting the building. Replace the plain white-to-gray studio background with a barely textured warm ivory sand vignette that gradually reaches exactly #f8f5ed at all four edges, with no horizon or hard ground patch edge. Borrow the small decorative elements from reference 2 only: three little sheep outside the left side of the courtyard, a small off-white ranch pickup and a small stack of three or four golden straw construction blocks on the spare ground to the right. Keep these props at believable miniature scale and out of the view of the building and rooms. Match sunlight, shadow direction and aerial perspective. Understated architectural visualization, no text or labels, no border, no watermark. Do not borrow the building or construction scaffolding from reference 2.

**透明背景编辑提示词**

> Edit the supplied architectural website hero image. Change only its background: fully remove the broad warm sand-colored textured field outside the building and courtyard. Make the entire surrounding canvas TRUE TRANSPARENT ALPHA, not white, not cream, not a pictured checkerboard. Retain barely visible neutral-warm soft contact shadows immediately under the physical objects and the courtyard wall, feathered quickly to zero alpha. Crucially, keep the image composition and view exactly the same as the reference, with the huge curved forecourt wall, the sand floor inside the courtyard, the building and all furnishings, blue translucent cutaway structure and delicate thin blue arch lines, three sheep at the left, and the pickup and stacked straw blocks at the right, all cleanly outlined and still visible. Through the hollow/open parts of the blue roof, let the transparent canvas show through, but do not erase thin blue lines. Keep full landscape 3:2 framing and all elements in their current positions and at their current size. Do not add a ground plane, fog, haze, gradients of background color, text, borders, decorations or changes to lighting. The result should read as an architectural model floating cleanly against a warm off-white webpage painted by CSS.

### 室内效果图生成记录

十一张 1280 × 720 WebP 素材位于 `public/assets/interior/`。使用内置 ImageGen，每张均以 `public/assets/house-interior.jpg` 为风格参考，提示词由下列通用部分及表中的空间描述组成。

> One wide 16:9 landscape architectural visualization of a new view INSIDE the same modest modular desert home as the reference. Match the original restrained architectural CGI: deep brown woven reed barrel-vault soffit, an elongated narrow ridge skylight, warm sand-colored earthen walls, dark slim exposed steel, graphite ribbed flooring, modest timber doors and clear daylight, with quiet shadows and a pale arid landscape if visible. Use an eye-level architectural camera, straight verticals, a habitable but simple material palette, enough headroom and breathing room for a centered website thumbnail. Render one coherent room, with no people, text, logos, illustration border, or collage. Scene:

| 文件 | 空间描述 |
| --- | --- |
| `living.webp` | Living room under the arch with a low warm neutral sofa, a timber bench, and a small table beside a tall glazed opening. The sofa reads clearly at thumbnail scale. |
| `dining.webp` | Family dining area with a simple timber dining table and benches, a glimpse of the textured shelter and soft roof light. Make the dining table the clear main subject. |
| `kitchen.webp` | Everyday kitchen with a compact run of warm timber cabinets, matte worktop, sink and practical open shelf beneath the curved roof, no island or luxury finishes. |
| `bedroom.webp` | Quiet compact bedroom with a simple low timber bed and muted woven blanket, a small bedside shelf and a recessed side window. Keep the soft daylight, earthen wall, and woven vault visible. |
| `storage.webp` | A practical storage room just beside the hall, with built-in timber shelves, canvas bags, a few boxes and hooks for tools; show the shelving and a clear working aisle. Avoid warehouse scale. |
| `stair.webp` | A new viewpoint from halfway up the stairs, looking toward the upper landing and down into the hall, with the original slender steel stair railing and the rhythmic woven vault and skylight sweeping across the top. The stairs and landing are the clear focal point. |
| `vestibule.webp` | An indoor view of the sheltered entrance vestibule showing a timber boot bench, a few simple coat hooks, and the pair of separated outer and inner doors, with soft reflected sunlight. |
| `reading.webp` | An intimate upper-level reading nook just under the sloping woven vault beside the skylight, with a low timber seat, one neutral cushion and a small bookshelf, looking across the space at eye level. |
| `washroom.webp` | A compact everyday washroom with a simple ceramic basin and mirror beside a discreet walk-in shower. Its matte mineral wall finish and tiled floor enclose the wet zone. Show the woven vault over the dry entry for continuity with the original house. |
| `laundry.webp` | A modest laundry niche with a recognizable front-loading washing machine, deep utility sink and a slender drying rail catching window light. Put a mineral splashback at the sink and keep timber and woven details in the dry zone. |
| `workbench.webp` | An intimate repair corner beside a side window, with a sturdy timber workbench, one mounted vise and a few everyday hand tools on hooks. Frame the bench as the focal point, with quiet daylight highlighting the working surface. |

### 装配示意图生成记录

两张图均使用内置 ImageGen，参考 `public/assets/assembly-frame.jpg` 与 `public/assets/assembly-envelope.jpg`，以 1100 × 825 WebP 保存。

**`public/assets/assembly-wall-infill.webp`**

> Use case: stylized-concept. Asset type: one 4:3 landscape raster illustration for the Desert Home website construction sequence. Create a fresh 3D miniature architectural rendering of the wall-infill installation stage. Image 1 is the reference for the galvanized steel bay spacing, scale of the crew and the high three-quarter orthographic camera. Image 2 is the reference for the same compact arched shelter, understated corrugation, sun angle and neutral sand ground. Render the same building in a matching shallow aerial three-quarter view. Part of the gray arched roof is installed. On the near face, show a clearly visible run of golden compressed-straw blocks sitting between the gray steel posts of the lower wall bays, with one or two bays still open adjacent to the infill. Show two or three small muted gray worker figures carrying or fitting one straw block, with a modest stack of matching blocks nearby. The run of visible straw wall is the visual focus. Use warm mottled pale-beige desert ground filling the frame, sun from upper left, restrained shadows, matte surfaces and understated neutral colors. Use the soft, slightly simplified architectural visualization look from the references, with the shelter and team arranged as one legible miniature scene and generous breathing room inside all four picture edges. No horizon, blue sky, diagram graphics, outlines, borders, annotation, labels, logos or text. Aim for a 4:3 landscape composition.

**`public/assets/assembly-opening-fit.webp`**

> Use case: stylized-concept. A new 4:3 landscape card image in an architectural assembly series, for fitting doors and windows. Reference 1 is the miniature rendering style, worker scale and sand surface. Reference 2 is the same building and camera to match: a low arched silver-gray corrugated shelter, blue roof strip, broad front gable and low semicircular tan entrance wall. Keep its high three-quarter near-orthographic view and matte surfaces, warm beige sand extending to every edge, soft high-left sunlight and small muted gray workers. Show the stage after roof installation: preserve the arched roof and model framing, with two miniature workers lifting one clearly visible blue-gray glazed door/window unit into the front gable opening. One dark warm-gray glazed panel is already fitted next to it. A spare piece of trim rests nearby. Keep the entire building and entrance legible, with some open sand around the model. No text, arrows, annotation, borders, logos, dimensions, photo backdrop or extra structures.

### 材料示意图生成记录

`public/showcase/materials/` 内的四张 WebP 使用同一段 ImageGen 提示词，并在末尾追加下表中的对象描述与句号。

> A square thumbnail for a Chinese desert architecture showcase website. Stylized non-photographic architectural 3D product illustration, calm refined material-library aesthetic. Center an isolated single building-material sample in a three-quarter isometric view on a flat, very pale warm oat background (#efe6d8), subtle ambient contact shadow, soft studio lighting from upper left. The silhouette must read clearly at 120 by 120 pixels, occupies 72 percent of canvas, ample even margin. Quiet warm neutrals, light texture, matte surfaces. No people, no scenery, no text, no logos, no borders, no watermark, no interface. Subject:

| 文件 | 对象描述 |
| --- | --- |
| `straw.webp` | a cutaway cube of compressed golden straw insulation with a smooth thin sand-colored earthen plaster face partially peeled back to reveal dense straw fibers; recognizable building wall infill cross section, one compact cohesive sample |
| `frame.webp` | a compact assembly of three light galvanized steel C-channel members forming one simple right-angle structural frame joint, muted graphite-silver tones, crisp edges and a few modest bolt details, visibly architectural framing sample |
| `opening.webp` | a compact standing rectangular opening component with simple warm gray metal frame and two pale translucent blue glass panes, a short warm sand reveal around the frame, recognizable architectural double panel window sample |
| `roof.webp` | a neat slightly curved section of ribbed gray metal roofing sheet lifted at one corner above a simple thin pale underlayer and muted warm ochre backing, three layers visibly separated as one cohesive architectural roof sample |

## 平台标志

页眉使用源自团队沙丘与拱形牧居标志的透明底版本 `public/brand/dunes-mark.png`，浏览器标签使用小尺寸图标 `public/brand/dunes-icon.svg`。点击页眉标志可返回首页。
