// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

import all_game_data from "./all_game_data";

const {ccclass, property} = cc._decorator;

@ccclass
export default class NewClass extends cc.Component {

    @property([cc.Node])
    all_item: Array<cc.Node> = new Array<cc.Node>();


    day:number = 0;
    max_day:number = 18;
    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    start () {

    }

    // update (dt) {}

    set_day(n)
    {
        this.day = n;
        this.all_item[0].scale = 1;
        this.all_item[1].scale = 1;
        this.all_item[2].scale = 1;
        this.all_item[3].scale = 1;
        if(this.day == 1)
        {
            this.all_item[0].getChildByName("text").getComponent(cc.Label).string = "1";
            this.all_item[1].getChildByName("text").getComponent(cc.Label).string = "2";
            this.all_item[2].getChildByName("text").getComponent(cc.Label).string = "3";
            this.all_item[3].getChildByName("text").getComponent(cc.Label).string = "4";

            this.all_item[0].scale = 1.2;
        }
        else if(this.day == 2)
        {
            this.all_item[0].getChildByName("text").getComponent(cc.Label).string = "1";
            this.all_item[1].getChildByName("text").getComponent(cc.Label).string = "2";
            this.all_item[2].getChildByName("text").getComponent(cc.Label).string = "3";
            this.all_item[3].getChildByName("text").getComponent(cc.Label).string = "4";

            this.all_item[1].scale = 1.2;
        }
        else if(this.day == 3)
        {
            this.all_item[0].getChildByName("text").getComponent(cc.Label).string = "1";
            this.all_item[1].getChildByName("text").getComponent(cc.Label).string = "2";
            this.all_item[2].getChildByName("text").getComponent(cc.Label).string = "3";
            this.all_item[3].getChildByName("text").getComponent(cc.Label).string = "4";

            this.all_item[2].scale = 1.2;
        }
        else if(this.day == this.max_day - 3)
        {
            this.all_item[0].getChildByName("text").getComponent(cc.Label).string = "" + (this.max_day - 3);
            this.all_item[1].getChildByName("text").getComponent(cc.Label).string = "" + (this.max_day - 2);
            this.all_item[2].getChildByName("text").getComponent(cc.Label).string = "" + (this.max_day - 1);
            this.all_item[3].getChildByName("text").getComponent(cc.Label).string = "" + (this.max_day - 0);

            this.all_item[0].scale = 1.2;
        }
        else if(this.day == this.max_day - 2)
        {
            this.all_item[0].getChildByName("text").getComponent(cc.Label).string = "" + (this.max_day - 3);
            this.all_item[1].getChildByName("text").getComponent(cc.Label).string = "" + (this.max_day - 2);
            this.all_item[2].getChildByName("text").getComponent(cc.Label).string = "" + (this.max_day - 1);
            this.all_item[3].getChildByName("text").getComponent(cc.Label).string = "" + (this.max_day - 0);

            this.all_item[1].scale = 1.2;
        }
        else if(this.day == this.max_day - 1)
        {
            this.all_item[0].getChildByName("text").getComponent(cc.Label).string = "" + (this.max_day - 3);
            this.all_item[1].getChildByName("text").getComponent(cc.Label).string = "" + (this.max_day - 2);
            this.all_item[2].getChildByName("text").getComponent(cc.Label).string = "" + (this.max_day - 1);
            this.all_item[3].getChildByName("text").getComponent(cc.Label).string = "" + (this.max_day - 0);

            this.all_item[2].scale = 1.2;
        }
        else if(this.day >= this.max_day)
        {
            this.all_item[0].getChildByName("text").getComponent(cc.Label).string = "" + (this.max_day - 3);
            this.all_item[1].getChildByName("text").getComponent(cc.Label).string = "" + (this.max_day - 2);
            this.all_item[2].getChildByName("text").getComponent(cc.Label).string = "" + (this.max_day - 1);
            this.all_item[3].getChildByName("text").getComponent(cc.Label).string = "" + (this.max_day - 0);

            this.all_item[3].scale = 1.2;
        }
        else 
        {
            this.all_item[0].getChildByName("text").getComponent(cc.Label).string = "" + (this.day - 1);
            this.all_item[1].getChildByName("text").getComponent(cc.Label).string = "" + (this.day - 0);
            this.all_item[2].getChildByName("text").getComponent(cc.Label).string = "" + (this.day + 1);
            this.all_item[3].getChildByName("text").getComponent(cc.Label).string = "" + (this.day + 2);

            this.all_item[1].scale = 1.2;
        }

        for(let i = 0; i < 4; i++)
        {
            let day = parseInt(this.all_item[i].getChildByName("text").getComponent(cc.Label).string);
            let quest = all_game_data.Instance.get_quest_info_from_day(day);
            if(quest)
            {
                console.log("type:",quest.type);
                this.all_item[i].getComponent("attr_color").set_attr_img(quest.type - 1);
            }
        }
    }
}
