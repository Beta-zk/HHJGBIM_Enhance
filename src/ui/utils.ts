/**
 * @function toCssSize
 * @description 将数字或字符串尺寸转换为 CSS 长度值：数字自动补 px，字符串原样返回。
 * @param {string | number | undefined | null} value 原始尺寸
 * @returns {string | undefined} CSS 长度值
 */
export function toCssSize(value?: string | number | null): string | undefined {
    if (value === undefined || value === null) return undefined;
    return typeof value === 'number' ? `${value}px` : value;
}
