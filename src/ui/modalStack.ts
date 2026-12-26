/**
 * @module UIModalStack
 * @description 弹窗层级栈：为 BaseModal 提供唯一 id 生成与顶层判定，
 * 保证多个业务弹窗并存时 Esc 只关闭当前最顶层弹窗。
 */
let seed = 0;
const stack: number[] = [];

/**
 * @function createModalId
 * @description 分配自增弹窗实例 id。
 * @returns {number}
 */
export function createModalId(): number {
    return ++seed;
}

/**
 * @function pushModal
 * @description 将弹窗压入栈顶（重复压入不改变顺序）。
 * @param {number} id 弹窗实例 id
 */
export function pushModal(id: number): void {
    if (stack.includes(id)) return;
    stack.push(id);
}

/**
 * @function removeModal
 * @description 从栈中移除弹窗。
 * @param {number} id 弹窗实例 id
 */
export function removeModal(id: number): void {
    const index = stack.indexOf(id);
    if (index !== -1) stack.splice(index, 1);
}

/**
 * @function isTopModal
 * @description 判断指定弹窗是否位于当前栈顶。
 * @param {number} id 弹窗实例 id
 * @returns {boolean}
 */
export function isTopModal(id: number): boolean {
    return stack[stack.length - 1] === id;
}
