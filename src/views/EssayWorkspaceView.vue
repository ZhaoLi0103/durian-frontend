<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import AppHeader from '@/components/AppHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import arrowLeft from '@/assets/icons/arrow-left.svg'
import sparkles from '@/assets/icons/sparkles.svg'
import infoIcon from '@/assets/icons/info.svg'
import { essayApi, dashboardApi } from '@/api'

const route = useRoute()
const router = useRouter()
const essay = ref({ versions: [] })
const user = ref(null)
const mode = ref('compare')
const draft = ref('')
const goal = ref('逻辑与表达优化')
const instruction = ref('')

const current = computed(() => essay.value.versions.find((v) => v.id === essay.value.currentVersionId) || essay.value.versions[0])
const preview = computed(() => essay.value.versions.find((v) => v.status === 'pending') || essay.value.versions.find((v) => v.id === 'v2'))

onMounted(async () => {
  const dash = await dashboardApi.get()
  user.value = dash.user
  await load()
})

async function load() {
  essay.value = await essayApi.get(route.params.id)
  const cur = essay.value.versions.find((v) => v.id === essay.value.currentVersionId)
  draft.value = cur?.content || ''
  goal.value = essay.value.polishGoal
  instruction.value = essay.value.polishInstruction
}

async function save() {
  await essayApi.save(essay.value.id, {
    content: draft.value,
    polishGoal: goal.value,
    polishInstruction: instruction.value,
  })
  ElMessage.success('文书已保存')
  await load()
}

async function polish() {
  await save()
  await essayApi.polish(essay.value.id, { goal: goal.value, instruction: instruction.value })
  ElMessage.success('已生成润色预览')
  await load()
  mode.value = 'compare'
}

async function adopt() {
  await essayApi.adopt(essay.value.id, preview.value?.id)
  ElMessage.success('已采纳为当前版本')
  await load()
}

function exportDoc() {
  const blob = new Blob([current.value?.content || draft.value], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'personal-statement-v1.txt'
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="page">
    <AppHeader :user="user" @open-profile="router.push('/?open=step-1')" />
    <main class="workspace">
      <button class="crumb" type="button" @click="router.push('/')">
        <img :src="arrowLeft" alt="" />
        申请看板 / 文书准备 / 个人陈述
      </button>
      <div class="hero">
        <div>
          <h1>让你的经历，成为有说服力的表达。</h1>
          <p class="muted">{{ user?.name }} · {{ essay.school }} · {{ essay.program }}</p>
        </div>
        <div class="hero-actions">
          <button class="btn btn-secondary" type="button" @click="exportDoc">导出文书</button>
          <button class="btn btn-primary" type="button" @click="polish">
            <img :src="sparkles" alt="" />
            AI 润色
          </button>
        </div>
      </div>
      <div class="notice">
        <img :src="infoIcon" width="16" height="16" alt="" />
        <span>第 5 阶段示例：前四阶段已完成。当前是中文构思稿；可编辑原文、生成润色预览并采纳新版本。</span>
      </div>
      <div class="layout">
        <div class="main">
          <div class="tabs">
            <button type="button" :class="{ on: mode === 'compare' }" @click="mode = 'compare'">原文 / AI 润色对比</button>
            <button type="button" :class="{ on: mode === 'edit' }" @click="mode = 'edit'">仅原文编辑</button>
            <span class="muted">中文构思 · 全文润色</span>
          </div>
          <div class="cols" :class="{ single: mode === 'edit' }">
            <article class="doc">
              <div class="doc-head">
                <strong>原文 · V1</strong>
                <StatusBadge status="done" text="✓ 当前版本" />
              </div>
              <hr />
              <h3>{{ essay.title }}</h3>
              <el-input v-model="draft" type="textarea" :autosize="{ minRows: 16 }" @blur="save" />
              <hr />
              <div class="doc-foot">
                <span>{{ draft.replace(/\s/g, '').length }} 字 · {{ draft.split(/\n+/).filter(Boolean).length }} 段</span>
                <span>{{ current?.time }} 已保存</span>
              </div>
            </article>
            <article v-if="mode === 'compare'" class="doc ai">
              <div class="doc-head">
                <strong>AI 润色 · V2</strong>
                <StatusBadge status="active" text="◐ 待采纳" />
              </div>
              <hr />
              <h3>{{ essay.title }}</h3>
              <div class="preview">{{ preview?.content }}</div>
              <hr />
              <div class="doc-foot">
                <span>{{ preview?.wordCount }} 字 · {{ preview?.paragraphs }} 段</span>
                <span>基于 V1 生成</span>
              </div>
              <button class="btn btn-primary" type="button" @click="adopt">采纳为当前版本</button>
            </article>
          </div>
        </div>
        <aside>
          <section class="card">
            <h3>润色设置</h3>
            <div class="field-label">本次目标</div>
            <el-select v-model="goal" style="width: 100%">
              <el-option label="逻辑与表达优化" value="逻辑与表达优化" />
              <el-option label="更学术正式" value="更学术正式" />
              <el-option label="压缩篇幅" value="压缩篇幅" />
            </el-select>
            <div class="field-label" style="margin-top: 16px">补充指令</div>
            <el-input v-model="instruction" type="textarea" :rows="4" />
            <p class="muted tiny">AI 仅辅助表达，事实与最终提交内容由你确认。</p>
          </section>
          <section class="card">
            <h3>版本历史</h3>
            <div v-for="v in essay.versions" :key="v.id" class="ver" :class="{ current: v.status === 'current' }">
              <div class="doc-head">
                <strong>{{ v.label }}</strong>
                <StatusBadge v-if="v.status === 'current'" status="active" text="◐ 当前" />
              </div>
              <p class="muted tiny">{{ v.time }} · {{ v.author }}</p>
              <p class="tiny">{{ v.note }}</p>
            </div>
            <hr />
            <p class="muted tiny">采纳后生成新版本，不覆盖历史。恢复旧版前需再次确认。</p>
          </section>
          <section class="card">
            <h3>本次修改摘要</h3>
            <p v-for="(item, i) in essay.summaries" :key="i">{{ ['①', '②', '③'][i] }} {{ item }}</p>
          </section>
        </aside>
      </div>
    </main>
  </div>
</template>

<style scoped>
.workspace { padding: 28px 48px 40px; }
.crumb {
  display: inline-flex; align-items: center; gap: 10px;
  border: 0; background: transparent; color: var(--color-muted); cursor: pointer; font-size: 13px;
}
.hero, .hero-actions, .tabs, .doc-head, .doc-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.hero { margin: 18px 0; }
h1 { margin: 0 0 6px; font-size: 28px; }
.layout { display: grid; grid-template-columns: 1fr 280px; gap: 24px; margin-top: 18px; }
.tabs {
  background: #fff; border: 1px solid var(--color-border); border-radius: 8px; padding: 16px;
  margin-bottom: 16px;
}
.tabs button { border: 0; background: transparent; color: var(--color-muted); cursor: pointer; font-size: 14px; }
.tabs button.on { color: var(--color-brown); font-weight: 700; }
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.cols.single { grid-template-columns: 1fr; }
.doc, .card {
  background: #fff; border: 1px solid var(--color-border); border-radius: 8px; padding: 24px;
}
.doc.ai { border: 2px solid var(--color-yellow); }
.preview { white-space: pre-wrap; line-height: 1.95; font-size: 14px; min-height: 360px; }
.doc-foot, .tiny { font-size: 12px; color: var(--color-muted); }
hr { border: 0; border-top: 1px solid var(--color-border); margin: 16px 0; }
aside { display: flex; flex-direction: column; gap: 20px; }
.card h3 { margin: 0 0 16px; font-size: 18px; }
.ver { padding: 12px; border-radius: 6px; }
.ver.current { background: var(--color-cream); }
.card p { margin: 0 0 10px; font-size: 13px; }
:deep(.el-textarea__inner) { box-shadow: none !important; line-height: 1.95; }
</style>