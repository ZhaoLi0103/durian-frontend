<script setup>
import brandDurian from '@/assets/icons/brand-durian.svg'
import brandCap from '@/assets/icons/brand-cap.svg'
</script>

<template>
  <div class="brand">
    <div class="mark">
      <img class="durian" :src="brandDurian" alt="" />
      <img class="cap" :src="brandCap" alt="" />
    </div>
    <span class="name">小榴</span>
    <span class="desc">AI 留学助手</span>
  </div>
</template>

<style scoped>
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mark {
  position: relative;
  width: 38px;
  height: 42px;
  flex: none;
}

.durian,
.cap {
  position: absolute;
  left: 0;
  top: 0;
}

.name {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.4;
  color: var(--color-text);
}

.desc {
  font-size: 13px;
  color: var(--color-muted);
}
</style>
