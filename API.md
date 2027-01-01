# 小榴 Durian 后端接口文档

> 本文档基于前端项目当前的 mock 实现整理，供后端同学对照实现真实接口使用。
> 前端所有请求走统一 baseURL：`/api`（即本文件中所有路径实际需前缀 `/api`）。

---

## 一、通用约定

### 1.1 请求 / 响应格式

- Content-Type：`application/json; charset=utf-8`
- 所有响应统一信封结构：

```json
{
  "code": 0,
  "message": "ok",
  "data": { },
  "timestamp": 1730000000000
}
```

| 字段 | 说明 |
|---|---|
| `code` | `0` 表示成功；非 0 表示业务错误，前端会弹 message |
| `message` | 错误描述 / 成功提示 |
| `data` | 业务数据，见各接口 |
| `timestamp` | 服务端时间戳（毫秒） |

### 1.2 错误响应（HTTP 状态码）

| HTTP | 含义 |
|---|---|
| 400 | 参数错误（如邮箱密码错误、回答为空） |
| 401 | 未登录 / token 失效 |
| 404 | 资源不存在 |

错误响应示例：

```json
{ "code": 401, "message": "未登录或登录已过期", "data": null, "timestamp": 1730000000000 }
```

### 1.3 鉴权

- 除 `POST /auth/login` 外，所有接口必须带请求头：`Authorization: Bearer <token>`
- 登录成功后前端把 `token` 存 localStorage，自动带上

---

## 二、接口清单

### 2.1 认证模块

#### POST /auth/login 登录

**请求体**

```json
{ "email": "yuyan.lin@example.com", "password": "123456" }
```

**成功响应 data**

```json
{
  "token": "mock-token-u_lyan",
  "user": {
    "id": "u_lyan",
    "name": "林予安",
    "email": "yuyan.lin@example.com",
    "avatarChar": "林"
  }
}
```

**失败**：400 `邮箱或密码错误`

---

#### POST /auth/logout 退出登录

- 无需请求体
- 成功 data：`true`
- 后端应使当前 token 失效

---

#### GET /auth/me 当前用户

**成功响应 data**

```json
{ "id": "u_lyan", "name": "林予安", "email": "yuyan.lin@example.com", "avatarChar": "林" }
```

---

### 2.2 看板 Dashboard

#### GET /dashboard 申请看板总览

前端进入首页时调用一次，拿到所有需要渲染的数据。

**成功响应 data**（字段较多，分块说明）：

```json
{
  "user": { "name": "林予安", "avatarChar": "林" },
  "season": "2027 FALL 申请季",
  "lastUpdated": "2026.10.16 14:32",
  "headline": "林予安，申请之路，稳步向前。",
  "subtitle": "2027 秋季入学 · 英国硕士 · Human-Computer Interaction",
  "currentStep": 2,
  "currentSummary": "当前：背景访谈 · 已完成 3 / 5 轮，继续聊聊你的研究兴趣。",

  "currentTask": {
    "title": "继续背景访谈，发现你的独特优势",
    "step": 2,
    "eta": "预计还需 5 分钟",
    "description": "已了解你的学术背景与实习经历。接下来聊聊：为什么选择人机交互，以及你希望解决什么问题？",
    "actionLabel": "继续 AI 访谈",
    "hint": "你的回答会自动保留"
  },

  "assessment": {
    "title": "最近 AI 评估",
    "badge": "初步观察",
    "updatedAt": "10.16 更新",
    "content": "计算机背景 + 用户研究实习，已形成清晰的 HCI 交叉优势。建议补充项目中的具体研究方法与可核实的成果证据。",
    "footnote": "基于已保存资料的初步观察；访谈结束后生成完整背景评估，当前尚未解锁正式选校方案。"
  },

  "progress": { "completed": 1, "total": 6 },

  "steps": [
    { "id": 1, "title": "个人背景信息录入", "desc": "建立完整的申请档案", "status": "done",  "icon": "user-round" },
    { "id": 2, "title": "AI 多轮背景访谈",   "desc": "挖掘经历与申请动机",   "status": "active","icon": "messages-square" },
    { "id": 3, "title": "AI 生成冲/稳/保选校方案", "desc": "明确适合你的申请组合", "status": "idle", "icon": "list-filter" },
    { "id": 4, "title": "院校详情查看与收藏", "desc": "了解项目，收集心仪院校", "status": "idle", "icon": "school" },
    { "id": 5, "title": "文书撰写 & AI 文书润色", "desc": "让经历成为有力的表达", "status": "idle", "icon": "file-pen-line" },
    { "id": 6, "title": "申请材料清单跟踪", "desc": "逐项准备，不漏关键材料", "status": "idle", "icon": "list-checks" }
  ],

  "todos": [
    { "id": "t1", "title": "完成研究兴趣与职业目标访谈", "meta": "今天 · 优先处理", "done": false, "step": 2 },
    { "id": "t2", "title": "补充可用性测试项目成果",     "meta": "访谈后 · 整理可核实的成果证据", "done": false, "step": 2 },
    { "id": "t3", "title": "准备英文成绩单扫描件",       "meta": "材料预准备 · 暂无截止日期", "done": false, "step": 6 }
  ]
}
```

**字段说明**

- `steps[].status`：`done` / `active` / `idle` 三态
- `currentStep`：当前激活阶段 id
- 后端需在用户推进流程（完成访谈、确认方案、收藏院校、采纳文书）时**同步更新这些字段**

---

### 2.3 个人资料 Profile

#### GET /profile 获取个人资料

**成功响应 data**

```json
{
  "name": "林予安",
  "email": "yuyan.lin@example.com",
  "country": "英国",
  "intake": "2027 秋季 / 授课型硕士",
  "undergraduateSchool": "华东理工大学",
  "undergraduateMajor": "计算机科学与技术",
  "gpa": "3.60 / 4.00",
  "graduation": "2027 年 6 月",
  "ielts": "7.0（单项 ≥ 6.5）",
  "intendedMajor": "Human-Computer Interaction",
  "budget": "35–45 万人民币",
  "experience": "校园无障碍导航项目：负责用户访谈与可用性测试；互联网产品研究实习 3 个月，参与访谈 12 位用户并归纳体验问题。",
  "updatedAt": "2026.10.16 14:20"
}
```

---

#### PUT /profile 保存个人资料

**请求体**：与 GET 响应 data 同结构（前端会整体回传）

**响应**：保存后的完整 profile（含最新 `updatedAt`），message：`背景信息已保存`

---

### 2.4 AI 访谈 Interview

#### GET /interviews/current 当前访谈

**成功响应 data**

```json
{
  "round": 4,
  "totalRounds": 5,
  "topic": "研究兴趣与动机",
  "completedRounds": 3,
  "messages": [
    {
      "id": "m1",
      "role": "ai",
      "name": "小榴 AI",
      "time": "14:26",
      "content": "你提到参与了校园无障碍导航项目。你具体负责什么？遇到过最难解决的问题是什么？"
    },
    {
      "id": "m2",
      "role": "user",
      "name": "林予安",
      "time": "14:28",
      "content": "我负责用户访谈和可用性测试。最大的挑战是把不同使用者的需求转化成可实现的导航功能。"
    }
  ]
}
```

**字段说明**

- `messages[].role`：`ai` / `user`
- `completedRounds` 用于进度展示（X / 5 轮）

---

#### POST /interviews/current/messages 提交一条回答

**请求体**

```json
{ "content": "我的回答内容..." }
```

**业务规则**
- content 为空 → 400 `回答不能为空`
- 后端需：
  1. 把用户消息追加到 messages
  2. 调用 LLM 生成下一条 AI 回复并追加
  3. `completedRounds += 1`
  4. 当 `completedRounds >= totalRounds` 时：
     - 把 step 2（AI 访谈）状态改为 `done`
     - 解锁 step 3（选校方案）为 `active`
     - 同步更新 dashboard 的 `currentStep`、`currentSummary`、`currentTask`、`todos`

**响应**：完整 interview 对象（同 GET），message：`回答已保存`

---

### 2.5 选校方案 Plan

#### GET /plans/current 当前选校方案

**成功响应 data**

```json
{
  "confirmed": false,
  "version": "V1",
  "title": "林予安的 HCI 申请组合",
  "meta": "2027 秋季 · 英国 · GPA 3.60 / 4.00 · IELTS 7.0",

  "schools": [
    {
      "id": "s_ucl",
      "name": "University College London",
      "program": "MSc Human-Computer Interaction",
      "tier": "冲",
      "match": "研究方向契合；需加强研究深度"
    },
    {
      "id": "s_nott",
      "name": "University of Nottingham",
      "program": "MSc Human Computer Interaction",
      "tier": "稳",
      "match": "技术与用户研究经历较匹配"
    },
    {
      "id": "s_ncl",
      "name": "Newcastle University",
      "program": "MSc Human-Computer Interaction",
      "tier": "保",
      "match": "背景适配度较高；仍需独立审核"
    }
  ],

  "strengths": [
    "计算机基础扎实，适合技术与设计交叉方向。",
    "无障碍导航项目连接真实用户需求。",
    "3 个月研究实习，具备初步访谈经验。"
  ],

  "gaps": [
    "研究方法的选择依据还需展开说明。",
    "项目成果缺少经核实的量化证据。",
    "需要更具体地匹配项目课程与方向。"
  ],

  "nextActions": [
    { "id": "p1", "text": "整理无障碍导航项目案例，补充研究过程与个人贡献。", "done": false },
    { "id": "p2", "text": "核对各项目 2027 入学要求、费用与开放时间。", "done": false },
    { "id": "p3", "text": "与两位推荐人确认意向，准备成绩单与英文简历。", "done": false }
  ]
}
```

**字段说明**
- `schools[].tier`：`冲` / `稳` / `保`
- `strengths` / `gaps`：AI 评估的申请优势与待补强点

---

#### POST /plans/current/regenerate 重新生成方案

- 无需请求体
- 后端重新调用 AI 生成 V2 方案，`version` 字段递增
- 响应：完整 plan 对象，message：`已重新生成方案`

---

#### POST /plans/current/confirm 确认方案

- 无需请求体
- 后端需：
  1. `confirmed = true`
  2. step 3 改为 `done`，解锁 step 4 为 `active`
  3. 同步更新 dashboard 的 currentStep / currentTask / todos
- 响应：`{ "confirmed": true }`，message：`方案已确认并保存`

---

#### PATCH /plans/current/next-actions/:id 勾选 / 取消下一步

**请求体**

```json
{ "done": true }
```

**响应**：更新后的单条 action：

```json
{ "id": "p1", "text": "整理无障碍导航项目案例...", "done": true }
```

**失败**：404 `下一步动作不存在`

---

### 2.6 院校 Schools

#### GET /schools 院校列表（支持搜索 / 筛选）

**Query 参数**

| 参数 | 类型 | 说明 |
|---|---|---|
| `keyword` | string | 搜索院校名 / 项目名 / 简称（不区分大小写、忽略空格连字符） |
| `country` | string | 国家筛选，"全部" 表示不过滤 |
| `favorited` | boolean | 只看已收藏 |

**成功响应 data**

```json
{
  "total": 3,
  "favoriteCount": 2,
  "items": [
    {
      "id": "s_ucl",
      "shortName": "UCL",
      "name": "University College London",
      "cnName": "伦敦大学院",
      "program": "MSc Human-Computer Interaction",
      "country": "英国",
      "city": "伦敦",
      "degree": "授课型硕士",
      "intake": "2027 秋季意向",
      "tier": "冲",
      "tierHint": "挑战较高",
      "match": "研究方向契合；需加强研究深度",
      "favorited": true,
      "website": "https://www.ucl.ac.uk/",
      "tuition": "待查询 2027 官网",
      "academicReq": "示例规划：相关学科背景；具体学位等级及等效成绩待官网核对。",
      "languageReq": "已填 IELTS 7.0（单项 ≥ 6.5）；是否满足该项目要求，待官网核对。",
      "materialsReq": "示例规划：个人陈述、成绩单、简历、推荐信；最终清单以官网为准。",
      "fit": "计算机训练与用户研究经历形成交叉基础；无障碍项目可作为个人陈述的核心经历。",
      "risk": "需补足研究方法及项目匹配证据。冲刺标签仅是相对规划判断，不提供录取概率。"
    }
  ]
}
```

---

#### GET /schools/:id 院校详情

**响应**：单个 school 对象（结构同 items 中的项）

**失败**：404 `院校不存在`

---

#### PUT /schools/:id/favorite 收藏 / 取消收藏

**请求体**

```json
{ "favorited": true }
```

**业务规则**
- 首次有任意院校被收藏时，应解锁 step 5（文书阶段）为 `active`

**响应**

```json
{ "id": "s_ucl", "favorited": true }
```

---

### 2.7 文书 Essay

> `:id` 路径参数前端当前固定传 `current`，后端可据此返回当前用户的"主文书"。

#### GET /essays/current 当前文书

**成功响应 data**

```json
{
  "id": "e_ps_ucl",
  "title": "个人陈述 · 中文构思稿",
  "school": "UCL",
  "program": "MSc Human-Computer Interaction",
  "currentVersionId": "v1",
  "polishGoal": "逻辑与表达优化",
  "polishInstruction": "保留真实经历与个人语气，不新增数据；突出对数字无障碍的兴趣。",
  "summaries": [
    "串联项目与申请动机",
    "强化个人职责与方法反思",
    "未新增数据与院校事实"
  ],
  "versions": [
    {
      "id": "v1",
      "label": "V1 · 手动保存",
      "type": "manual",
      "status": "current",
      "time": "10.16 14:10",
      "author": "林予安",
      "note": "完整中文构思稿",
      "content": "（完整正文，6 段）",
      "wordCount": 574,
      "paragraphs": 6
    },
    {
      "id": "v2",
      "label": "V2 · AI 润色预览",
      "type": "ai",
      "status": "pending",
      "time": "10.16 14:18",
      "author": "小榴 AI",
      "note": "待采纳",
      "content": "（AI 润色后的正文）",
      "wordCount": 628,
      "paragraphs": 6
    }
  ]
}
```

**字段说明**
- `versions[].status`：`current`（当前版本）/ `pending`（待采纳）/ `history`（历史）
- `versions[].type`：`manual`（用户手写）/ `ai`（AI 生成）
- `wordCount`：去除空白后的字符数；`paragraphs`：非空段落数

---

#### PUT /essays/current 保存文书

**请求体**

```json
{
  "content": "用户编辑后的最新正文",
  "polishGoal": "逻辑与表达优化",
  "polishInstruction": "保留真实经历与个人语气..."
}
```

后端需：
- 把 `content` 写入当前版本，并重新计算 `wordCount` / `paragraphs` / `time`

**响应**：完整 essay 对象，message：`文书已保存`

---

#### POST /essays/current/polish 触发 AI 润色

**请求体**

```json
{ "goal": "逻辑与表达优化", "instruction": "保留真实经历与个人语气..." }
```

后端需：
- 基于当前版本调用 LLM 生成润色版
- 作为新版本插入 `versions`，`type = "ai"`，`status = "pending"`
- 解锁 step 5（若仍为 idle）

**响应**：完整 essay 对象，message：`已生成润色预览`

---

#### POST /essays/current/adopt 采纳某版本为当前版本

**请求体**

```json
{ "versionId": "v2" }
```

后端需：
- 把目标版本 status 设为 `current`，其余改为 `history`
- 更新 `currentVersionId`
- step 5 改为 `done`，解锁 step 6（材料清单）
- 同步 dashboard 的 currentStep / currentTask

**响应**：完整 essay 对象，message：`已采纳为当前版本`

**失败**：404 `版本不存在`

---

### 2.8 材料清单 Materials

#### GET /materials 材料清单

**成功响应 data**

```json
{
  "done": 3,
  "total": 8,
  "remaining": 5,
  "items": [
    { "id": "mat1", "name": "英文成绩单",     "status": "done",   "file": "transcript_en.pdf · 1.2 MB", "action": "view" },
    { "id": "mat2", "name": "语言成绩单",     "status": "done",   "file": "IELTS_2026.pdf · 680 KB",    "action": "view" },
    { "id": "mat3", "name": "英文简历 CV",    "status": "done",   "file": "CV_LinYuan.pdf · 240 KB",    "action": "view" },
    { "id": "mat4", "name": "个人陈述 PS",    "status": "active", "file": "中文构思稿已确认，英文定稿待准备", "action": "edit" },
    { "id": "mat5", "name": "推荐信（2 封）", "status": "active", "file": "已确认 1 位推荐人，另 1 位待联系", "action": "manage" },
    { "id": "mat6", "name": "在读 / 学位证明", "status": "idle",  "file": "需准备中英文版本",            "action": "upload" },
    { "id": "mat7", "name": "护照信息页",     "status": "idle",   "file": "需清晰扫描，核对有效期",     "action": "upload" },
    { "id": "mat8", "name": "作品 / 项目案例","status": "idle",   "file": "是否必需，请核对各项目要求", "action": "upload" }
  ]
}
```

**字段说明**
- `status`：`done` / `active` / `idle`
- `action`：`view`（查看已上传）/ `edit`（去编辑）/ `manage`（管理）/ `upload`（去上传）

---

#### PUT /materials/:id 更新材料项

**请求体**（任意可更新字段）

```json
{ "status": "active", "file": "..." }
```

**响应**：更新后的单条材料项

**失败**：404 `材料项不存在`

---

#### POST /materials/:id/upload 上传材料

**请求体**

```json
{ "fileName": "transcript_en.pdf" }
```

> 真实实现时此处应为 `multipart/form-data` 文件上传，前端目前是模拟调用。

后端需：
- 把材料项 `status` 改为 `done`
- 记录上传后的文件名 / 路径

**响应**：更新后的材料项，message：`上传成功（模拟）`

---

#### GET /materials/export 导出清单

**成功响应 data**

```json
{
  "fileName": "durian-materials-checklist.txt",
  "content": "英文成绩单\tdone\ttranscript_en.pdf · 1.2 MB\n语言成绩单\tdone\tIELTS_2026.pdf · 680 KB\n..."
}
```

---

### 2.9 待办 Todos

#### PATCH /todos/:id 勾选 / 取消待办

**请求体**

```json
{ "done": true }
```

**响应**：更新后的单条 todo：

```json
{ "id": "t1", "title": "完成研究兴趣与职业目标访谈", "meta": "今天 · 优先处理", "done": true, "step": 2 }
```

**失败**：404 `待办不存在`

---

## 三、流程联动（重要）

后端需要在以下事件中**联动更新多个资源**，否则前端看板状态会不一致：

| 触发事件 | 需要联动更新的状态 |
|---|---|
| 完成访谈（`completedRounds >= totalRounds`） | step 2 → done；step 3 → active；dashboard.currentStep = 3；currentTask / todos 切换为阶段 3 内容 |
| 确认选校方案（`POST /plans/current/confirm`） | step 3 → done；step 4 → active；dashboard.currentStep = 4；currentTask / todos 切换为阶段 4 内容 |
| 首次收藏院校 | step 5 → active |
| 采纳文书版本（`POST /essays/current/adopt`） | step 5 → done；step 6 → active；dashboard.currentStep = 6；currentTask 切换为材料清单 |

---

## 四、演示账号（仅用于联调）

| 字段 | 值 |
|---|---|
| email | `yuyan.lin@example.com` |
| password | `123456` |

---

## 五、前端接口代码位置（供后端对照）

- API 定义：`src/api/index.js`
- 后端接口实现（mock）：`src/mock/handlers.js`
- Mock 数据库初始数据：`src/mock/store.js`