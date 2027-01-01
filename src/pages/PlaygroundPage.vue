<script setup lang="ts">
import { computed, ref } from 'vue-lynx'
import MarkdownBody from '../components/MarkdownBody.vue'
import { playgroundIntro } from '../content/generated/playground-intro'
import TagList from '../components/TagList.vue'
import SectionTitle from '../components/SectionTitle.vue'
import { useSite } from '../app/context'
import { copy } from '../content/copy'
import problems from '../content/generated/problems.json'

const { state, navigate } = useSite()
const text = computed(() => copy[state.value.locale])
const levels = ['all', 'easy', 'medium', 'hard'] as const
const level = ref<(typeof levels)[number]>('all')
const visible = computed(() =>
  problems.filter((p) => level.value === 'all' || p.difficulty === level.value),
)
function displayName(name: string) {
  return name
    .split('-')
    .map((word) =>
      word === 'javascript'
        ? 'JavaScript'
        : word[0].toUpperCase() + word.slice(1),
    )
    .join(' ')
}
</script>
<template>
  <view class="page">
    <SectionTitle :title="text.playground" large />
    <MarkdownBody
      class="playground-intro"
      :blocks="playgroundIntro[state.locale].blocks"
    />
    <view class="playground-levels">
      <view
        v-for="item in levels"
        :key="item"
        class="pill-button"
        :class="{ 'pill-button-outline': item !== level }"
        accessibility-role="button"
        :accessibility-selected="String(level === item)"
        @tap="level = item"
      >
        <text class="pill-label">{{
          item === 'all' ? text.allLevels : displayName(item)
        }}</text></view
      >
    </view>
    <view class="playground-grid">
      <view
        v-for="problem in visible"
        :key="problem.id"
        class="card playground-card"
        accessibility-role="link"
        :accessibility-label="problem.title"
        @tap="navigate('problem', problem.id)"
      >
        <view class="playground-meta">
          <text class="playground-id">#{{ problem.id }}</text>
          <TagList :tags="[displayName(problem.difficulty)]" />
        </view>
        <text class="card-title">{{ problem.title }}</text>
        <text class="playground-methods">{{
          problem.methods.map(displayName).join('  ·  ')
        }}</text>
      </view>
    </view>
  </view>
</template>
