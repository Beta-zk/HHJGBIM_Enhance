<template>
  <div class="hh-empty" :class="[`hh-empty--${size}`]" :style="emptyStyle">
    <div class="hh-empty__icon" aria-hidden="true">
      <slot name="icon">
        <svg viewBox="0 0 64 64" width="40" height="40" fill="none" stroke="currentColor"
          stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 28l6-14h28l6 14"></path>
          <path d="M12 28v18a4 4 0 0 0 4 4h32a4 4 0 0 0 4-4V28"></path>
          <path d="M12 28h13l3 7h8l3-7h13"></path>
        </svg>
      </slot>
    </div>
    <div v-if="description || $slots.default" class="hh-empty__desc">
      <slot>{{ description }}</slot>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * @component BaseEmpty
 * @description 通用空态占位。预留 description / size / color 参数与 icon 插槽。
 */
import { computed } from 'vue';

const props = withDefaults(defineProps<{
    description?: string;
    size?: 'sm' | 'md';
    color?: string;
}>(), {
    description: '暂无数据',
    size: 'md',
    color: ''
});

const emptyStyle = computed<Record<string, string | undefined>>(() => ({
    '--hh-empty-color': props.color || undefined
}));
</script>

<style scoped>
.hh-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 24px 12px;
    font-family: inherit;
    color: var(--hh-empty-color, var(--hh-text-muted));
    text-align: center;
}

.hh-empty--sm {
    gap: 6px;
    padding: 16px 8px;
}

.hh-empty__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    opacity: 0.65;
}

.hh-empty--sm .hh-empty__icon svg {
    width: 30px;
    height: 30px;
}

.hh-empty__desc {
    font-size: 13px;
    line-height: 1.5;
}

.hh-empty--sm .hh-empty__desc {
    font-size: 12px;
}
</style>
