const {ccclass, property} = cc._decorator;

@ccclass
export default class TalentStateRewardPopup extends cc.Component {
    @property(cc.Label)
    titleLabel: cc.Label = null;
    
    @property(cc.Label)
    descriptionLabel: cc.Label = null;
    
    @property(cc.Sprite)
    iconSprite: cc.Sprite = null;
    
    @property(cc.Button)
    confirmButton: cc.Button = null;
    
    onLoad() {
        // 监听显示奖励的事件
        cc.game.on('show_reward_popup', this.showReward, this);
        
        // 初始隐藏弹窗
        this.node.active = false;
        
        // 绑定确认按钮事件
        if (this.confirmButton) {
            this.confirmButton.node.on('click', this.onConfirmClick, this);
        }
    }
    
    onDestroy() {
        cc.game.off('show_reward_popup', this.showReward, this);
    }
    
    private showReward(data: any) {
        // 显示弹窗
        this.node.active = true;
        
        // 设置标题
        if (this.titleLabel) {
            this.titleLabel.string = data.title || "";
        }
        
        // 设置描述
        if (this.descriptionLabel) {
            this.descriptionLabel.string = data.description || "";
            // 设置颜色
            if (data.color) {
                this.descriptionLabel.node.color = cc.color().fromHEX(data.color);
            }
        }
        
        // 加载图标
        if (this.iconSprite && data.iconPath) {
            cc.resources.load(data.iconPath, cc.SpriteFrame, (err, spriteFrame) => {
                if (!err && this.iconSprite) {
                    this.iconSprite.spriteFrame = spriteFrame;
                    
                    // 如果设置了特效，可以添加闪光效果
                    if (data.unlocked) {
                        // 添加闪光效果
                        cc.tween(this.iconSprite.node)
                            .repeatForever(
                                cc.tween()
                                    .to(0.5, { scale: 1.1, opacity: 255 })
                                    .to(0.5, { scale: 1.0, opacity: 200 })
                            )
                            .start();
                    }
                }
            });
        }
        
        // 可以添加动画效果
        this.node.scale = 0.5;
        cc.tween(this.node)
            .to(0.3, { scale: 1 }, { easing: 'backOut' })
            .start();
        
        // 添加粒子效果（如果有粒子系统组件）
        const particleSystem = this.node.getComponentInChildren(cc.ParticleSystem);
        if (particleSystem && data.unlocked) {
            particleSystem.resetSystem();
        }
    }
    
    private onConfirmClick() {
        // 隐藏弹窗
        cc.tween(this.node)
            .to(0.2, { scale: 0 }, { easing: 'backIn' })
            .call(() => {
                this.node.active = false;
            })
            .start();
    }
}
