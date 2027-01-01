<script setup lang="ts">
import { computed } from 'vue-lynx'
import { useSite } from '../app/context'
import { copy } from '../content/copy'
import { editorPath } from '../content/playground'
import problems from '../content/generated/problems.json'
import { isStandalone, playgroundUrl } from '../platform/runtime'
import VectorImage from '../components/VectorImage.vue'

const { state, navigate, openExternal } = useSite()
const native = isStandalone()
const problem = computed(() => problems.find((p) => p.id === state.value.id))
const source = computed(() => editorPath(state.value.locale, state.value.id))
function openProblem() {
  if (problem.value)
    openExternal(`https://leetcode.com/problems/${problem.value.slug}/`)
}
</script>
<template>
  <view v-if="problem" class="embed-area">
    <view class="playground-header">
      <view
        class="back-link"
        accessibility-role="link"
        @tap="navigate('playground')"
        ><VectorImage
          class="small-icon"
          src="/images/icons/arrow-left-line.svg"
        /><text class="back-label">{{
          copy[state.locale].playground
        }}</text></view
      >
      <view
        class="back-link playground-source"
        accessibility-role="link"
        @tap="openProblem"
        ><text class="back-label playground-source-text"
          >LeetCode #{{ Number(problem.id) }} ↗</text
        ></view
      >
    </view>
    <webview
      v-if="native"
      :key="source"
      class="embed-frame"
      :src="playgroundUrl(source)"
    />
    <view v-else :key="source" class="embed-frame embed-playground" />
  </view>
</template>
