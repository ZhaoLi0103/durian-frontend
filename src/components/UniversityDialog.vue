<script setup>
import { computed, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import closeIcon from '@/assets/icons/close.svg'
import bookmark from '@/assets/icons/bookmark.svg'
import bookmarkFilled from '@/assets/icons/bookmark-filled.svg'
import infoIcon from '@/assets/icons/info.svg'
import { schoolApi } from '@/api'

const props = defineProps({
  modelValue: Boolean,
  schoolId: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue', 'updated', 'view-programs'])

const school = ref(null)

watch(
  () => [props.modelValue, props.schoolId],
  async ([open, id]) => {
    if (open && id) school.value = await schoolApi.detail(id)
  },
)

const favorited = computed(() => school.value?.favorited)

async function toggle() {
  await schoolApi.favorite(school.value.id, !school.value.favorited)
  school.value.favorited = !school.value.favorited
  ElMessage.success(school.value.favorited ? '已收藏' : '已取消收藏')
  emit('updated')
}

function close() {
  emit('update:modelValue', false)
}
</script>

<template>
  <el-dialog :model-value="modelValue" width="920px" :show-close="false" align-center @close="close">
    <div v-if="school" class="modal">
      <header>
        <span>院校详情</span>
        <button class="icon" type="button" @click="close"><img :src="closeIcon" alt="" /></button>
      </header>
      <div class="title">
        <div class="logo">{{ school.shortName }}</div>
        <div class="grow">
          <h2>{{ school.name }}</h2>
          <p class="muted">{{ school.cnName }} · {{ school.country }}，{{ school.city }}</p>
        </div>
        <span class="badge badge-done">{{ school.tier }} · {{ school.tierHint }}</span>
      </div>
      <div class="notice">
        <img :src="infoIcon" width="16" height="16" alt="" />
        <span>示例数据，以院校官网为准。所有选校判断仅供规划参考，不代表录取承诺。本页为第 4 阶段示例，选校方案已确认。</span>
      </div>
      <div class="facts">
        <div><p class="muted">意向项目</p><strong>{{ school.program }}</strong></div>
        <div><p class="muted">学位 / 入学</p><strong>硕士 / {{ school.intake }}</strong></div>
        <div><p class="muted">费用 / 截止日期</p><strong>{{ school.tuition }}</strong></div>
      </div>
      <h3>录取要求 · 申请前逐项核对</h3>
      <dl>
        <div><dt>学术背景</dt><dd>{{ school.academicReq }}</dd></div>
        <div><dt>语言能力</dt><dd>{{ school.languageReq }}</dd></div>
        <div><dt>申请材料</dt><dd>{{ school.materialsReq }}</dd></div>
      </dl>
      <div class="grid">
        <div class="box"><h4>与你的背景契合点</h4><p>{{ school.fit }}</p></div>
        <div class="box"><h4>申请难点与建议</h4><p>{{ school.risk }}</p></div>
      </div>
      <p class="muted tiny">资料核验状态：待核验 · 学费、课程、学制和截止日期不在本示例中作官方陈述。</p>
      <footer>
        <a class="site" :href="school.website" target="_blank" rel="noreferrer">院校官网 ↗</a>
        <div class="ops">
          <button class="btn btn-secondary" type="button" @click="toggle">
            <img :src="favorited ? bookmarkFilled : bookmark" alt="" />
            {{ favorited ? '已收藏' : '收藏' }}
          </button>
          <button class="btn btn-primary" type="button" @click="emit('view-programs')">查看相关专业</button>
        </div>
      </footer>
    </div>
  </el-dialog>
</template>

<style scoped>
.modal { padding: 8px 8px 0; }
header, .title, footer, .ops { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
header { color: var(--color-muted); font-size: 13px; }
.icon { border: 0; background: transparent; cursor: pointer; }
.title { margin: 16px 0 18px; }
.logo {
  width: 72px; height: 72px; border-radius: 10px; background: var(--color-cream);
  display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 18px;
}
.grow { flex: 1; }
h2, h3, h4, p { margin: 0; }
h2 { font-size: 24px; }
h3 { font-size: 18px; margin: 20px 0 12px; }
.facts { display: grid; grid-template-columns: 1.4fr 1fr 1fr; gap: 16px; margin: 18px 0; }
.facts p { font-size: 12px; }
dl { margin: 0; }
dl > div { display: grid; grid-template-columns: 90px 1fr; gap: 16px; margin-bottom: 10px; }
dt { font-weight: 700; }
dd { margin: 0; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 12px; }
.box { border: 1px solid var(--color-border); border-radius: 12px; padding: 20px; }
.tiny { margin: 14px 0; font-size: 12px; }
footer { border-top: 1px solid var(--color-border); padding-top: 16px; margin-top: 8px; }
.site { color: var(--color-brown); font-weight: 700; }
</style>