<script setup>
import { reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'
import DrawerShell from '@/components/DrawerShell.vue'
import infoIcon from '@/assets/icons/info.svg'
import { profileApi } from '@/api'

const props = defineProps({
  modelValue: Boolean,
  profile: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['update:modelValue', 'saved'])

const form = reactive({})

watch(
  () => props.profile,
  (val) => Object.assign(form, val || {}),
  { immediate: true, deep: true },
)

function reset() {
  Object.assign(form, props.profile || {})
  emit('update:modelValue', false)
}

async function save() {
  if (!form.name || !form.email || !form.country || !form.intake || !form.undergraduateSchool || !form.undergraduateMajor || !form.gpa || !form.intendedMajor) {
    ElMessage.warning('请填写所有必填项')
    return
  }
  const data = await profileApi.save(form)
  ElMessage.success('背景信息已保存')
  emit('saved', data)
  emit('update:modelValue', false)
}
</script>

<template>
  <DrawerShell
    :model-value="modelValue"
    step="1"
    title="个人背景信息录入"
    status="done"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="notice">
      <img :src="infoIcon" width="16" height="16" alt="" />
      <span>背景档案已完成 · 最近保存于 {{ form.updatedAt }}。更新资料后，后续 AI 评估需重新确认。</span>
    </div>

    <div class="section-head">
      <h3 class="section-title">基本信息</h3>
      <span class="muted" style="font-size: 12px">* 为必填项</span>
    </div>
    <el-form label-position="top">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="姓名 *"><el-input v-model="form.name" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="联系邮箱 *"><el-input v-model="form.email" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="申请国家 / 地区 *"><el-input v-model="form.country" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="入学时间 / 学位 *"><el-input v-model="form.intake" /></el-form-item>
        </el-col>
      </el-row>

      <el-divider />
      <h3 class="section-title">教育与语言背景</h3>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="本科院校 *"><el-input v-model="form.undergraduateSchool" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="本科专业 *"><el-input v-model="form.undergraduateMajor" /></el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="GPA / 满分 *"><el-input v-model="form.gpa" /></el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="预计毕业"><el-input v-model="form.graduation" /></el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="IELTS"><el-input v-model="form.ielts" /></el-form-item>
        </el-col>
      </el-row>

      <el-divider />
      <h3 class="section-title">申请偏好与经历</h3>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="意向专业 *"><el-input v-model="form.intendedMajor" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="年度总预算"><el-input v-model="form.budget" /></el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="项目 / 实习经历">
        <el-input v-model="form.experience" type="textarea" :rows="4" />
      </el-form-item>
    </el-form>

    <div class="complete">
      <span class="badge badge-done">✓ 已完成</span>
      <span class="muted" style="font-size: 12px">核心资料已齐全，下一步继续 AI 多轮背景访谈。</span>
    </div>

    <template #footer>
      <button class="btn btn-secondary" type="button" @click="reset">取消修改</button>
      <button class="btn btn-primary" type="button" @click="save">保存背景信息</button>
    </template>
  </DrawerShell>
</template>

<style scoped>
.section-head,
.complete {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.complete {
  justify-content: flex-start;
}
.el-form-item {
  margin-bottom: 18px;
}
</style>