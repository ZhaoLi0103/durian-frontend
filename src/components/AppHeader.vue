<script setup>
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import BrandLogo from './BrandLogo.vue'
import { useSessionStore } from '@/stores/session'

const props = defineProps({
  user: { type: Object, default: null },
})

const emit = defineEmits(['open-profile'])

const router = useRouter()
const session = useSessionStore()

async function logout() {
  await session.logout()
  ElMessage.success('已退出登录')
  router.push('/login')
}

function goHome() {
  router.push('/')
}
</script>

<template>
  <header class="header">
    <button class="logo-btn" type="button" @click="goHome">
      <BrandLogo />
    </button>
    <nav class="nav">
      <button class="nav-link active" type="button" @click="goHome">申请看板</button>
      <span class="divider" />
      <button class="profile" type="button" @click="emit('open-profile')">
        <span class="avatar">{{ props.user?.avatarChar || '林' }}</span>
        <span>个人中心</span>
      </button>
      <button class="nav-link muted" type="button" @click="logout">退出登录</button>
    </nav>
  </header>
</template>

<style scoped>
.header {
  height: var(--header-h);
  background: #fff;
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 48px;
}

.logo-btn {
  border: 0;
  background: transparent;
  padding: 0;
  cursor: pointer;
}

.nav {
  display: flex;
  align-items: center;
  gap: 32px;
}

.nav-link {
  border: 0;
  background: transparent;
  font-size: 14px;
  cursor: pointer;
  padding: 0;
  color: var(--color-muted);
}

.nav-link.active {
  color: var(--color-brown);
  font-weight: 700;
}

.divider {
  width: 1px;
  height: 20px;
  background: var(--color-border);
}

.profile {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  border: 0;
  background: transparent;
  padding: 0;
  cursor: pointer;
  color: var(--color-text);
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 100px;
  background: var(--color-cream);
  color: var(--color-brown);
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>