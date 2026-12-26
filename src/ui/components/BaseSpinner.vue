<template>
  <span v-if="label" class="hh-spinner-wrap" role="status" :aria-label="label">
    <span class="hh-spinner" :style="spinnerStyle" aria-hidden="true"></span>
    <span class="hh-spinner__label">{{ label }}</span>
  </span>
  <span v-else class="hh-spinner" :style="spinnerStyle" aria-hidden="true"></span>
</template>

<script setup lang="ts">
/**
 * @component BaseSpinner
 * @description 通用加载旋转指示器。支持尺寸、描边、颜色与文本自定义，供按钮、表格、空态等组合使用。
 */
import { computed } from 'vue';
import { UI_COLORS } from '../tokens';
import { toCssSize } from '../utils';

const props = withDefaults(defineProps<{
    /** 尺寸（数字自动补 px） */
    size?: string | number;
    /** 颜色（默认主色；传 currentColor 可继承父级文字色） */
    color?: string;
    /** 描边宽度（px） */
    strokeWidth?: number;
    /** 可选文案；提供时以 status 语义输出 */
    label?: string;
}>(), {
    size: 16,
    strokeWidth: 2,
    label: ''
});

const spinnerStyle = computed<Record<string, string | undefined>>(() => ({
    width: toCssSize(props.size),
    height: toCssSize(props.size),
    borderWidth: `${props.strokeWidth}px`,
    '--hh-spinner-color': props.color || `var(--hh-color-primary, ${UI_COLORS.primary})`
}));
</script>

<style scoped>
.hh-spinner-wrap {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-family: var(--hh-font-family);
}

.hh-spinner {
    display: inline-block;
    flex-shrink: 0;
    box-sizing: border-box;
    border-style: solid;
    border-width: 2px;
    border-radius: 50%;
    border-color: color-mix(in srgb, var(--hh-spinner-color) 22%, transparent);
    border-top-color: var(--hh-spinner-color);
    animation: hh-spin 0.8s linear infinite;
}

.hh-spinner__label {
    font-size: inherit;
    color: inherit;
    line-height: 1.4;
}

@keyframes hh-spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
