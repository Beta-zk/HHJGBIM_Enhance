import { domMaster } from '../core/DomMaster';

/** 报工页类型：1 构件报工新 / 2 零件报工新 */
export type ReportProcessPageType = 1 | 2;

/**
 * @interface IReportTeamOption
 * @description 报工页「班组」多选框的宿主 DOM 映射。
 */
export interface IReportTeamOption {
    key: string;
    id: string;
    name: string;
    input: HTMLInputElement;
    label: HTMLElement;
}

export interface IApplyTeamResult {
    toggled: number;
    applied: boolean;
}

/** 构件报工新路由片段 */
const COM_ROUTE_PATTERN = /\/pro\/com_production_new(?:[/?#]|$)/i;
/** 零件报工新路由片段 */
const PART_ROUTE_PATTERN = /\/pro\/part_report_new(?:[/?#]|$)/i;
/** 左侧筛选面板内的班组区块 */
const TEAM_SECTION_SELECTOR = '.team-section';
/** 班组区块展开/收起按钮 */
const TEAM_HEADING_TOGGLE_SELECTOR = '.team-heading .filter-heading';
/** 班组多选框组 */
const TEAM_CHECKBOXES_SELECTOR = '.team-checkboxes';
/** 单个班组 el-checkbox 根节点 */
const TEAM_CHECKBOX_SELECTOR = '.team-checkboxes .el-checkbox';
/** el-checkbox 内部原生 input */
const TEAM_CHECKBOX_INPUT_SELECTOR = 'input[type="checkbox"]';
/** 班组区块内操作按钮（应用 / 更多） */
const TEAM_ACTION_BUTTON_SELECTOR = '.team-heading .team-actions .el-button';
/** 应用按钮精确文案 */
const TEAM_APPLY_TEXT = '应用';
/** 等待班组多选框渲染的最长时间 */
const TEAM_OPTIONS_WAIT_MS = 3000;

/**
 * @function getPageType
 * @description 根据当前 URL 判定报工页类型；非目标页面返回 null。
 */
function getPageType(url: string = window.location.href): ReportProcessPageType | null {
    if (COM_ROUTE_PATTERN.test(url)) return 1;
    if (PART_ROUTE_PATTERN.test(url)) return 2;
    return null;
}

/**
 * @function findTeamSection
 * @description 定位左侧筛选面板中的班组区块。
 */
function findTeamSection(): HTMLElement | null {
    return document.querySelector<HTMLElement>('.cs-left .team-section')
        || document.querySelector<HTMLElement>(TEAM_SECTION_SELECTOR);
}

/**
 * @function readTeamOptions
 * @description 读取当前页面渲染出的班组多选框；返回稳定 key（优先班组 ID，ID 重复/缺失时按名称兜底）。
 */
function readTeamOptions(section: HTMLElement): IReportTeamOption[] {
    const labels = domMaster.querySelectorAll<HTMLElement>(TEAM_CHECKBOX_SELECTOR, section);
    const rawOptions: Array<Omit<IReportTeamOption, 'key'>> = [];

    labels.forEach(label => {
        const input = label.querySelector<HTMLInputElement>(TEAM_CHECKBOX_INPUT_SELECTOR);
        if (!input) return;
        const labelText = label.querySelector<HTMLElement>('.el-checkbox__label');
        const name = (labelText?.textContent || label.textContent || '').replace(/\s+/g, ' ').trim();
        const id = (input.value || '').trim();
        if (!id && !name) return;
        rawOptions.push({ id, name, input, label });
    });

    const idCounts = new Map<string, number>();
    rawOptions.forEach(option => {
        if (option.id) idCounts.set(option.id, (idCounts.get(option.id) || 0) + 1);
    });
    // 原生 input.value 缺失时会退化为 "on" 导致所有项同值；此时统一按名称匹配
    const hasDuplicateId = rawOptions.some(option => option.id && (idCounts.get(option.id) || 0) > 1);

    return rawOptions.map(option => {
        const id = hasDuplicateId ? '' : option.id;
        const key = id || `name:${option.name}`;
        return { ...option, id, key };
    });
}

/**
 * @function readSelectedTeamKeys
 * @description 读取当前已勾选班组的 key 集合。
 */
function readSelectedTeamKeys(section: HTMLElement): Set<string> {
    const selected = new Set<string>();
    readTeamOptions(section).forEach(option => {
        if (option.input.checked) selected.add(option.key);
    });
    return selected;
}

/**
 * @function ensureTeamPanelExpanded
 * @description 若班组多选框组处于收起状态，则展开以便用户看到自动勾选结果。
 */
function ensureTeamPanelExpanded(section: HTMLElement): void {
    const toggle = section.querySelector<HTMLElement>(TEAM_HEADING_TOGGLE_SELECTOR);
    const group = section.querySelector<HTMLElement>(TEAM_CHECKBOXES_SELECTOR);
    if (!toggle) return;
    const collapsed = toggle.getAttribute('aria-expanded') === 'false'
        || (!!group && group.style.display === 'none');
    if (collapsed) toggle.click();
}

/**
 * @function findApplyButton
 * @description 在班组操作区定位文案精确为「应用」的按钮。
 */
function findApplyButton(section: HTMLElement): HTMLButtonElement | null {
    const buttons = domMaster.querySelectorAll<HTMLButtonElement>(TEAM_ACTION_BUTTON_SELECTOR, section);
    return buttons.find(button => (button.textContent || '').replace(/\s+/g, '') === TEAM_APPLY_TEXT) || null;
}

/**
 * @function isButtonEnabled
 * @description 统一判断 el-button 是否可点击。
 */
function isButtonEnabled(button: HTMLButtonElement | null): boolean {
    if (!button) return false;
    return !button.disabled
        && !button.classList.contains('is-disabled')
        && button.getAttribute('aria-disabled') !== 'true';
}

function delay(ms: number): Promise<void> {
    return new Promise(resolve => window.setTimeout(resolve, ms));
}

/**
 * @function waitForCheckboxRender
 * @description 等待 Element UI 完成单次勾选后的 Vue 重渲染（label 的 is-checked 与原生 checked 一致）。
 * Element UI 复选框组以父组件传入的 value 数组为数据源，若在同一事件循环内连续点击多个 input，
 * 后一次点击会基于尚未更新的旧数组计算，导致只有最后一次勾选写入模型、其余控件视觉状态丢失。
 * 因此每次勾选后必须等待本轮渲染完成，再进行下一项。
 */
async function waitForCheckboxRender(option: IReportTeamOption): Promise<void> {
    const deadline = Date.now() + 300;
    while (Date.now() < deadline) {
        await delay(5);
        if (option.label.classList.contains('is-checked') === option.input.checked) return;
    }
}

/**
 * @function waitForTeamOptions
 * @description 等待宿主异步拉取班组选项并完成渲染；超时返回空数组。
 */
async function waitForTeamOptions(section: HTMLElement, timeoutMs: number = TEAM_OPTIONS_WAIT_MS): Promise<IReportTeamOption[]> {
    const deadline = Date.now() + timeoutMs;
    while (true) {
        const options = readTeamOptions(section);
        if (options.length > 0) return options;
        if (Date.now() >= deadline) return [];
        await delay(50);
    }
}

/**
 * @function applyTeamSelection
 * @description 将班组多选框同步为目标勾选状态，并在存在待应用变更时自动点击宿主「应用」按钮。
 * 勾选通过原生 input.click() 触发 Vue/Element 的 change 链路，确保 selectedTeamIds 与持久化状态同步。
 */
async function applyTeamSelection(section: HTMLElement, targetKeys: Iterable<string>): Promise<IApplyTeamResult> {
    const target = new Set(targetKeys);
    ensureTeamPanelExpanded(section);

    let toggled = 0;
    const options = readTeamOptions(section);
    for (const option of options) {
        const shouldCheck = target.has(option.key);
        if (option.input.checked === shouldCheck) continue;
        if (option.input.disabled || option.label.classList.contains('is-disabled')) continue;
        option.input.click();
        toggled++;
        await waitForCheckboxRender(option);
    }

    if (toggled > 0) {
        await delay(30);
        const deadline = Date.now() + 800;
        while (Date.now() < deadline) {
            const button = findApplyButton(section);
            if (isButtonEnabled(button)) break;
            await delay(30);
        }
    }

    const applyButton = findApplyButton(section);
    let applied = false;
    if (isButtonEnabled(applyButton)) {
        applyButton!.click();
        applied = true;
    }

    return { toggled, applied };
}

/**
 * @const ReportTeamPanelHost
 * @description 构件报工新 / 零件报工新页面左侧班组筛选面板的宿主契约。
 * 页面源码来自生产子应用静态 chunk（commonnew.js），选择器随宿主升级时需同步核对。
 */
export const ReportTeamPanelHost = {
    COM_ROUTE_PATTERN,
    PART_ROUTE_PATTERN,
    TEAM_SECTION_SELECTOR,
    TEAM_HEADING_TOGGLE_SELECTOR,
    TEAM_CHECKBOXES_SELECTOR,
    TEAM_CHECKBOX_SELECTOR,
    TEAM_CHECKBOX_INPUT_SELECTOR,
    TEAM_ACTION_BUTTON_SELECTOR,
    TEAM_APPLY_TEXT,
    TEAM_OPTIONS_WAIT_MS,
    PROCESS_BUTTON_CLASS: 'hhjg-process-select-btn',
    PROCESS_BUTTON_TEXT: '选择工序',
    getPageType,
    findTeamSection,
    readTeamOptions,
    readSelectedTeamKeys,
    ensureTeamPanelExpanded,
    findApplyButton,
    isButtonEnabled,
    waitForTeamOptions,
    applyTeamSelection
};
