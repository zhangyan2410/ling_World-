import PlayerDataManager from '../PlayerDataManager';
import PlayerResourceManager from './PlayerResource';
import TalentManager from './managers/TalentManager';
import all_game_data from "./../all_game_data";
import {SoundManager} from "../SoundManager";

const {ccclass, property} = cc._decorator;

// 页面类型枚举
enum PageType {
    Shop,
    Equipment,
    Adventure,
    Talent,
    Explore,
}

@ccclass
export default class MainUIController extends cc.Component {
    // 顶部面板组件
    @property(cc.Label)
    levelLabel: cc.Label = null;

    // 页面容器
    @property(cc.Node)
    pageContainer: cc.Node = null;

    @property([cc.Node])
    pages: cc.Node[] = [];

    // 导航栏按钮
    @property([cc.Button])
    navButtons: cc.Button[] = [];

    @property(sp.Skeleton)
    main_ani: sp.Skeleton = null;

    // @property([cc.Node])
    //navButtonIcons: cc.Node[] = [];

    // 提示系统
    @property(cc.Node)
    tipNode: cc.Node = null;

    @property(cc.Prefab)
    equipment_prefab: cc.Prefab = null;
    equipment_node:cc.Node = null;

    @property(cc.Label)
    tipLabel: cc.Label = null;

     // 预设体
    @property(cc.Prefab)
    tipPrefab: cc.Prefab = null;

    @property(cc.Prefab)
    resourceDisplayPrefab: cc.Prefab = null;  // 新增资源显示预制体引用

    @property(cc.Prefab)
    tttt: cc.Prefab = null;

    @property(cc.Node)
    begin_btn: cc.Node = null;

    private currentPage: PageType = PageType.Adventure;
    private isTransitioning: boolean = false;
    private updateTimer: number = 0;
    private readonly UPDATE_INTERVAL: number = 0.5;

    // 初始化 先去执行onLoad() 再去执行 start()
    
    onLoad() {
        console.debug('onLoad');
        
        try {
            // 其他初始化
            this.initNavigation();
            this.initTipSystem();
            
            // 添加资源显示预制体
            if (this.resourceDisplayPrefab) {
                const resourceNode = cc.instantiate(this.resourceDisplayPrefab);
                this.node.addChild(resourceNode);
            }

            // 确保PlayerResourceManager实例已创建
            PlayerResourceManager.Instance;

            // 初始化页面状态
            this.initPages();
        } catch (error) {
            console.error('初始化失败:', error);
            this.showTip('初始化失败，请重试');
        }
    }

    async start() {
        try {
            // 初始化天赋系统
            await TalentManager.initialize();
            console.log('天赋系统初始化完成');
        } catch (error) {
            console.error('天赋系统初始化失败:', error);
            this.showTip('天赋系统初始化失败，请重试');
        }

        // 初始化显示冒险页面（PageType.Adventure = 0）
        console.warn('初始化显示冒险页面');
        this.currentPage = PageType.Adventure; // 确保初始状态正确
        this.showPage(PageType.Adventure);

        //装备
        this.pages[1] = cc.instantiate(this.equipment_prefab);
        this.pages[1].parent = this.pageContainer;
        this.pages[1].x = 0;
        this.pages[1].y = 0;
        this.pages[1].active = false;
                

        if (all_game_data.Instance.navigation_str == "equipment")
        {
            all_game_data.Instance.navigation_str = "";
            this.on_click_equipment();
            
        }
        else if (all_game_data.Instance.navigation_str == "talent")
        {
            all_game_data.Instance.navigation_str = "";
            this.switchPage(3);
        }
        else if (all_game_data.Instance.navigation_str == "success")
        {
            let self = this;
            this.scheduleOnce(function(){
                let tttt = cc.instantiate(self.tttt);
                tttt.parent = self.node;
                tttt.x = 0;
                tttt.y = 0;
                tttt.active = true;
                tttt.getComponent("tttt").begin(15,280,1040);
            },1);
        }
    }

    // 每帧更新Update 后再去执行
    lateUpdate() {
    }

    OnDestroy() {
        console.debug('OnDestroy');
    }

    private initPages() {
        // 初始化所有页面状态
        this.pages.forEach((page, index) => {
            if (page) {
                console.debug(`初始化页面: ${index}`);
                page.active = false;
                page.opacity = 255;
            }
        });
    }

    private showPage(pageType: PageType) {
        // 隐藏所有页面
        this.pages.forEach((page, index) => {
            if (page) {
                page.active = index === pageType;
            }
        });
        
        // 更新导航按钮状态
        this.updateNavButtonState(pageType);
        this.currentPage = pageType;
    }

    private initNavigation() {
        // 检查 navButtons 是否存在
        if (!this.navButtons || this.navButtons.length === 0) {
            console.warn('导航按钮未设置');
            return;
        }

        // 初始化导航按钮点击事件
        this.navButtons.forEach((btn, index) => {
            // 检查按钮是否存在
            if (!btn) {
                console.warn(`第 ${index} 个导航按钮未设置`);
                return;
            }
            
            console.warn(`正在初始化第 ${index} 个导航按钮`);
            
            // 检查按钮节点是否存在
            if (!btn.node) {
                console.warn(`第 ${index} 个导航按钮节点不存在`);
                return;
            }

            btn.node.on('click', () => {
                console.debug(`按钮 ${index} 被点击`);
                if (!this.isTransitioning) {
                    this.onNavButtonClick(index);
                }
            });
        });
    }

    private initTipSystem() {
        if (this.tipNode) {
            this.tipNode.active = false;
            this.node.on(cc.Node.EventType.TOUCH_END, () => {
                if (this.tipNode.active) {
                    this.tipNode.active = false;
                }
            });
        }
    }

    private showTip(message: string, duration: number = 2) {
        if (this.tipNode && this.tipLabel) {
            this.tipLabel.string = message;
            this.tipNode.active = true;
            this.tipNode.opacity = 255;
            
            this.tipNode.stopAllActions();
            this.tipNode.runAction(
                cc.sequence(
                    cc.delayTime(duration),
                    cc.fadeOut(0.5),
                    cc.callFunc(() => {
                        this.tipNode.active = false;
                    })
                )
            );
        }
    }

    private onNavButtonClick(pageIndex: number) {
        console.warn(`onNavButtonClick: ${pageIndex}`);
        
        // 移除这个判断，因为即使是当前页面，也应该允许点击
        // if (this.currentPage === pageIndex || this.isTransitioning) {
        if (this.isTransitioning) {  // 只判断是否在转换中
            console.warn('页面正在切换中，点击无效');
            return;
        }

        SoundManager.Instance.playBtnEffect();
        // 更新按钮状态
        this.updateNavButtonState(pageIndex);
        
        // 切换页面
        this.switchPage(pageIndex);
    }

    private updateNavButtonState(activeIndex: number) {
        if (!this.navButtons) {
            console.warn('导航栏按钮未设置');
            return;
        }

        this.navButtons.forEach((btn, index) => {
            if (!btn) {
                console.warn(`第 ${index} 个导航按钮未设置`);
                return;
            }

            btn.interactable = true;
            const btnNode = btn.node;
            
            // 获取文字节点
            const label = cc.find("Background/Label",btnNode);//btnNode.getChildByName('Label');
            let bk = cc.find("Background",btnNode);
            let icon = cc.find("Background/Background",btnNode);
            
            if (index === activeIndex) {
                // 选中状态：放大并显示文字
                icon.stopAllActions();
                icon.runAction(cc.scaleTo(0.2, 1.0));  // 放大到1.2倍
                bk.getComponent("attr_color").set_attr_img(1);
                // 显示文字
                if (label) {
                    label.active = true;
                    label.opacity = 255;
                }
            } else {
                // 未选中状态：恢复正常大小并隐藏文字
                icon.stopAllActions();
                icon.runAction(cc.scaleTo(0.2, 0.8));  // 恢复原始大小
                bk.getComponent("attr_color").set_attr_img(0);
                // 隐藏文字
                if (label) {
                    label.active = false;
                    label.opacity = 0;
                }
            }
        });
    }

    private switchPage(targetPage: PageType) {
        console.warn(`switchPage: ${targetPage}`);
        if (this.isTransitioning) return;
        
        // 如果是同一个页面，不需要切换
        if (this.currentPage === targetPage) {
            console.warn('当前已是目标页面，无需切换');
            return;
        }

        this.node.zIndex=999;
        if (this.equipment_node)
        {
            this.equipment_node.active = false;
        }
        
        this.isTransitioning = true;
        const currentPageNode = this.pages[this.currentPage];
        const targetPageNode = this.pages[targetPage];

        if (currentPageNode && targetPageNode) {
            // 页面切换动画
            currentPageNode.runAction(cc.fadeOut(0.3));
            targetPageNode.opacity = 0;
            targetPageNode.active = true;
            targetPageNode.runAction(
                cc.sequence(
                    cc.fadeIn(0.3),
                    cc.callFunc(() => {
                        currentPageNode.active = false;
                        this.isTransitioning = false;
                        this.currentPage = targetPage;
                        console.warn(`页面切换完成，当前页面: ${this.currentPage}`);
                    })
                )
            );
        } else {
            console.warn('页面节点不存在，切换失败');
            this.isTransitioning = false;
        }
    }

    // 开始游戏按钮点击事件（在冒险页面中）
    public onStartGameClick() {
        cc.game.emit("enter_game");
        this.begin_btn.active = false;
        SoundManager.Instance.playBtnEffect();
        this.main_ani.setAnimation(0,"end",false);
        if (PlayerDataManager.Instance.canStartGame()) {
            if (PlayerDataManager.Instance.useEnergy(1)) {
                // cc.director.loadScene('game', (err) => {
                //     if (err) {
                //         this.showTip('加载游戏场景失败，请重试');
                //         PlayerDataManager.Instance.restoreEnergy(1);
                //         return;
                //     }
                // });
                
                // 添加过渡动画
                this.node.runAction(
                    cc.sequence(
                        //cc.fadeOut(0.5),
                        cc.delayTime(1.0),
                        cc.callFunc(() => {
                            cc.director.loadScene('game');
                        })
                    )
                );
            }
        } else {
            this.showTip('体力不足！');
        }
    }

    update(dt: number) {
        // 优化更新频率
        this.updateTimer += dt;
        if (this.updateTimer >= this.UPDATE_INTERVAL) {
            this.updateTimer = 0;
        }
    }

    on_click_equipment()
    {
        if (this.equipment_node == null)
        {
            this.equipment_node = cc.instantiate(this.equipment_prefab);
            this.equipment_node.parent = this.pageContainer;
            this.equipment_node.x = 0;
            this.equipment_node.y = 0;
        }
        this.equipment_node.active = true;
    }
}
