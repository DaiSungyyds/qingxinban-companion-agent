type CalendarPhase = {
  start: string;
  end: string;
  label: string;
  guidance: string;
};

const PHASES_2026_2027: CalendarPhase[] = [
  {
    start: "2026-06-29",
    end: "2026-09-13",
    label: "夏季学期与暑期阶段",
    guidance: "返校、新生入学和秋季节奏切换临近。大一新生可优先处理入校准备、作息前移、对未知环境的预期和低成本建立连接。",
  },
  {
    start: "2026-09-14",
    end: "2026-10-11",
    label: "秋季学期开学适应期",
    guidance: "优先关注选课与任务系统、宿舍磨合、社交密度、睡眠锚点和从高中学习方式向大学自主学习的切换。",
  },
  {
    start: "2026-10-12",
    end: "2026-11-15",
    label: "秋季学期校准期",
    guidance: "新鲜感通常开始下降，课程差距与同伴比较更明显。建议检查时间估计、求助路径和可持续节奏，而不是仅靠加时。",
  },
  {
    start: "2026-11-16",
    end: "2026-12-20",
    label: "秋季学期中后段",
    guidance: "课程、社团和人际消耗可能叠加。建议收缩低优先级承诺，针对一门课或一个关系问题做具体干预。",
  },
  {
    start: "2026-12-21",
    end: "2027-01-17",
    label: "期末阶段",
    guidance: "优先守住睡眠、复习闭环和求助，不以一次考试结果推断能力或长期价值。",
  },
  {
    start: "2027-01-18",
    end: "2027-02-21",
    label: "寒假与学期转换阶段",
    guidance: "适合恢复精力、复盘秋季策略，并用低压力方式规划春季；同时留意返乡后的家庭边界与节奏变化。",
  },
  {
    start: "2027-02-22",
    end: "2027-03-21",
    label: "春季学期开学适应期",
    guidance: "春季课程于2月22日开始。关注假期后启动困难、课程选择、专业方向和重新建立校园连接。",
  },
  {
    start: "2027-03-22",
    end: "2027-05-09",
    label: "春季学期中段",
    guidance: "适合检查学业方法、专业探索和关系边界；校庆与劳动节前后活动密集，避免把日程排满。",
  },
  {
    start: "2027-05-10",
    end: "2027-06-27",
    label: "春季学期收束与期末阶段",
    guidance: "毕业、期末和方向选择可能叠加。将问题拆为必须完成、可以协商和可以放弃三类。",
  },
];

const MILESTONES = [
  { date: "2026-08-20", event: "本科新生报到（以录取通知和最新通知为准）" },
  { date: "2026-08-21", event: "本科生开学典礼" },
  { date: "2026-09-14", event: "秋季学期开始上课" },
  { date: "2027-02-21", event: "春季学期注册截止" },
  { date: "2027-02-22", event: "春季学期开始上课" },
  { date: "2027-04-30", event: "校庆与劳动节假期开始（以学校最新通知为准）" },
  { date: "2027-06-26", event: "本科生毕业典礼" },
  { date: "2027-06-27", event: "研究生毕业典礼" },
  { date: "2027-06-28", event: "夏季学期开始" },
];

function validDate(value: string | null): value is string {
  return Boolean(value && /^202[6-7]-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)));
}

export function shanghaiDate(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function resolveLocalDate(headerValue: string | null): string {
  return validDate(headerValue) ? headerValue : shanghaiDate();
}

export function buildAcademicCalendarContext(date: string): string {
  const phase = PHASES_2026_2027.find((item) => date >= item.start && date <= item.end);
  const upcoming = MILESTONES.filter((item) => item.date >= date).slice(0, 2);
  return `校历感知（北京时间 ${date}）：
- 当前阶段：${phase?.label ?? "校历覆盖范围外"}。
- 阶段性提示：${phase?.guidance ?? "不要猜测具体教学安排；需要时引导用户查看学校官方校历。"}
- 临近节点：${upcoming.length ? upcoming.map((item) => `${item.date} ${item.event}`).join("；") : "暂无已录入节点"}。
- 使用规则：只在它能解释压力来源或影响行动安排时使用；不得把群体规律套在个人身上。节假日和临时安排可能调整，应以学校最新通知为准。
- 官方校历：https://www.tsinghua.edu.cn/zjqh/syxx/qhxl.htm
校历数据最后核验：2026-08-11。`;
}
