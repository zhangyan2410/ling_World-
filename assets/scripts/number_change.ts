// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

//实现旧数字变化到新数字

@ccclass
export default class NewClass extends cc.Component {

    // LIFE-CYCLE CALLBACKS:
    @property(cc.Node)
    bar:cc.Node = null;
    @property(cc.Node)
    white_bar:cc.Node = null;

    wait_time:number = 0;
    can_change_width:boolean = false;
    // onLoad () {}

    start () {

    }

    update (dt) {
        if(this.white_bar && this.white_bar)
        {
            if(this.white_bar.width != this.bar.width && !this.can_change_width)
            {
                if(this.wait_time == 0)
                    this.wait_time = 0.5;
                else
                {
                    this.wait_time -= dt;
                    if(this.wait_time <= 0)
                    {
                        this.wait_time = 0;
                        this.can_change_width = true;
                    }
                }
            }

            if(this.can_change_width)
            {
                if(this.white_bar.width > this.bar.width)
                {
                    this.white_bar.width -= 0.5;
                }
                else if(this.white_bar.width < this.bar.width)
                {
                    this.white_bar.width += 0.5;
                }

                if(Math.abs(this.white_bar.width - this.bar.width) < 0.5)
                {
                    this.white_bar.width = this.bar.width;
                    this.can_change_width = false;
                }
            }
        }
    }

    // 100
    begin(old_value:number, new_value:number)
    {
        let text = this.node.getComponent(cc.Label);  
        if(text.string == ""+new_value)
            return;
            
        
        let change = (new_value - old_value);
        let loop_count = 10;
        if(Math.abs(change) < 10)
            loop_count = 2;
        let n =  change / loop_count;

        let i = 0;
        text.string = "" + old_value;
        this.node.runAction(
            cc.sequence(
                cc.scaleTo(0.1,1.4),     
                cc.repeat(      
                    cc.sequence(
                    cc.callFunc(function(){
                        text.string = "" + Math.floor(old_value + n * i);
                        i++;
                    }),
                    cc.delayTime(0.05)),
                loop_count),
                cc.scaleTo(0.1,1.0),
                cc.callFunc(function(){
                    text.string = "" + new_value;
                })
            )
        );
    }

    // 1/100
    begin2(old_value1:number, new_value1:number, old_value2:number, new_value2:number)
    {
        let text = this.node.getComponent(cc.Label);      
        if(text.string == (""+new_value1+"/"+new_value2))
            return;
        
        let change = (new_value1 - old_value1);
        let loop_count = 10;
        if(Math.abs(change) < 10)
            loop_count = 2;
        let n1 =  change / loop_count;

        change = (new_value2 - old_value2);
        let n2 =  (new_value2 - old_value2) / loop_count;

        let i = 0;
        text.string = "" + old_value1 + "/" + old_value2;
        this.node.runAction(
            cc.sequence(
                cc.scaleTo(0.1,1.4),     
                cc.repeat(      
                    cc.sequence(
                    cc.callFunc(function(){
                        text.string = "" + Math.floor(old_value1 + n1 * i) + "/" + Math.floor(old_value2 + n2 * i);
                        i++;
                    }),
                    cc.delayTime(0.05)),
                loop_count),
                cc.scaleTo(0.1,1.0),
                cc.callFunc(function(){
                    text.string = "" + new_value1 + "/" + new_value2;
                })
            )
        );
    }
}
