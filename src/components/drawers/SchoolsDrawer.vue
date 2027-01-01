<script setup>
import { computed, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import DrawerShell from '@/components/DrawerShell.vue'
import infoIcon from '@/assets/icons/info.svg'
import bookmark from '@/assets/icons/bookmark.svg'
import bookmarkFilled from '@/assets/icons/bookmark-filled.svg'
import { schoolApi } from '@/api'

const props = defineProps({
  modelValue: Boolean,
})
const emit = defineEmits(['update:modelValue', 'open-school', 'go-essay', 'go-plan', 'updated'])

const keyword = ref('Human-Computer Interaction')
const country = ref('英国')
const onlyFav = ref(false)
const list = ref([])
const favoriteCount = ref(0)

const filteredHint = computed(() => `候选院校 · ${list.value.length} 所`)

watch(
  () => props.modelValue,
  (open) => {
    if (open) load()
  },
)

async function load() {
  const data = await schoolApi.list({
    keyword: keyword.value,
    country: country.value,
    favorited: onlyFav.value,
  })
  list.value = data.items
  favoriteCount.value = data.favoriteCount
}

async function toggleFav(item) {
  await schoolApi.favorite(item.id, !item.favorited)
  item.favorited = !item.favorited
  favoriteCount.value = list.value.filter((s) => s.favorited).length
  ElMessage.success(item.favorited ? '已收藏' : '已取消收藏')
  emit('updated')
}

const tierClass = { 冲: 'tier-reach', 稳: 'tier-fit', 保: 'tier-safe' }
</script>

<template>
  <DrawerShell
    :model-value="modelValue"
    step="4"
    title="院校详情查看与收藏"
    status="active"
    size="860px"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="notice">
      <img :src="infoIcon" width="16" height="16" alt="" />
      <span>阶段示例：选校方案已确认。以下为候选项目展示，收藏不会自动提交申请。</span>
    </div>
    <div class="filters">
      <div class="grow">
        <div class="field-label">搜索院校 / 专业</div>
        <el-input v-model="keyword" @change="load" />
      </div>
      <div>
        <div class="field-label">&nbsp;</div>
        <el-select v-model="country" style="width: 100px" @change="load">
          <el-option label="英国" value="英国" />
          <el-option label="全部" value="全部" />
        </el-select>
      </div>
      <div>
        <div class="field-label">&nbsp;</div>
        <button class="btn btn-secondary" type="button" @click="onlyFav = !onlyFav; load()">
          {{ onlyFav ? '查看全部' : `仅看收藏 (${favoriteCount})` }}
        </button>
      </div>
    </div>
    <div class="list-head">
      <strong>{{ filteredHint }}</strong>
      <span class="muted">排序：与申请方向匹配度</span>
    </div>
    <article v-for="item in list" :key="item.id" class="school">
      <div class="school-top">
        <div class="name-row">
          <h3>{{ item.name }}</h3>
          <span class="tier" :class="tierClass[item.tier]">{{ item.tier }}</span>
        </div>
        <button class="icon-btn" type="button" @click="toggleFav(item)">
          <img :src="item.favorited ? bookmarkFilled : bookmark" alt="" />
        </button>
      </div>
      <p class="program">{{ item.program }}</p>
      <p class="muted meta">{{ item.country }} · {{ item.city }} · {{ item.degree }} · {{ item.intake }}</p>
      <div class="school-bottom">
        <span>{{ item.match }}</span>
        <div class="ops">
          <span v-if="item.favorited" class="fav-text">已收藏</span>
          <button v-else class="link" type="button" @click="toggleFav(item)">收藏院校</button>
          <button class="btn btn-secondary sm" type="button" @click="emit('open-school', item.id)">查看详情</button>
        </div>
      </div>
    </article>
    <p class="muted" style="font-size: 12px">示例数据，以院校官网为准。所有选校判断仅供规划参考，不代表录取承诺。</p>
    <template #footer>
      <button class="btn btn-secondary" type="button" @click="emit('go-plan')">返回选校方案</button>
      <button class="btn btn-primary" type="button" @click="emit('go-essay')">进入文书准备</button>
    </template>
  </DrawerShell>
</template>

<style scoped>
.filters { display: flex; gap: 12px; align-items: flex-end; }
.grow { flex: 1; }
.list-head { display: flex; justify-content: space-between; }
.school {
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 20px 24px;
}
.school-top, .name-row, .school-bottom, .ops {
  display: flex;
  align-items: center;
}
.school-top, .school-bottom { justify-content: space-between; }
.name-row { gap: 10px; }
.school h3 { margin: 0; font-size: 20px; }
.program { margin: 8px 0 6px; }
.meta { font-size: 12px; margin: 0 0 16px; }
.tier {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 700;
}
.tier-reach { background: var(--color-brown); color: #fff; }
.tier-fit { background: var(--color-cream); color: var(--color-brown); }
.tier-safe { background: var(--color-idle); }
.icon-btn { border: 0; background: transparent; cursor: pointer; }
.link, .fav-text { color: var(--color-brown); font-weight: 700; font-size: 14px; }
.link { border: 0; background: transparent; cursor: pointer; }
.ops { gap: 12px; }
.sm { height: 36px; }
</style>