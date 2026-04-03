// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class Lottery extends cc.Component {

    @property(cc.Node)
    tunrtable: cc.Node = null;

    @property(cc.Integer)
    rotateCount: number = 10;   // 旋转次数

    @property(cc.Integer)
    rotateDuration: number = 5;   // 旋转时间

    private rewardCount: number = 6;
    private isLottery: boolean = false;

    // onLoad () {}

    start() {
        // 初始化逻辑
    }

    // update (dt) {}

    public StartLottery() {
        if (this.isLottery) return;
        this.isLottery = true;
        console.log("抽奖开始");
        let index = Math.floor(Math.random() * this.rewardCount);
        let target = this.rotateCount * 360 + index * (360 / this.rewardCount) + Math.floor(Math.random() * 60 - 30);
        this.tunrtable.angle %= 360;

        this.tunrtable.runAction(
            cc.sequence(
                cc.rotateTo(this.rotateDuration, target).easing(cc.easeCubicActionInOut()),
                cc.callFunc(() => this.LotteryCallback(index), this)
            )
        );
    }

    private LotteryCallback(index : number) {
        this.isLottery = false;
        console.log(`抽奖结束，奖品为${index}`);
    }
}
    }
}