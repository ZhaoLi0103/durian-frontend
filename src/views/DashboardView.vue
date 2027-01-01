<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import ProfileDrawer from '@/components/drawers/ProfileDrawer.vue'
import InterviewDrawer from '@/components/drawers/InterviewDrawer.vue'
import PlanDrawer from '@/components/drawers/PlanDrawer.vue'
import SchoolsDrawer from '@/components/drawers/SchoolsDrawer.vue'
import EssayDrawer from '@/components/drawers/EssayDrawer.vue'
import MaterialsDrawer from '@/components/drawers/MaterialsDrawer.vue'
import UniversityDialog from '@/components/UniversityDialog.vue'
import arrowRight from '@/assets/icons/arrow-right.svg'
import userRound from '@/assets/icons/user-round.svg'
import messagesSquare from '@/assets/icons/messages-square.svg'
import listFilter from '@/assets/icons/list-filter.svg'
import school from '@/assets/icons/school.svg'
import filePen from '@/assets/icons/file-pen-line.svg'
import listChecks from '@/assets/icons/list-checks.svg'
import { dashboardApi, profileApi, interviewApi, planApi, essayApi, todoApi } from '@/api'

const icons = {
  'user-round': userRound,
  'messages-square': messagesSquare,
  'list-filter': listFilter,
  school,
  'file-pen-line': filePen,
  'list-checks': listChecks,
}

const route = useRoute()
const dashboard = ref(null)
const profile = ref({})
const interview = ref({ messages: [] })
const plan = ref({ schools: [] })
const essay = ref({ versions: [] })
const drawer = ref('')
const schoolId = ref('')
const schoolOpen = ref(false)

const progressWidth = computed(() => {
  const p = dashboard.value?.progress
  if (!p) return '16.6%'
  return `${(p.completed / p.total) * 100}%`
})

onMounted(async () => {
  await loadAll()
  if (route.query.open) drawer.value = String(route.query.open)
})

async function loadAll() {
  dashboard.value = await dashboardApi.get()
  profile.value = await profileApi.get()
  interview.value = await interviewApi.get()
  plan.value = await planApi.get()
  essay.value = await essayApi.get('current')
}

function openStep(id) {
  drawer.value = `step-${id}`
}

function openCurrent() {
  openStep(dashboard.value?.currentStep || 2)
}

async function refreshAfterChange() {
  dashboard.value = await dashboardApi.get()
  interview.value = await interviewApi.get()
  plan.value = await planApi.get()
  essay.value = await essayApi.get('current')
  profile.value = await profileApi.get()
}

function openSchool(id) {
  schoolId.value = id
  schoolOpen.value = true
}

function viewPrograms() {
  schoolOpen.value = false
  drawer.value = 'step-4'
}

async function toggleTodo(item) {
  await todoApi.toggle(item.id, !item.done)
  item.done = !item.done
}
</script>

<template>
  <div v-if="dashboard" class="page">
    <AppHeader :user="dashboard.user" @open-profile="drawer = 'step-1'" />
    <main class="page-body">
      <section class="welcome">
        <div>
          <h1>{{ dashboard.headline }}</h1>
          <p class="muted">{{ dashboard.subtitle }}</p>
        </div>
        <div class="season">
          <span class="badge badge-active">◐ {{ dashboard.season }}</span>
          <p class="muted">上次更新：{{ dashboard.lastUpdated }}</p>
        </div>
      </section>

      <section class="progress-wrap">
        <div class="progress-head">
          <div class="title-row">
            <h2>我的申请进程</h2>
            <span class="muted">已完成 {{ dashboard.progress.completed }} / {{ dashboard.progress.total }} 个阶段</span>
          </div>
          <p class="muted hint">点击任意节点，查看或继续该阶段 →</p>
        </div>
        <div class="track">
          <button
            v-for="step in dashboard.steps"
            :key="step.id"
            class="step"
            :class="step.status"
            type="button"
            @click="openStep(step.id)"
          >
            <div class="marker">
              <span class="num">{{ step.status === 'done' ? '✓' : String(step.id).padStart(2, '0') }}</span>
              <img :src="icons[step.icon]" alt="" />
            </div>
            <strong>{{ step.title }}</strong>
            <p>{{ step.desc }}</p>
            <StatusBadge :status="step.status" />
          </button>
        </div>
        <div class="summary">
          <div class="rail"><i :style="{ width: progressWidth }" /></div>
          <span class="muted">{{ dashboard.currentSummary }}</span>
        </div>
      </section>

      <section class="overview">
        <div class="task card-like">
          <h3>{{ dashboard.currentTask.title }}</h3>
          <div class="task-meta">
            <span class="badge badge-active">◐ STEP {{ String(dashboard.currentTask.step).padStart(2, '0') }}</span>
            <span>{{ dashboard.currentTask.eta }}</span>
          </div>
          <p>{{ dashboard.currentTask.description }}</p>
          <div class="task-action">
            <button class="btn btn-primary" type="button" @click="openCurrent">
              <img :src="arrowRight" alt="" />
              {{ dashboard.currentTask.actionLabel }}
            </button>
            <span>{{ dashboard.currentTask.hint }}</span>
          </div>
        </div>
        <div class="assess">
          <h3>{{ dashboard.assessment.title }}</h3>
          <div class="assess-meta">
            <span class="badge badge-active">◐ {{ dashboard.assessment.badge }}</span>
            <span class="muted">{{ dashboard.assessment.updatedAt }}</span>
          </div>
          <p>{{ dashboard.assessment.content }}</p>
          <hr />
          <p class="muted tiny">{{ dashboard.assessment.footnote }}</p>
        </div>
      </section>

      <section class="todos">
        <div class="todo-head">
          <h3>接下来要做</h3>
          <span class="muted">{{ dashboard.todos.length }} 项待办 · 按当前优先级排序</span>
        </div>
        <div class="todo-list">
          <label v-for="item in dashboard.todos" :key="item.id" class="todo">
            <input type="checkbox" :checked="item.done" @change="toggleTodo(item)" />
            <span>
              <strong>{{ item.title }}</strong>
              <em>{{ item.meta }}</em>
            </span>
          </label>
        </div>
      </section>
    </main>
    <footer class="foot">
      <span>小榴 AI · 把复杂申请，变成清晰的下一步</span>
      <span>AI 建议仅供参考，请以院校官网要求为准。</span>
    </footer>

    <ProfileDrawer :model-value="drawer === 'step-1'" :profile="profile" @update:model-value="(v) => (drawer = v ? 'step-1' : '')" @saved="refreshAfterChange" />
    <InterviewDrawer :model-value="drawer === 'step-2'" :interview="interview" @update:model-value="(v) => (drawer = v ? 'step-2' : '')" @updated="refreshAfterChange" />
    <PlanDrawer :model-value="drawer === 'step-3'" :plan="plan" @update:model-value="(v) => (drawer = v ? 'step-3' : '')" @updated="refreshAfterChange" @open-school="openSchool" />
    <SchoolsDrawer
      :model-value="drawer === 'step-4'"
      @update:model-value="(v) => (drawer = v ? 'step-4' : '')"
      @open-school="openSchool"
      @go-essay="drawer = 'step-5'"
      @go-plan="drawer = 'step-3'"
      @updated="refreshAfterChange"
    />
    <EssayDrawer :model-value="drawer === 'step-5'" :essay="essay" @update:model-value="(v) => (drawer = v ? 'step-5' : '')" @updated="refreshAfterChange" />
    <MaterialsDrawer :model-value="drawer === 'step-6'" @update:model-value="(v) => (drawer = v ? 'step-6' : '')" @updated="refreshAfterChange" @go-essay="drawer = 'step-5'" />
    <UniversityDialog
      v-model="schoolOpen"
      :school-id="schoolId"
      @updated="refreshAfterChange"
      @view-programs="viewPrograms"
    />
  </div>
</template>

<style scoped>
.welcome, .progress-wrap, .overview, .todos, .foot {
  padding-left: 48px;
  padding-right: 48px;
}
.welcome {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 38px;
  padding-bottom: 30px;
}
h1 { margin: 0 0 8px; font-size: 30px; line-height: 1.4; }
h2 { margin: 0; font-size: 20px; line-height: 1.4; }
h3 { margin: 0; font-size: 18px; }
.season { text-align: right; }
.season p { margin: 6px 0 0; font-size: 12px; }
.progress-head, .title-row, .marker, .summary, .task-meta, .task-action, .assess-meta, .todo-head {
  display: flex;
  align-items: center;
}
.progress-head, .task-action, .assess-meta, .todo-head { justify-content: space-between; }
.title-row { gap: 16px; }
.hint { font-size: 12px; }
.track {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 12px;
  margin: 18px 0;
}
.step {
  text-align: left;
  background: #fff;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  min-height: 214px;
  padding: 18px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.step.active {
  background: var(--color-cream);
  border: 2px solid var(--color-yellow);
}
.step p { margin: 0; color: var(--color-muted); font-size: 12px; }
.marker { justify-content: space-between; }
.num {
  width: 30px; height: 30px; border-radius: 100px;
  display: flex; align-items: center; justify-content: center;
  background: var(--color-idle); color: var(--color-muted); font-weight: 700;
}
.step.done .num { background: var(--color-brown); color: #fff; }
.step.active .num { background: var(--color-yellow); color: var(--color-brown); }
.rail {
  width: 240px; height: 4px; background: var(--color-border); border-radius: 2px; overflow: hidden;
}
.rail i { display: block; height: 100%; background: var(--color-brown); }
.summary { gap: 12px; padding-bottom: 28px; }
.summary span { font-size: 12px; }
.overview {
  display: grid;
  grid-template-columns: 600px 1fr;
  gap: 20px;
}
.task, .assess, .todos {
  border-radius: 12px;
  padding: 24px;
}
.task {
  background: var(--color-cream);
  border: 1px solid var(--color-yellow);
  color: var(--color-brown);
}
.assess, .todos {
  background: #fff;
  border: 1px solid var(--color-border);
}
.task-meta { gap: 10px; margin: 16px 0; font-size: 12px; }
.task p, .assess p { margin: 0; }
.task-action { margin-top: 16px; font-size: 12px; }
.assess { display: flex; flex-direction: column; gap: 16px; }
hr { border: 0; border-top: 1px solid var(--color-border); width: 100%; }
.tiny { font-size: 12px; }
.todos { margin: 24px 48px 24px; }
.todo-head span { font-size: 12px; }
.todo-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; margin-top: 16px; }
.todo { display: flex; gap: 12px; align-items: flex-start; cursor: pointer; }
.todo strong { display: block; font-size: 13px; }
.todo em { display: block; font-style: normal; color: var(--color-muted); font-size: 12px; margin-top: 6px; }
.todo input { width: 18px; height: 18px; margin-top: 2px; accent-color: var(--color-brown); }
.foot {
  display: flex;
  justify-content: space-between;
  padding-top: 20px;
  padding-bottom: 20px;
  color: var(--color-muted);
  font-size: 12px;
}
@media (max-width: 1200px) {
  .track, .overview, .todo-list { grid-template-columns: 1fr; }
  .overview { grid-template-columns: 1fr; }
}
</style>