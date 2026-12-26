<template>
  <span
    class="hh-progress-ring"
    :style="ringStyle"
    role="progressbar"
    :aria-valuenow="clamped"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-label="ariaLabel"
  >
    <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`" aria-hidden="true">
      <circle
        class="hh-progress-ring__track"
        :cx="center"
        :cy="center"
        :r="radius"
        :stroke-width="strokeWidth"
      />
      <circle
        class="hh-progress-ring__value"
        :cx="center"
        :cy="center"
        :r="radius"
        :stroke-width="strokeWidth"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="dashOffset"
        :transform="`rotate(-90 ${center} ${center})`"
      />
    </svg>
    <span v-if="showLabel" class="hh-progress-ring__label" :style="labelStyle">
      <slot name="label" :value="clamped">{{ Math.round(clamped) }}%</slot>
    </span>
  </span>
</template>

<script setup lang="ts">
/**
 * @component BaseProgressRing
 * @description 环形进度指示器。预留 value / size / strokeWidth / color / trackColor / showLabel 参数与 label 插槽。
 */
import { computed } from 'vue';

const props = withDefaults(defineProps<{
    /** 进度 0-100 */
    value?: number;
    /** 直径（px） */
    size?: number;
    strokeWidth?: number;
    color?: string;
    trackColor?: string;
    showLabel?: boolean;
    ariaLabel?: string;
}>(), {
    value: 0,
    size: 28,
    strokeWidth: 2.5,
    color: '',
    trackColor: '',
    showLabel: true,
    ariaLabel: '进度'
});

const clamped = computed<number>(() => {
    const numeric = Number(props.value);
    if (!Number.isFinite(numeric)) return 0;
    return Math.max(0, Math.min(100, numeric));
});

const center = computed<number>(() => props.size / 2);
const radius = computed<number>(() => Math.max(0, (props.size - props.strokeWidth) / 2));
const circumference = computed<number>(() => 2 * Math.PI * radius.value);
const dashOffset = computed<number>(() => circumference.value * (1 - clamped.value / 100));

const ringStyle = computed<Record<string, string | undefined>>(() => ({
    width: `${props.size}px`,
    height: `${props.size}px`,
    '--hh-progress-color': props.color || undefined,
    '--hh-progress-track': props.trackColor || undefined
}));

const labelStyle = computed<Record<string, string>>(() => ({
    fontSize: `${Math.max(9, Math.round(props.size * 0.32))}px`
}));
</script>

<style scoped>
.hh-progress-ring {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-family: inherit;
}

.hh-progress-ring svg {
    display: block;
}

.hh-progress-ring__track {
    fill: transparent;
    stroke: var(--hh-progress-track, var(--hh-border));
}

.hh-progress-ring__value {
    fill: transparent;
    stroke: var(--hh-progress-color, var(--hh-color-primary));
    stroke-linecap: round;
    transition: stroke-dashoffset var(--hh-duration-slow) var(--hh-ease);
}

.hh-progress-ring__label {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    color: var(--hh-text);
    user-select: none;
    pointer-events: none;
}
</style>
