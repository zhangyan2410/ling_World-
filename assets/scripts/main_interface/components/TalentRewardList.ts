import TalentManager from "../managers/TalentManager";
import TalentRewardNode from "./TalentRewardNode";
import TalentState from "../../info/TalentState";

const {ccclass, property} = cc._decorator;

@ccclass
export default class TalentRewardList extends cc.Component {
    @property(cc.Prefab)
    rewardNodePrefab: cc.Prefab = null;
    
    @property(cc.Node)
    contentNode: cc.Node = null;
    
    @property(cc.ProgressBar)
    progressBar: cc.ProgressBar = null;
    
    @property(cc.Label)
    progressLabel: cc.Label = null;
    
    @property(cc.Label)
    countLabel: cc.Label = null;
    
    @property(cc.Label)
    nextStateLabel: cc.Label = null;
    
    @property(cc.Sprite)
    nextStateIcon: cc.Sprite = null;
    
    @property(cc.Label)
    leftValueLabel: cc.Label = null;
    
    @property(cc.Label)
    rightValueLabel: cc.Label = null;
    
    private _talentManager: TalentManager = null;
    private _rewardNodes: cc.Node[] = [];
    
    onLoad() {
        this._talentManager = TalentManager.instance;
    }
    
    start() {
        // 初始更新UI
        this.updateUI();
        
        // 监听天赋变化事件
        cc.game.on('talent_bonus_changed', this.onTalentChanged, this);
    }
    
    onDestroy() {
        cc.game.off('talent_bonus_changed', this.onTalentChanged, this);
    }
    
    private onTalentChanged() {
        this.updateUI();
    }
    
    public updateUI() {
        const { 
            currentCount, 
            currentLevel, 
            nextLevel, 
            progress, 
            nextState 
        } = this._talentManager.getProgressAndNextState();
        
        // 更新进度条
        this.progressBar.progress = progress;
        
        // 更新当前解锁数量文本
        this.countLabel.string = `已解锁天赋: ${currentCount}`;
        
        // 添加左右区间标记
        if (this.leftValueLabel) {
            this.leftValueLabel.string = `${currentLevel}`;
        }
        
        if (this.rightValueLabel) {
            this.rightValueLabel.string = `${nextLevel}`;
        }
        
        // 更新下一个可解锁状态信息
        if (nextState) {
            this.nextStateLabel.string = `下一阶段: ${nextState.name} (需要${nextState.sumvalue}个)`;
            
            // 加载状态图标
            if (nextState.icon_path && this.nextStateIcon) {
                cc.resources.load(nextState.icon_path, cc.SpriteFrame, (err, spriteFrame) => {
                    if (!err) {
                        this.nextStateIcon.spriteFrame = spriteFrame;
                    }
                });
            }
        } else {
            this.nextStateLabel.string = "已解锁全部状态";
            
            // 可以设置一个默认图标或隐藏图标
            if (this.nextStateIcon) {
                this.nextStateIcon.node.active = false;
            }
        }
        
        // 获取所有奖励状态
        const rewardStates = this._talentManager.getRewardStates();
        
        // 清空现有的节点
        this.clearRewardNodes();
        
        // 创建奖励节点
        rewardStates.forEach(stateData => {
            this.createRewardNode(stateData);
        });
    }
    
    private clearRewardNodes() {
        this._rewardNodes.forEach(node => {
            node.destroy();
        });
        this._rewardNodes = [];
        
        if (this.contentNode) {
            this.contentNode.removeAllChildren();
        }
    }
    
    private createRewardNode(data: { 
        state: TalentState, 
        unlocked: boolean, 
        progress: number,
        isNewest: boolean
    }) {
        if (!this.rewardNodePrefab || !this.contentNode) return;
        
        // 创建节点
        const node = cc.instantiate(this.rewardNodePrefab);
        this.contentNode.addChild(node);
        this._rewardNodes.push(node);
        
        // 设置节点数据
        const rewardNode = node.getComponent(TalentRewardNode);
        if (rewardNode) {
            rewardNode.setup({
                state: data.state,
                unlocked: data.unlocked,
                isNewest: data.isNewest
            });
        }
    }
} 