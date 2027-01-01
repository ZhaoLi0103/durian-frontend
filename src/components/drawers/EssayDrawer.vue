<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import DrawerShell from '@/components/DrawerShell.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import infoIcon from '@/assets/icons/info.svg'
import sparkles from '@/assets/icons/sparkles.svg'
import { essayApi } from '@/api'

const props = defineProps({
  modelValue: Boolean,
  essay: { type: Object, default: () => ({ versions: [] }) },
})
const emit = defineEmits(['update:modelValue', 'updated'])
const router = useRouter()

const v1 = computed(() => props.essay.versions?.find((v) => v.id === 'v1'))
const v2 = computed(() => props.essay.versions?.find((v) => v.id === 'v2'))

function openWorkspace() {
  emit('update:modelValue', false)
  router.push(`/essays/${props.essay.id || 'current'}`)
}

async function polish() {
  const data = await essayApi.polish(props.essay.id, {
    goal: props.essay.polishGoal,
    instruction: props.essay.polishInstruction,
  })
  ElMessage.success('已生成润色预览')
  emit('updated', data)
}

async function adopt() {
  const data = await essayApi.adopt(props.essay.id, 'v2')
  ElMessage.success('已采纳为当前版本')
  emit('updated', data)
}
</script>

<template>
  <DrawerShell
    :model-value="modelValue"
    step="5"
    title="文书撰写 & AI 文书润色"
    status="active"
    size="1040px"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="notice">
      <img :src="infoIcon" width="16" height="16" alt="" />
      <span>阶段示例：选校方案已确认，已收藏 UCL。已根据当前 V1 生成润色预览，尚未替换原文。</span>
    </div>
    <div class="head">
      <div>
        <h3 class="section-title">个人陈述 · 中文构思稿</h3>
        <p class="muted">{{ essay.userLine || '林予安 / UCL / MSc Human-Computer Interaction' }}</p>
      </div>
      <button class="btn btn-primary" type="button" @click="polish">
        <img :src="sparkles" alt="" />
        AI 润色
      </button>
    </div>
    <div class="meta-row">
      <span>润色范围：全文 · 目标：逻辑清晰、保留真实经历</span>
      <button class="link" type="button" @click="openWorkspace">版本历史 (2) →</button>
    </div>
    <div class="compare">
      <article class="doc">
        <div class="doc-head">
          <strong>原文 · V1</strong>
          <StatusBadge status="idle" text="○ 已保存" />
        </div>
        <p class="preview">{{ v1?.content }}</p>
        <p class="muted tiny">节选前 2 段 · 在完整工作台继续编辑全部 6 段</p>
      </article>
      <article class="doc ai">
        <div class="doc-head">
          <strong>AI 润色后 · V2</strong>
          <StatusBadge status="active" text="◐ 待采纳" />
        </div>
        <p class="preview">{{ v2?.content }}</p>
        <p class="muted tiny">节选前 2 段 · 在完整工作台继续编辑全部 6 段</p>
      </article>
    </div>
    <div>
      <h4>本次调整</h4>
      <ul>
        <li v-for="(item, i) in essay.summaries" :key="i">{{ item }}</li>
      </ul>
      <p class="muted tiny">当前版本 V1 · 14:10 保存；润色预览 V2 · 14:18 生成。采纳前请核对事实，保留个人声音。</p>
    </div>
    <template #footer>
      <button class="btn btn-secondary" type="button" @click="openWorkspace">打开完整工作台</button>
      <button class="btn btn-primary" type="button" @click="adopt">采纳为当前版本</button>
    </template>
  </DrawerShell>
</template>

<style scoped>
.head, .meta-row, .doc-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.head p { margin: 6px 0 0; font-size: 13px; }
.compare { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.doc {
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 18px;
}
.doc.ai { border: 2px solid var(--color-yellow); }
.preview {
  display: -webkit-box;
  -webkit-line-clamp: 8;
  -webkit-box-orient: vertical;
  overflow: hidden;
  white-space: pre-wrap;
  font-size: 14px;
  line-height: 1.95;
}
.tiny { font-size: 12px; }
.link { border: 0; background: transparent; color: var(--color-brown); cursor: pointer; }
ul { padding-left: 18px; }
</style>