<script setup>
import { computed, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import DrawerShell from '@/components/DrawerShell.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import infoIcon from '@/assets/icons/info.svg'
import { materialApi } from '@/api'

const props = defineProps({
  modelValue: Boolean,
})
const emit = defineEmits(['update:modelValue', 'updated', 'go-essay'])

const items = ref([])
const done = ref(0)
const total = ref(8)
const remaining = computed(() => total.value - done.value)

watch(
  () => props.modelValue,
  (open) => {
    if (open) load()
  },
)

async function load() {
  const data = await materialApi.list()
  items.value = data.items
  done.value = data.done
  total.value = data.total
}

async function act(row) {
  if (row.action === 'upload') {
    await materialApi.upload(row.id, { fileName: `${row.name}.pdf` })
    ElMessage.success('已模拟上传')
    await load()
    emit('updated')
    return
  }
  if (row.action === 'edit') {
    emit('go-essay')
    return
  }
  ElMessage.info(row.action === 'manage' ? '推荐人管理（模拟）：已记录 1 位待联系' : `查看 ${row.file}`)
}

async function save() {
  ElMessage.success('材料进度已保存')
  emit('updated')
  emit('update:modelValue', false)
}

async function exportList() {
  const data = await materialApi.exportList()
  const blob = new Blob([data.content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = data.fileName
  a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('清单已导出')
}

const actionLabel = { view: '查看', edit: '继续编辑', manage: '管理', upload: '上传' }
</script>

<template>
  <DrawerShell
    :model-value="modelValue"
    step="6"
    title="申请材料清单跟踪"
    status="active"
    size="940px"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="notice">
      <img :src="infoIcon" width="16" height="16" alt="" />
      <span>阶段示例：前五阶段的准备任务已完成，中文构思稿 V2 已确认。材料阶段仍需完成英文定稿与提交审核，不代表申请已递交。</span>
    </div>
    <div class="head">
      <div>
        <h3 class="section-title">通用材料 · 已完成 {{ done }} / {{ total }} 项</h3>
        <p class="muted">林予安 · 2027 秋季 · 英国 HCI 申请</p>
      </div>
      <span class="badge badge-active">◐ 还需完成 {{ remaining }} 项</span>
    </div>
    <div class="rail"><i :style="{ width: `${(done / total) * 100}%` }" /></div>
    <el-table :data="items">
      <el-table-column label="材料名称" prop="name" />
      <el-table-column label="状态" width="120">
        <template #default="{ row }">
          <StatusBadge :status="row.status" />
        </template>
      </el-table-column>
      <el-table-column label="文件 / 备注" prop="file" />
      <el-table-column label="操作" width="100">
        <template #default="{ row }">
          <button class="link" type="button" @click="act(row)">{{ actionLabel[row.action] }}</button>
        </template>
      </el-table-column>
    </el-table>
    <div class="grid">
      <div class="box">
        <h4>下一步行动</h4>
        <p>优先联系第二位推荐人，并把个人陈述中文构思转为英文定稿。</p>
      </div>
      <div class="box">
        <h4>提交前核对</h4>
        <p>此为通用示例清单。格式、文件大小、截止日期与附加材料，以各院校官网为准。</p>
      </div>
    </div>
    <template #footer>
      <button class="btn btn-secondary" type="button" @click="exportList">导出清单</button>
      <button class="btn btn-primary" type="button" @click="save">保存材料进度</button>
    </template>
  </DrawerShell>
</template>

<style scoped>
.head { display: flex; justify-content: space-between; }
.head p { margin: 6px 0 0; font-size: 13px; }
.rail {
  height: 4px;
  background: var(--color-border);
  border-radius: 2px;
  overflow: hidden;
}
.rail i {
  display: block;
  height: 100%;
  background: var(--color-brown);
}
.link { border: 0; background: transparent; color: var(--color-brown); font-weight: 700; cursor: pointer; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.box { border: 1px solid var(--color-border); border-radius: 12px; padding: 24px; }
.box h4 { margin: 0 0 10px; font-size: 18px; }
.box p { margin: 0; }
</style>