// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;
import GameScene from "./game_scene";

export class skill
{
    id:number = -1;
    max_time:number = 0;        //cd时间
    curr_time:number = 0;
}

@ccclass
export default class SkillManager  {
    private static _instance: SkillManager;
    static get Instance(): SkillManager {
        if (this._instance == null) {
            this._instance = new SkillManager();
        }
        return this._instance;
    }

    game_scene:GameScene = null;
    all_skill:Array<skill> = new Array<skill>();

    update (dt) {
        for (let i = 0; i < this.all_skill.length; i++)
        {
            // this.all_skill[i].curr_time += dt;
            // if (this.all_skill[i].curr_time >= this.all_skill[i].max_time)
            // {
            //     this.all_skill[i].curr_time = 0;
            //     this.deal_skill(this.all_skill[i]);
            // }
        }
    }

    deal_skill(skill:skill)
    {
        switch(skill.id)
        {
            case 0://                
                break;
            case 1://
                break;
            case 2://
                break;
            case 3://
                break;
        }
    }

    add_Skill(skill:skill)
    {
        this.all_skill.push(skill);
    }

    del_all_skill()
    {
        this.all_skill.splice(0,100);
    }
}