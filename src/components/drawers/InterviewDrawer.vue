<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import DrawerShell from '@/components/DrawerShell.vue'
import infoIcon from '@/assets/icons/info.svg'
import { interviewApi } from '@/api'

const props = defineProps({
  modelValue: Boolean,
  interview: { type: Object, default: () => ({ messages: [] }) },
})
const emit = defineEmits(['update:modelValue', 'updated'])

const draft = ref('')
const sending = ref(false)
const listRef = ref()

const count = computed(() => draft.value.length)

watch(
  () => props.modelValue,
  async (open) => {
    if (open) {
      await nextTick()
      scrollBottom()
    }
  },
)

function scrollBottom() {
  const el = listRef.value
  if (el) el.scrollTop = el.scrollHeight
}

async function send() {
  const content = draft.value.trim()
  if (!content) {
    ElMessage.warning('请先输入回答')
    return
  }
  sending.value = true
  try {
    const data = await interviewApi.send({ content })
    draft.value = ''
    emit('updated', data)
    await nextTick()
    scrollBottom()
    ElMessage.success('回答已保存')
  } finally {
    sending.value = false
  }
}

function onKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    send()
  }
}
</script>

<template>
  <DrawerShell
    :model-value="modelValue"
    step="2"
    title="AI 多轮背景访谈"
    status="active"
    size="800px"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="progress">
      <strong>第 {{ interview.round }} / {{ interview.totalRounds }} 轮 · {{ interview.topic }}</strong>
      <span class="badge badge-active">◐ 已完成 {{ interview.completedRounds }} 轮</span>
    </div>
    <div class="notice">
      <img :src="infoIcon" width="16" height="16" alt="" />
      <span>你的背景信息已导入。回答只用于申请规划；完成全部 5 轮后，可生成背景评估并进入选校方案。</span>
    </div>
    <div ref="listRef" class="chat">
      <div
        v-for="msg in interview.messages"
        :key="msg.id"
        class="msg"
        :class="msg.role"
      >
        <p class="who">{{ msg.name }} · {{ msg.time }}</p>
        <div class="bubble">{{ msg.content }}</div>
      </div>
    </div>
    <div class="composer">
      <el-input
        v-model="draft"
        type="textarea"
        :rows="3"
        maxlength="2000"
        placeholder="输入你的回答，具体经历比“标准答案”更重要…"
        @keydown="onKeydown"
      />
      <div class="composer-meta">
        <span>Enter 发送 · Shift + Enter 换行</span>
        <span>{{ count }} / 2000</span>
      </div>
    </div>
    <template #footer>
      <button class="btn btn-secondary" type="button" @click="emit('update:modelValue', false)">稍后继续</button>
      <button class="btn btn-primary" type="button" :disabled="sending" @click="send">发送回答</button>
    </template>
  </DrawerShell>
</template>

<style scoped>
.progress {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.chat {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 420px;
  overflow: auto;
}
.msg.user {
  align-self: flex-end;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}
.who {
  margin: 0 0 6px;
  color: var(--color-muted);
  font-size: 12px;
}
.bubble {
  max-width: 550px;
  padding: 14px 18px;
  border-radius: 10px;
  background: #f3f4f6;
  font-size: 14px;
}
.msg.user .bubble {
  background: var(--color-cream);
}
.composer {
  border: 2px solid var(--color-yellow);
  border-radius: 8px;
  padding: 16px;
}
.composer-meta {
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
  color: var(--color-muted);
  font-size: 12px;
}
:deep(.el-textarea__inner) {
  box-shadow: none !important;
  padding: 0;
}
</style>
