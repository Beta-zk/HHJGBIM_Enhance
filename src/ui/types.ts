/**
 * @module UITypes
 * @description 公共基础 UI 组件库共享类型定义。所有类型均为展示层契约，不反向依赖业务模块。
 */

/** 组件通用尺寸档位（xs 供紧凑工具按钮使用，lg 供大号表单/主操作使用） */
export type ComponentSize = 'xs' | 'sm' | 'md' | 'lg';

/** 按钮视觉语义 */
export type ButtonVariant = 'default' | 'primary' | 'ghost' | 'danger' | 'success' | 'warning';

/** 标签/状态视觉语义 */
export type TagTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

/** 提示条视觉语义 */
export type AlertTone = 'info' | 'success' | 'warning' | 'danger' | 'primary';

/** 全局消息提示类型 */
export type ToastType = 'info' | 'success' | 'warning' | 'error';

/** 下拉选项 */
export interface SelectOption {
    label: string;
    value: string | number;
    disabled?: boolean;
}

/** 表格列定义 */
export interface TableColumn {
    key: string;
    label: string;
    /** 自定义单元格插槽名（缺省使用 key），实际插槽名为 `cell-${slot}` */
    slot?: string;
    width?: string | number;
    minWidth?: string | number;
    maxWidth?: string | number;
    align?: 'left' | 'center' | 'right';
    nowrap?: boolean;
    headerClass?: string;
    cellClass?: string;
}

/** showToast 可选项（用于在单个调用点覆盖默认令牌） */
export interface ToastOptions {
    duration?: number;
    zIndex?: number;
    top?: string;
    background?: string;
    color?: string;
    iconColor?: string;
    shadow?: string;
    radius?: string;
    fontSize?: string;
    padding?: string;
}
