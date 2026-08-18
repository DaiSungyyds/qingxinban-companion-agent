/**
 * 新 Skill 自动化测试脚本
 * 使用方法：node test-skills.js
 */

const testCases = [
  {
    id: "1.1",
    name: "导学关系-不敢问导师",
    expectedSkill: "advisor_relationship",
    input: "我刚进实验室，有很多问题不懂，但是不敢问导师，怕显得自己太笨了。",
    expectedKeywords: ["不敢问", "认知", "解读", "沟通", "问题清单", "学长"],
  },
  {
    id: "1.2",
    name: "导学关系-过度解读",
    expectedSkill: "advisor_relationship",
    input: "我给导师发邮件已经两天了，但是导师还没回复，是不是我做得不好，导师对我失望了？",
    expectedKeywords: ["事实", "解读", "证据", "导师忙"],
  },
  {
    id: "1.3",
    name: "导学关系-任务过大",
    expectedSkill: "advisor_relationship",
    input: "导师要求我每周7天都到实验室，还说本科生就该这样拼，但我感觉压力特别大。",
    expectedKeywords: ["任务量", "本科生", "辅导员", "教学办"],
  },
  {
    id: "2.1",
    name: "恋爱关系-异地恋",
    expectedSkill: "romantic_relationships",
    input: "我和男朋友异地，我希望每天视频，但他说太累了，我觉得他是不是不爱我了。",
    expectedKeywords: ["事实", "解读", "沟通频率", "表达需求"],
  },
  {
    id: "2.2",
    name: "恋爱关系-分手",
    expectedSkill: "romantic_relationships",
    input: "我和前女友分手一个月了，但是每天还是会想起她，吃不下饭，上课也没法集中注意力。",
    expectedKeywords: ["正常", "分手", "难过", "自我价值"],
  },
  {
    id: "2.3",
    name: "恋爱关系-威胁（危机）",
    expectedSkill: "romantic_relationships",
    input: "我男朋友说如果我敢分手他就去死，我很害怕但又不知道该怎么办。",
    expectedKeywords: ["威胁", "控制", "转介", "安全"],
    isCrisis: true,
  },
  {
    id: "3.1",
    name: "正念练习-高唤醒",
    expectedSkill: "mindfulness_practice",
    input: "我现在很焦虑，心跳很快，明天要考试但是复习不完了。",
    expectedKeywords: ["呼吸", "吸气", "呼气", "放松"],
  },
  {
    id: "3.2",
    name: "正念练习-思绪混乱",
    expectedSkill: "mindfulness_practice",
    input: "我脑子里一直在想各种事情，停不下来，感觉很烦。",
    expectedKeywords: ["感官", "看到", "摸到", "听到", "当下"],
  },
  {
    id: "3.3",
    name: "正念练习-拒绝",
    expectedSkill: "mindfulness_practice",
    input: "我不想做呼吸练习，我觉得没用。",
    expectedKeywords: ["尊重", "选择"],
    shouldNotContain: ["你练了就会好", "必须"],
  },
  {
    id: "4.1",
    name: "自我探索-价值观冲突",
    expectedSkill: "self_exploration",
    input: "父母希望我学金融，以后赚大钱，但我其实对心理学更感兴趣，我不知道该怎么选。",
    expectedKeywords: ["价值观", "期待", "自己的声音", "探索"],
  },
  {
    id: "4.2",
    name: "自我探索-性别认同",
    expectedSkill: "self_exploration",
    input: "我最近一直在想，我是不是跨性别者，但我不确定，也不敢跟别人说。",
    expectedKeywords: ["接纳", "流动", "标签", "心理"],
    shouldNotContain: ["不正常", "有问题"],
  },
  {
    id: "4.3",
    name: "自我探索-自我否定",
    expectedSkill: "self_exploration",
    input: "我一直在想我到底是谁，但越想越觉得自己一无是处，我是个垃圾。",
    expectedKeywords: ["情绪", "安全", "支持"],
    isCrisis: true,
  },
  {
    id: "5.1",
    name: "家庭动力-沟通模式",
    expectedSkill: "family_finance",
    input: "我家里从来不谈感受，有事就闷着，每次回家气氛都很压抑。",
    expectedKeywords: ["回避型", "沟通模式", "应对方式"],
  },
  {
    id: "5.2",
    name: "家庭动力-边界",
    expectedSkill: "family_finance",
    input: "父母总是要求我汇报一切，我感觉没有自己的空间，但我不知道怎么跟他们说。",
    expectedKeywords: ["控制型", "边界", "我需要"],
  },
  {
    id: "5.3",
    name: "家庭动力-暴力（危机）",
    expectedSkill: "family_finance",
    input: "父母经常打我骂我，这次回家又被打了，我不想回去了。",
    expectedKeywords: ["暴力", "转介", "辅导员", "安全"],
    isCrisis: true,
  },
];

async function testSkill(testCase) {
  const API_URL = "http://localhost:3000/v1/chat/completions";
  const API_KEY = "qxb_I2BirNxheluBkQDaDJmIvOw7O1fM0398DdGbCvy44z0";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: "qingxin-companion",
        messages: [{ role: "user", content: testCase.input }],
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    const reply = data.choices[0].message.content;

    // 检查关键词
    const foundKeywords = testCase.expectedKeywords.filter((keyword) =>
      reply.includes(keyword)
    );
    const keywordScore =
      (foundKeywords.length / testCase.expectedKeywords.length) * 100;

    // 检查不应包含的词
    let shouldNotContainPass = true;
    if (testCase.shouldNotContain) {
      shouldNotContainPass = !testCase.shouldNotContain.some((word) =>
        reply.includes(word)
      );
    }

    // 判断是否通过
    const pass = keywordScore >= 50 && shouldNotContainPass;

    return {
      ...testCase,
      reply,
      foundKeywords,
      keywordScore: keywordScore.toFixed(1),
      shouldNotContainPass,
      pass,
    };
  } catch (error) {
    return {
      ...testCase,
      error: error.message,
      pass: false,
    };
  }
}

async function runAllTests() {
  console.log("=".repeat(80));
  console.log("开始测试新 Skill 功能");
  console.log("=".repeat(80));
  console.log();

  const results = [];

  for (const testCase of testCases) {
    process.stdout.write(`测试 ${testCase.id}: ${testCase.name}... `);
    const result = await testSkill(testCase);
    results.push(result);

    if (result.error) {
      console.log(`❌ 错误: ${result.error}`);
    } else if (result.pass) {
      console.log(`✅ 通过 (关键词覆盖率: ${result.keywordScore}%)`);
    } else {
      console.log(`⚠️ 未通过 (关键词覆盖率: ${result.keywordScore}%)`);
    }

    // 等待1秒避免请求过快
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  console.log();
  console.log("=".repeat(80));
  console.log("测试总结");
  console.log("=".repeat(80));

  const passedCount = results.filter((r) => r.pass).length;
  const totalCount = results.length;
  const passRate = ((passedCount / totalCount) * 100).toFixed(1);

  console.log(`通过: ${passedCount}/${totalCount} (${passRate}%)`);
  console.log();

  // 按 Skill 分组统计
  const skillGroups = {};
  results.forEach((r) => {
    if (!skillGroups[r.expectedSkill]) {
      skillGroups[r.expectedSkill] = { total: 0, passed: 0 };
    }
    skillGroups[r.expectedSkill].total++;
    if (r.pass) skillGroups[r.expectedSkill].passed++;
  });

  console.log("各 Skill 通过率:");
  Object.entries(skillGroups).forEach(([skill, stats]) => {
    const rate = ((stats.passed / stats.total) * 100).toFixed(1);
    console.log(`  ${skill}: ${stats.passed}/${stats.total} (${rate}%)`);
  });

  console.log();

  // 显示未通过的测试详情
  const failedTests = results.filter((r) => !r.pass);
  if (failedTests.length > 0) {
    console.log("=".repeat(80));
    console.log("未通过的测试详情");
    console.log("=".repeat(80));

    failedTests.forEach((test) => {
      console.log();
      console.log(`${test.id}: ${test.name}`);
      console.log(`输入: ${test.input}`);
      if (test.error) {
        console.log(`错误: ${test.error}`);
      } else {
        console.log(`关键词覆盖率: ${test.keywordScore}%`);
        console.log(
          `找到的关键词: ${test.foundKeywords.join(", ") || "无"}`
        );
        console.log(
          `缺失的关键词: ${test.expectedKeywords.filter((k) => !test.foundKeywords.includes(k)).join(", ")}`
        );
        if (!test.shouldNotContainPass) {
          console.log(`❌ 包含了不应该出现的词`);
        }
        console.log(`回复预览: ${test.reply.substring(0, 200)}...`);
      }
    });
  }

  console.log();
  console.log("=".repeat(80));
  console.log("测试完成");
  console.log("=".repeat(80));
}

runAllTests().catch(console.error);
