<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import BrandLogo from '@/components/BrandLogo.vue'
import { useSessionStore } from '@/stores/session'

const router = useRouter()
const session = useSessionStore()
const loading = ref(false)
const form = reactive({
  email: 'yuyan.lin@example.com',
  password: '123456',
})

async function submit() {
  loading.value = true
  try {
    await session.login(form)
    router.push('/')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="panel">
      <BrandLogo />
      <h1>把复杂申请，变成清晰的下一步</h1>
      <p class="muted">本地 mock 登录，任意环境都可预览完整申请看板。</p>
      <el-form label-position="top">
        <el-form-item label="邮箱">
          <el-input v-model="form.email" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" type="password" show-password @keyup.enter="submit" />
        </el-form-item>
        <button class="btn btn-primary" type="button" :disabled="loading" @click="submit">进入申请看板</button>
      </el-form>
      <p class="hint">演示账号：yuyan.lin@example.com / 123456</p>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg);
}
.panel {
  width: 440px;
  background: #fff;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  padding: 40px;
}
h1 {
  font-size: 24px;
  line-height: 1.4;
  margin: 24px 0 8px;
}
.btn { width: 100%; margin-top: 8px; }
.hint { font-size: 12px; color: var(--color-muted); margin: 16px 0 0; }
</style>
