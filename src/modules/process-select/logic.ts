import type { IProcessOption, IProcessTeam } from '../../services/ProcessCatalogService';

/**
 * @interface ITeamOption
 * @description 报工页班组多选框的可匹配视图。
 */
export interface ITeamOption {
    /** 班组稳定键：优先使用班组 ID，缺失时退化为 name:名称 */
    key: string;
    id: string;
    name: string;
}

/**
 * @interface IResolvedProcess
 * @description 结合当前页面可用班组解析后的工序。
 */
export interface IResolvedProcess {
    process: IProcessOption;
    teamKeys: string[];
}

/**
 * @interface IManualProcessSelection
 * @description 用户主动点击工序后的临时覆盖态，仅在当前班组组合仍与该工序一致时生效。
 */
export interface IManualProcessSelection {
    name: string;
    teamKeys: string[];
}

export const PROCESS_SELECT_DEFAULT_TEXT = '选择工序';

/**
 * @function sortTeamKeys
 * @description 对班组键去重并字典序排序，作为集合签名使用。
 */
export function sortTeamKeys(keys: Iterable<string>): string[] {
    return Array.from(new Set(Array.from(keys).filter(Boolean))).sort();
}

/**
 * @function sameTeamSet
 * @description 判断两个班组集合是否完全一致（顺序无关）。
 */
export function sameTeamSet(a: Iterable<string>, b: Iterable<string>): boolean {
    const left = sortTeamKeys(a);
    const right = sortTeamKeys(b);
    if (left.length !== right.length) return false;
    return left.every((key, index) => key === right[index]);
}

/**
 * @function resolveTeamKey
 * @description 将工序配置班组映射到当前页面班组键：优先按班组 ID，ID 不可用时按名称兜底。
 * 当前页面未展示的班组返回 null，确保不会尝试勾选不存在的选项。
 */
export function resolveTeamKey(team: IProcessTeam, options: ITeamOption[]): string | null {
    if (team.id) {
        const byId = options.find(option => option.id && option.id === team.id);
        if (byId) return byId.key;
    }
    const name = (team.name || '').trim();
    if (name) {
        const byName = options.find(option => option.name === name);
        if (byName) return byName.key;
    }
    return null;
}

/**
 * @function resolveProcessTeamKeys
 * @description 解析单个工序在当前页面可实际勾选的班组键集合。
 */
export function resolveProcessTeamKeys(process: IProcessOption, options: ITeamOption[]): string[] {
    return sortTeamKeys(process.teams
        .map(team => resolveTeamKey(team, options))
        .filter((key): key is string => !!key));
}

/**
 * @function resolveProcesses
 * @description 批量将工序关联班组映射到当前页面可用班组键。
 */
export function resolveProcesses(processes: IProcessOption[], options: ITeamOption[]): IResolvedProcess[] {
    return processes.map(process => ({
        process,
        teamKeys: resolveProcessTeamKeys(process, options)
    }));
}

/**
 * @function compareProcessName
 * @description 工序名称升序比较（中文按拼音语序）。
 */
export function compareProcessName(a: string, b: string): number {
    return a.localeCompare(b, 'zh-CN');
}

/**
 * @function matchProcessName
 * @description 按当前勾选的班组集合匹配已启用工序：
 * 未匹配返回空串；匹配一个返回该名称；匹配多个返回名称升序的第一个。
 */
export function matchProcessName(selectedKeys: Iterable<string>, resolvedProcesses: IResolvedProcess[]): string {
    const selected = sortTeamKeys(selectedKeys);
    if (selected.length === 0) return '';

    const matched = resolvedProcesses.filter(item =>
        item.teamKeys.length > 0 && sameTeamSet(selected, item.teamKeys)
    );
    if (matched.length === 0) return '';

    matched.sort((a, b) => compareProcessName(a.process.name, b.process.name));
    return matched[0].process.name;
}

/**
 * @function resolveButtonText
 * @description 计算「选择工序」按钮文案：
 * 主动点击的工序且当前班组组合未变化时显示点击工序名称；否则按匹配规则计算；未匹配回退默认文案。
 */
export function resolveButtonText(
    selectedKeys: Iterable<string>,
    resolvedProcesses: IResolvedProcess[],
    manualSelection: IManualProcessSelection | null
): string {
    const selected = sortTeamKeys(selectedKeys);
    if (manualSelection && manualSelection.teamKeys.length > 0 && sameTeamSet(selected, manualSelection.teamKeys)) {
        return manualSelection.name;
    }
    return matchProcessName(selected, resolvedProcesses) || PROCESS_SELECT_DEFAULT_TEXT;
}
