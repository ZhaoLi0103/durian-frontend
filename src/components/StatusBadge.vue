<script setup>
defineProps({
  status: { type: String, default: 'idle' },
  text: { type: String, default: '' },
})

const map = {
  done: { className: 'badge-done', fallback: '✓ 已完成' },
  active: { className: 'badge-active', fallback: '◐ 进行中' },
  idle: { className: 'badge-idle', fallback: '○ 未开始' },
}
</script>

<template>
  <span class="badge" :class="map[status]?.className || 'badge-idle'">
    {{ text || map[status]?.fallback }}
  </span>
</template>
