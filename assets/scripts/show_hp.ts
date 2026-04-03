// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class NewClass extends cc.Component {


    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    start () {

    }

    show_text(str, color:cc.Color, scaleX, num)
    {
        this.node.getComponent(cc.Label).string = "" + str;
        this.node.color = color;

        let self = this;
        
        //this.node.x += Math.random() * 30 - 60;

        let endPos = cc.v3(this.node.x,this.node.y+150,this.node.z);
        if(scaleX < 0)
        {
            cc.tween(this.node).to(0.08, { scaleX: -2.7 * num,scaleY:2.7 * num }).to(0.08, { scaleX: -1 * num,scaleY: 1 * num }).to(1.2,{position:endPos}).delay(0.1).call(() => {
                self.node.removeFromParent()
                }).start();
        }
        else
        {
            cc.tween(this.node).to(0.08, { scale: 2.7 * num }).to(0.08, { scale: 1 * num }).to(1.2,{position:endPos}).delay(0.1).call(() => {
                self.node.removeFromParent()
                }).start();
        }
                // this.node.runAction(cc.sequence(cc.scaleTo(0.05, 2.7), cc.scaleTo(0.1, 1),
                //  cc.delayTime(0.3), cc.fadeOut(0.3), cc.callFunc(this.delete, this)));
    }

    // update (dt) {}
}
