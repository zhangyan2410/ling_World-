// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html
import {AssetUtils} from "./utils/AssetUtils";
import RoleInfo from "./info/RoleInfo";
import ConfigData from "./ConfigData";
import {SoundManager} from "./SoundManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class NewClass extends cc.Component {

    @property(cc.Prefab)
    show_hp_prefab:cc.Prefab = null;

    @property(cc.Prefab)
    skill_prefab:cc.Prefab = null;

    @property(cc.Node)
    hp_bar:cc.Node = null;

    @property(cc.Node)
    angry_bar:cc.Node = null;

    @property
    is_player:boolean = false;

    bar_total_width:number = 300;

    role_template_id:number = 0;    //模板ID,对应role表
    max_hp:number = 20;
    curr_hp:number = 20;
    atk:number = 10;
    def:number = 0;
    angry:number = 0;
    is_die:boolean = false;
    dong_count:number = 0;      //被冻住的回合数

    dun_valid:boolean = false;
    dun_value:number = 0;
    dun_trigger_value:number = 0;   //盾的触发条件

    sub_hurt:number = 0;        //减小受到的伤害，是个小数，相当于百分比

    have_run:boolean = false;       //记录是否已经跑近目标
    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    start () {

    }

    init()
    {
        if(this.role_template_id != 0)
        {
            let role = ConfigData.Instance.roleInfoMap.get(this.role_template_id);
            this.init2(role);

            this.angry = 0;
            this.is_die = false;
            this.clear_all_text();
            this.dun_valid = false;
            this.dun_value = 0;
            this.dun_trigger_value = 0;
        }
        else
        {
            this.curr_hp = 20;
            this.atk = 10;
            this.def = 0;
            this.angry = 0;
            this.is_die = false;
            this.clear_all_text();
            this.dun_valid = false;
            this.dun_value = 0;
            this.dun_trigger_value = 0;
        }

        let effect_layer = this.node.getChildByName("effect");
        effect_layer.removeAllChildren();        

        this.hp_bar.parent.x = 0;
        this.angry_bar.parent.x = 0;
    }

    init2(role:RoleInfo)
    {
        this.max_hp = role.hp;
        this.curr_hp = role.hp;
        this.atk = role.atk;
        this.def = role.def;
    }

    add_dun(n1, trigger_value)
    {
        if(!this.dun_valid)
        {
            this.dun_value = this.max_hp * n1;
            this.dun_trigger_value = trigger_value;
        }
    }

    show_dun_effect(is_show:boolean)
    {
        let effect_layer = this.node.getChildByName("effect");
        if(is_show)
        {
            if(effect_layer.getChildByName("dun") == null)
            {
                let item = cc.instantiate(this.skill_prefab);
                item.x = 0;
                item.y = 0;
                item.name = "dun";
                item.parent = effect_layer;
                AssetUtils.loadSpine(item.getComponent(sp.Skeleton), "spine/skill/护盾/skill2", null, () => {
                    item.getComponent(sp.Skeleton).setAnimation(0,"skill2TX", false);                
                }, this);
            }
        }
        else
        {
            effect_layer.getChildByName("dun").removeFromParent();
        }
    }

    set_dong(n)
    {
        this.dong_count = n;
        //被冻了，动画要弄一下
        let effect_layer = this.node.getChildByName("effect");

        if (effect_layer.getChildByName("dong") == null)
        {
            let item = cc.instantiate(this.skill_prefab);
            item.x = 0;
            item.y = 0;
            item.name = "dong";
            item.parent = effect_layer;
            AssetUtils.loadSpine(item.getComponent(sp.Skeleton), "spine/skill/bingdong/skill3", null, () => {
                item.getComponent(sp.Skeleton).setAnimation(0,"skill3_1", false);
                setTimeout(function(){
                    item.getComponent(sp.Skeleton).setAnimation(0,"skill3_2", false);
                },300);
            }, this);
        }        
    }

    //清空所有冒血的数字
    clear_all_text()
    {
        for (let i = 0; i < this.node.childrenCount; i++)
        {
            if (this.node.children[i].name == "text")
            {
                this.node.children[i].removeFromParent();
                i--;
            }
        }
    }

    sub_dong_1_huihe()
    {
        if (this.dong_count > 0)
        {
            this.dong_count--;
            if(this.dong_count == 0)
            {
                //解冻了，动画要弄一下
                let effect_layer = this.node.getChildByName("effect");
                effect_layer.getChildByName("dong").getComponent(sp.Skeleton).setAnimation(0,"skill3_3", false);
                setTimeout(function(){
                    effect_layer.getChildByName("dong").removeFromParent();
                },300);
            }
        }
    }

    add_angry(n)
    {
        this.angry += n;
    }

    sub_hp(n)
    {
        if(!this.is_die)
        {
            console.log("sub_hp",n,this.curr_hp);
            let item = cc.instantiate(this.show_hp_prefab);
            item.parent = this.node;
            item.scale = 1 / this.node.scale;
            item.x = 0;
            item.y = this.node.height;
            
            item.name = "text";
            item.getComponent("show_hp").show_text("-" + Math.floor(n), new cc.Color(255,0,0,255),this.node.scaleX,Math.abs(item.scale))

            if(this.dun_valid && this.dun_value > 0)
            {
                this.dun_value -= n;
                if(this.dun_value <= 0)
                {
                    //
                    console.log("盾失效了");
                    this.show_dun_effect(false);
                }
            }
            else
            {
                this.curr_hp -= n;
            }

            if(this.curr_hp <= 0)
            {
                SoundManager.Instance.playSoundEffect2("die");
                this.curr_hp = 0;
                this.is_die = true;

                let effect_layer = this.node.getChildByName("effect");
                effect_layer.removeAllChildren(); 
            }
            else if(this.dun_value > 0 && !this.dun_valid)
            {
                if(this.curr_hp <= this.max_hp * this.dun_trigger_value / 100)
                {
                    this.dun_valid = true;
                    //
                    console.log("盾生效了");
                    this.show_dun_effect(true);
                }
            }

        }
    }

    add_hp_per(n)
    {
        this.curr_hp = Math.min(this.max_hp,Math.floor(this.curr_hp + (this.curr_hp * n / 100)));
    }

    //减百分比的生命
    sub_hp_per(n)
    {
        if(!this.is_die)
        {
            let hurt = Math.floor(this.max_hp * n / 100);
            let item = cc.instantiate(this.show_hp_prefab);
            item.parent = this.node;
            item.x = 0;
            item.y = 200;
            item.getComponent("show_hp").show_text("-"+hurt, new cc.Color(255,0,0,255),this.node.scaleX);
            this.curr_hp -= hurt;
            if(this.curr_hp <= 0)
            {
                this.curr_hp = 0;
                this.is_die = true;

                let effect_layer = this.node.getChildByName("effect");
                effect_layer.removeAllChildren(); 
            }
        }
    }

    //减百分比的攻
    sub_atk_per(n)
    {
        this.atk = Math.floor(this.atk - (this.atk * n / 100));
    }

    //减百分比的防
    sub_def_per(n)
    {
        this.def = Math.floor(this.def - (this.def * n / 100));
    }

    update (dt) {
        if (this.hp_bar)
        {
            this.hp_bar.width = this.bar_total_width * this.curr_hp / this.max_hp;
        }

        if (this.angry_bar)
        {
            this.angry_bar.width = this.bar_total_width * this.angry / 100;
        }

        if (this.curr_hp <= 0)
        {
            this.hp_bar.active = false;
            this.angry_bar.active = false;
        }
        else
        {
            this.hp_bar.active = true;
            this.angry_bar.active = true;
        }
    }
}
