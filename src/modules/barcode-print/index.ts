import { schdulingService } from '../../services/SchdulingService';
import { BarcodePrintHost } from '../../host/barcodePrint';
import { showToast } from '../../ui';
import type { IEnhanceModule, ModuleContext } from '../../kernel/module.types';
import { processingProgressStore } from './store';
import { barcodeResultStore } from './resultStore';
import BarcodePrintViews from './view/BarcodePrintViews.vue';

/**
 * @class BarcodePrintEnhance
 * @description 条码打印增强模块。监听条码读取配置接口，在打印页的 filter-left 筛选区内注入
 * 排产单号查询控件（隐藏宿主原有名称输入区但保留 DOM，原查询逻辑仍依赖其值），检索构件条码后
 * 自动回填文本域、级联选中所属项目并触发查询，随后弹出可拖拽的构件清单悬浮框供核对。
 * 另在筛选区注入「查看加工进度」按钮，点击后弹窗分页展示加工进度主表数据。
 * 页面控件构建与交互经 ModuleContext.dom 委托 DomMaster，本类仅保留查询流程编排与级联时序。
 * 打印页表格滚动临时修复样式已迁出至独立插件 temp-fixes（宿主修复后可整体下线）。
 */
class BarcodePrintEnhance implements IEnhanceModule {
    public readonly id = 'barcode-print';
    public readonly title = '条码打印联动增强';
    public readonly description = '在条码打印页通过排产单号快捷查询构件条码，并自动级联选中所属项目执行查询，展示可核对构件清单与加工进度。';
    public readonly defaultEnabled = true;
    public readonly settingsKey = 'enableBarcodePrintEnhance';
    public readonly component = BarcodePrintViews;

    public readonly interceptors = [{
        id: 'INTERCEPTOR_BARCODE_PRINT',
        urlMatcher: '/PRO/PrintTemplate/GetPageSettingBarcodeRead',
        onResponse: () => {
            this.injectDomInteraction();
        }
    }];

    private ctx!: ModuleContext;
    /** 被隐藏的宿主原表单项（destroy 时恢复） */
    private hiddenFormItems: HTMLElement[] = [];

    public init(ctx: ModuleContext): void {
        this.ctx = ctx;
    }

    /**
     * @method destroy
     * @description 模块卸载：销毁遗留悬浮面板，恢复被隐藏的宿主原表单项显示，移除注入的控件组。
     */
    public destroy(): void {
        barcodeResultStore.reset();
        processingProgressStore.reset();

        this.hiddenFormItems.forEach(el => { el.style.display = ''; });
        this.hiddenFormItems = [];

        this.ctx.dom.querySelectorAll<HTMLElement>(`.${BarcodePrintHost.WRAPPER_CLASS}`)
            .forEach(el => el.remove());
    }

    /**
     * @method injectDomInteraction
     * @description 在条码打印页 filter-left 内注入「排产单号 + 查询按钮」控件组（幂等）：
     * 隐藏宿主原有名称输入区（保留 DOM 供原查询链路取值与模拟点击），
     * 点击后调用排产服务获取构件条码回填文本域，级联选中所属项目并触发查询，
     * 最后弹出可拖拽的构件清单悬浮框。
     */
    private injectDomInteraction(): void {
        BarcodePrintHost.getFilterLeft()
            .then((filterLeft) => {
                // 幂等：直接子节点已存在本模块控件组则跳过
                if (filterLeft.querySelector(`:scope > .${BarcodePrintHost.WRAPPER_CLASS}`)) return;

                // 清理旧版残留控件组（宿主页面快照或旧版本脚本遗留），保证唯一注入
                filterLeft.querySelectorAll(`.${BarcodePrintHost.WRAPPER_CLASS}`)
                    .forEach(el => el.remove());

                // 隐藏宿主原有表单项（label + textarea），仅视觉隐藏，DOM 保留
                filterLeft.querySelectorAll<HTMLElement>(BarcodePrintHost.FILTER_LEFT_FORM_ITEM_SELECTOR)
                    .forEach(el => {
                        el.style.display = 'none';
                        this.hiddenFormItems.push(el);
                    });

                const textarea = filterLeft.querySelector<HTMLTextAreaElement>(BarcodePrintHost.TEXTAREA_SELECTOR);

                // 宿主 el-input 风格输入框（外层容器复用宿主类，保证 focus 态等样式一致）
                const inputWrapper = this.ctx.dom.createElement('div', {
                    className: 'el-input el-input--mini',
                    styles: {
                        width: '180px'
                    }
                });
                const input = this.ctx.dom.createElement('input', {
                    attributes: {
                        type: 'text',
                        placeholder: '请输入排产单号...',
                        class: 'el-input__inner'
                    },
                    styles: {
                        height: '28px'
                    }
                });
                inputWrapper.appendChild(input);

                // 宿主 el-button 风格按钮
                const btn = this.ctx.dom.createElement('button', {
                    text: '查询所属构件',
                    attributes: {
                        type: 'button',
                        class: 'el-button el-button--primary el-button--mini'
                    },
                    styles: {
                        padding: '0 15px',
                        height: '28px',
                        lineHeight: '26px',
                        whiteSpace: 'nowrap',
                        cursor: 'pointer'
                    }
                });

                const wrapper = this.ctx.dom.createElement('div', {
                    className: BarcodePrintHost.WRAPPER_CLASS,
                    styles: {
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                        padding: '4px 0',
                        boxSizing: 'border-box',
                        flexShrink: '0'
                    }
                });

                const controlRow = this.ctx.dom.createElement('div', {
                    className: BarcodePrintHost.CONTROL_ROW_CLASS,
                    styles: {
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }
                });

                btn.onclick = async (e) => {
                    e.preventDefault();
                    const code = input.value.trim();
                    if (!code) {
                        showToast('排产单号不允许为空', false);
                        return;
                    }

                    try {
                        btn.textContent = '读取中...';
                        btn.classList.add('is-disabled');

                        const result = await schdulingService.getCompCodesBySchdulingCode(code);
                        const { compCodes, projectName } = result;

                        if (!compCodes || compCodes.length === 0) {
                            showToast('未查找到对应的构件矩阵数据', false);
                        } else {
                            if (textarea) {
                                this.ctx.dom.setValueAndNotify(textarea, compCodes.join('\n'));
                            }

                            showToast(`检索完毕，共装载 ${compCodes.length} 项构件条码，正在自动校验联动环境...`, true);

                            setTimeout(() => {
                                if (projectName) {
                                    const targetSpan = this.ctx.dom.findElementByText(BarcodePrintHost.PROJECT_DROPDOWN_ITEM_SELECTOR, projectName);

                                    if (targetSpan) {
                                        const parentLi = targetSpan.closest('.el-select-dropdown__item') as HTMLElement;
                                        if (parentLi) parentLi.click();
                                        else targetSpan.click();
                                    } else {
                                        console.warn(`[UI] 节点遍历阻断：未能寻址到隶属 "${projectName}" 的节点`);
                                    }
                                }

                                setTimeout(() => {
                                    // 精确匹配宿主「查询」按钮（文本 === '查询'），
                                    // 避免 includes 误命中本模块注入的「查询所属构件」按钮
                                    const searchBtn = this.findHostSearchButton();

                                    if (searchBtn) searchBtn.click();
                                    else console.warn('[UI] 联动事件异常熔断：终端 DOM 树中缺失关键“查询”交互节点');

                                    // 查询链路收尾后，以 textarea 实际内容为数据源弹出构件清单悬浮框
                                    const listContent = textarea
                                        ? textarea.value.split('\n')
                                        : compCodes;
                                    this.showResultPanel(listContent);
                                }, 300);
                            }, 200);
                        }
                    } catch (error: any) {
                        showToast(error.message || '构件关联查询异常，请校验通讯链路或单据合法性', false);
                    } finally {
                        btn.textContent = '查询所属构件';
                        btn.classList.remove('is-disabled');
                    }
                };

                // 加工进度入口：位于输入行下方，点击打开分页弹窗查看加工进度主表
                const progressBtn = this.ctx.dom.createElement('button', {
                    text: '查看加工进度',
                    className: `el-button el-button--primary el-button--mini ${BarcodePrintHost.PROGRESS_BUTTON_CLASS}`,
                    attributes: {
                        type: 'button'
                    },
                    styles: {
                        width: '100%',
                        height: '28px',
                        lineHeight: '26px',
                        padding: '0 15px',
                        whiteSpace: 'nowrap',
                        cursor: 'pointer'
                    }
                });
                progressBtn.onclick = (e) => {
                    e.preventDefault();
                    processingProgressStore.open();
                };

                controlRow.appendChild(inputWrapper);
                controlRow.appendChild(btn);
                wrapper.appendChild(controlRow);
                wrapper.appendChild(progressBtn);
                filterLeft.appendChild(wrapper);

                console.log('[UI] 增强模块逻辑探针装载完毕');
            })
            .catch(() => {
                console.warn('[UI] 探测任务超时：未能在存活周期内捕捉到合规的可挂载叶节点');
            });
    }

    /**
     * @method findHostSearchButton
     * @description 精确查找宿主页面「查询」按钮：遍历全部主按钮，取清洗后文本与 SEARCH_BUTTON_TEXT
     * 严格相等的首个节点。规避 findElementByText 的 includes 语义误命中本模块注入的按钮。
     * @returns {HTMLButtonElement | null}
     */
    private findHostSearchButton(): HTMLButtonElement | null {
        const candidates = this.ctx.dom.querySelectorAll<HTMLButtonElement>(BarcodePrintHost.SEARCH_BUTTON_SELECTOR);
        return candidates.find(btn => (btn.textContent || '').replace(/\s+/g, '') === BarcodePrintHost.SEARCH_BUTTON_TEXT) ?? null;
    }

    /**
     * @method showResultPanel
     * @description 打开可拖拽的构件清单悬浮面板：由 Vue 视图（BaseFloatingPanel）渲染，固定宽高、头部可拖拽、列表区滚动，
     * 展示 filter-left 中输入框（textarea）的构件条码清单并统计数量。
     * @param {string[]} items 构件条码清单（来自宿主输入框内容）
     */
    private showResultPanel(items: string[]): void {
        const listItems = items.filter(code => code.trim() !== '');
        barcodeResultStore.open(listItems);
    }
}

export const barcodePrintEnhance = new BarcodePrintEnhance();
