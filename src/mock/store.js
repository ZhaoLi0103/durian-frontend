const clone = (value) => JSON.parse(JSON.stringify(value))

const originalEssay = `在校园无障碍导航项目中，我开始思考技术是否真的满足了使用者的需要。我学习计算机科学与技术，过去关注的是功能能不能实现。参与用户访谈和可用性测试后，我发现，功能可用并不意味着每个人都能顺利使用。

在这个项目中，我负责整理访谈问题、记录使用反馈，并和团队讨论导航流程中的困难。不同使用者对路径和信息提示的理解并不一样。我尝试从他们的描述中找出共同问题，再将这些问题转化成团队可以讨论的设计建议。

后来，我在为期三个月的产品研究实习中参与了十二位用户的访谈。我将反馈归为三类体验问题，并与设计师讨论处理顺序。这段经历让我意识到，研究不只是收集意见，更重要的是用清晰的方法解释问题，并帮助团队作出判断。

我也看到自己还有不足。面对不同的研究方法，我还不能总是说明为什么某一种方法更合适。我希望进一步学习研究设计、交互原型和评估方法，把计算机背景与对人的理解连接起来，而不是只依赖个人直觉。

因此，我计划申请 UCL 的 MSc Human-Computer Interaction。我希望在正式提交前进一步核对课程设置与研究方向，结合自己的无障碍导航经历，明确我能够参与和贡献的学习主题。

未来，我希望从事关注数字无障碍的用户研究工作，让更多人能够平等地使用数字产品。硕士学习对我而言，是从功能实现走向系统理解用户的一步。我希望把严谨的研究方法带回真实的产品实践中。`

const polishedEssay = `校园无障碍导航项目改变了我理解技术的方式。作为计算机科学与技术专业的学生，我曾把“实现功能”视为主要目标；而用户访谈与可用性测试让我认识到，技术上的可用，并不等于使用体验上的可达。这一转变成为我探索人机交互的起点。

在项目中，我负责准备访谈问题、记录反馈，并参与分析导航流程中的使用困难。面对使用者对路径与提示信息的不同理解，我尝试从具体描述中提炼共同问题，将用户需求转化为可讨论的设计建议。这让我开始学习在技术约束与真实需求之间建立联系。

这份兴趣在三个月的产品研究实习中进一步深化。我参与了十二位用户的访谈，将反馈归纳为三类体验问题，并与设计师讨论优先级。我逐渐理解，用户研究的价值不止于呈现意见，更在于通过可解释的方法，为产品决策提供依据。

与此同时，实践也暴露了我的方法论局限：我能够发现问题，却还需要更有说服力地说明研究方法的选择依据。我希望系统学习研究设计、交互原型与评估方法，在计算机训练的基础上，建立更严谨的以人为中心的思考方式。

基于这一目标，我计划申请 UCL 的 MSc Human-Computer Interaction。在核对课程与研究方向后，我将进一步明确项目与自身经历的连接，围绕数字无障碍形成更聚焦的学习计划，而非泛泛地表达对交叉学科的兴趣。

长期而言，我希望成为关注数字无障碍的用户研究者，帮助团队构建更包容的数字产品。对我来说，硕士学习不仅是知识的拓展，更是从实现功能走向理解人的系统训练。我期待以严谨的研究回应真实的使用需求。`

export function createDb() {
  return {
    users: [
      {
        id: 'u_lyan',
        email: 'yuyan.lin@example.com',
        password: '123456',
        name: '林予安',
        avatarChar: '林',
      },
    ],
    tokens: {},
    profile: {
      name: '林予安',
      email: 'yuyan.lin@example.com',
      country: '英国',
      intake: '2027 秋季 / 授课型硕士',
      undergraduateSchool: '华东理工大学',
      undergraduateMajor: '计算机科学与技术',
      gpa: '3.60 / 4.00',
      graduation: '2027 年 6 月',
      ielts: '7.0（单项 ≥ 6.5）',
      intendedMajor: 'Human-Computer Interaction',
      budget: '35–45 万人民币',
      experience:
        '校园无障碍导航项目：负责用户访谈与可用性测试；互联网产品研究实习 3 个月，参与访谈 12 位用户并归纳体验问题。',
      updatedAt: '2026.10.16 14:20',
    },
    dashboard: {
      season: '2027 FALL 申请季',
      lastUpdated: '2026.10.16 14:32',
      headline: '申请之路，稳步向前。',
      subtitle: '2027 秋季入学 · 英国硕士 · Human-Computer Interaction',
      currentStep: 2,
      currentSummary: '当前：背景访谈 · 已完成 3 / 5 轮，继续聊聊你的研究兴趣。',
      currentTask: {
        title: '继续背景访谈，发现你的独特优势',
        step: 2,
        eta: '预计还需 5 分钟',
        description:
          '已了解你的学术背景与实习经历。接下来聊聊：为什么选择人机交互，以及你希望解决什么问题？',
        actionLabel: '继续 AI 访谈',
        hint: '你的回答会自动保留',
      },
      assessment: {
        title: '最近 AI 评估',
        badge: '初步观察',
        updatedAt: '10.16 更新',
        content:
          '计算机背景 + 用户研究实习，已形成清晰的 HCI 交叉优势。建议补充项目中的具体研究方法与可核实的成果证据。',
        footnote:
          '基于已保存资料的初步观察；访谈结束后生成完整背景评估，当前尚未解锁正式选校方案。',
      },
    },
    steps: [
      { id: 1, title: '个人背景信息录入', desc: '建立完整的申请档案', status: 'done', icon: 'user-round' },
      { id: 2, title: 'AI 多轮背景访谈', desc: '挖掘经历与申请动机', status: 'active', icon: 'messages-square' },
      { id: 3, title: 'AI 生成冲/稳/保选校方案', desc: '明确适合你的申请组合', status: 'idle', icon: 'list-filter' },
      { id: 4, title: '院校详情查看与收藏', desc: '了解项目，收集心仪院校', status: 'idle', icon: 'school' },
      { id: 5, title: '文书撰写 & AI 文书润色', desc: '让经历成为有力的表达', status: 'idle', icon: 'file-pen-line' },
      { id: 6, title: '申请材料清单跟踪', desc: '逐项准备，不漏关键材料', status: 'idle', icon: 'list-checks' },
    ],
    todos: [
      { id: 't1', title: '完成研究兴趣与职业目标访谈', meta: '今天 · 优先处理', done: false, step: 2 },
      { id: 't2', title: '补充可用性测试项目成果', meta: '访谈后 · 整理可核实的成果证据', done: false, step: 2 },
      { id: 't3', title: '准备英文成绩单扫描件', meta: '材料预准备 · 暂无截止日期', done: false, step: 6 },
    ],
    interview: {
      round: 4,
      totalRounds: 5,
      topic: '研究兴趣与动机',
      completedRounds: 3,
      messages: [
        {
          id: 'm1',
          role: 'ai',
          name: '小榴 AI',
          time: '14:26',
          content: '你提到参与了校园无障碍导航项目。你具体负责什么？遇到过最难解决的问题是什么？',
        },
        {
          id: 'm2',
          role: 'user',
          name: '林予安',
          time: '14:28',
          content: '我负责用户访谈和可用性测试。最大的挑战是把不同使用者的需求转化成可实现的导航功能。',
        },
        {
          id: 'm3',
          role: 'ai',
          name: '小榴 AI',
          time: '14:29',
          content: '这段经历很有价值。你在产品研究实习中，是否也用过类似的方法？可以举一个例子吗？',
        },
        {
          id: 'm4',
          role: 'user',
          name: '林予安',
          time: '14:31',
          content: '实习期间我访谈了 12 位用户，把反馈归为 3 类体验问题，再和设计师讨论优先级。我更想理解技术如何回应真实需求。',
        },
        {
          id: 'm5',
          role: 'ai',
          name: '小榴 AI',
          time: '14:32',
          content: '我看到了“技术实现 → 理解用户”的兴趣转变。为什么想进一步学习 HCI？未来你最希望改善哪类人的数字体验？',
        },
      ],
    },
    plan: {
      confirmed: false,
      version: 'V1',
      title: '林予安的 HCI 申请组合',
      meta: '2027 秋季 · 英国 · GPA 3.60 / 4.00 · IELTS 7.0',
      strengths: [
        '计算机基础扎实，适合技术与设计交叉方向。',
        '无障碍导航项目连接真实用户需求。',
        '3 个月研究实习，具备初步访谈经验。',
      ],
      gaps: [
        '研究方法的选择依据还需展开说明。',
        '项目成果缺少经核实的量化证据。',
        '需要更具体地匹配项目课程与方向。',
      ],
      nextActions: [
        { id: 'p1', text: '整理无障碍导航项目案例，补充研究过程与个人贡献。', done: false },
        { id: 'p2', text: '核对各项目 2027 入学要求、费用与开放时间。', done: false },
        { id: 'p3', text: '与两位推荐人确认意向，准备成绩单与英文简历。', done: false },
      ],
    },
    schools: [
      {
        id: 's_ucl',
        shortName: 'UCL',
        name: 'University College London',
        cnName: '伦敦大学院',
        program: 'MSc Human-Computer Interaction',
        country: '英国',
        city: '伦敦',
        degree: '授课型硕士',
        intake: '2027 秋季意向',
        tier: '冲',
        tierHint: '挑战较高',
        match: '研究方向契合；需加强研究深度',
        favorited: true,
        website: 'https://www.ucl.ac.uk/',
        tuition: '待查询 2027 官网',
        academicReq: '示例规划：相关学科背景；具体学位等级及等效成绩待官网核对。',
        languageReq: '已填 IELTS 7.0（单项 ≥ 6.5）；是否满足该项目要求，待官网核对。',
        materialsReq: '示例规划：个人陈述、成绩单、简历、推荐信；最终清单以官网为准。',
        fit: '计算机训练与用户研究经历形成交叉基础；无障碍项目可作为个人陈述的核心经历。',
        risk: '需补足研究方法及项目匹配证据。冲刺标签仅是相对规划判断，不提供录取概率。',
      },
      {
        id: 's_nott',
        shortName: 'UoN',
        name: 'University of Nottingham',
        cnName: '诺丁汉大学',
        program: 'MSc Human Computer Interaction',
        country: '英国',
        city: '诺丁汉',
        degree: '授课型硕士',
        intake: '2027 秋季意向',
        tier: '稳',
        tierHint: '匹配较好',
        match: '技术与用户研究经历较匹配',
        favorited: true,
        website: 'https://www.nottingham.ac.uk/',
        tuition: '待查询 2027 官网',
        academicReq: '示例规划：相关学科背景；成绩要求待官网核对。',
        languageReq: '已填 IELTS 7.0；是否满足该项目要求，待官网核对。',
        materialsReq: '个人陈述、成绩单、简历、推荐信；最终清单以官网为准。',
        fit: '用户研究实习与产品经历能支撑该项目的实践取向。',
        risk: '需补充项目成果证据，并核对课程模块是否覆盖无障碍方向。',
      },
      {
        id: 's_ncl',
        shortName: 'NCL',
        name: 'Newcastle University',
        cnName: '纽卡斯尔大学',
        program: 'MSc Human-Computer Interaction',
        country: '英国',
        city: '纽卡斯尔',
        degree: '授课型硕士',
        intake: '2027 秋季意向',
        tier: '保',
        tierHint: '相对稳妥',
        match: '背景适配度较高；仍需独立审核',
        favorited: false,
        website: 'https://www.ncl.ac.uk/',
        tuition: '待查询 2027 官网',
        academicReq: '示例规划：相关学科背景；成绩要求待官网核对。',
        languageReq: '已填 IELTS 7.0；是否满足该项目要求，待官网核对。',
        materialsReq: '个人陈述、成绩单、简历、推荐信；最终清单以官网为准。',
        fit: '计算机与访谈经历可支撑申请叙事，保底仅表示相对梯度。',
        risk: '仍需独立审核课程与截止日期，不代表保录。',
      },
    ],
    essay: {
      id: 'e_ps_ucl',
      title: '个人陈述 · 中文构思稿',
      school: 'UCL',
      program: 'MSc Human-Computer Interaction',
      currentVersionId: 'v1',
      polishGoal: '逻辑与表达优化',
      polishInstruction: '保留真实经历与个人语气，不新增数据；突出对数字无障碍的兴趣。',
      summaries: ['串联项目与申请动机', '强化个人职责与方法反思', '未新增数据与院校事实'],
      versions: [
        {
          id: 'v1',
          label: 'V1 · 手动保存',
          type: 'manual',
          status: 'current',
          time: '10.16 14:10',
          author: '林予安',
          note: '完整中文构思稿',
          content: originalEssay,
          wordCount: 574,
          paragraphs: 6,
        },
        {
          id: 'v2',
          label: 'V2 · AI 润色预览',
          type: 'ai',
          status: 'pending',
          time: '10.16 14:18',
          author: '小榴 AI',
          note: '待采纳',
          content: polishedEssay,
          wordCount: 628,
          paragraphs: 6,
        },
      ],
    },
    materials: [
      { id: 'mat1', name: '英文成绩单', status: 'done', file: 'transcript_en.pdf · 1.2 MB', action: 'view' },
      { id: 'mat2', name: '语言成绩单', status: 'done', file: 'IELTS_2026.pdf · 680 KB', action: 'view' },
      { id: 'mat3', name: '英文简历 CV', status: 'done', file: 'CV_LinYuan.pdf · 240 KB', action: 'view' },
      { id: 'mat4', name: '个人陈述 PS', status: 'active', file: '中文构思稿已确认，英文定稿待准备', action: 'edit' },
      { id: 'mat5', name: '推荐信（2 封）', status: 'active', file: '已确认 1 位推荐人，另 1 位待联系', action: 'manage' },
      { id: 'mat6', name: '在读 / 学位证明', status: 'idle', file: '需准备中英文版本', action: 'upload' },
      { id: 'mat7', name: '护照信息页', status: 'idle', file: '需清晰扫描，核对有效期', action: 'upload' },
      { id: 'mat8', name: '作品 / 项目案例', status: 'idle', file: '是否必需，请核对各项目要求', action: 'upload' },
    ],
  }
}

export const db = createDb()
export { clone }
