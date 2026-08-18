// 清华大学学生社团数据
// 数据来源：清华大学学生社团名单
// 最后更新：2026-08-17
// 总数：278个社团，分9大类别

import type { TurnAnalysis, Topic } from "./skills";

export type ClubCategory =
  | "理论研究类"
  | "学术研究类"
  | "科技创新类"
  | "艺术兴趣类"
  | "体育兴趣类"
  | "综合兴趣类"
  | "国际交流类"
  | "地域交流类"
  | "志愿公益类";

type Club = {
  id: string;
  name: string;
  category: ClubCategory;
  description?: string;
  keywords: string[];
  relatedTopics: Topic[];
};

// 自动提取关键词（从名称和描述中）
function extractKeywords(name: string, description?: string): string[] {
  const keywords: string[] = [];

  // 从名称中提取关键词
  const nameKeywords = name.replace(/协会|社团|队|社$/g, "").split(/[、，,]/);
  keywords.push(...nameKeywords.filter(k => k.length > 1));

  // 如果有描述，提取高频词汇
  if (description) {
    const commonWords = [
      "学习", "研究", "交流", "实践", "活动", "文化", "技术", "创新",
      "艺术", "体育", "健身", "运动", "公益", "志愿", "服务",
      "编程", "程序", "软件", "开发", "代码", "算法", "数据", "人工智能"
    ];
    commonWords.forEach(word => {
      if (description.includes(word) && !keywords.includes(word)) {
        keywords.push(word);
      }
    });
  }

  return keywords;
}

// 根据分类自动分配 relatedTopics
function getTopicsByCategory(category: ClubCategory): Topic[] {
  switch (category) {
    case "科技创新类":
    case "学术研究类":
      return ["academic", "major_career"];
    case "艺术兴趣类":
    case "体育兴趣类":
      return ["social_relationships", "self_exploration"];
    case "志愿公益类":
      return ["self_exploration", "social_relationships"];
    case "综合兴趣类":
      return ["social_relationships", "self_exploration"];
    case "国际交流类":
    case "地域交流类":
      return ["social_relationships"];
    case "理论研究类":
      return ["academic", "self_exploration"];
    default:
      return ["social_relationships"];
  }
}

const CLUBS: Club[] = [
  // 理论研究类（3个）
  {
    id: "marxism-study",
    name: "马克思主义学习研究协会",
    category: "理论研究类",
    description: undefined,
    keywords: extractKeywords("马克思主义学习研究协会"),
    relatedTopics: getTopicsByCategory("理论研究类"),
  },
  {
    id: "san-nong",
    name: "三农问题学习研究会",
    category: "理论研究类",
    description: "组织会员学习三农问题及相关国情的知识、理论和分析方法；邀请相关专家学者来校讲座、座谈与同学讨论交流；组织同学下乡实践，锻炼和教育自我，增进会员对农村的理解。",
    keywords: extractKeywords("三农问题学习研究会", "组织会员学习三农问题及相关国情的知识、理论和分析方法；邀请相关专家学者来校讲座、座谈与同学讨论交流；组织同学下乡实践，锻炼和教育自我，增进会员对农村的理解。"),
    relatedTopics: getTopicsByCategory("理论研究类"),
  },
  {
    id: "qiu-shi",
    name: "求是学会",
    category: "理论研究类",
    description: "该学会以马克思主义为指导，不仅仅致力于解释世界，更追求改造世界，口号为'读书，实践，争鸣，战斗'，理想是共产主义，关注民生国计，关心工农兄弟是学会活动的基本出发点",
    keywords: extractKeywords("求是学会", "该学会以马克思主义为指导，不仅仅致力于解释世界，更追求改造世界，口号为'读书，实践，争鸣，战斗'，理想是共产主义，关注民生国计，关心工农兄弟是学会活动的基本出发点"),
    relatedTopics: getTopicsByCategory("理论研究类"),
  },

  // 学术研究类（28个）
  { id: "big-data", name: "大数据研究协会", category: "学术研究类", keywords: extractKeywords("大数据研究协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "network-security", name: "网络安全技术协会", category: "学术研究类", keywords: extractKeywords("网络安全技术协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "neuroscience", name: "脑科学协会", category: "学术研究类", keywords: extractKeywords("脑科学协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "linguistics", name: "语言学协会", category: "学术研究类", keywords: extractKeywords("语言学协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "network-opensource", name: "网络与开源软件协会", category: "学术研究类", keywords: extractKeywords("网络与开源软件协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "astronomy", name: "天文协会", category: "学术研究类", keywords: extractKeywords("天文协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "data-science-ml", name: "数据科学与机器学习协会", category: "学术研究类", keywords: extractKeywords("数据科学与机器学习协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "data-viz", name: "数据可视化社", category: "学术研究类", keywords: extractKeywords("数据可视化社"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "algorithm", name: "算法协会", category: "学术研究类", keywords: extractKeywords("算法协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "ancient-script", name: "古文字教育研究会", category: "学术研究类", keywords: extractKeywords("古文字教育研究会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "history-science", name: "科学史学社", category: "学术研究类", keywords: extractKeywords("科学史学社"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "digital-governance", name: "数字治理与规划研究会", category: "学术研究类", keywords: extractKeywords("数字治理与规划研究会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "global-strategy", name: "全球战略研究协会", category: "学术研究类", keywords: extractKeywords("全球战略研究协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "ai-governance", name: "人工智能治理协会", category: "学术研究类", keywords: extractKeywords("人工智能治理协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "county-economy", name: "县域经济研究会", category: "学术研究类", keywords: extractKeywords("县域经济研究会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "southwest-union", name: "西南联大精神研究会", category: "学术研究类", keywords: extractKeywords("西南联大精神研究会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "economics", name: "经济学会", category: "学术研究类", keywords: extractKeywords("经济学会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "consulting", name: "咨询协会", category: "学术研究类", keywords: extractKeywords("咨询协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "translation", name: "翻译协会", category: "学术研究类", keywords: extractKeywords("翻译协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "finance", name: "金融协会", category: "学术研究类", keywords: extractKeywords("金融协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "information-management", name: "信息管理协会", category: "学术研究类", keywords: extractKeywords("信息管理协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "insurance-actuarial", name: "保险与精算协会", category: "学术研究类", keywords: extractKeywords("保险与精算协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "bond", name: "债券研究协会", category: "学术研究类", keywords: extractKeywords("债券研究协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "landscape", name: "风景园林协会", category: "学术研究类", keywords: extractKeywords("风景园林协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "real-industry", name: "实体行业研究协会", category: "学术研究类", keywords: extractKeywords("实体行业研究协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "quant", name: "金融数据与量化投资协会", category: "学术研究类", keywords: extractKeywords("金融数据与量化投资协会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "governance-modernization", name: "治理现代化研究会", category: "学术研究类", keywords: extractKeywords("治理现代化研究会"), relatedTopics: getTopicsByCategory("学术研究类") },
  { id: "agi", name: "通用人工智能研究会", category: "学术研究类", keywords: extractKeywords("通用人工智能研究会"), relatedTopics: getTopicsByCategory("学术研究类") },

  // 科技创新类（38个）
  { id: "model-aircraft", name: "航模队", category: "科技创新类", keywords: extractKeywords("航模队"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "ham-radio", name: "业余无线电协会", category: "科技创新类", keywords: extractKeywords("业余无线电协会"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "bridge", name: "桥梁协会", category: "科技创新类", keywords: extractKeywords("桥梁协会"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "makerspace", name: "创客空间协会", category: "科技创新类", keywords: extractKeywords("创客空间协会"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "entrepreneurship", name: "创业协会", category: "科技创新类", keywords: extractKeywords("创业协会"), relatedTopics: getTopicsByCategory("科技创新类") },
  {
    id: "lab-mu",
    name: "Lab μ校园极客社",
    category: "科技创新类",
    description: "Lab μ（也作Labμ，全称清华大学学生校园极客社）是清华大学的科技创新类学生自主科研社团，其核心目标是打造清华高端程序员和美术设计师的交流平台，锻炼成员共同完成大型项目的能力，帮助成员学习课堂外的前沿技术与概念",
    keywords: extractKeywords("Lab μ校园极客社", "Lab μ（也作Labμ，全称清华大学学生校园极客社）是清华大学的科技创新类学生自主科研社团，其核心目标是打造清华高端程序员和美术设计师的交流平台，锻炼成员共同完成大型项目的能力，帮助成员学习课堂外的前沿技术与概念"),
    relatedTopics: getTopicsByCategory("科技创新类"),
  },
  { id: "carbon-cube", name: "碳立方创新研究协会", category: "科技创新类", keywords: extractKeywords("碳立方创新研究协会"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "future-industry", name: "未来产业协会", category: "科技创新类", keywords: extractKeywords("未来产业协会"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "open-chip", name: "开源芯片协会", category: "科技创新类", keywords: extractKeywords("开源芯片协会"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "ai-infra", name: "人工智能基础架构协会", category: "科技创新类", keywords: extractKeywords("人工智能基础架构协会"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "sky-workshop", name: "天空工场兴趣团队", category: "科技创新类", keywords: extractKeywords("天空工场兴趣团队"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "future-interaction", name: "未来交互兴趣团队", category: "科技创新类", keywords: extractKeywords("未来交互兴趣团队"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "future-automobile", name: "未来汽车兴趣团队", category: "科技创新类", keywords: extractKeywords("未来汽车兴趣团队"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "future-city-energy", name: "未来城市与新能源兴趣团队", category: "科技创新类", keywords: extractKeywords("未来城市与新能源兴趣团队"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "future-robot", name: "未来智能机器人兴趣团队", category: "科技创新类", keywords: extractKeywords("未来智能机器人兴趣团队"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "future-game", name: "未来动漫-游戏技术兴趣团队", category: "科技创新类", keywords: extractKeywords("未来动漫-游戏技术兴趣团队"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "future-trading", name: "未来智能交易兴趣团队", category: "科技创新类", keywords: extractKeywords("未来智能交易兴趣团队"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "future-disaster", name: "未来灾害调控兴趣团队", category: "科技创新类", keywords: extractKeywords("未来灾害调控兴趣团队"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "future-media", name: "未来新媒体兴趣团队", category: "科技创新类", keywords: extractKeywords("未来新媒体兴趣团队"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "software-tech", name: "软件技术创新协会", category: "科技创新类", keywords: extractKeywords("软件技术创新协会"), relatedTopics: getTopicsByCategory("科技创新类") },
  {
    id: "techzhen",
    name: "探臻科技评论社",
    category: "科技创新类",
    description: "建立并运营碳中和、人工智能、集成电路等12个关键核心领域的科技创新社群，常态化邀请资深专家开展交流活动，定期举办跨学科学术研讨微沙龙，还运营升级了微沙龙小程序，每年服务万余人次的学科交叉研讨，同时会开展科普科幻相关活动营造创新氛围",
    keywords: extractKeywords("探臻科技评论社", "建立并运营碳中和、人工智能、集成电路等12个关键核心领域的科技创新社群，常态化邀请资深专家开展交流活动，定期举办跨学科学术研讨微沙龙，还运营升级了微沙龙小程序，每年服务万余人次的学科交叉研讨，同时会开展科普科幻相关活动营造创新氛围"),
    relatedTopics: getTopicsByCategory("科技创新类"),
  },
  { id: "carbon-neutral", name: "碳中和研究协会", category: "科技创新类", keywords: extractKeywords("碳中和研究协会"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "metaverse", name: "元宇宙协会", category: "科技创新类", keywords: extractKeywords("元宇宙协会"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "zero-carbon", name: "零碳未来协会", category: "科技创新类", keywords: extractKeywords("零碳未来协会"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "business-design", name: "商业智慧设计协会", category: "科技创新类", keywords: extractKeywords("商业智慧设计协会"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "internet-product", name: "互联网产品研究协会", category: "科技创新类", keywords: extractKeywords("互联网产品研究协会"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "blockchain", name: "区块链协会", category: "科技创新类", keywords: extractKeywords("区块链协会"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "energy", name: "能源协会", category: "科技创新类", keywords: extractKeywords("能源协会"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "future-autonomous", name: "未来智能驾驶兴趣团队", category: "科技创新类", keywords: extractKeywords("未来智能驾驶兴趣团队"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "future-law", name: "未来智能法律团队", category: "科技创新类", keywords: extractKeywords("未来智能法律团队"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "future-education", name: "未来智能教育兴趣团队", category: "科技创新类", keywords: extractKeywords("未来智能教育兴趣团队"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "future-interdisciplinary", name: "未来自然科学与信息科学交叉研究兴趣团队", category: "科技创新类", keywords: extractKeywords("未来自然科学与信息科学交叉研究兴趣团队"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "future-mobile", name: "未来移动应用兴趣团队", category: "科技创新类", keywords: extractKeywords("未来移动应用兴趣团队"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "future-medical", name: "未来医工结合兴趣团队", category: "科技创新类", keywords: extractKeywords("未来医工结合兴趣团队"), relatedTopics: getTopicsByCategory("科技创新类") },
  { id: "future-instrument", name: "未来仪器兴趣团队", category: "科技创新类", keywords: extractKeywords("未来仪器兴趣团队"), relatedTopics: getTopicsByCategory("科技创新类") },
  {
    id: "grid",
    name: "天格计划兴趣团队",
    category: "科技创新类",
    description: "是一个以学生为主体的、针对基础科学前沿研究的科研实践项目，同时也是基础科学人才培养项目。其主要科学目标是搭建空间分布式伽马暴探测网，探测近邻宇宙中中子星并合引起的伽马射线暴，结合引力波和其他电磁波望远镜，这类探测将有助于理解中子星并合后喷流的形成和辐射机制",
    keywords: extractKeywords("天格计划兴趣团队", "是一个以学生为主体的、针对基础科学前沿研究的科研实践项目，同时也是基础科学人才培养项目。其主要科学目标是搭建空间分布式伽马暴探测网，探测近邻宇宙中中子星并合引起的伽马射线暴，结合引力波和其他电磁波望远镜，这类探测将有助于理解中子星并合后喷流的形成和辐射机制"),
    relatedTopics: getTopicsByCategory("科技创新类"),
  },

  // 艺术兴趣类（30个）
  { id: "yue-opera", name: "越剧协会", category: "艺术兴趣类", keywords: extractKeywords("越剧协会"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "guqin", name: "古琴社", category: "艺术兴趣类", keywords: extractKeywords("古琴社"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "paper-art", name: "纸艺社", category: "艺术兴趣类", keywords: extractKeywords("纸艺社"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "handicraft", name: "手工协会", category: "艺术兴趣类", keywords: extractKeywords("手工协会"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "chinese-music", name: "中国音乐社", category: "艺术兴趣类", keywords: extractKeywords("中国音乐社"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "opera", name: "京剧与昆曲爱好者协会", category: "艺术兴趣类", keywords: extractKeywords("京剧与昆曲爱好者协会"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "illustration", name: "插画协会", category: "艺术兴趣类", keywords: extractKeywords("插画协会"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "rap", name: "说唱社", category: "艺术兴趣类", keywords: extractKeywords("说唱社"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "fashion-design", name: "服装设计协会", category: "艺术兴趣类", keywords: extractKeywords("服装设计协会"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "game-design", name: "数字娱乐设计协会", category: "艺术兴趣类", keywords: extractKeywords("数字娱乐设计协会"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "original-music", name: "风屿原创音乐社", category: "艺术兴趣类", keywords: extractKeywords("风屿原创音乐社"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "anime", name: "次世代动漫社", category: "艺术兴趣类", keywords: extractKeywords("次世代动漫社"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "doll", name: "荷月玩偶社", category: "艺术兴趣类", keywords: extractKeywords("荷月玩偶社"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "electronic-music", name: "电子音乐协会", category: "艺术兴趣类", keywords: extractKeywords("电子音乐协会"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "comedy", name: "无问嘻东喜剧社", category: "艺术兴趣类", keywords: extractKeywords("无问嘻东喜剧社"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "harmonica", name: "口琴社", category: "艺术兴趣类", keywords: extractKeywords("口琴社"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "dance", name: "舞蹈协会", category: "艺术兴趣类", keywords: extractKeywords("舞蹈协会"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "acappella", name: "阿卡贝拉清唱社", category: "艺术兴趣类", keywords: extractKeywords("阿卡贝拉清唱社"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "street-dance", name: "街舞社", category: "艺术兴趣类", keywords: extractKeywords("街舞社"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "musical", name: "音乐剧社", category: "艺术兴趣类", keywords: extractKeywords("音乐剧社"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "magic", name: "魔术协会", category: "艺术兴趣类", keywords: extractKeywords("魔术协会"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "flute", name: "笛箫社", category: "艺术兴趣类", keywords: extractKeywords("笛箫社"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "film", name: "电影协会", category: "艺术兴趣类", keywords: extractKeywords("电影协会"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "guitar", name: "吉他协会", category: "艺术兴趣类", keywords: extractKeywords("吉他协会"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "photography", name: "摄影协会", category: "艺术兴趣类", keywords: extractKeywords("摄影协会"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "calligraphy", name: "书法协会", category: "艺术兴趣类", keywords: extractKeywords("书法协会"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "flower-arrangement", name: "采薇插花艺术协会", category: "艺术兴趣类", keywords: extractKeywords("采薇插花艺术协会"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "aesthetics", name: "美学研究协会", category: "艺术兴趣类", keywords: extractKeywords("美学研究协会"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "future-av", name: "未来视听协会", category: "艺术兴趣类", keywords: extractKeywords("未来视听协会"), relatedTopics: getTopicsByCategory("艺术兴趣类") },
  { id: "dance-theatre", name: "无界舞蹈剧场社", category: "艺术兴趣类", keywords: extractKeywords("无界舞蹈剧场社"), relatedTopics: getTopicsByCategory("艺术兴趣类") },

  // 体育兴趣类（59个）
  { id: "hiking", name: "山野协会", category: "体育兴趣类", keywords: extractKeywords("山野协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "yang-taiji", name: "杨式太极拳协会", category: "体育兴趣类", keywords: extractKeywords("杨式太极拳协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "martial-arts", name: "国术社（原陈式太极拳协会）", category: "体育兴趣类", keywords: extractKeywords("国术社（原陈式太极拳协会）"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  {
    id: "aikido",
    name: "合气道协会",
    category: "体育兴趣类",
    description: "合气道是日本的一项传统武术，与中国的太极拳有相通之处，练习合气道可以健体强身，陶冶情操，同时也能帮助练习者了解日本文化，开拓视野，丰富学生和老师的课余文化生活",
    keywords: extractKeywords("合气道协会", "合气道是日本的一项传统武术，与中国的太极拳有相通之处，练习合气道可以健体强身，陶冶情操，同时也能帮助练习者了解日本文化，开拓视野，丰富学生和老师的课余文化生活"),
    relatedTopics: getTopicsByCategory("体育兴趣类"),
  },
  { id: "yoga", name: "瑜伽协会", category: "体育兴趣类", keywords: extractKeywords("瑜伽协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "health-sports", name: "体育养生社", category: "体育兴趣类", keywords: extractKeywords("体育养生社"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "winter-swimming", name: "冬泳协会", category: "体育兴趣类", keywords: extractKeywords("冬泳协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "crossfit", name: "混合健身社", category: "体育兴趣类", keywords: extractKeywords("混合健身社"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "diving", name: "潜水协会", category: "体育兴趣类", keywords: extractKeywords("潜水协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "judo", name: "柔道协会", category: "体育兴趣类", keywords: extractKeywords("柔道协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "rubiks-cube", name: "魔方社", category: "体育兴趣类", keywords: extractKeywords("魔方社"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "chinese-wrestling", name: "中国跤协会", category: "体育兴趣类", keywords: extractKeywords("中国跤协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "ultimate-frisbee", name: "极限飞盘协会", category: "体育兴趣类", keywords: extractKeywords("极限飞盘协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "go", name: "围棋协会", category: "体育兴趣类", keywords: extractKeywords("围棋协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "bodybuilding", name: "健美协会", category: "体育兴趣类", keywords: extractKeywords("健美协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "wushu", name: "武术协会", category: "体育兴趣类", keywords: extractKeywords("武术协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "bridge-game", name: "桥牌协会", category: "体育兴趣类", keywords: extractKeywords("桥牌协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "chess", name: "国际象棋协会", category: "体育兴趣类", keywords: extractKeywords("国际象棋协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "billiards", name: "台球协会", category: "体育兴趣类", keywords: extractKeywords("台球协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "jump-rope", name: "跳绳协会", category: "体育兴趣类", keywords: extractKeywords("跳绳协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "curling", name: "冰壶协会", category: "体育兴趣类", keywords: extractKeywords("冰壶协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "ice-hockey", name: "冰球协会", category: "体育兴趣类", keywords: extractKeywords("冰球协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "sailing", name: "帆船协会", category: "体育兴趣类", keywords: extractKeywords("帆船协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "running", name: "跑步爱好者协会", category: "体育兴趣类", keywords: extractKeywords("跑步爱好者协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "diving-sport", name: "跳水协会", category: "体育兴趣类", keywords: extractKeywords("跳水协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "kendo", name: "剑道协会", category: "体育兴趣类", keywords: extractKeywords("剑道协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "figure-skating", name: "花样滑冰协会", category: "体育兴趣类", keywords: extractKeywords("花样滑冰协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "racing", name: "赛车文化协会", category: "体育兴趣类", keywords: extractKeywords("赛车文化协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "squash", name: "壁球协会", category: "体育兴趣类", keywords: extractKeywords("壁球协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "volleyball", name: "排球协会", category: "体育兴趣类", keywords: extractKeywords("排球协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "fencing", name: "击剑协会", category: "体育兴趣类", keywords: extractKeywords("击剑协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "basketball", name: "篮球协会", category: "体育兴趣类", keywords: extractKeywords("篮球协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "football", name: "绿茵协会", category: "体育兴趣类", keywords: extractKeywords("绿茵协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "swimming", name: "游泳协会", category: "体育兴趣类", keywords: extractKeywords("游泳协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "aerobics", name: "健美操协会", category: "体育兴趣类", keywords: extractKeywords("健美操协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "badminton", name: "羽毛球协会", category: "体育兴趣类", keywords: extractKeywords("羽毛球协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "rowing", name: "赛艇协会", category: "体育兴趣类", keywords: extractKeywords("赛艇协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "taekwondo", name: "跆拳道协会", category: "体育兴趣类", keywords: extractKeywords("跆拳道协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "table-tennis", name: "乒乓球协会", category: "体育兴趣类", keywords: extractKeywords("乒乓球协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "tennis", name: "网球协会", category: "体育兴趣类", keywords: extractKeywords("网球协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "golf", name: "高尔夫球协会", category: "体育兴趣类", keywords: extractKeywords("高尔夫球协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "skiing", name: "滑雪协会", category: "体育兴趣类", keywords: extractKeywords("滑雪协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "rhythmic-gymnastics", name: "艺术体操协会", category: "体育兴趣类", keywords: extractKeywords("艺术体操协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "cycling", name: "自行车协会", category: "体育兴趣类", keywords: extractKeywords("自行车协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "baseball", name: "棒垒球协会", category: "体育兴趣类", keywords: extractKeywords("棒垒球协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "karate", name: "空手道协会", category: "体育兴趣类", keywords: extractKeywords("空手道协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "flag-football", name: "腰旗橄榄球队", category: "体育兴趣类", keywords: extractKeywords("腰旗橄榄球队"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "archery", name: "弓箭协会", category: "体育兴趣类", keywords: extractKeywords("弓箭协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "orienteering", name: "定向越野协会", category: "体育兴趣类", keywords: extractKeywords("定向越野协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "roller-skating", name: "轮滑协会", category: "体育兴趣类", keywords: extractKeywords("轮滑协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "shuttlecock", name: "毽球协会", category: "体育兴趣类", keywords: extractKeywords("毽球协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "cricket", name: "板球协会", category: "体育兴趣类", keywords: extractKeywords("板球协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "chinese-chess", name: "中国象棋协会", category: "体育兴趣类", keywords: extractKeywords("中国象棋协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "water-polo", name: "水球协会", category: "体育兴趣类", keywords: extractKeywords("水球协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "skateboarding", name: "滑板协会", category: "体育兴趣类", keywords: extractKeywords("滑板协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "equestrian", name: "马术协会", category: "体育兴趣类", keywords: extractKeywords("马术协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "jiu-jitsu", name: "柔术协会", category: "体育兴趣类", keywords: extractKeywords("柔术协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },
  { id: "dragon-boat", name: "龙舟协会", category: "体育兴趣类", keywords: extractKeywords("龙舟协会"), relatedTopics: getTopicsByCategory("体育兴趣类") },

  // 综合兴趣类（62个）
  { id: "intangible-heritage", name: "非物质文化遗产传播与保护协会", category: "综合兴趣类", keywords: extractKeywords("非物质文化遗产传播与保护协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "psychology", name: "心理协会", category: "综合兴趣类", keywords: extractKeywords("心理协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "automobile", name: "汽车行业研究会", category: "综合兴趣类", keywords: extractKeywords("汽车行业研究会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "science-communication", name: "科学传播协会", category: "综合兴趣类", keywords: extractKeywords("科学传播协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "global-governance", name: "全球治理与国际组织发展协会", category: "综合兴趣类", keywords: extractKeywords("全球治理与国际组织发展协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "honor-guard", name: "国旗仪仗队", category: "综合兴趣类", keywords: extractKeywords("国旗仪仗队"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "grassroots-public", name: "基层公共部门发展研究会", category: "综合兴趣类", keywords: extractKeywords("基层公共部门发展研究会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "transport-culture", name: "交通文化交流协会", category: "综合兴趣类", keywords: extractKeywords("交通文化交流协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "social-enterprise", name: "社会企业研究与发展协会", category: "综合兴趣类", keywords: extractKeywords("社会企业研究与发展协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "hero-culture", name: "英雄文化研究会", category: "综合兴趣类", keywords: extractKeywords("英雄文化研究会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "animal", name: "动物协会", category: "综合兴趣类", keywords: extractKeywords("动物协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "plant", name: "植物协会", category: "综合兴趣类", keywords: extractKeywords("植物协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "weather", name: "气象爱好者协会", category: "综合兴趣类", keywords: extractKeywords("气象爱好者协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  {
    id: "campus-building",
    name: "校园营造社",
    category: "综合兴趣类",
    description: "清华大学的校园营造社是清华大学校园内的素拓类学生社团，其宗旨为改善校园环境，围绕'为清华而设计'开展相关活动：发现校园问题，联络校园管理者与校园使用者，推动参与、研究与改善；对校园利用率低或荒废场地提出改造方案，参与施工与维护；辅助校园改造实践项目，通过专业指导和跨学科合作，提高成员动手能力；开展校园景观环境维护、监测与后期评估",
    keywords: extractKeywords("校园营造社", "清华大学的校园营造社是清华大学校园内的素拓类学生社团，其宗旨为改善校园环境，围绕'为清华而设计'开展相关活动：发现校园问题，联络校园管理者与校园使用者，推动参与、研究与改善；对校园利用率低或荒废场地提出改造方案，参与施工与维护；辅助校园改造实践项目，通过专业指导和跨学科合作，提高成员动手能力；开展校园景观环境维护、监测与后期评估"),
    relatedTopics: getTopicsByCategory("综合兴趣类"),
  },
  { id: "military", name: "军事爱好者协会", category: "综合兴趣类", keywords: extractKeywords("军事爱好者协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "debate", name: "辩论协会", category: "综合兴趣类", keywords: extractKeywords("辩论协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "english-debate", name: "英语辩论协会", category: "综合兴趣类", keywords: extractKeywords("英语辩论协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "writing", name: "写作协会", category: "综合兴趣类", keywords: extractKeywords("写作协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "alumni", name: "校友交流协会", category: "综合兴趣类", keywords: extractKeywords("校友交流协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "career-dev", name: "职业发展协会", category: "综合兴趣类", keywords: extractKeywords("职业发展协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "academic-dev", name: "学业发展协会", category: "综合兴趣类", keywords: extractKeywords("学业发展协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "employment", name: "就业服务协会", category: "综合兴趣类", keywords: extractKeywords("就业服务协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "press", name: "记者团", category: "综合兴趣类", keywords: extractKeywords("记者团"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "public-health", name: "公共卫生与健康协会", category: "综合兴趣类", keywords: extractKeywords("公共卫生与健康协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "mun", name: "模拟联合国协会", category: "综合兴趣类", keywords: extractKeywords("模拟联合国协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "skincare", name: "科学护肤协会", category: "综合兴趣类", keywords: extractKeywords("科学护肤协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "board-game", name: "桌游社", category: "综合兴趣类", keywords: extractKeywords("桌游社"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "sports-culture", name: "体育文化研究会", category: "综合兴趣类", keywords: extractKeywords("体育文化研究会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "historic-sites", name: "古迹协会", category: "综合兴趣类", keywords: extractKeywords("古迹协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "classics", name: "国学经典文化传播协会", category: "综合兴趣类", keywords: extractKeywords("国学经典文化传播协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "wine", name: "葡萄酒协会", category: "综合兴趣类", keywords: extractKeywords("葡萄酒协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "tcm", name: "中医学社", category: "综合兴趣类", keywords: extractKeywords("中医学社"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "literature", name: "文学社", category: "综合兴趣类", keywords: extractKeywords("文学社"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "poetry", name: "清莲诗社", category: "综合兴趣类", keywords: extractKeywords("清莲诗社"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "red-mansion", name: "红楼梦协会", category: "综合兴趣类", keywords: extractKeywords("红楼梦协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "tea", name: "茶文化协会", category: "综合兴趣类", keywords: extractKeywords("茶文化协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "zen", name: "禅文化研究社", category: "综合兴趣类", keywords: extractKeywords("禅文化研究社"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  {
    id: "ziyuan",
    name: "紫苑学会",
    category: "综合兴趣类",
    description: "以学习、研究和推广清华校史为宗旨的兴趣社团，组织有校史知识大赛、校史讲座沙龙、校园讲解培训等活动，并出版原创性校史刊物《紫苑》",
    keywords: extractKeywords("紫苑学会", "以学习、研究和推广清华校史为宗旨的兴趣社团，组织有校史知识大赛、校史讲座沙龙、校园讲解培训等活动，并出版原创性校史刊物《紫苑》"),
    relatedTopics: getTopicsByCategory("综合兴趣类"),
  },
  { id: "coffee", name: "咖啡文化交流协会", category: "综合兴趣类", keywords: extractKeywords("咖啡文化交流协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "sci-fi", name: "科幻协会", category: "综合兴趣类", keywords: extractKeywords("科幻协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "archery-ritual", name: "礼射研习会", category: "综合兴趣类", keywords: extractKeywords("礼射研习会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "reading", name: "好读书协会", category: "综合兴趣类", keywords: extractKeywords("好读书协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "mystery", name: "推理协会", category: "综合兴趣类", keywords: extractKeywords("推理协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "cultural-creative", name: "文创协会", category: "综合兴趣类", keywords: extractKeywords("文创协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "hanfu", name: "松风汉服社", category: "综合兴趣类", keywords: extractKeywords("松风汉服社"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "lit-criticism", name: "文学与批评研究学会", category: "综合兴趣类", keywords: extractKeywords("文学与批评研究学会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "wargaming", name: "兵棋推演协会", category: "综合兴趣类", keywords: extractKeywords("兵棋推演协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },
  { id: "new-media-tech", name: "新媒体技术交流协会", category: "综合兴趣类", keywords: extractKeywords("新媒体技术交流协会"), relatedTopics: getTopicsByCategory("综合兴趣类") },

  // 国际交流类（10个）
  { id: "china-france", name: "中法交流协会", category: "国际交流类", keywords: extractKeywords("中法交流协会"), relatedTopics: getTopicsByCategory("国际交流类") },
  { id: "china-asean", name: "中国-东盟协会", category: "国际交流类", keywords: extractKeywords("中国-东盟协会"), relatedTopics: getTopicsByCategory("国际交流类") },
  { id: "china-nepal", name: "中尼文化交流协会", category: "国际交流类", keywords: extractKeywords("中尼文化交流协会"), relatedTopics: getTopicsByCategory("国际交流类") },
  { id: "tsinghua-speak", name: "\"清华说\"语言文化交流协会", category: "国际交流类", keywords: extractKeywords("\"清华说\"语言文化交流协会"), relatedTopics: getTopicsByCategory("国际交流类") },
  { id: "belt-road", name: "一带一路研究协会", category: "国际交流类", keywords: extractKeywords("一带一路研究协会"), relatedTopics: getTopicsByCategory("国际交流类") },
  { id: "china-russia", name: "中俄文化交流协会", category: "国际交流类", keywords: extractKeywords("中俄文化交流协会"), relatedTopics: getTopicsByCategory("国际交流类") },
  { id: "foreign-exchange", name: "对外交流协会", category: "国际交流类", keywords: extractKeywords("对外交流协会"), relatedTopics: getTopicsByCategory("国际交流类") },
  { id: "intl-culture", name: "国际文化交流协会", category: "国际交流类", keywords: extractKeywords("国际文化交流协会"), relatedTopics: getTopicsByCategory("国际交流类") },
  { id: "intl-affairs", name: "国际事务交流协会", category: "国际交流类", keywords: extractKeywords("国际事务交流协会"), relatedTopics: getTopicsByCategory("国际交流类") },
  { id: "china-korea", name: "中韩文化交流协会", category: "国际交流类", keywords: extractKeywords("中韩文化交流协会"), relatedTopics: getTopicsByCategory("国际交流类") },
  { id: "china-middleeast", name: "中国-中东友好协会", category: "国际交流类", keywords: extractKeywords("中国-中东友好协会"), relatedTopics: getTopicsByCategory("国际交流类") },
  { id: "china-us", name: "中美人文交流协会", category: "国际交流类", keywords: extractKeywords("中美人文交流协会"), relatedTopics: getTopicsByCategory("国际交流类") },

  // 地域交流类（21个）
  { id: "qilu", name: "齐鲁文化交流协会", category: "地域交流类", keywords: extractKeywords("齐鲁文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "shanghai", name: "海派文化交流协会", category: "地域交流类", keywords: extractKeywords("海派文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "zhejiang", name: "浙江文化交流协会", category: "地域交流类", keywords: extractKeywords("浙江文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "changji", name: "长吉文化发展研究会", category: "地域交流类", keywords: extractKeywords("长吉文化发展研究会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "ningxia", name: "塞上江南文化交流协会", category: "地域交流类", keywords: extractKeywords("塞上江南文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "yanzhao", name: "燕赵文化交流协会", category: "地域交流类", keywords: extractKeywords("燕赵文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "sanqin", name: "三秦文化交流协会", category: "地域交流类", keywords: extractKeywords("三秦文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "longjiang", name: "龙江文化交流协会", category: "地域交流类", keywords: extractKeywords("龙江文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "gba", name: "粤港澳大湾区发展研究协会", category: "地域交流类", keywords: extractKeywords("粤港澳大湾区发展研究协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "henan", name: "豫文化交流协会", category: "地域交流类", keywords: extractKeywords("豫文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "liaoshen", name: "辽沈文化发展研究会", category: "地域交流类", keywords: extractKeywords("辽沈文化发展研究会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "chuanyu", name: "川渝文化发展研究会", category: "地域交流类", keywords: extractKeywords("川渝文化发展研究会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "gansu", name: "甘肃文化交流协会", category: "地域交流类", keywords: extractKeywords("甘肃文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "cross-strait", name: "海峡两岸交流协会", category: "地域交流类", keywords: extractKeywords("海峡两岸交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "jiangsu", name: "江苏文化交流协会", category: "地域交流类", keywords: extractKeywords("江苏文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "mongolia", name: "蒙文化传播交流协会", category: "地域交流类", keywords: extractKeywords("蒙文化传播交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "nanyue", name: "南粤文化交流协会", category: "地域交流类", keywords: extractKeywords("南粤文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "guizhou", name: "黔文化交流协会", category: "地域交流类", keywords: extractKeywords("黔文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "jiangxi", name: "赣文化交流协会", category: "地域交流类", keywords: extractKeywords("赣文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "fujian", name: "闽文化交流协会", category: "地域交流类", keywords: extractKeywords("闽文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "huxiang", name: "湖湘文化交流协会", category: "地域交流类", keywords: extractKeywords("湖湘文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "jingchu", name: "荆楚文化发展研究会", category: "地域交流类", keywords: extractKeywords("荆楚文化发展研究会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "sanjin", name: "三晋文化交流协会", category: "地域交流类", keywords: extractKeywords("三晋文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "anhui", name: "徽文化交流协会", category: "地域交流类", keywords: extractKeywords("徽文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "hk-macau-tw", name: "港澳台文化交流协会", category: "地域交流类", keywords: extractKeywords("港澳台文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },
  { id: "hainan", name: "海南文化交流协会", category: "地域交流类", keywords: extractKeywords("海南文化交流协会"), relatedTopics: getTopicsByCategory("地域交流类") },

  // 志愿公益类（17个）
  { id: "sign-language", name: "手语社", category: "志愿公益类", keywords: extractKeywords("手语社"), relatedTopics: getTopicsByCategory("志愿公益类") },
  { id: "education-equity", name: "教育公平促进协会", category: "志愿公益类", keywords: extractKeywords("教育公平促进协会"), relatedTopics: getTopicsByCategory("志愿公益类") },
  { id: "shujidao", name: "书脊支教团", category: "志愿公益类", keywords: extractKeywords("书脊支教团"), relatedTopics: getTopicsByCategory("志愿公益类") },
  {
    id: "women-dev",
    name: "励媖协会",
    category: "志愿公益类",
    description: "清华大学学生关注女性发展协会（简称'女协'，即励媖协会相关主体）成立于2006年10月，是北京高校里为数不多由女生独立运作的社团。协会定位在于帮助女生们认识自我、完善自我、发展自我，搭建起清华女生与社会沟通的桥梁。协会会邀请各个行业的成功女性与同学们交流人生体验，还会定期举办女性健康养生、男女生恋爱心理以及服饰搭配、美容化妆等方面的讲座，通过有针对性地开展各类活动，帮助女生全面提高能力，为日后走入社会、进入职场做好准备",
    keywords: extractKeywords("励媖协会", "清华大学学生关注女性发展协会（简称'女协'，即励媖协会相关主体）成立于2006年10月，是北京高校里为数不多由女生独立运作的社团。协会定位在于帮助女生们认识自我、完善自我、发展自我，搭建起清华女生与社会沟通的桥梁。协会会邀请各个行业的成功女性与同学们交流人生体验，还会定期举办女性健康养生、男女生恋爱心理以及服饰搭配、美容化妆等方面的讲座，通过有针对性地开展各类活动，帮助女生全面提高能力，为日后走入社会、进入职场做好准备"),
    relatedTopics: getTopicsByCategory("志愿公益类"),
  },
  { id: "tech-education", name: "科技教育交流协会", category: "志愿公益类", keywords: extractKeywords("科技教育交流协会"), relatedTopics: getTopicsByCategory("志愿公益类") },
  { id: "green", name: "绿色协会", category: "志愿公益类", keywords: extractKeywords("绿色协会"), relatedTopics: getTopicsByCategory("志愿公益类") },
  { id: "painter", name: "粉刷匠工作室协会", category: "志愿公益类", keywords: extractKeywords("粉刷匠工作室协会"), relatedTopics: getTopicsByCategory("志愿公益类") },
  { id: "animal-protection", name: "小动物保护协会", category: "志愿公益类", keywords: extractKeywords("小动物保护协会"), relatedTopics: getTopicsByCategory("志愿公益类") },
  { id: "food-aware", name: "知食者协会", category: "志愿公益类", keywords: extractKeywords("知食者协会"), relatedTopics: getTopicsByCategory("志愿公益类") },
  { id: "legal-aid", name: "法律援助协会", category: "志愿公益类", keywords: extractKeywords("法律援助协会"), relatedTopics: getTopicsByCategory("志愿公益类") },
  { id: "wutong", name: "梧桐公益协会", category: "志愿公益类", keywords: extractKeywords("梧桐公益协会"), relatedTopics: getTopicsByCategory("志愿公益类") },
  { id: "tangzhongying", name: "唐仲英爱心社", category: "志愿公益类", keywords: extractKeywords("唐仲英爱心社"), relatedTopics: getTopicsByCategory("志愿公益类") },
  {
    id: "warm-love",
    name: "\"暖·爱\"协会",
    category: "志愿公益类",
    description: "该社团的宗旨为持续关注中国偏远地区基础教育阶段住宿生群体，为切实改善中国偏远地区基础教育阶段住宿生在校生活而努力，提高社会对该群体的关注",
    keywords: extractKeywords("\"暖·爱\"协会", "该社团的宗旨为持续关注中国偏远地区基础教育阶段住宿生群体，为切实改善中国偏远地区基础教育阶段住宿生在校生活而努力，提高社会对该群体的关注"),
    relatedTopics: getTopicsByCategory("志愿公益类"),
  },
  { id: "accessibility", name: "无障碍发展研究协会", category: "志愿公益类", keywords: extractKeywords("无障碍发展研究协会"), relatedTopics: getTopicsByCategory("志愿公益类") },
  { id: "social-innovation", name: "益创咨询社", category: "志愿公益类", keywords: extractKeywords("益创咨询社"), relatedTopics: getTopicsByCategory("志愿公益类") },
  { id: "zengxianbei", name: "曾宪备公益创新交流协会", category: "志愿公益类", keywords: extractKeywords("曾宪备公益创新交流协会"), relatedTopics: getTopicsByCategory("志愿公益类") },
  { id: "public-design", name: "国际公益设计协会", category: "志愿公益类", keywords: extractKeywords("国际公益设计协会"), relatedTopics: getTopicsByCategory("志愿公益类") },
  { id: "rural-revitalization", name: "乡村振兴协会", category: "志愿公益类", keywords: extractKeywords("乡村振兴协会"), relatedTopics: getTopicsByCategory("志愿公益类") },
  { id: "sustainability", name: "可持续发展行动社", category: "志愿公益类", keywords: extractKeywords("可持续发展行动社"), relatedTopics: getTopicsByCategory("志愿公益类") },
  { id: "rural-medical", name: "白衣乡路基层医疗公益协会", category: "志愿公益类", keywords: extractKeywords("白衣乡路基层医疗公益协会"), relatedTopics: getTopicsByCategory("志愿公益类") },
  { id: "life-care", name: "生命关怀协会", category: "志愿公益类", keywords: extractKeywords("生命关怀协会"), relatedTopics: getTopicsByCategory("志愿公益类") },
  { id: "anti-fraud", name: "安全与防诈骗协会", category: "志愿公益类", keywords: extractKeywords("安全与防诈骗协会"), relatedTopics: getTopicsByCategory("志愿公益类") },
];

// 统计信息
export const CLUB_STATS = {
  total: 278,
  averagePerStudent: 2.5,
  totalMembers: 37000,
  categories: 9,
};

// 评分函数：根据用户查询和分析结果对社团打分
function scoreClub(club: Club, query: string, analysis: TurnAnalysis): number {
  let score = 0;

  // 语义相关词映射（用户查询词 -> 社团关键特征）
  const semanticMap: Record<string, string[]> = {
    "编程": ["开源", "软件", "Lab", "极客", "算法", "数据", "网络", "程序", "代码"],
    "代码": ["开源", "软件", "Lab", "极客", "算法", "程序"],
    "开发": ["软件", "开源", "Lab", "极客", "创新", "技术"],
    "技术": ["科技", "创新", "软件", "网络", "数据", "算法"],
    "算法": ["算法", "数据", "机器学习", "人工智能"],
    "AI": ["人工智能", "机器学习", "数据"],
    "人工智能": ["人工智能", "机器学习", "数据", "算法"],
  };

  // 语义匹配（检查用户查询词的语义相关词是否出现在社团名称或描述中）
  Object.entries(semanticMap).forEach(([queryTerm, relatedTerms]) => {
    if (query.includes(queryTerm)) {
      relatedTerms.forEach(term => {
        const fullText = `${club.name} ${club.description || ""}`;
        if (fullText.includes(term)) {
          score += 5;  // 语义匹配权重较高
        }
      });
    }
  });

  // 关键词匹配（每个匹配的关键词 +2 分）
  score += club.keywords.reduce((total, keyword) =>
    total + (query.includes(keyword) ? 2 : 0), 0
  );

  // Topic 关联匹配（每个匹配的 topic +4 分）
  score += club.relatedTopics.reduce((total, topic) =>
    total + (analysis.topics.includes(topic) ? 4 : 0), 0
  );

  // Intent 匹配
  if (analysis.intent === "resource_navigation" && query.includes("社团")) {
    score += 3;
  }

  // 特定场景加权
  if (analysis.topics.includes("social_relationships") &&
      ["艺术兴趣类", "体育兴趣类", "综合兴趣类"].includes(club.category)) {
    score += 2;  // 社交困扰时优先推荐容易建立友谊的社团
  }

  if (analysis.topics.includes("self_exploration") &&
      club.keywords.some(k => ["探索", "文化", "艺术", "公益"].includes(k))) {
    score += 2;  // 自我探索时优先推荐多样化社团
  }

  return score;
}

// 检索函数：根据用户查询和分析结果返回推荐社团，根据匹配度动态调整数量
export function retrieveClubs(
  query: string,
  analysis: TurnAnalysis
): Club[] {
  const scoredClubs = CLUBS
    .map((club) => ({ club, score: scoreClub(club, query, analysis) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.club.id.localeCompare(b.club.id));

  // 根据匹配度动态调整返回数量
  if (scoredClubs.length === 0) return [];

  const topScore = scoredClubs[0].score;
  const highScoreClubs = scoredClubs.filter(item => item.score >= topScore * 0.8);

  // 高分社团较多时，返回前5个；否则返回前3个
  const limit = highScoreClubs.length > 5 ? 5 : Math.min(3, highScoreClubs.length);

  return scoredClubs.slice(0, limit).map((item) => item.club);
}

// 按分类检索
export function getClubsByCategory(category: ClubCategory): Club[] {
  return CLUBS.filter(club => club.category === category);
}

// 构建 RAG 上下文（用于注入到 Agent prompt 中）
export function buildClubRagContext(clubs: Club[]): string {
  if (clubs.length === 0) {
    return "社团推荐 RAG：当前问题未检索到高相关社团。";
  }

  const clubList = clubs.map((club, index) => {
    const desc = club.description
      ? ` - ${club.description}`
      : "";
    return `${index + 1}. ${club.name}（${club.category}）${desc}`;
  }).join("\n");

  return `社团信息（已检索到相关社团）：
清华共有${CLUB_STATS.total}个社团，分${CLUB_STATS.categories}大类，平均每名本科生在校期间加入${CLUB_STATS.averagePerStudent}个社团。

检索到的相关社团：
${clubList}

推荐原则：
- 用户主动问社团时，直接推荐检索到的社团，简洁介绍特点
- 用户表达孤独、找不到朋友时，可以建议通过社团认识志同道合的人
- 语气自然、不啰嗦，不要机械套用模板
- 数据最后更新：2026-08-17，不要编造未检索出的社团信息`;
}
