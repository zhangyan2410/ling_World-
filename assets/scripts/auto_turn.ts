// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class NewClass extends cc.Component {
    @property
    need_time: number = 50;
   

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    start () {
        this.node.runAction(cc.repeatForever(cc.rotateBy(this.need_time,-360)));
    }

    // update (dt) {}
}
