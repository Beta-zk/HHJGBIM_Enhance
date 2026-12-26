import type { ToastType } from './types';

/**
 * @constant Z_INDEX
 * @description 全局层级令牌。取值保持合法 32 位整数区间（<= 2147483647），
 * 避免旧实现中 2147483648 被浏览器钳制导致层级失效。
 * 约定：宿主 Element UI 弹层（约 2000+） < 悬浮面板 < 增强 Shell 面板 < 业务弹窗 < 嵌套弹窗 < 设置中心 < Toast。
 */
export const Z_INDEX = {
    /** 可拖拽悬浮面板（如构件清单） */
    floating: 999999,
    /** 全局增强面板 Shell */
    panel: 2147483000,
    /** 业务弹窗 */
    modal: 2147483300,
    /** 嵌套业务弹窗 */
    nestedModal: 2147483400,
    /** 偏好设置中心 */
    settings: 2147483500,
    /** 全局消息提示 */
    toast: 2147483647
} as const;

/**
 * @constant UI_COLORS
 * @description 命令式 DOM 场景（挂载到 body 的 Toast 等）使用的颜色令牌镜像。
 * 声明式组件优先使用 theme.css 中的 CSS 变量，本对象保证脱离 #hhjgbim-vue-root 作用域时仍可统一取值。
 */
export const UI_COLORS = {
    background: '#ffffff',
    text: '#1e293b',
    textSecondary: '#475569',
    border: '#e2e8f0',
    primary: '#409eff',
    success: '#16a34a',
    warning: '#d97706',
    danger: '#dc2626',
    info: '#409eff'
} as const;

/**
 * @constant TOAST_ICON_COLORS
 * @description 各消息类型默认图标颜色映射。
 */
export const TOAST_ICON_COLORS: Record<ToastType, string> = {
    success: UI_COLORS.success,
    error: UI_COLORS.danger,
    warning: UI_COLORS.warning,
    info: UI_COLORS.info
};

/**
 * @constant UI_TOAST
 * @description Toast 默认视觉与时长令牌，调用方可通过 ToastOptions 单次覆盖。
 */
export const UI_TOAST = {
    duration: 3000,
    radius: '10px',
    shadow: '0 12px 32px rgba(15, 23, 42, 0.16), 0 2px 8px rgba(15, 23, 42, 0.08)',
    padding: '10px 16px',
    fontSize: '14px'
} as const;

/**
 * @constant UI_DURATION
 * @description 交互动效时长令牌（毫秒），与 theme.css 中 --hh-duration-* 保持一致。
 */
export const UI_DURATION = {
    fast: 120,
    normal: 180,
    slow: 280
} as const;
