<script setup>
import closeIcon from '@/assets/icons/close.svg'
import StatusBadge from './StatusBadge.vue'

defineProps({
  modelValue: { type: Boolean, default: false },
  step: { type: [Number, String], default: '' },
  title: { type: String, default: '' },
  status: { type: String, default: 'idle' },
  statusText: { type: String, default: '' },
  size: { type: String, default: '760px' },
  hint: { type: String, default: '本地 mock 数据 · 交互已接通' },
})

const emit = defineEmits(['update:modelValue'])

function close() {
  emit('update:modelValue', false)
}
</script>

<template>
  <el-drawer
    :model-value="modelValue"
    :size="size"
    :with-header="false"
    append-to-body
    destroy-on-close
    @close="close"
  >
    <div class="shell">
      <header class="head">
        <div class="meta">
          <span>申请流程 / STEP {{ String(step).padStart(2, '0') }}</span>
          <button class="close" type="button" aria-label="关闭" @click="close">
            <img :src="closeIcon" alt="" />
          </button>
        </div>
        <div class="title-row">
          <h2>{{ title }}</h2>
          <StatusBadge :status="status" :text="statusText" />
        </div>
      </header>
      <div class="body">
        <slot />
      </div>
      <footer class="foot">
        <p>{{ hint }}</p>
        <div class="actions">
          <slot name="footer" />
        </div>
      </footer>
    </div>
  </el-drawer>
</template>

<style scoped>
.shell {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #fff;
}

.head {
  padding: 24px 32px;
  border-bottom: 1px solid var(--color-border);
}

.meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--color-muted);
  font-size: 12px;
}

.close {
  border: 0;
  background: transparent;
  padding: 0;
  cursor: pointer;
  width: 22px;
  height: 22px;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 8px;
}

.title-row h2 {
  margin: 0;
  font-size: 24px;
  line-height: 1.4;
}

.body {
  flex: 1;
  overflow: auto;
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.foot {
  height: 82px;
  border-top: 1px solid var(--color-border);
  padding: 0 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.foot p {
  margin: 0;
  color: var(--color-muted);
  font-size: 12px;
}

.actions {
  display: flex;
  gap: 12px;
}
</style>
