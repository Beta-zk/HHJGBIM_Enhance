/**
 * @module UI
 * @description 公共基础 UI 组件库统一出口。
 *
 * [PUBLIC-UI-KIT] 本目录是独立展示层，只依赖 Vue 与自身令牌/类型，
 * 禁止反向 import kernel / modules / core / services / host / config。
 * 目录内导出的基础组件与令牌均为公共 API；即使未来某个组件暂时没有业务调用方，
 * 也属于预留能力而非死代码，清理前需先确认公共组件定位（详见 src/ui/README.md）。
 */
export { Z_INDEX, UI_COLORS, UI_TOAST, UI_DURATION, TOAST_ICON_COLORS } from './tokens';
export { showToast } from './toast';
export { toCssSize } from './utils';
export type {
    ComponentSize,
    ButtonVariant,
    TagTone,
    AlertTone,
    ToastType,
    ToastOptions,
    SelectOption,
    TableColumn
} from './types';

export { default as BaseButton } from './components/BaseButton.vue';
export { default as BaseModal } from './components/BaseModal.vue';
export { default as BaseInput } from './components/BaseInput.vue';
export { default as BaseSwitch } from './components/BaseSwitch.vue';
export { default as BaseSelect } from './components/BaseSelect.vue';
export { default as BaseTag } from './components/BaseTag.vue';
export { default as BaseTable } from './components/BaseTable.vue';
export { default as BasePagination } from './components/BasePagination.vue';
export { default as BaseSpinner } from './components/BaseSpinner.vue';
export { default as BaseEmpty } from './components/BaseEmpty.vue';
export { default as BaseAlert } from './components/BaseAlert.vue';
export { default as BaseCard } from './components/BaseCard.vue';
export { default as BaseProgressRing } from './components/BaseProgressRing.vue';
export { default as BaseFloatingPanel } from './components/BaseFloatingPanel.vue';
export { default as BaseSidePanel } from './components/BaseSidePanel.vue';
