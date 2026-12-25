import { showToast } from '../../utils/helpers';
import {
    ReportTeamPanelHost,
    type ReportProcessPageType
} from '../../host/reportTeamPanel';
import type { IProcessOption, ProcessPageType } from '../../services/ProcessCatalogService';
import type { IEnhanceModule, ModuleContext } from '../../kernel/module.types';
import {
    PROCESS_SELECT_DEFAULT_TEXT,
    resolveButtonText,
    resolveProcesses,
    sameTeamSet,
    sortTeamKeys,
    type IManualProcessSelection
} from './logic';
import { processSelectStore } from './store';
import ProcessSelectModal from './view/ProcessSelectModal.vue';

const PROCESS_SELECT_ROUTES = ['/pro/com_production_new', '/pro/part_report_new'];

/**
 * @class ProcessSelectEnhance
 * @description 报工工序快捷选择模块。在「构件报工新」「零件报工新」左侧班组筛选区内注入「选择工序」按钮：
 * 点击后弹出当前页面已启用工序小窗，选择工序后自动勾选对应班组并应用；
 * 按钮文案始终随当前班组组合匹配结果变化（无匹配显示「选择工序」，多匹配取名称升序首个），
 * 用户主动点击工序时在班组组合保持一致期间固定显示所点击工序名称。
 * 工序目录由 ProcessCatalogService 缓存 1 天，缓存命中不重复请求。
 */
class ProcessSelectEnhance implements IEnhanceModule {
    public readonly id = 'process-select';
    public readonly title = '报工工序快捷选择';
    public readonly description = '在构件报工新与零件报工新页面按已启用工序一键勾选对应班组，按钮实时显示当前班组组合匹配的工序；工序信息本地缓存 1 天。';
    public readonly defaultEnabled = true;
    public readonly settingsKey = 'enableProcessQuickSelect';
    public readonly component = ProcessSelectModal;
    public readonly routes = { match: PROCESS_SELECT_ROUTES };

    private ctx!: ModuleContext;
    private pageType: ProcessPageType | null = null;
    private section: HTMLElement | null = null;
    private button: HTMLButtonElement | null = null;
    private bodyObserver: (() => void) | null = null;
    private sectionObserver: MutationObserver | null = null;
    private unsubscribeRoute: (() => void) | null = null;
    private syncTimer: number | null = null;
    private manualSelection: IManualProcessSelection | null = null;
    private applying = false;

    public init(ctx: ModuleContext): void {
        this.ctx = ctx;
        processSelectStore.setSelectHandler((process) => {
            void this.applySelectedProcess(process);
        });
        processSelectStore.setCatalogChangeHandler(() => {
            this.syncButtonText();
        });
        document.addEventListener('change', this.handleDocumentTeamChange, true);
        this.unsubscribeRoute = ctx.dom.onRouteChange(() => this.syncPage());
        this.syncPage();
    }

    public destroy(): void {
        document.removeEventListener('change', this.handleDocumentTeamChange, true);
        this.unsubscribeRoute?.();
        this.unsubscribeRoute = null;
        this.teardownPage();
        processSelectStore.reset();
    }

    /**
     * @method syncPage
     * @description 路由变化时校准当前页面类型：仅目标报工页注入按钮并预取（或命中缓存）工序目录，
     * 离开目标页时撤销监听与注入控件。
     */
    private syncPage(): void {
        const nextType = ReportTeamPanelHost.getPageType(window.location.href) as ReportProcessPageType | null;
        if (!nextType) {
            this.teardownPage();
            processSelectStore.close();
            return;
        }

        if (nextType !== this.pageType) {
            this.teardownPage();
            processSelectStore.close();
            this.pageType = nextType;
            void processSelectStore.load(nextType);
        }

        if (!this.bodyObserver) {
            this.startBodyObserver();
        }
        this.ensureInjected();
        this.syncButtonText();
    }

    private startBodyObserver(): void {
        if (this.bodyObserver) return;
        this.bodyObserver = this.ctx.dom.observeDom(() => {
            if (!this.pageType) return;
            const section = ReportTeamPanelHost.findTeamSection();
            if (!section) return;
            if (section !== this.section || !this.button || !this.button.isConnected) {
                this.ensureInjected();
                this.scheduleSync();
            }
        }, { childList: true, subtree: true });
    }

    private observeSection(section: HTMLElement): void {
        this.detachSectionObserver();
        this.sectionObserver = new MutationObserver(() => {
            if (this.applying) return;
            this.scheduleSync();
        });
        this.sectionObserver.observe(section, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class']
        });
    }

    private detachSectionObserver(): void {
        this.sectionObserver?.disconnect();
        this.sectionObserver = null;
    }

    /**
     * @method ensureInjected
     * @description 幂等注入「选择工序」按钮至班组区块首位（即搜索区与班组标题之间的红框位置），
     * 并在班组区块被宿主重新渲染时迁移观察器。
     */
    private ensureInjected(): void {
        if (!this.pageType || !this.ctx) return;
        const section = ReportTeamPanelHost.findTeamSection();
        if (!section) return;

        if (section !== this.section) {
            this.section = section;
            this.manualSelection = null;
            this.observeSection(section);
        }

        const existing = section.querySelector<HTMLButtonElement>(`:scope > .${ReportTeamPanelHost.PROCESS_BUTTON_CLASS}`);
        if (existing) {
            this.button = existing;
        } else {
            const button = this.ctx.dom.createElement('button', {
                className: `el-button el-button--primary el-button--mini ${ReportTeamPanelHost.PROCESS_BUTTON_CLASS}`,
                text: PROCESS_SELECT_DEFAULT_TEXT,
                title: PROCESS_SELECT_DEFAULT_TEXT,
                attributes: {
                    type: 'button',
                    'aria-label': PROCESS_SELECT_DEFAULT_TEXT
                },
                styles: {
                    display: 'block',
                    width: '100%',
                    height: '28px',
                    lineHeight: '26px',
                    padding: '0 8px',
                    margin: '0 0 8px 0',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                }
            });
            button.addEventListener('click', this.handleButtonClick);
            section.insertBefore(button, section.firstChild);
            this.button = button;
        }

        if (!this.sectionObserver) {
            this.observeSection(section);
        }
        this.syncButtonText();
    }

    private readonly handleButtonClick = (event: MouseEvent): void => {
        event.preventDefault();
        if (!this.pageType) return;
        processSelectStore.open(this.pageType);
    };

    private scheduleSync(): void {
        if (!this.pageType) return;
        if (this.syncTimer !== null) return;
        this.syncTimer = window.setTimeout(() => {
            this.syncTimer = null;
            this.syncButtonText();
        }, 40);
    }

    private readonly handleDocumentTeamChange = (event: Event): void => {
        if (!this.pageType || this.applying) return;
        const target = event.target as HTMLElement | null;
        if (target && typeof target.closest === 'function' && target.closest(ReportTeamPanelHost.TEAM_CHECKBOXES_SELECTOR)) {
            this.scheduleSync();
        }
    };

    /**
     * @method syncButtonText
     * @description 读取当前班组勾选组合，计算并写回按钮文案。
     * 主动点击工序的覆盖态在班组组合发生变化后自动解除，回到匹配规则。
     */
    private syncButtonText(): void {
        if (!this.pageType) return;
        const section = this.section || ReportTeamPanelHost.findTeamSection();
        if (!section) return;
        if (!this.button || !this.button.isConnected) {
            this.ensureInjected();
            if (!this.button) return;
        }

        const options = ReportTeamPanelHost.readTeamOptions(section);
        const selected = ReportTeamPanelHost.readSelectedTeamKeys(section);
        const processes = processSelectStore.loadedPageType === this.pageType
            ? processSelectStore.processes
            : [];
        const resolved = resolveProcesses(processes, options);

        if (this.manualSelection && !sameTeamSet(selected, this.manualSelection.teamKeys)) {
            this.manualSelection = null;
        }

        const text = resolveButtonText(selected, resolved, this.manualSelection);
        this.setButtonText(text);
    }

    private setButtonText(text: string): void {
        const button = this.button;
        if (!button) return;
        if (button.textContent !== text) {
            button.textContent = text;
        }
        const title = text === PROCESS_SELECT_DEFAULT_TEXT ? PROCESS_SELECT_DEFAULT_TEXT : `当前工序：${text}`;
        if (button.title !== title) button.title = title;
        if (button.getAttribute('aria-label') !== text) {
            button.setAttribute('aria-label', text);
        }
    }

    /**
     * @method applySelectedProcess
     * @description 用户点击工序后的联动入口：等待班组选项就绪，记录主动点击覆盖态，
     * 自动勾选该工序关联且当前页面存在的班组，并触发宿主「应用」。
     */
    private async applySelectedProcess(process: IProcessOption): Promise<void> {
        if (!this.pageType) return;
        const section = this.section || ReportTeamPanelHost.findTeamSection();
        if (!section) {
            showToast('未找到班组筛选面板，请稍后重试', false);
            return;
        }

        const options = await ReportTeamPanelHost.waitForTeamOptions(section);
        if (!options.length) {
            showToast('班组选项尚未加载，请稍后重试', false);
            this.syncButtonText();
            return;
        }

        const resolved = resolveProcesses([process], options)[0];
        const teamKeys = resolved ? resolved.teamKeys : [];
        if (!teamKeys.length) {
            showToast('该工序在当前页面没有可用的班组', false);
            this.syncButtonText();
            return;
        }

        this.manualSelection = {
            name: process.name,
            teamKeys: sortTeamKeys(teamKeys)
        };
        this.applying = true;
        this.setButtonText(process.name);

        try {
            await ReportTeamPanelHost.applyTeamSelection(section, teamKeys);
        } catch (error: any) {
            console.warn('[UI] 工序班组自动勾选失败：', error);
            showToast('班组自动勾选未完成，请手动检查', false);
        } finally {
            this.applying = false;
            this.syncButtonText();
        }
    }

    private teardownPage(): void {
        this.detachSectionObserver();
        this.bodyObserver?.();
        this.bodyObserver = null;
        if (this.syncTimer !== null) {
            window.clearTimeout(this.syncTimer);
            this.syncTimer = null;
        }
        this.button?.remove();
        this.button = null;
        this.section = null;
        this.manualSelection = null;
        this.pageType = null;
    }
}

export const processSelectEnhance = new ProcessSelectEnhance();
