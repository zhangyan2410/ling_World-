import TalentManager from "../managers/TalentManager";
const {ccclass, property} = cc._decorator;

@ccclass
export default class TalentButton extends cc.Component {
    @property({
        type: cc.Integer,
        tooltip: "天赋类型：1-生命 2-攻击 3-防御"
    })
    talentType: number = 1;

    @property(cc.Label)
    levelLabel: cc.Label = null;

    @property(cc.Label)
    bonusLabel: cc.Label = null;

    @property(cc.Label)
    costLabel: cc.Label = null;

    @property(cc.Label)
    nextBonusLabel: cc.Label = null;

    start() {
        this.updateUI();
        // 注册点击事件
        this.node.on(cc.Node.EventType.TOUCH_END, this.onTalentClick, this);

        // 添加测试按钮（如果是测试按钮）
        /*if (this.node.name === "AddHP") {
            this.node.on(cc.Node.EventType.TOUCH_END, this.onTestClick, this);
        }*/
    }

    private onTestClick() {
        console.log("开始天赋系统测试...");
        TalentManager.test();
    }

    private onTalentClick() {
        const result = TalentManager.instance.tryUpgradeTalent(this.talentType);
        if (result.success) {
            // 播放升级动画
            this.playUpgradeEffect();
            // 更新UI显示
            this.updateUI();
            // 显示加成提示
            this.showUpgradeTip(result.addedBonus);
        } else {
            // 显示金币不足提示
            this.showInsufficientTip();
        }
    }

    private updateUI() {
        // 更新等级显示
        if (this.levelLabel) {
            const level = TalentManager.instance.getTalentLevel(this.talentType);
            this.levelLabel.string = `等级 ${level}`;
        }

        // 更新当前加成值显示
        if (this.bonusLabel) {
            const bonus = TalentManager.instance.getTalentBonus(this.talentType);
            this.bonusLabel.string = `+${bonus}`;
        }

        // 获取下一级天赋信息
        const nextTalent = TalentManager.instance.getCurrentTalentInfo(this.talentType);

        // 更新下一级加成值显示
        if (this.nextBonusLabel) {
            if (nextTalent) {
                this.nextBonusLabel.string = `下一级: +${nextTalent.add_value}`;
            } else {
                this.nextBonusLabel.string = "已满级";
            }
        }

        // 更新消耗显示
        if (this.costLabel) {
            if (nextTalent) {
                this.costLabel.string = nextTalent.need_coin.toString();
            } else {
                this.costLabel.string = "--";
            }
        }
    }

    private playUpgradeEffect() {
        // 播放升级特效
        cc.tween(this.node)
            .to(0.1, { scale: 1.2 })
            .to(0.1, { scale: 0.9 })
            .to(0.1, { scale: 1.0 })
            .start();
    }

    private showUpgradeTip(addedBonus: number) {
        // 这里可以实现属性提升提示UI
        let typeName = "";
        switch(this.talentType) {
            case 1: typeName = "生命"; break;
            case 2: typeName = "攻击"; break;
            case 3: typeName = "防御"; break;
        }
        cc.log(`${typeName}提升: +${addedBonus}`);
    }

    private showInsufficientTip() {
        // 这里可以实现金币不足提示UI
        cc.log("金币不足");
    }
} 