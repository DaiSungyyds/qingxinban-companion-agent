import type { TurnAnalysis } from "./skills";

type CampusResource = {
  id: string;
  name: string;
  scenarios: string;
  action: string;
  contact: string;
  source: string;
  keywords: string[];
};

const RESOURCES: CampusResource[] = [
  {
    id: "mental-health",
    name: "学生心理发展指导中心",
    scenarios: "持续情绪困扰、明显影响学习生活、希望获得心理咨询或真人支持",
    action: "可先拨前台了解咨询安排；夜间或急需有人回应时使用24小时心理热线",
    contact: "前台 010-62782007；在校学生24小时心理热线 010-62785252",
    source: "https://www.tsinghua.edu.cn/xsb/jgsz/sfgsdf.htm",
    keywords: ["心理", "咨询", "焦虑", "抑郁", "情绪", "难受", "崩溃", "孤独", "失眠", "热线"],
  },
  {
    id: "learning",
    name: "学生学习与发展指导中心",
    scenarios: "学习方法、时间管理、选课、基础课困难、写作表达、新生学业适应",
    action: "进入官网选择一对一咨询、工作坊、小班辅导或写作助理",
    contact: "010-62792453；紫荆公寓区学生服务中心C楼4层",
    source: "https://learning.tsinghua.edu.cn/",
    keywords: ["学习", "学业", "课程", "选课", "考试", "期中", "期末", "作业", "高数", "时间管理", "拖延", "挂科", "写作"],
  },
  {
    id: "career",
    name: "学生职业发展指导中心",
    scenarios: "生涯规划、专业与职业探索、求职、实习、面试和就业手续",
    action: "通过中心官网查看职业辅导与活动；职业咨询可在工作时间电话了解",
    contact: "职业咨询及辅导 010-62796374",
    source: "https://career.tsinghua.edu.cn/",
    keywords: ["职业", "生涯", "专业", "转专业", "就业", "求职", "实习", "面试", "方向", "未来"],
  },
  {
    id: "financial-aid",
    name: "学生资助管理中心",
    scenarios: "家庭经济困难、突发变故、学费生活费压力、助学金和勤工助学",
    action: "联系中心说明困难类型，询问适用的资助、临时困难补助或勤工助学渠道",
    contact: "010-62782028",
    source: "https://www.tsinghua.edu.cn/xsb/info/1041/1171.htm",
    keywords: ["经济", "家庭", "学费", "生活费", "没钱", "资助", "助学", "兼职", "勤工", "困难补助"],
  },
  {
    id: "campus-services",
    name: "清华大学校园服务与紧急支持",
    scenarios: "身体急症、校园安全、公寓紧急事务或不知道应联系哪个部门",
    action: "身体急症联系校医院急诊；现实危险联系校园报警或110；一般校务可先联系校内查号台",
    contact: "校医院急诊 010-62782185 / 010-62799120；校园报警 010-62799119 / 010-62782001；查号台 010-62793001",
    source: "https://www.tsinghua.edu.cn/zjqh/syxx/fwxx.htm",
    keywords: ["急诊", "生病", "身体", "安全", "报警", "宿舍", "公寓", "报修", "电话", "部门", "求助"],
  },
];

function scoreResource(resource: CampusResource, query: string, analysis: TurnAnalysis): number {
  let score = resource.keywords.reduce((total, keyword) => total + (query.includes(keyword) ? 2 : 0), 0);
  if (analysis.intent === "resource_navigation") score += 1;
  if (resource.id === "learning" && analysis.topics.includes("academic")) score += 4;
  if (resource.id === "career" && analysis.topics.includes("major_career")) score += 4;
  if (resource.id === "financial-aid" && analysis.topics.includes("family_finance")) score += 4;
  if (resource.id === "mental-health" && (analysis.topics.includes("emotion_regulation") || analysis.risk === "moderate")) score += 4;
  if (resource.id === "campus-services" && analysis.topics.includes("campus_resources")) score += 2;
  return score;
}

export function retrieveCampusResources(query: string, analysis: TurnAnalysis, limit = 2): CampusResource[] {
  return RESOURCES
    .map((resource) => ({ resource, score: scoreResource(resource, query, analysis) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.resource.id.localeCompare(b.resource.id))
    .slice(0, limit)
    .map((item) => item.resource);
}

export function buildResourceRagContext(resources: CampusResource[]): string {
  if (resources.length === 0) {
    return "校园资源 RAG：当前问题未检索到高相关资源。不要为了显得完整而推荐部门或编造联系方式。";
  }
  return `校园资源 RAG 检索结果（仅在建议真人或校内支持确有价值时引用）：\n${resources.map((resource, index) =>
    `${index + 1}. ${resource.name}\n适用：${resource.scenarios}\n下一步：${resource.action}\n联系：${resource.contact}\n官方来源：${resource.source}`,
  ).join("\n")}\n检索库最后核验：2026-08-11。不得补写未检索出的联系方式、地址或预约规则。`;
}
