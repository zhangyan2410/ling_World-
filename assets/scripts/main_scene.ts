// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

import PlayerDataManager from "./PlayerDataManager";
import {SoundManager} from "./SoundManager";


const {ccclass, property} = cc._decorator;

@ccclass
export default class NewClass extends cc.Component {



    @property([cc.Node])
    left_btns: Array<cc.Node> = new Array<cc.Node>();

    @property([cc.Node])
    right_btns: Array<cc.Node> = new Array<cc.Node>();
    
    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        
    }

    start () {
        console.log("main start");

        SoundManager.Instance.playMusic("homeBg");
        let self = this;
        for (let i = 0; i < this.left_btns.length; i++)
        {            
            this.left_btns[i].runAction(

                cc.sequence(
                    cc.delayTime(0.1+0.1*i),
                    cc.callFunc(function(){
                        self.left_btns[i].x -= 200;
                    }),                    
                    
                    cc.moveBy(0.5,200,0).easing(cc.easeIn(3.0))
                )
            );
        }
        for (let i = 0; i < this.right_btns.length; i++)
        {           
            this.right_btns[i].runAction(

                cc.sequence(
                    cc.delayTime(0.1+0.1*i),
                    cc.callFunc(function(){
                        self.right_btns[i].x += 200;
                    }),                    
                    
                    cc.moveBy(0.5,-200,0).easing(cc.easeIn(3.0))
                )
            );
        }

        cc.game.on("enter_game",this.enter_game,this);
    }

    enter_game()
    {
        let self = this;
        for (let i = 0; i < this.left_btns.length; i++)
        {            
            this.left_btns[i].runAction(

                cc.sequence(
                    cc.delayTime(0.1+0.1*i),                                      
                    
                    cc.moveBy(0.5,-200,0).easing(cc.easeIn(3.0))
                )
            );
        }
        for (let i = 0; i < this.right_btns.length; i++)
        {           
            this.right_btns[i].runAction(

                cc.sequence(
                    cc.delayTime(0.1+0.1*i),                                      
                    
                    cc.moveBy(0.5,200,0).easing(cc.easeIn(3.0))
                )
            );
        }
    }

    // update (dt) {}



    
}
