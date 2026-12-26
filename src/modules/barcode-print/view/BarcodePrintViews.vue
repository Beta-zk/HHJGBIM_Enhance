<template>
  <ProcessingProgressModal />
  <BarcodeResultPanel />
</template>

<script setup lang="ts">
/**
 * @component BarcodePrintViews
 * @description 条码打印模块 Vue 视图入口：组合加工进度弹窗与构件清单悬浮面板，
 * 由内核 App 动态装配一次，两个子视图各自通过模块私有 store 控制显隐。
 */
import ProcessingProgressModal from './ProcessingProgressModal.vue';
import BarcodeResultPanel from './BarcodeResultPanel.vue';
</script>
