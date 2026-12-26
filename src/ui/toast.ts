import type { ToastOptions, ToastType } from './types';
import { TOAST_ICON_COLORS, UI_COLORS, UI_TOAST, Z_INDEX } from './tokens';

const TOAST_ICONS: Record<ToastType, string> = {
    success: `<svg viewBox="0 0 512 512" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"><path d="M448 256c0-106-86-192-192-192S64 150 64 256s86 192 192 192s192-86 192-192z"></path><path d="M352 176L217.6 336L160 272"></path></svg>`,
    error: `<svg viewBox="0 0 512 512" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"><path d="M448 256c0-106-86-192-192-192S64 150 64 256s86 192 192 192s192-86 192-192z"></path><path d="M320 320L192 192"></path><path d="M192 320l128-128"></path></svg>`,
    warning: `<svg viewBox="0 0 512 512" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"><path d="M448 256c0-106-86-192-192-192S64 150 64 256s86 192 192 192s192-86 192-192z"></path><path d="M250 160l6 144h-20l6-144h8z"></path><path d="M256 360a16 16 0 1 0 0-32a16 16 0 0 0 0 32z" fill="currentColor"></path></svg>`,
    info: `<svg viewBox="0 0 512 512" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"><path d="M448 256c0-106-86-192-192-192S64 150 64 256s86 192 192 192s192-86 192-192z"></path><path d="M260 220v140"></path><path d="M240 220h20"></path><path d="M256 160a16 16 0 1 0 0-32a16 16 0 0 0 0 32z" fill="currentColor"></path></svg>`
};

/**
 * @function resolveToastOptions
 * @description 将 showToast 第三参数归一化为完整配置：兼容旧版 duration 数字写法，
 * 同时支持传入 ToastOptions 单次覆盖颜色、层级、位置等令牌。
 */
function resolveToastOptions(durationOrOptions: number | ToastOptions): Required<Pick<ToastOptions, 'duration' | 'zIndex' | 'top' | 'background' | 'color' | 'shadow' | 'radius' | 'fontSize' | 'padding'>> & { iconColor?: string } {
    const options: ToastOptions = typeof durationOrOptions === 'number'
        ? { duration: durationOrOptions }
        : durationOrOptions;

    return {
        duration: options.duration ?? UI_TOAST.duration,
        zIndex: options.zIndex ?? Z_INDEX.toast,
        top: options.top ?? '15%',
        background: options.background ?? UI_COLORS.background,
        color: options.color ?? UI_COLORS.text,
        iconColor: options.iconColor,
        shadow: options.shadow ?? UI_TOAST.shadow,
        radius: options.radius ?? UI_TOAST.radius,
        fontSize: options.fontSize ?? UI_TOAST.fontSize,
        padding: options.padding ?? UI_TOAST.padding
    };
}

/**
 * @function showToast
 * @description 全局消息提示器（命令式 DOM 实现，挂载于 document.body，不依赖 Vue 上下文）。
 * 保持原签名兼容：showToast(msg, typeOrStatus, duration)；第三参数亦支持 ToastOptions 覆盖样式令牌。
 * @param {string} msg 提示内容
 * @param {boolean | ToastType} [typeOrStatus=true] true=success，false=error，或显式类型
 * @param {number | ToastOptions} [durationOrOptions=3000] 显示时长(ms) 或配置项
 * @returns {void}
 */
export function showToast(
    msg: string,
    typeOrStatus: boolean | ToastType = true,
    durationOrOptions: number | ToastOptions = UI_TOAST.duration
): void {
    const type: ToastType = typeof typeOrStatus === 'boolean'
        ? (typeOrStatus ? 'success' : 'error')
        : typeOrStatus;

    const options = resolveToastOptions(durationOrOptions);
    const iconColor = options.iconColor ?? TOAST_ICON_COLORS[type];
    const toast = document.createElement('div');

    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    toast.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');
    toast.style.cssText = `
        position: fixed;
        top: ${options.top};
        left: 50%;
        display: inline-flex;
        align-items: center;
        box-sizing: border-box;
        max-width: min(520px, 86vw);
        padding: ${options.padding};
        background-color: ${options.background};
        color: ${options.color};
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        font-size: ${options.fontSize};
        line-height: 1.5;
        border: 1px solid ${UI_COLORS.border};
        border-radius: ${options.radius};
        box-shadow: ${options.shadow};
        z-index: ${options.zIndex};
        pointer-events: none;
        user-select: none;
        opacity: 0;
        transform: translate(-50%, -100%);
        transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    `;

    const iconSpan = document.createElement('span');
    iconSpan.style.cssText = `
        display: inline-flex;
        align-items: center;
        justify-content: center;
        margin-right: 8px;
        color: ${iconColor};
        flex-shrink: 0;
    `;
    iconSpan.innerHTML = TOAST_ICONS[type];

    const textSpan = document.createElement('span');
    textSpan.style.cssText = 'display: inline-block; word-break: break-word;';
    textSpan.textContent = msg;

    toast.appendChild(iconSpan);
    toast.appendChild(textSpan);

    const attemptAppend = () => {
        if (!document.body) {
            setTimeout(attemptAppend, 50);
            return;
        }

        document.body.appendChild(toast);
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                toast.style.opacity = '1';
                toast.style.transform = 'translate(-50%, 0)';
            });
        });

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translate(-50%, -100%)';
            setTimeout(() => toast.remove(), 300);
        }, options.duration);
    };

    attemptAppend();
}
