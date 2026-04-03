import TalentState from "../../info/TalentState";
import TalentManager from "../managers/TalentManager";
import ConfigData from "../../ConfigData";
const {ccclass, property} = cc._decorator;

@ccclass
export default class TalentRewardNode extends cc.Component {
    @property(cc.Sprite)
    iconSprite: cc.Sprite = null;
    
    @property(cc.Label)
    titleLabel: cc.Label = null;
    
    // 目前先不加 锁定 高亮等效果

    //@property(cc.Node)
    //lockNode: cc.Node = null;
    
    //@property(cc.Node)
    //newBadge: cc.Node = null;
    
    //@property(cc.Node)
    //highlightNode: cc.Node = null;
    
    private _state: TalentState = null;
    private _unlocked: boolean = false;
    
    setup(data: { 
        state: TalentState, 
        unlocked: boolean, 
        isNewest: boolean 
    }) {
        this._state = data.state;
        this._unlocked = data.unlocked;
        
        // 设置标题
        if (this.titleLabel) {
            this.titleLabel.string = this._state.name;
        }
        
        // 设置锁定状态
        /*if (this.lockNode) {
            this.lockNode.active = !data.unlocked;
        }
        
        // 显示"新"标记
        if (this.newBadge) {
            this.newBadge.active = data.isNewest;
        }
        
        // 高亮效果
        if (this.highlightNode) {
            this.highlightNode.active = data.unlocked;
        }
        */
        
        // 加载图标
        this.loadIcon();
        
        // 根据品质设置外框颜色
        this.setQualityColor();
    }
    
    private loadIcon() {
        if (!this.iconSprite || !this._state.icon_path) return;
        
        cc.resources.load(this._state.icon_path, cc.SpriteFrame, (err, spriteFrame) => {
            if (!err && this.iconSprite) {
                this.iconSprite.spriteFrame = spriteFrame;
                
                // 如果未解锁，添加灰度效果
                if (!this._unlocked) {
                    this.iconSprite.setMaterial(0, cc.Material.getBuiltinMaterial('2d-gray-sprite'));
                } else {
                    this.iconSprite.setMaterial(0, cc.Material.getBuiltinMaterial('2d-sprite'));
                }
            }
        });
    }
    
    private setQualityColor() {
        // 根据品质设置颜色
        const color = this._state.getQualityColor();
        
        // 可以设置标题颜色或外框颜色
        if (this.titleLabel && this._unlocked) {
            this.titleLabel.node.color = cc.color().fromHEX(color);
        }
    }


    private getItemDescription(itemId: number): string {
        // 从ConfigData中获取道具信息
        const itemInfo = ConfigData.Instance.itemInfoMap.get(itemId);
        
        if (itemInfo) {
            return itemInfo.desc || itemInfo.name || "未知道具描述";
        } else {
            cc.error("未找到道具信息:", itemId);
            return "未知道具";
        }
    }

    
    
    // 点击奖励图标
    onItemClick() {
        // 无论是否解锁，都显示奖励详情
        if (this._state) {
            // 获取详细的奖励描述
            const rewardDescription = this._state.getDetailedRewardDescription();
            
            // 获取道具奖励
            const itemRewards = this._state.getItemRewards();
            let itemDescriptions = [];
            
            // 获取每个道具的描述
            if (itemRewards.length > 0) {
                for (const item of itemRewards) {
                    const desc = this.getItemDescription(item.itemId);
                    itemDescriptions.push(`${desc} x${item.count}`);
                }
            }
            
            // 获取属性奖励
            const attributeRewards = this._state.getAttributeRewards();
            const hasAttributeRewards = attributeRewards.attack > 0 || attributeRewards.hp > 0 || attributeRewards.defense > 0;
            
            // 构建奖励信息
            let description = rewardDescription;
            if (itemDescriptions.length > 0) {
                description += "\n\n道具描述:\n" + itemDescriptions.join("\n");
            }
            
            // 发送奖励弹窗事件
            cc.game.emit('show_reward_popup', {
                title: this._unlocked ? `${this._state.name}` : `未解锁: ${this._state.name}`,
                description: description,
                iconPath: this._state.icon_path,
                color: this._state.getQualityColor(),
                unlocked: this._unlocked,
                requiredValue: this._unlocked ? null : this._state.sumvalue
            });
            
            // 如果已解锁且是新解锁的，标记为已查看
            if (this._unlocked) {
                TalentManager.instance.markStateAsViewed(this._state.ID);
            }
        }
    }
} 