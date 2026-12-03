import {useCallback, useRef, useState} from 'react';

export type RegionId = 'alashan' | 'xinjiang';
export type MaterialCategory = 'wall' | 'structure' | 'envelope' | 'energy';
export type PlanId = 'A' | 'B' | 'C' | 'D';
export interface Needs {
  region: RegionId;
  people: number;
  budget: 'basic' | 'balanced' | 'comfort';
  modules: string[];
  priorities: string[];
  description: string;
}
export interface Scheme {
  id: PlanId; name: string; tagline: string; area: number; rooms: string;
  features: string[]; image: string; knowledgeId: string; reason: string;
  layout: {storage: boolean; buffer: boolean; flex: boolean};
}
export interface Supplier {
  id: string; name: string; category: MaterialCategory; region: RegionId | 'northwest';
  kind: string; summary: string; items: string[]; features: string[];
  delivery: string; cooperation: string; location: string; initials: string;
  installSupport: boolean;
}
export interface Material {
  id: string; name: string; category: MaterialCategory; quantityLabel: string;
  purpose: string; confirmation: string;
}
export interface Phase {
  id: string; name: string; short: string; description: string; image: string; checks: string[];
}
export interface Project {
  needs: Needs;
  generated: boolean;
  selectedPlanId: PlanId | '';
  constructionReady: boolean;
  selectedSupplierIds: string[];
  checkedTasks: string[];
  acceptedPhaseIds: string[];
  stageNotes: Record<string, string>;
  recorder: string;
  request?: {id: string; name: string; contact: string; note: string; createdAt: string};
  acceptanceSavedAt?: string;
}

export const regions: {id: RegionId; name: string; short: string; description: string}[] = [
  {id: 'alashan', name: '内蒙古 · 阿拉善牧区', short: '阿拉善牧区', description: '从入口缓冲、日常起居与生产储物开始讨论。'},
  {id: 'xinjiang', name: '新疆 · 牧区场景示例', short: '新疆牧区', description: '体验不同地区的需求表达，具体适用性待实地确认。'},
];
export const moduleOptions = [
  {id: 'home', name: '牧民居住', description: '一家人的休息、起居与相聚'},
  {id: 'livestock', name: '牲畜棚圈', description: '整理牲畜安置与附属空间需求'},
  {id: 'fodder', name: '饲草储藏', description: '为饲草、饲料预留收纳空间'},
  {id: 'tools', name: '生产工具', description: '把牧具、工具和生产用品放妥'},
  {id: 'services', name: '生活配套', description: '补充炊事、洗漱等生活需要'},
  {id: 'energy', name: '能源设备', description: '记录照明、供电和维护需求'},
];
export const priorityOptions = ['冬季保温', '宽敞起居', '充足储物', '功能分区', '便于拓展', '材料易得'];
export const materialCategories: {id: MaterialCategory; name: string}[] = [
  {id: 'wall', name: '生态墙材'},
  {id: 'structure', name: '结构与连接'},
  {id: 'envelope', name: '门窗与围护'},
  {id: 'energy', name: '能源配套'},
];

// 四种预设组合是概念布局，不对应AI实时生成的施工图或性能承诺。
export const schemes: Scheme[] = [
  {id: 'A', name: '暖居缓冲型', tagline: '入口缓冲优先', area: 96, rooms: '两间卧室 · 围坐起居 · 入口缓冲', features: ['保留入口过渡', '两间独立卧室', '日常生活优先'], image: '/assets/house-context.jpg', knowledgeId: 'K16', reason: '把冬季保温需求关联到缓冲空间资料，先讨论入口过渡的位置，再核对采光与具体场地。', layout: {storage: false, buffer: true, flex: false}},
  {id: 'B', name: '团聚起居型', tagline: '起居空间优先', area: 104, rooms: '两间卧室 · 开阔起居 · 入口缓冲', features: ['起居更连贯', '方便围坐交流', '保留基本储物'], image: '/assets/house-interior.jpg', knowledgeId: 'K17', reason: '从可组合空间资料出发，减少起居区的分隔，为一家人的日常交流留出更连贯的位置。', layout: {storage: false, buffer: true, flex: true}},
  {id: 'C', name: '生产储物型', tagline: '储物空间优先', area: 88, rooms: '两间卧室 · 生产储物 · 开放门廊', features: ['扩大工具储物', '生活与物品分区', '入口方式待讨论'], image: '/assets/house-living.jpg', knowledgeId: 'K17', reason: '依据本次工具与储物需求，展示扩大储物的概念取舍，功能分配和入口形式仍需共同确认。', layout: {storage: true, buffer: false, flex: false}},
  {id: 'D', name: '灵活组合型', tagline: '功能分区优先', area: 112, rooms: '两间卧室 · 灵活起居 · 扩展储物', features: ['空间组合更灵活', '储物与起居兼顾', '为后续调整留余地'], image: '/assets/house-roof.jpg', knowledgeId: 'K17', reason: '结合空间组合资料讨论起居与储物的平衡，示例不代表已经确定扩建方式或结构条件。', layout: {storage: true, buffer: true, flex: true}},
];

export const materials: Material[] = [
  {id: 'M01', name: '草质墙体与填充材料', category: 'wall', quantityLabel: '按墙体图核对', purpose: '墙体填充与样件讨论', confirmation: '规格、防潮与防火要求、饰面做法'},
  {id: 'M02', name: '轻型骨架与构件', category: 'structure', quantityLabel: '按构件表核对', purpose: '主体骨架及屋面支承', confirmation: '构件尺寸、结构计算与连接方式'},
  {id: 'M03', name: '连接件与紧固件', category: 'structure', quantityLabel: '按节点表核对', purpose: '构件组装与节点连接', confirmation: '型号、配套关系与现场检查记录'},
  {id: 'M04', name: '门窗与开口构件', category: 'envelope', quantityLabel: '按开口表核对', purpose: '采光、出入与围护', confirmation: '开口尺寸、密封和安装条件'},
  {id: 'M05', name: '屋面与表面处理材料', category: 'envelope', quantityLabel: '按深化图核对', purpose: '屋面覆盖及墙面处理', confirmation: '构造层次、基层条件与收口做法'},
  {id: 'M06', name: '能源设备配套（可选）', category: 'energy', quantityLabel: '按用电需求讨论', purpose: '补充供电及维护需求', confirmation: '资源条件、容量、维护与成本'},
];

// 以下为演示资源画像，名称不指向已核验的实际企业，没有真实报价或订单。
export const suppliers: Supplier[] = [
  {id: 'S01', name: '阿拉善生态墙材供应方', category: 'wall', region: 'alashan', kind: '材料供给示例', summary: '围绕草质墙体和填充材料开展规格与样品咨询。', items: ['草质填充材料', '墙体样件', '配套饰面材料'], features: ['样品沟通', '墙体配套咨询', '资料随单整理'], delivery: '配送范围、运费与装卸待咨询', cooperation: '可咨询材料与安装协作', location: '阿拉善 · 场景示例', initials: '墙', installSupport: true},
  {id: 'S02', name: '西北装配构件工坊', category: 'structure', region: 'northwest', kind: '构件厂家示例', summary: '按建设包中的构件与节点清单沟通骨架配套。', items: ['轻型骨架', '钢构件', '连接紧固件'], features: ['构件表核对', '连接件配套', '装配协作咨询'], delivery: '以构件尺寸和装运条件询价', cooperation: '可咨询装配与现场协作', location: '西北区域 · 场景示例', initials: '构', installSupport: true},
  {id: 'S03', name: '牧居门窗围护供应方', category: 'envelope', region: 'alashan', kind: '门窗厂家示例', summary: '对照方案中的开口和围护部位，沟通产品与安装。', items: ['门窗构件', '屋面覆盖材料', '收口配套件'], features: ['开口表核对', '围护配套', '安装条件沟通'], delivery: '包装、配送和现场堆放条件待确认', cooperation: '可咨询安装与收口协作', location: '阿拉善 · 场景示例', initials: '窗', installSupport: true},
  {id: 'S04', name: '新疆草质建材协作点', category: 'wall', region: 'xinjiang', kind: '当地商家示例', summary: '用于演示不同地区的材料来源与备货咨询。', items: ['草质材料', '墙体填充样件', '表面处理材料'], features: ['当地材料咨询', '样品需求整理', '小批量需求沟通'], delivery: '服务地区与交期需另行核实', cooperation: '安装协作资料暂未提供', location: '新疆牧区 · 场景示例', initials: '草', installSupport: false},
  {id: 'S05', name: '北方骨架连接件供应方', category: 'structure', region: 'xinjiang', kind: '原材商家示例', summary: '对接骨架与连接件清单，保留规格和供应条件核对。', items: ['骨架原材', '标准连接件', '紧固件配套'], features: ['原材清单沟通', '规格与配套核对', '交货资料咨询'], delivery: '供货范围、运费与装卸另行讨论', cooperation: '安装协作资料暂未提供', location: '新疆牧区 · 场景示例', initials: '钢', installSupport: false},
  {id: 'S06', name: '牧区能源设备协作方', category: 'energy', region: 'northwest', kind: '设备厂家示例', summary: '先核对用电与维护需求，再沟通能源设备配置。', items: ['供电设备参考', '控制与储能配套', '维护咨询'], features: ['需求清单核对', '设备配置沟通', '维护协作咨询'], delivery: '配送与安装范围需按项目确认', cooperation: '可咨询安装与维护协作', location: '西北区域 · 场景示例', initials: '能', installSupport: true},
];

export const phases: Phase[] = [
  {id: 'site', name: '场地与基础', short: '基础准备', description: '先核对场地、图纸版本与施工准备记录。', image: '/assets/assembly-foundation.jpg', checks: ['记录场地与图纸版本', '整理基础阶段的现场检查记录', '登记问题与待确认事项']},
  {id: 'frame', name: '骨架与连接', short: '骨架组装', description: '把构件、连接和现场安装的信息逐项记录。', image: '/assets/assembly-frame.jpg', checks: ['核对构件与到货资料', '留存连接部位检查记录', '登记安装问题与整改事项']},
  {id: 'roof', name: '屋面与围护', short: '屋面围护', description: '按方案整理屋面和围护材料、节点与过程记录。', image: '/assets/assembly-roof.jpg', checks: ['核对屋面与围护材料资料', '记录节点与收口检查情况', '登记需专业核验的问题']},
  {id: 'envelope', name: '门窗与表面', short: '门窗收口', description: '围绕开口、表面处理与使用条件补充检查记录。', image: '/assets/assembly-envelope.jpg', checks: ['核对门窗及开口资料', '记录表面处理与收口情况', '登记使用前待确认事项']},
  {id: 'handover', name: '交付与归档', short: '交付记录', description: '汇总资料、未结问题与维护信息，供专业人员确认。', image: '/assets/build-together.jpg', checks: ['整理建设及材料资料清单', '汇总整改项与维护信息', '登记专业验收与后续跟进安排']},
];

const STORAGE_KEY='desert-home-herder-showcase-v2';
export function initialProject(): Project {
  return {needs: {region: 'alashan', people: 4, budget: 'balanced', modules: ['home','tools','services'], priorities: ['冬季保温','充足储物'], description: '一家四口，冬天希望住得暖一些，再留出放牧具和生活用品的空间。'}, generated: false, selectedPlanId: '', constructionReady: false, selectedSupplierIds: [], checkedTasks: [], acceptedPhaseIds: [], stageNotes: {}, recorder: ''};
}
const obj=(v:unknown):v is Record<string,unknown>=>typeof v==='object'&&v!==null&&!Array.isArray(v);
const strings=(v:unknown):v is string[]=>Array.isArray(v)&&v.every(x=>typeof x==='string');
function restore(value:unknown):Project {
  const base=initialProject();
  if(!obj(value)||!obj(value.needs))return base;
  const n=value.needs;
  if(!regions.some(r=>r.id===n.region)||typeof n.people!=='number'||!Number.isFinite(n.people)||!['basic','balanced','comfort'].includes(String(n.budget))||!strings(n.modules)||!strings(n.priorities)||typeof n.description!=='string')return base;
  const selected=schemes.some(s=>s.id===value.selectedPlanId)?value.selectedPlanId as PlanId:'';
  const tasks=new Set(phases.flatMap(p=>p.checks.map((_,i)=>`${p.id}:${i}`)));
  const checked=strings(value.checkedTasks)?[...new Set(value.checkedTasks)].filter(t=>tasks.has(t)):[];
  const notes:Record<string,string>={};
  if(obj(value.stageNotes))for(const p of phases)if(typeof value.stageNotes[p.id]==='string')notes[p.id]=(value.stageNotes[p.id] as string).slice(0,2000);
  const result:Project={
    needs:{region:n.region as RegionId,people:Math.min(20,Math.max(1,Math.round(n.people))),budget:n.budget as Needs['budget'],modules:[...new Set(n.modules)].filter(m=>moduleOptions.some(x=>x.id===m)),priorities:[...new Set(n.priorities)].filter(x=>priorityOptions.includes(x)),description:n.description.slice(0,2000)},
    generated:value.generated===true,
    selectedPlanId:selected,
    constructionReady:!!selected&&value.constructionReady===true,
    selectedSupplierIds:strings(value.selectedSupplierIds)?[...new Set(value.selectedSupplierIds)].filter(id=>suppliers.some(s=>s.id===id)):[],
    checkedTasks:checked,
    acceptedPhaseIds:strings(value.acceptedPhaseIds)?[...new Set(value.acceptedPhaseIds)].filter(id=>phases.some(p=>p.id===id&&p.checks.every((_,i)=>checked.includes(`${id}:${i}`)))):[],
    stageNotes:notes,
    recorder:typeof value.recorder==='string'?value.recorder.slice(0,80):'',
  };
  const request=value.request;
  if(obj(request)&&['id','name','contact','note','createdAt'].every(k=>typeof request[k]==='string'))result.request=request as Project['request'];
  if(typeof value.acceptanceSavedAt==='string')result.acceptanceSavedAt=value.acceptanceSavedAt;
  if(!result.recorder.trim()){result.acceptedPhaseIds=[];result.acceptanceSavedAt=undefined;}
  if(!result.acceptedPhaseIds.length)result.acceptanceSavedAt=undefined;
  if(!result.generated)return {...clearDownstream(result),selectedPlanId:''};
  if(!result.selectedPlanId||!result.constructionReady)return clearDownstream(result);
  return result;
}
export function readProject():Project {
  try{return restore(JSON.parse(localStorage.getItem(STORAGE_KEY)||'null'));}catch{return initialProject();}
}
export function useHerderProject(){
  const [project,setState]=useState<Project>(readProject);
  const ref=useRef(project);
  const [storageError,setStorageError]=useState('');
  const setProject=useCallback((next:Project|((p:Project)=>Project)):boolean=>{
    const result=typeof next==='function'?next(ref.current):next;
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(result));}catch{setStorageError('当前浏览器未能保存，请检查存储空间后再试。');return false;}
    ref.current=result;setState(result);setStorageError('');return true;
  },[]);
  const resetProject=useCallback(()=>setProject(initialProject()),[setProject]);
  return {project,setProject,resetProject,storageError};
}
function clearDownstream(p:Project):Project {
  return {...p,constructionReady:false,selectedSupplierIds:[],request:undefined,checkedTasks:[],acceptedPhaseIds:[],stageNotes:{},acceptanceSavedAt:undefined};
}
export function updateNeeds(p:Project,patch:Partial<Needs>):Project {
  return {...clearDownstream(p),needs:{...p.needs,...patch},generated:false,selectedPlanId:''};
}
export function generateSchemes(p:Project):Project {
  const priorities=new Set(p.needs.priorities);
  if(/冬|保温|暖|挡风/.test(p.needs.description))priorities.add('冬季保温');
  if(/储|牧具|工具|收纳|饲草/.test(p.needs.description))priorities.add('充足储物');
  if(/团聚|围坐|起居|家人/.test(p.needs.description))priorities.add('宽敞起居');
  return {...clearDownstream(p),needs:{...p.needs,priorities:[...priorities]},generated:true,selectedPlanId:''};
}
export function chooseScheme(p:Project,id:PlanId):Project {
  if(p.selectedPlanId===id)return {...p,generated:true};
  return {...clearDownstream(p),generated:true,selectedPlanId:id};
}
export function prepareConstruction(p:Project):Project {
  if(!p.generated||!p.selectedPlanId)return p;
  return {...p,constructionReady:true};
}
export function toggleSupplier(p:Project,id:string):Project {
  if(!p.constructionReady||!suppliers.some(s=>s.id===id))return p;
  const ids=p.selectedSupplierIds.includes(id)?p.selectedSupplierIds.filter(x=>x!==id):[...p.selectedSupplierIds,id];
  return {...p,selectedSupplierIds:ids,request:undefined,checkedTasks:[],acceptedPhaseIds:[],stageNotes:{},acceptanceSavedAt:undefined};
}
export function toggleTask(p:Project,id:string):Project {
  if(!p.constructionReady)return p;
  const phase=phases.find(ph=>ph.checks.some((_,i)=>`${ph.id}:${i}`===id));
  if(!phase)return p;
  return {...p,checkedTasks:p.checkedTasks.includes(id)?p.checkedTasks.filter(x=>x!==id):[...p.checkedTasks,id],acceptedPhaseIds:p.acceptedPhaseIds.filter(x=>x!==phase.id),acceptanceSavedAt:undefined};
}
export function acceptPhase(p:Project,phaseId:string):Project {
  if(!p.constructionReady||!p.recorder.trim())return p;
  const phase=phases.find(ph=>ph.id===phaseId);
  if(!phase||!phase.checks.every((_,i)=>p.checkedTasks.includes(`${phaseId}:${i}`)))return p;
  return {...p,acceptedPhaseIds:[...new Set([...p.acceptedPhaseIds,phaseId])],acceptanceSavedAt:new Date().toISOString()};
}
export function updateStageNote(p:Project,phaseId:string,note:string):Project {
  if(!phases.some(ph=>ph.id===phaseId))return p;
  return {...p,stageNotes:{...p.stageNotes,[phaseId]:note},acceptedPhaseIds:p.acceptedPhaseIds.filter(id=>id!==phaseId),acceptanceSavedAt:undefined};
}
export function updateRecorder(p:Project,recorder:string):Project {
  if(p.recorder===recorder)return p;
  return {...p,recorder,acceptedPhaseIds:[],acceptanceSavedAt:undefined};
}
export function materialsForProject(p:Project):Material[] {
  return materials.filter(m=>m.category!=='energy'||p.needs.modules.includes('energy'));
}
export function projectSummary(p:Project):string {
  const plan=schemes.find(s=>s.id===p.selectedPlanId);
  return [
    '沙漠里的家 · 牧区建造沟通资料',
    `地区：${regions.find(r=>r.id===p.needs.region)?.name}`,
    `家庭人数：${p.needs.people}人`,
    `预算偏好：${{basic:'基础实用',balanced:'舒适均衡',comfort:'舒适完善'}[p.needs.budget]}`,
    `需求模块：${moduleOptions.filter(m=>p.needs.modules.includes(m.id)).map(m=>m.name).join('、')}`,
    `关注点：${p.needs.priorities.join('、')}`,
    `生活描述：${p.needs.description}`,
    `所选方案：${plan?plan.id+' · '+plan.name:'尚未选择'}`,
    `空间侧重：${plan?.rooms||'待确认'}`,
    `建设包：${p.constructionReady?'已生成演示资料':'待生成'}`,
    '', '材料清单（规格、用量和报价均待确认）：',
    ...materialsForProject(p).map(m=>`- ${m.name}；${m.quantityLabel}；需核对${m.confirmation}`),
    '', '意向材料供应方（全部为示例资源）：',
    ...(p.selectedSupplierIds.length?suppliers.filter(s=>p.selectedSupplierIds.includes(s.id)).map(s=>`- ${s.name}（示例）；${s.items.join('、')}；${s.delivery}`):['尚未选择']),
    ...(p.request?['',`本地咨询编号：${p.request.id}`,`称呼：${p.request.name}`,`联系方式：${p.request.contact}`,`补充说明：${p.request.note}`,`生成时间：${p.request.createdAt}`]:[]),
    '', '阶段记录（不代表质量验收合格）：',
    ...phases.map(ph=>`- ${ph.name}：${p.acceptedPhaseIds.includes(ph.id)?'已记录，待专业确认':'待记录'}${p.stageNotes[ph.id]?'；'+p.stageNotes[ph.id]:''}`),
    `记录人：${p.recorder||'未填写'}`,
    '', '本文件为前端演示沟通资料，方案为概念示意，AI使用预设逻辑；不构成审核施工图、真实厂家报价或工程验收证明。相关信息仅保存在当前浏览器，未向商家发送或创建订单。',
  ].join('\n');
}
