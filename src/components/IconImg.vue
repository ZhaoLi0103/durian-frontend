<script setup>
defineProps({
  src: { type: String, required: true },
  width: { type: [Number, String], default: undefined },
  height: { type: [Number, String], default: undefined },
  alt: { type: String, default: '' },
})
</script>

<template>
  <img class="icon-img" :src="src" :alt="alt" />
</template>

<style scoped>
.icon-img {
  display: block;
  flex: none;
}
</style>
