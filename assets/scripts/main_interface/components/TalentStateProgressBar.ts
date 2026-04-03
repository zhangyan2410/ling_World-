import TalentManager from "../managers/TalentManager";
import TalentState from "../../info/TalentState";

const {ccclass, property} = cc._decorator;

@ccclass
export default class TalentStateProgressBar extends cc.Component {
    @property(cc.ProgressBar)
    progressBar: cc.ProgressBar = null;
    
    @property(cc.Label)
    countLabel: cc.Label = null;
    
    @property(cc.Sprite)
    labelIcon: cc.Sprite = null;
    
    //@property(cc.Label)
    //nextStateLabel: cc.Label = null;
    
    @property(cc.Sprite)
    nextStateIcon: cc.Sprite = null;
    
    @property(cc.Prefab)
    rewardNodePrefab: cc.Prefab = null;
    
    @property(cc.Node)
    rewardContainer: cc.Node = null;
    
    private _talentManager: TalentManager = null;
    private _rewardNodes: Map<number, cc.Node> = new Map(); // 存储创建的奖励节点，键为state.ID

    onLoad() {
        this._talentManager = TalentManager.instance;
    }
    
    start() {
        // 初始更新UI
        this.updateUI();
        
        // 创建奖励节点
        this.createRewardNodes();
        
        // 监听天赋变化事件
        cc.game.on('talent_bonus_changed', this.onTalentChanged, this);
    }
    
    onDestroy() {
        cc.game.off('talent_bonus_changed', this.onTalentChanged, this);
    }
    
    private onTalentChanged() {
        this.updateUI();
        this.updateRewardNodes();
        this.checkNewUnlocks();
    }
    
    public updateUI() {
        const { currentCount, nextState, progress } = this._talentManager.getProgressAndNextState();
        
        // 更新进度条
        this.progressBar.progress = progress;
        
        // 更新当前解锁数量文本
        this.countLabel.string = `已解锁天赋: ${currentCount}`;
        
        // 更新countLabel的位置，使其跟随进度条移动
        if (this.progressBar && this.countLabel) {
            // 获取进度条的宽度
            const progressBarWidth = this.progressBar.node.width;
            
            // 计算label应该在的位置
            const progressBarStartX = -progressBarWidth / 2; // 进度条左边缘的x坐标
            const labelPositionX = progressBarStartX + (progressBarWidth * progress);
            
            // 设置label的位置
            this.countLabel.node.x = labelPositionX;
            
            // 确保label不会超出进度条范围
            const labelWidth = this.countLabel.node.width;
            const minX = progressBarStartX + labelWidth / 2;
            const maxX = progressBarStartX + progressBarWidth - labelWidth / 2;
            
            // 限制label在进度条范围内
            if (this.countLabel.node.x < minX) {
                this.countLabel.node.x = minX;
            } else if (this.countLabel.node.x > maxX) {
                this.countLabel.node.x = maxX;
            }
            
            // 更新图标位置，使其跟随label移动
            if (this.labelIcon) {
                // 确保图标可见
                this.labelIcon.node.active = true;
                
                // 将图标放在label上方
                this.labelIcon.node.x = this.countLabel.node.x;
                
                // 计算图标应该在的y位置（label上方）
                const labelHeight = this.countLabel.node.height;
                const iconHeight = this.labelIcon.node.height;
                this.labelIcon.node.y = this.countLabel.node.y + labelHeight / 2 + iconHeight / 2 + 5; // 5是额外间距
            }
        }
        
        // 更新下一个可解锁状态信息
        if (nextState) {
            //this.nextStateLabel.string = `下一阶段: ${nextState.name} (${nextState.sumvalue}个)`;
            
            // 加载状态图标
            if (nextState.icon_path && this.nextStateIcon) {
                cc.resources.load(nextState.icon_path, cc.SpriteFrame, (err, spriteFrame) => {
                    if (!err) {
                        this.nextStateIcon.spriteFrame = spriteFrame;
                    }
                });
            }
        } else {
            //this.nextStateLabel.string = "已解锁全部状态";
            
            // 可以设置一个默认图标或隐藏图标
            if (this.nextStateIcon) {
                this.nextStateIcon.node.active = false;
            }
        }
    }
    
    private checkNewUnlocks() {
        const newUnlocked = this._talentManager.checkNewUnlockedStates();
        
        if (newUnlocked.length > 0) {
            // 显示新解锁提示
            this.showUnlockRewards(newUnlocked);
        }
    }
    
    private showUnlockRewards(states: TalentState[]) {
        // 实现显示奖励的弹窗或提示
        states.forEach(state => {
            // 获取详细的奖励描述
            const rewardDescription = state.getDetailedRewardDescription();
            
            // 获取属性奖励
            const attributeRewards = state.getAttributeRewards();
            const hasAttributeRewards = attributeRewards.attack > 0 || attributeRewards.hp > 0 || attributeRewards.defense > 0;
            
            // 获取道具奖励
            const itemRewards = state.getItemRewards();
            
            // 构建奖励信息
            let description = rewardDescription;
            
            // 发送奖励弹窗事件
            cc.game.emit('show_reward_popup', {
                title: `解锁新状态: ${state.name}`,
                description: description,
                quality: state.reward_quality,
                color: state.getQualityColor(),
                iconPath: state.icon_path,
                attributeRewards: hasAttributeRewards ? attributeRewards : null,
                itemRewards: itemRewards.length > 0 ? itemRewards : null
            });
            
            // 如果有属性奖励，应用到角色属性
            if (hasAttributeRewards) {
                cc.game.emit('apply_attribute_rewards', attributeRewards);
            }
            
            // 如果有道具奖励，添加到背包
            if (itemRewards.length > 0) {
                cc.game.emit('add_items_to_inventory', itemRewards);
            }
            
            // 更新奖励节点状态
            this.updateRewardNodes();
        });
    }
    

    //TODO 写的不对

    // 创建奖励节点，只显示两个最近的未解锁奖励
    private createRewardNodes() {
        if (!this.rewardNodePrefab || !this.rewardContainer) {
            cc.warn("奖励节点预制体或容器未设置");
            return;
        }
        
        // 清除现有节点
        this.rewardContainer.removeAllChildren();
        this._rewardNodes.clear();
        
        // 获取当前进度信息
        const { currentCount, currentLevel, nextLevel } = this._talentManager.getProgressAndNextState();
        
        // 获取所有奖励状态
        const rewardStates = this._talentManager.getRewardStates();
        
        // 过滤出未解锁的奖励状态，并按sumvalue排序（从小到大）
        const unlockedRewards = rewardStates
            .filter(({ state, unlocked }) => !unlocked && state.sumvalue > currentCount)
            .sort((a, b) => a.state.sumvalue - b.state.sumvalue);
        
        // 只取前两个未解锁的奖励
        const rewardsToShow = unlockedRewards.slice(0, 2);
        
        // 获取进度条宽度
        const progressBarWidth = this.progressBar.node.width;
        const progressBarStartX = -progressBarWidth / 2; // 进度条左边缘的x坐标
        
        // 定义区间大小为20，与TalentManager中保持一致
        const levelInterval = 20;
        
        cc.log(`当前解锁天赋数: ${currentCount}, 当前等级: ${currentLevel}, 下一等级: ${nextLevel}`);
        cc.log(`找到 ${unlockedRewards.length} 个未解锁奖励，显示前 ${rewardsToShow.length} 个`);
        
        // 创建选定的奖励节点
        rewardsToShow.forEach(({ state, unlocked, progress, isNewest }) => {
            // 创建节点
            const node = cc.instantiate(this.rewardNodePrefab);
            this.rewardContainer.addChild(node);
            
            // 计算节点在进度条上的位置
            let nodeProgress;
            
            // 如果奖励在当前区间内
            if (state.sumvalue >= currentLevel && state.sumvalue < nextLevel) {
                // 计算在当前区间内的相对进度
                nodeProgress = (state.sumvalue - currentLevel) / levelInterval;
            } else if (state.sumvalue < currentLevel) {
                // 如果在当前区间之前，放在进度条最左边
                nodeProgress = 0;
            } else {
                // 如果在下一个区间，放在进度条最右边
                nodeProgress = 1.0;
            }
            
            // 计算节点在进度条上的X位置
            const nodeX = progressBarStartX + (progressBarWidth * nodeProgress);
            
            // 设置节点位置，Y位置可以根据需要调整
            node.setPosition(nodeX, 30); // 30是节点在进度条上方的高度
            
            // 初始化节点组件
            const rewardNodeComp = node.getComponent('TalentRewardNode');
            if (rewardNodeComp) {
                rewardNodeComp.setup({
                    state,
                    unlocked,
                    isNewest
                });
            }
            
            // 存储节点引用
            this._rewardNodes.set(state.ID, node);
            
            // 打印调试信息
            cc.log(`创建奖励节点: ID=${state.ID}, 名称=${state.name}, 需要天赋数=${state.sumvalue}, 位置X=${nodeX}, 进度=${nodeProgress}`);
        });
    }
    
    // 更新奖励节点状态
    private updateRewardNodes() {
        // 当天赋状态变化时，重新创建所有节点
        // 这样可以确保已解锁的节点被移除，新的未解锁节点被添加
        this.createRewardNodes();
    }
}
