import { db, clone } from './store'

const ok = (data, message = 'ok') => ({
  status: 200,
  body: { code: 0, message, data, timestamp: Date.now() },
})

const fail = (status, message, code = status) => ({
  status,
  body: { code, message, data: null, timestamp: Date.now() },
})

function pathOf(config) {
  const raw = (config.url || '').split('?')[0]
  const base = config.baseURL || ''
  let path = raw.startsWith('http') ? new URL(raw).pathname : raw
  if (base && path.startsWith(base)) path = path.slice(base.length)
  if (!path.startsWith('/')) path = `/${path}`
  if (path.startsWith('/api/')) path = path.slice(4)
  return path
}

function nowTime() {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function nowStamp() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}.${m}.${day} ${nowTime()}`
}

function tokenFrom(config) {
  const header = config.headers?.Authorization || config.headers?.authorization || ''
  return String(header).replace(/^Bearer\s+/i, '')
}

function requireAuth(config) {
  const token = tokenFrom(config)
  const user = db.tokens[token]
  if (!user) return fail(401, '未登录或登录已过期')
  return null
}

function wordCount(text) {
  return (text || '').replace(/\s/g, '').length
}

function paragraphCount(text) {
  return (text || '').split(/\n+/).filter(Boolean).length
}

function completedSteps() {
  return db.steps.filter((s) => s.status === 'done').length
}

function dashboardPayload() {
  const done = completedSteps()
  return {
    user: { name: db.profile.name, avatarChar: db.profile.name.slice(0, 1) },
    season: db.dashboard.season,
    lastUpdated: db.dashboard.lastUpdated,
    headline: `${db.profile.name}，${db.dashboard.headline}`,
    subtitle: db.dashboard.subtitle,
    currentStep: db.dashboard.currentStep,
    currentSummary: db.dashboard.currentSummary,
    currentTask: db.dashboard.currentTask,
    assessment: db.dashboard.assessment,
    progress: { completed: done, total: db.steps.length },
    steps: clone(db.steps),
    todos: clone(db.todos),
  }
}

function unlockStep(id, status = 'active') {
  const step = db.steps.find((s) => s.id === id)
  if (step && step.status === 'idle') step.status = status
}

export function dispatch(config) {
  const method = (config.method || 'get').toLowerCase()
  const path = pathOf(config)
  const body = typeof config.data === 'string' ? JSON.parse(config.data || '{}') : config.data || {}
  const params = config.params || {}

  if (method === 'post' && path === '/auth/login') {
    const user = db.users.find((u) => u.email === body.email && u.password === body.password)
    if (!user) return fail(400, '邮箱或密码错误', 400)
    const token = `mock-token-${user.id}`
    db.tokens[token] = user
    return ok({
      token,
      user: { id: user.id, name: user.name, email: user.email, avatarChar: user.avatarChar },
    })
  }

  if (method === 'post' && path === '/auth/logout') {
    const token = tokenFrom(config)
    delete db.tokens[token]
    return ok(true)
  }

  const authError = requireAuth(config)
  if (authError) return authError

  if (method === 'get' && path === '/auth/me') {
    const user = db.tokens[tokenFrom(config)]
    return ok({ id: user.id, name: user.name, email: user.email, avatarChar: user.avatarChar })
  }

  if (method === 'get' && path === '/dashboard') return ok(dashboardPayload())

  if (method === 'get' && path === '/profile') return ok(clone(db.profile))

  if (method === 'put' && path === '/profile') {
    Object.assign(db.profile, body)
    db.profile.updatedAt = nowStamp()
    db.dashboard.lastUpdated = db.profile.updatedAt
    db.dashboard.subtitle = `${body.intake?.split(' / ')[0] || '2027 秋季'}入学 · ${body.country || '英国'}硕士 · ${body.intendedMajor || db.profile.intendedMajor}`
    return ok(clone(db.profile), '背景信息已保存')
  }

  if (method === 'get' && path === '/interviews/current') return ok(clone(db.interview))

  if (method === 'post' && path === '/interviews/current/messages') {
    const content = (body.content || '').trim()
    if (!content) return fail(400, '回答不能为空', 400)
    db.interview.messages.push({
      id: `m${Date.now()}`,
      role: 'user',
      name: db.profile.name,
      time: nowTime(),
      content,
    })
    const replies = [
      '谢谢你把经历讲得更具体。如果用一句话概括，你最想通过 HCI 解决的问题是什么？',
      '这部分已经足够支撑背景评估。下一轮我们可以聚焦职业目标与你希望服务的用户群体。',
      '很好。建议把“可解释的方法”写进文书，比空泛的热爱更有说服力。你还有想补充的项目细节吗？',
    ]
    const reply = replies[db.interview.messages.filter((m) => m.role === 'user').length % replies.length]
    db.interview.messages.push({
      id: `m${Date.now()}-ai`,
      role: 'ai',
      name: '小榴 AI',
      time: nowTime(),
      content: reply,
    })
    if (db.interview.round < db.interview.totalRounds) db.interview.round += 1
    db.interview.completedRounds = Math.min(db.interview.totalRounds, db.interview.completedRounds + 1)
    if (db.interview.completedRounds >= db.interview.totalRounds) {
      db.steps[1].status = 'done'
      unlockStep(3)
      db.dashboard.currentStep = 3
      db.dashboard.currentSummary = '当前：第 3 阶段 · 选校方案待确认。'
      db.dashboard.currentTask = {
        title: '确认你的冲 / 稳 / 保申请组合',
        step: 3,
        eta: '阶段示例',
        description: '背景与 5 轮访谈已完成。选校方案 V1 已生成，请核对并确认。',
        actionLabel: '查看选校方案',
        hint: '确认后可进入院校收藏',
      }
      db.todos = [
        { id: 't4', title: '核对选校方案 V1 并确认', meta: '当前阶段 · 优先处理', done: false, step: 3 },
        { id: 't5', title: '整理无障碍导航项目案例', meta: '为个人陈述准备素材', done: false, step: 5 },
        { id: 't3', title: '准备英文成绩单扫描件', meta: '材料预准备 · 暂无截止日期', done: false, step: 6 },
      ]
    }
    db.dashboard.lastUpdated = nowStamp()
    return ok(clone(db.interview), '回答已保存')
  }

  if (method === 'get' && path === '/plans/current') {
    return ok({
      ...clone(db.plan),
      schools: db.schools.map((s) => ({
        id: s.id,
        name: s.name,
        program: s.program,
        tier: s.tier,
        match: s.match,
      })),
    })
  }

  if (method === 'post' && path === '/plans/current/regenerate') {
    db.plan.version = db.plan.version === 'V1' ? 'V2' : 'V1'
    db.dashboard.lastUpdated = nowStamp()
    return ok({ ...clone(db.plan), schools: clone(db.schools) }, '已重新生成方案')
  }

  if (method === 'post' && path === '/plans/current/confirm') {
    db.plan.confirmed = true
    db.steps[2].status = 'done'
    unlockStep(4)
    db.dashboard.currentStep = 4
    db.dashboard.currentSummary = '当前：第 4 阶段 · 前序阶段已完成的示例状态。'
    db.dashboard.currentTask = {
      title: '深入了解院校，收藏心仪项目',
      step: 4,
      eta: '阶段示例',
      description: '选校方案已确认。你已收藏 UCL 与 Nottingham，接下来核对项目要求。',
      actionLabel: '查看候选院校',
      hint: '收藏不会自动提交申请',
    }
    db.todos = [
      { id: 't4', title: '核对收藏项目的官方要求', meta: '当前阶段 · 优先处理', done: false, step: 4 },
      { id: 't5', title: '补充背景证据后再看文书', meta: '为个人陈述准备素材', done: false, step: 5 },
    ]
    return ok({ confirmed: true }, '方案已确认并保存')
  }

  const nextMatch = path.match(/^\/plans\/current\/next-actions\/([^/]+)$/)
  if (method === 'patch' && nextMatch) {
    const action = db.plan.nextActions.find((a) => a.id === nextMatch[1])
    if (!action) return fail(404, '下一步动作不存在', 404)
    action.done = Boolean(body.done)
    return ok(clone(action))
  }

  if (method === 'get' && path === '/schools') {
    const norm = (value) => String(value || '').toLowerCase().replace(/[\s\-_/()]+/g, '')
    let list = clone(db.schools)
    if (params.keyword) {
      const kw = norm(params.keyword)
      list = list.filter(
        (s) =>
          norm(s.name).includes(kw) ||
          norm(s.program).includes(kw) ||
          norm(s.shortName).includes(kw) ||
          norm(s.cnName).includes(kw),
      )
    }
    if (params.country && params.country !== '全部') {
      list = list.filter((s) => s.country === params.country)
    }
    if (params.favorited === true || params.favorited === 'true') {
      list = list.filter((s) => s.favorited)
    }
    return ok({
      total: list.length,
      items: list,
      favoriteCount: db.schools.filter((s) => s.favorited).length,
    })
  }

  const schoolMatch = path.match(/^\/schools\/([^/]+)$/)
  if (method === 'get' && schoolMatch) {
    const school = db.schools.find((s) => s.id === schoolMatch[1])
    if (!school) return fail(404, '院校不存在', 404)
    return ok(clone(school))
  }

  const favMatch = path.match(/^\/schools\/([^/]+)\/favorite$/)
  if (method === 'put' && favMatch) {
    const school = db.schools.find((s) => s.id === favMatch[1])
    if (!school) return fail(404, '院校不存在', 404)
    school.favorited = Boolean(body.favorited)
    if (db.schools.some((s) => s.favorited)) {
      unlockStep(5)
    }
    return ok({ id: school.id, favorited: school.favorited })
  }

  const essayGet = path.match(/^\/essays\/([^/]+)$/)
  if (method === 'get' && essayGet) return ok(clone(db.essay))

  const essayPut = path.match(/^\/essays\/([^/]+)$/)
  if (method === 'put' && essayPut) {
    const current = db.essay.versions.find((v) => v.id === db.essay.currentVersionId)
    if (current && body.content != null) {
      current.content = body.content
      current.wordCount = wordCount(body.content)
      current.paragraphs = paragraphCount(body.content)
      current.time = nowStamp().slice(5)
    }
    if (body.polishGoal) db.essay.polishGoal = body.polishGoal
    if (body.polishInstruction != null) db.essay.polishInstruction = body.polishInstruction
    return ok(clone(db.essay), '文书已保存')
  }

  const polishMatch = path.match(/^\/essays\/([^/]+)\/polish$/)
  if (method === 'post' && polishMatch) {
    const pending = db.essay.versions.find((v) => v.id === 'v2')
    if (pending) {
      pending.status = 'pending'
      pending.time = nowStamp().slice(5)
      pending.note = '待采纳'
    }
    db.essay.polishGoal = body.goal || db.essay.polishGoal
    db.essay.polishInstruction = body.instruction ?? db.essay.polishInstruction
    db.steps[4].status = db.steps[4].status === 'idle' ? 'active' : db.steps[4].status
    return ok(clone(db.essay), '已生成润色预览')
  }

  const adoptMatch = path.match(/^\/essays\/([^/]+)\/adopt$/)
  if (method === 'post' && adoptMatch) {
    const target = db.essay.versions.find((v) => v.id === (body.versionId || 'v2'))
    if (!target) return fail(404, '版本不存在', 404)
    db.essay.versions.forEach((v) => {
      v.status = v.id === target.id ? 'current' : 'history'
    })
    db.essay.currentVersionId = target.id
    db.steps[4].status = 'done'
    unlockStep(6)
    db.dashboard.currentStep = 6
    db.dashboard.currentSummary = '当前：第 6 阶段 · 前序阶段已完成的示例状态。'
    db.dashboard.currentTask = {
      title: '材料已完成 3 / 8，继续逐项准备',
      step: 6,
      eta: '阶段示例',
      description: '中文构思稿 V2 已确认。成绩单、语言成绩与简历已齐；接下来完成英文定稿与推荐人。',
      actionLabel: '查看材料清单',
      hint: '提交前请再核对官网',
    }
    return ok(clone(db.essay), '已采纳为当前版本')
  }

  if (method === 'get' && path === '/materials') {
    const done = db.materials.filter((m) => m.status === 'done').length
    return ok({
      items: clone(db.materials),
      done,
      total: db.materials.length,
      remaining: db.materials.length - done,
    })
  }

  const matPut = path.match(/^\/materials\/([^/]+)$/)
  if (method === 'put' && matPut) {
    const item = db.materials.find((m) => m.id === matPut[1])
    if (!item) return fail(404, '材料项不存在', 404)
    Object.assign(item, body)
    return ok(clone(item))
  }

  const uploadMatch = path.match(/^\/materials\/([^/]+)\/upload$/)
  if (method === 'post' && uploadMatch) {
    const item = db.materials.find((m) => m.id === uploadMatch[1])
    if (!item) return fail(404, '材料项不存在', 404)
    item.status = 'done'
    item.file = body.fileName ? `${body.fileName} · 模拟已上传` : 'mock-upload.pdf · 已上传'
    item.action = 'view'
    return ok(clone(item), '上传成功（模拟）')
  }

  if (method === 'get' && path === '/materials/export') {
    return ok({
      fileName: 'durian-materials-checklist.txt',
      content: db.materials.map((m) => `${m.name}\t${m.status}\t${m.file}`).join('\n'),
    })
  }

  const todoMatch = path.match(/^\/todos\/([^/]+)$/)
  if (method === 'patch' && todoMatch) {
    const todo = db.todos.find((t) => t.id === todoMatch[1])
    if (!todo) return fail(404, '待办不存在', 404)
    todo.done = Boolean(body.done)
    return ok(clone(todo))
  }

  return fail(404, `未实现的 mock 接口：${method.toUpperCase()} ${path}`, 404)
}