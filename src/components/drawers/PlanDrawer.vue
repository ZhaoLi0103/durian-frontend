<script setup>
import { ElMessage } from 'element-plus'
import DrawerShell from '@/components/DrawerShell.vue'
import infoIcon from '@/assets/icons/info.svg'
import { planApi } from '@/api'

const props = defineProps({
  modelValue: Boolean,
  plan: { type: Object, default: () => ({ schools: [], strengths: [], gaps: [], nextActions: [] }) },
})
const emit = defineEmits(['update:modelValue', 'updated', 'open-school'])

const tierClass = { 冲: 'tier-reach', 稳: 'tier-fit', 保: 'tier-safe' }

async function regenerate() {
  const data = await planApi.regenerate()
  ElMessage.success('已重新生成方案')
  emit('updated', data)
}

async function confirm() {
  await planApi.confirm()
  ElMessage.success('方案已确认并保存')
  emit('updated')
  emit('update:modelValue', false)
}

async function toggleNext(item) {
  await planApi.toggleNext(item.id, item.done)
}
</script>

<template>
  <DrawerShell
    :model-value="modelValue"
    step="3"
    title="AI 冲 / 稳 / 保选校方案"
    status="active"
    size="1040px"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="notice">
      <img :src="infoIcon" width="16" height="16" alt="" />
      <span>阶段示例：背景与 5 轮访谈均已完成，已生成方案 {{ plan.version }}。当前待你确认，不代表官网已解锁本报告。</span>
    </div>
    <div class="head">
      <div>
        <h3 class="section-title">{{ plan.title }}</h3>
        <p class="muted">{{ plan.meta }}</p>
      </div>
      <span class="badge badge-active">◐ {{ plan.schools?.length || 3 }} 所院校 · {{ plan.version }}</span>
    </div>
    <el-table :data="plan.schools" style="width: 100%">
      <el-table-column label="梯度" width="70">
        <template #default="{ row }">
          <span class="tier" :class="tierClass[row.tier]">{{ row.tier }}</span>
        </template>
      </el-table-column>
      <el-table-column label="院校 / 专业">
        <template #default="{ row }">
          <strong>{{ row.name }}</strong>
          <div class="muted" style="font-size: 12px">{{ row.program }}</div>
        </template>
      </el-table-column>
      <el-table-column label="匹配判断" prop="match" />
      <el-table-column label="操作" width="90">
        <template #default="{ row }">
          <button class="link" type="button" @click="emit('open-school', row.id)">查看详情</button>
        </template>
      </el-table-column>
    </el-table>
    <p class="muted tiny">示例数据，以院校官网为准。所有选校判断仅供规划参考，不代表录取承诺。“保”仅表示相对梯度，并非保录。</p>
    <div class="grid">
      <div class="box">
        <h4>你的申请优势</h4>
        <p v-for="(item, i) in plan.strengths" :key="i">{{ String(i + 1).padStart(2, '0') }} {{ item }}</p>
      </div>
      <div class="box">
        <h4>需要补强的部分</h4>
        <p v-for="(item, i) in plan.gaps" :key="i">{{ String(i + 1).padStart(2, '0') }} {{ item }}</p>
      </div>
    </div>
    <div class="box">
      <h4>下一步准备</h4>
      <el-checkbox
        v-for="item in plan.nextActions"
        :key="item.id"
        v-model="item.done"
        @change="toggleNext(item)"
      >{{ item.text }}</el-checkbox>
    </div>
    <template #footer>
      <button class="btn btn-secondary" type="button" @click="regenerate">重新生成</button>
      <button class="btn btn-primary" type="button" @click="confirm">确认并保存方案</button>
    </template>
  </DrawerShell>
</template>

<style scoped>
.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}
.head p { margin: 6px 0 0; font-size: 13px; }
.tier {
  display: inline-flex;
  min-width: 28px;
  height: 28px;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 700;
}
.tier-reach { background: var(--color-brown); color: #fff; }
.tier-fit { background: var(--color-cream); color: var(--color-brown); }
.tier-safe { background: var(--color-idle); color: var(--color-text); }
.link {
  border: 0;
  background: transparent;
  color: var(--color-brown);
  font-weight: 700;
  cursor: pointer;
}
.tiny { font-size: 12px; }
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.box {
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.box h4 { margin: 0; font-size: 18px; }
.box p { margin: 0; font-size: 14px; }
</style>