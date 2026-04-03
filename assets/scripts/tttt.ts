// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html
import {AssetUtils} from "./utils/AssetUtils";
import {SoundManager} from "./SoundManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class NewClass extends cc.Component {

    @property([cc.SpriteFrame])
    img_list: Array<cc.SpriteFrame> = new Array<cc.SpriteFrame>();

    @property(cc.Prefab)
    gold:cc.Prefab = null;

    @property
    text: string = 'hello';

    curr_time:number = 0;

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    start () {

    }

    begin(num:number,obj_x,obj_y)
    {
        SoundManager.Instance.playSoundEffect2("daliangjinbi");
        for (let i = 0; i < num; i++)
        {
            let item = cc.instantiate(this.gold);
            item.x = Math.random() * 500 - 250;
            item.y = Math.random() * 500 - 250;
            item.parent = this.node;
            item.getComponent(cc.Sprite).spriteFrame = this.img_list[0];
            //AssetUtils.loadSpriteFrame();

            item.runAction(
                cc.sequence(                    
                    cc.moveTo(1,obj_x,obj_y).easing(cc.easeIn(5)),
                    cc.scaleTo(0.5,2,2),
                    cc.fadeOut(1),
                    cc.callFunc(function(){
                        item.removeFromParent();
                    })
                )
               
            );
        }
        SoundManager.Instance.playSoundEffect2("se_minigame_throwcoins");
    }
    update (dt) {
        this.curr_time += dt;
        if(this.curr_time > 2.6)
        {
            this.node.removeFromParent();
        }
    }
}
