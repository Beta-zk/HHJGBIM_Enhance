<template>
  <div
    class="hh-card"
    :class="[
      `hh-card--${tone}`,
      `hh-card--pad-${padding}`,
      `hh-card--radius-${radius}`,
      `hh-card--shadow-${shadow}`,
      { 'is-hoverable': hoverable }
    ]"
  >
    <div v-if="$slots.header" class="hh-card__header">
      <slot name="header" />
    </div>
    <div class="hh-card__body">
      <slot />
    </div>
    <div v-if="$slots.footer" class="hh-card__footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * @component BaseCard
 * @description 通用表面容器。预留 padding / tone / radius / shadow / hoverable 参数，可作为设置项、列表项等承载卡片。
 */
withDefaults(defineProps<{
    padding?: 'none' | 'sm' | 'md' | 'lg';
    tone?: 'default' | 'subtle' | 'primary';
    radius?: 'sm' | 'md' | 'lg' | 'xl';
    shadow?: 'none' | 'sm' | 'md';
    hoverable?: boolean;
}>(), {
    padding: 'md',
    tone: 'default',
    radius: 'lg',
    shadow: 'none',
    hoverable: false
});
</script>

<style scoped>
.hh-card {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    font-family: inherit;
    background: var(--hh-bg);
    border: 1px solid var(--hh-border);
    transition:
        border-color var(--hh-duration-fast) var(--hh-ease),
        box-shadow var(--hh-duration-fast) var(--hh-ease),
        transform var(--hh-duration-fast) var(--hh-ease);
}

.hh-card--tone-subtle {
    background: var(--hh-bg-subtle);
}

.hh-card--tone-primary {
    background: var(--hh-color-primary-soft);
    border-color: var(--hh-color-primary-border);
}

.hh-card--pad-none {
    padding: 0;
}

.hh-card--pad-sm {
    padding: 12px;
}

.hh-card--pad-md {
    padding: 16px;
}

.hh-card--pad-lg {
    padding: 20px;
}

.hh-card--radius-sm {
    border-radius: var(--hh-radius-sm);
}

.hh-card--radius-md {
    border-radius: var(--hh-radius-md);
}

.hh-card--radius-lg {
    border-radius: var(--hh-radius-lg);
}

.hh-card--radius-xl {
    border-radius: var(--hh-radius-xl);
}

.hh-card--shadow-sm {
    box-shadow: var(--hh-shadow-sm);
}

.hh-card--shadow-md {
    box-shadow: var(--hh-shadow-md);
}

.hh-card.is-hoverable:hover {
    border-color: var(--hh-color-primary-border);
    box-shadow: var(--hh-shadow-sm);
    transform: translateY(-1px);
}

.hh-card__header {
    margin-bottom: 12px;
    font-size: 13px;
    font-weight: 600;
    color: var(--hh-text);
}

.hh-card__body {
    flex: 1;
    min-width: 0;
}

.hh-card__footer {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid var(--hh-border);
}
</style>
