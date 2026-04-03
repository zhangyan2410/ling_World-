// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class NewClass extends cc.Component {

    @property([cc.SpriteFrame])
    all_img: Array<cc.SpriteFrame> = new Array<cc.SpriteFrame>();

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    start () {
        
    }

    set_attr_img(n)
    {
        if (n >=0 && n < this.all_img.length)
        {
            this.node.getComponent(cc.Sprite).spriteFrame = this.all_img[n];
        }
    }

    //设置是不是要自动跳动
    set_auto_move(b)
    {
        if (b)
        {
            this.node.runAction( cc.repeatForever(cc.sequence(
                cc.moveBy(0.3,0,20).easing(cc.easeIn(3)),
                cc.moveBy(0.3,0,-20).easing(cc.easeOut(3)),
                cc.delayTime(1.5)
            )));
        }
        else
        {
            this.node.stopAllActions();
            this.node.y = 0;
        }
    }

    // update (dt) {}
}
