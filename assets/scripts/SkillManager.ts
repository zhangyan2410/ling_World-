// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;
import all_game_data from "./all_game_data";
import ConfigData from "./ConfigData";
import GameScene from "./game_scene";
import SkillInfo from "./info/SkillInfo";
import MyMathUtills from "./utils/MyMathUtills";
import BuffInfo from "./info/BuffInfo";
import {AssetUtils} from "./utils/AssetUtils";
import BulletInfo from "./info/BulletInfo";
import { SoundManager } from "./SoundManager";


export class skill
{
    constructor(_id,_max_time,_role,_camp, _begin_huihe) {
        this.id = _id;
        this.begin_huihe = _begin_huihe;
        this.src_begin_huihe = _begin_huihe;
        this.max_time = _max_time;
        this.role = _role;
        this.camp = _camp;
    }

    id:number = -1;
    max_time:number = 0;        //cd时间
    curr_time:number = 0;
    begin_huihe:number = 0;     //能够开始用的回合
    src_begin_huihe:number = 0;
    role:cc.Node = null;        //技能拥有方的角色
    camp:number = 0;            //0玩家  1敌人    
    obj:Array<cc.Node> = new Array<cc.Node>();  //目标列表

    add_atk:number = 0;         //增加伤害 是个小数，表示百分比
    atk_count:number = 1;       //攻击次数
    new_bullet_id:Array<number> = new Array<number>();   //新的子弹ID
    add_bullet_num:Array<number> = new Array<number>();     //新的子弹的数量
    is_only_one:boolean = false;    //是否一次性的
    new_cd:number = 0;              //新的CD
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
    skill_prefab:cc.Prefab = null;
    all_skill:Array<skill> = new Array<skill>();

    all_player_list:Array<cc.Node> = new Array<cc.Node>();      //战场上所有玩家
    all_monster_list:Array<cc.Node> = new Array<cc.Node>();     //战场上的所有怪物

    curr_deal_state:number = 0;     //0处理玩家  1处理敌人
    curr_deal_index:number = 0;     //记录处理到哪个技能索引了
    is_pause:boolean = true;
    curr_hui_he:number = 0;         //当前回合数
    is_deal_skill:boolean = false;  //是否正在处理技能中，一个技能在处理过程中时不允许处理其他技能

    
    //battle_end_fun:Function = null;

    update (dt) {
        if (!this.is_pause && !this.is_deal_skill)
        {
            if (this.curr_deal_state == 0)
            {
                let is_have_deal = false;
                for (let i = this.curr_deal_index; i < this.all_skill.length; i++)
                {
                    if (this.all_skill[i].camp == 0)
                    {
                        if(this.all_skill[i].curr_time >= this.all_skill[i].begin_huihe - 1)//max_time - 1)
                        {                            
                            this.all_skill[i].curr_time = 0;
                            this.all_skill[i].begin_huihe = this.all_skill[i].max_time;
                            this.curr_deal_index = i+1;
                            is_have_deal = true;
                            //能用
                            this.deal_skill(this.all_skill[i]);
                            break;
                        }
                        else
                        {
                            this.all_skill[i].curr_time++;
                        }
                        
                    }
                }

                if(!is_have_deal)
                {
                    this.curr_deal_state++;
                    this.curr_deal_index = 0;
                }
            }
            else
            {
                let is_have_deal = false;
                for (let i = this.curr_deal_index; i < this.all_skill.length; i++)
                {
                    if (this.all_skill[i].camp == 1)
                    {
                        if(this.all_skill[i].curr_time >= this.all_skill[i].max_time - 1)
                        {
                            this.all_skill[i].curr_time = 0;
                            this.curr_deal_index = i+1;
                            is_have_deal = true;
                            //能用
                            this.deal_skill(this.all_skill[i]);
                            break;
                        }
                        else
                        {
                            this.all_skill[i].curr_time++;
                        }
                        
                    }
                }

                if(!is_have_deal)
                {
                    this.curr_deal_state = 0;
                    this.curr_deal_index = 0;
                    this.curr_hui_he++;
                    console.log("新的回合");

                    for (let n = 0; n < this.all_monster_list.length; n++)
                    {
                        this.all_monster_list[n].getComponent("base_info").sub_dong_1_huihe();
                    }
                    for (let n = 0; n < this.all_player_list.length; n++)
                    {
                        this.all_player_list[n].getComponent("base_info").sub_dong_1_huihe();
                    }
                    //对于一次性的(is_only_one)，要清掉
                    //.........

                }
            }
        }
    }

    get_src_pos(role:cc.Node)
    {
        if (role == this.all_player_list[0])
        {
            return new cc.Vec2(-272,316);
        }
        else if (role == this.all_monster_list[0])
        {
            return new cc.Vec2(300,316);
        }
        else if (role == this.all_monster_list[1])
        {
            return new cc.Vec2(438,316);
        }
        return new cc.Vec2(0,0);
    }

    begin(/*fun:Function*/)
    {
        //this.battle_end_fun = fun;
        this.is_pause = false;
        this.curr_deal_state = 0;
        this.curr_deal_index = 0;
        this.curr_hui_he = 0;
        this.is_deal_skill = false;

        // for (let i = 0; i < this.all_player_list.length; i++)
        // {
        //     this.all_player_list[i].getComponent("base_info").init();
        // }
        for (let i = 0; i < this.all_monster_list.length; i++)
        {
            if(this.all_monster_list[i] && this.all_monster_list[i].getComponent("base_info"))
            {
                this.all_monster_list[i].getComponent("base_info").init();
            }
        }

        for (let i = 0; i < this.all_skill.length; i++)
        {
            this.all_skill[i].begin_huihe = this.all_skill[i].src_begin_huihe;
        }
    }

    //战斗结束，要把所有怪的技能删除掉
    end()
    {
        for (let i = 0; i < this.all_skill.length; i++)
        {
            for (let j = 0; j < this.all_monster_list.length; j++)
            {
                if (this.all_monster_list[j] == this.all_skill[i].role)
                {
                    this.all_skill.splice(i,1);
                    break;
                }
            }
        }            
    }

    deal_skill(skill:skill)
    {
        let self = this;
        let skill_info = ConfigData.Instance.skillInfoMap.get(skill.id);
        if(skill.role.getComponent("base_info").angry < skill_info.need_angry || skill.role.getComponent("base_info").curr_hp <= 0)
        {
            return;
        }

        if(skill.role.getComponent("base_info").dong_count > 0)
        {
            return;
        }

        if(skill_info.need_cartoon == 0)
        {
            return;
        }

        //如果所有敌人都死了，就不要执行了
        if(this.is_all_enemy_die())
        {
            this.battle_end(null);
            return;
        }

        
        console.log("deal_skill",skill.role.name,"已经跑过：",skill.role.getComponent("base_info").have_run,skill_info);
        skill.role.getComponent("base_info").angry -= skill_info.need_angry;
        skill.role.getComponent("base_info").angry += skill_info.add_angry;

        this.is_deal_skill = true;

        if(skill_info.distance == 1)//近战
        {
            let scaleX = (skill.camp == 0?1:-1);
            let dis = this.get_obj_dis(skill);            
            
            console.log("先要走近，再攻击");
            //先要走近，再攻击
            //skill.role.stopAllActions();
            let attack_count = skill_info.use_times;
            if(skill.atk_count > 0)
                attack_count = skill.atk_count;
            let delay_time = 0;
            if(!skill.role.getComponent("base_info").have_run)
            {
                console.log("准备跑，跑过的标志置为true");
                skill.role.getComponent("base_info").have_run = true;
                skill.role.runAction(cc.sequence(
                    cc.callFunc(function(){
                        if (skill.role.getComponent(sp.Skeleton).findAnimation("run") != null)
                            skill.role.getComponent(sp.Skeleton).setAnimation(0,"run",true);
                        else
                            skill.role.getComponent(sp.Skeleton).setAnimation(0,"move",true);
                    }),
                    cc.moveBy(0.2,scaleX*(dis - 200),0),
                ));
                delay_time += 0.2;
            }

            for(let i = 0; i < attack_count; i++)
            {
                skill.role.runAction(cc.sequence(
                    cc.delayTime(delay_time),
                    cc.callFunc(function(){
                        SoundManager.Instance.playSoundEffect2(skill_info.sound_path);
                        skill.role.getComponent(sp.Skeleton).setAnimation(0,"attack",false);
                    }),
                ));

                delay_time += 0.7;
                skill.role.runAction(cc.sequence(
                    cc.delayTime(delay_time),
                    cc.callFunc(function(){
                        self.deal_atk(skill,skill_info,(Math.random()<0.5));                        
                    }),
                ));
            }

            if(skill.role.getComponent("base_info").have_run && this.not_next_close_atk(skill))
            {
                console.log("回到原位，跑过的标志置为false");
                skill.role.getComponent("base_info").have_run = false;
                let pos = this.get_src_pos(skill.role);
                skill.role.runAction(cc.sequence(
                    cc.delayTime(delay_time),                
                    cc.callFunc(function(){
                        skill.role.getComponent(sp.Skeleton).setAnimation(0,"move",true);
                    }),
                    cc.moveTo(0.2,pos.x,pos.y),
                    cc.callFunc(function(){
                        
                        skill.role.getComponent(sp.Skeleton).setAnimation(0,"standby",true);
                        self.deal_atk_end();
                    }),
                ));
            }
            else
            {
                skill.role.runAction(cc.sequence(
                    cc.delayTime(delay_time),                    
                    cc.callFunc(function(){                        
                        skill.role.getComponent(sp.Skeleton).setAnimation(0,"standby",true);
                        self.deal_atk_end();
                    }),
                ));
            }

            //如果还有子弹，也需要额外处理
            let bullet_id = skill_info.bullet_id[0];
            let bullet_num = skill_info.bullet_num[0];
            if (skill.new_bullet_id.length > 0)
            {
                bullet_id = skill.new_bullet_id[0];
                bullet_num = skill.add_bullet_num[0];
            }
            if(bullet_id > 0)
            {
                this.deal_far_skill(skill,skill_info);
            }
        }
        else if(skill_info.skill_type == 1)//远程普攻
        {
            //直接攻击
            console.log("远程普攻");
            //skill.role.stopAllActions();
            skill.role.runAction(cc.sequence(
                cc.callFunc(function(){
                    SoundManager.Instance.playSoundEffect2(skill_info.sound_path);
                    if (skill.role.getComponent(sp.Skeleton).findAnimation("skill") != null)
                        skill.role.getComponent(sp.Skeleton).setAnimation(0,"skill",false);
                    else
                        skill.role.getComponent(sp.Skeleton).setAnimation(0,"attack",false);
                }),
                cc.delayTime(0.7),
                cc.callFunc(function(){
                    console.log("setAnimation attack");
                    self.deal_atk(skill,skill_info);
                }),
                cc.delayTime(1),
                cc.callFunc(function(){
                    skill.role.getComponent(sp.Skeleton).setAnimation(0,"standby",true);
                    self.deal_atk_end();
                }),
            ));

             //如果还有子弹，也需要额外处理
             let bullet_id = skill_info.bullet_id[0];
             let bullet_num = skill_info.bullet_num[0];
             if (skill.new_bullet_id.length > 0)
             {
                 bullet_id = skill.new_bullet_id[0];
                 bullet_num = skill.add_bullet_num[0];
             }
             if(bullet_id > 0)
             {
                 this.deal_far_skill(skill,skill_info);
             }
        }
        else//远程技能
        {
            SoundManager.Instance.playSoundEffect2(skill_info.sound_path);
            this.deal_far_skill(skill,skill_info);
        }
    }

    //判断当前攻方是否 没有下一次近战了？
    not_next_close_atk(skill:skill)
    {
        for (let i = this.curr_deal_index; i < this.all_skill.length; i++)
        {
            if (this.all_skill[i] != skill && this.all_skill[i].curr_time >= this.all_skill[i].begin_huihe - 1 && this.all_skill[i].role == skill.role)
            {
                let skill_info = ConfigData.Instance.skillInfoMap.get(this.all_skill[i].id);
                
                if(skill.role.getComponent("base_info").angry < skill_info.need_angry || skill.role.getComponent("base_info").curr_hp <= 0)
                {
                    continue;
                }
        
                if(skill.role.getComponent("base_info").dong_count > 0)
                {
                    continue;
                }
        
                if(skill_info.need_cartoon == 0)
                {
                    continue;
                }
        
                //如果所有敌人都死了，就不要执行了
                if(this.is_all_enemy_die())
                {                    
                    continue;
                }
                
                if(skill_info.distance == 1)
                {
                    console.log("发现后续还有一个近战技能：",skill_info.skill_name);
                    return false;
                }
            }
        }
        return true;
    }


    deal_far_skill(skill:skill,skill_info:SkillInfo)
    {
        console.log("远程技能");
        let self = this;
        let res = ConfigData.Instance.resourceInfoMap.get(parseInt(skill_info.fx_path));
        if(res == null)
        {
            console.log("找不到resource",parseInt(skill_info.fx_path));
            this.deal_atk_end();
            return; 
        }

        let bullet_id = skill_info.bullet_id[0]
        let bullet_num = skill_info.bullet_num[0];
        if (skill.new_bullet_id.length > 0)
        {
            bullet_id = skill.new_bullet_id[0];
            bullet_num = skill.add_bullet_num[0];
        }
        let bullet = ConfigData.Instance.bulletInfoMap.get(bullet_id);
        // if(bullet == null)
        // {
        //     console.log("错误的bullet，",skill_info,bullet_id,skill.new_bullet_id);

        //     this.deal_atk_end();
        //     return;
        // }
        //bullet_num = 2;//测试数据
        
        let obj;
        if (skill.camp == 0)
            obj = this.all_monster_list[0];
        else
            obj = this.all_player_list[0];

        let skill_list = new Array<cc.Node>(4);
        let spine_time = new Array<any>(4);
        let spine_total_time = new Array<any>(4);
        let ani_name = new Array<string>(4);
        if(res.front_spine != null && res.front_spine != "")
        {
            skill_list[0] = cc.instantiate(this.skill_prefab);
            //skill_list[0].parent = all_game_data.Instance.front_effect;
            skill_list[0].x = skill.role.x;
            if(res.front_spine_pos == 2)
                skill_list[0].y = skill.role.y+300;
            else
                skill_list[0].y = skill.role.y;

            skill_list[0].angle = res.front_spine_angle;
            AssetUtils.loadSpine(skill_list[0].getComponent(sp.Skeleton), "spine/" + res.front_spine, null, () => {
                //skill_list[0].getComponent(sp.Skeleton).setAnimation(0,res.front_ani_name, false);                  
                console.log("加载",res.front_spine,"成功");              
            }, this);
            spine_time[0] = res.front_main_frame * 0.033;
            spine_total_time[0] = res.front_max_frame * 0.033;
            ani_name[0] = res.front_ani_name;
        }

        if(res.bullet_spine != null && res.bullet_spine != "")
        {
            skill_list[1] = cc.instantiate(this.skill_prefab);
            //skill_list[1].parent = all_game_data.Instance.front_effect;
            skill_list[1].x = skill.role.x;
            skill_list[1].y = skill.role.y+300;
            AssetUtils.loadSpine(skill_list[1].getComponent(sp.Skeleton), "spine/" + res.bullet_spine, null, () => {
                //skill_list[1].getComponent(sp.Skeleton).setAnimation(0,res.bullet_ani_name, false);  
                console.log("加载",res.bullet_spine,"成功");                            
            }, this);
            if(bullet_num >= 2)//子弹多，那就速度快一些
            {
                spine_time[1] = 0.2;
                spine_total_time[1] = 0.2;
            }
            else
            {
                spine_time[1] = 0.5;
                spine_total_time[1] = 0.5;
            }
            ani_name[1] = res.bullet_ani_name;
        }

        if(res.back_spine != null && res.back_spine != "")
        {
            skill_list[2] = cc.instantiate(this.skill_prefab);
            //skill_list[2].parent = all_game_data.Instance.front_effect;
            skill_list[2].x = obj.x;
            skill_list[2].y = obj.y;
            skill_list[2].angle = res.back_spine_angle;
            AssetUtils.loadSpine(skill_list[2].getComponent(sp.Skeleton), "spine/" + res.back_spine, null, () => {
                //skill_list[2].getComponent(sp.Skeleton).setAnimation(0,res.back_spine_ani_name, false);    
                console.log("加载",res.back_spine,"成功");             
            }, this);
            spine_time[2] = res.back_main_frame * 0.033;
            spine_total_time[2] = res.back_max_frame * 0.033;
            ani_name[2] = res.back_spine_ani_name;
        }

        if(res.obj_spine != null && res.obj_spine != "")
        {
            skill_list[3] = cc.instantiate(this.skill_prefab);
            //skill_list[3].parent = all_game_data.Instance.front_effect;
            skill_list[3].x = obj.x;
            skill_list[3].y = obj.y + 100;
            AssetUtils.loadSpine(skill_list[3].getComponent(sp.Skeleton), "spine/" + res.obj_spine, null, () => {
                //skill_list[3].getComponent(sp.Skeleton).setAnimation(0,res.obj_spine_ani_name, false);           
                console.log("加载",res.obj_spine,"成功");       
            }, this);
            spine_time[3] = res.obj_spine_main_frame * 0.033;
            spine_total_time[3] = res.obj_spine_max_frame * 0.033;
            ani_name[3] = res.obj_spine_ani_name;
        }

        let delay_time = 0.5;

        for (let i = 0; i < skill.atk_count; i++)
        {
            if (skill_list[0])
            {
                skill.role.runAction(cc.sequence(
                    cc.delayTime(delay_time),
                    cc.callFunc(function(){
                        if(i > 0)
                            skill_list[0].x -= 2999;
                        skill_list[0].parent = all_game_data.Instance.front_effect;
                        skill_list[0].getComponent(sp.Skeleton).setAnimation(0,ani_name[0], false)
                    }),
                    cc.delayTime(spine_total_time[0]),
                    cc.callFunc(function(){
                        skill_list[0].x += 2999;
                    })
                ));
                //这个特殊处理一下
                if(skill_info.skill_id == 100601)
                {
                    setTimeout(function(){
                        cc.game.emit("player_drop_effect");
                    },delay_time * 1000);

                    setTimeout(function(){
                        self.deal_far_skill_atk(skill);
                    },delay_time * 1000 + 300);
                }
                
                delay_time += spine_time[0];
                
            }

            if (skill_list[1])
            {
                let src_pos = skill_list[1].getPosition();     
                src_pos.x = skill.role.x;
                src_pos.y = skill.role.y+300;

                let obj_pos = obj.getPosition();
                obj_pos.y += 100;
                skill_list[1].angle = MyMathUtills.GetShootAngle(src_pos,obj_pos);

                for (let j = 0; j < bullet_num; j++)
                {
                    skill_list[1].runAction(cc.sequence(
                        cc.delayTime(delay_time),
                        cc.callFunc(function(){                            
                            skill_list[1].parent = all_game_data.Instance.front_effect;
                            skill_list[1].getComponent(sp.Skeleton).setAnimation(0,ani_name[1], false)
                            if(bullet)
                                SoundManager.Instance.playSoundEffect2(bullet.sound_path);
                        }),
                        cc.moveTo(0,src_pos.x,src_pos.y),
                        cc.moveTo(spine_time[1],obj.x,obj.y+100),
                        cc.callFunc(function(){
                            self.deal_bullet_atk(skill,bullet);
                            skill_list[1].x = 9999;
                        })
                    ));

                    delay_time += spine_time[1];
                }
            }

            if (skill_list[2])
            {
                skill.role.runAction(cc.sequence(
                    cc.delayTime(delay_time),
                    cc.callFunc(function(){
                        skill_list[2].parent = all_game_data.Instance.front_effect;
                        skill_list[2].getComponent(sp.Skeleton).setAnimation(0,ani_name[2], false);
                        if(bullet == null)
                        {
                            self.deal_far_skill_atk(skill);
                        }
                        else if (skill_list[1] == null)
                        {
                            self.deal_bullet_atk(skill,bullet);
                        }
                    }),
                    cc.delayTime(spine_total_time[2]),
                    cc.callFunc(function(){
                        skill_list[2].removeFromParent(false);
                    })
                ));
                delay_time += spine_time[2];
            }

            if (skill_list[3])
            {
                skill.role.runAction(cc.sequence(
                    cc.delayTime(delay_time),
                    cc.callFunc(function(){
                        skill_list[3].parent = all_game_data.Instance.front_effect;
                        skill_list[3].getComponent(sp.Skeleton).setAnimation(0,ani_name[3], false)
                    }),
                    cc.delayTime(spine_total_time[3]),
                    cc.callFunc(function(){
                        skill_list[3].removeFromParent(false);
                    })
                ));
                delay_time += spine_time[3];
            }
        }

        skill.role.runAction(cc.sequence(
            cc.delayTime(delay_time),
            cc.callFunc(function(){
                self.deal_atk_end();
            }),
        ));
        
    }

    //处理远程技能（没有子弹）的掉血
    deal_far_skill_atk(skill:skill)
    {
        let skill_info = ConfigData.Instance.skillInfoMap.get(skill.id);
        this.find_obj(skill,skill_info.atk_num == 2);
        let hurt = skill_info.damage;
        if (skill.add_atk > 0)
        {
            hurt += (hurt * skill.add_atk);
        }
        let nnn = all_game_data.Instance.sub_hp(skill.role,skill.obj[0], skill_info.dmg_type, hurt, skill_info.atk_count, skill_info.atk_time);
        if(nnn == 0 && skill.obj[0])
        {
            skill.obj[0].getComponent(sp.Skeleton).setAnimation(0,"die",false);
            this.del_Skill(skill.obj[0]);
            this.battle_end(skill.obj[0]);
        }
        else
        {
            if(skill.obj[0])
                skill.obj[0].getComponent(sp.Skeleton).setAnimation(0,"hit",false);
        }

        //还要继续处理引起的buff
        if(skill_info.buff_list && skill_info.buff_list.length > 0)
        {
            for (let i = 0; i < skill_info.buff_list.length; i++)
            {
                if (Math.random() < skill_info.buff_rate[i])
                {
                    let buff = ConfigData.Instance.buffInfoMap.get(skill_info.buff_list[i]);
                    this.deal_buff(skill, buff, skill.obj[0]);
                }
            }
        }
    }

    //处理子弹引起的掉血
    deal_bullet_atk(skill:skill,bullet:BulletInfo)
    {
        if(bullet == null)
        {
            return;
        }

        this.find_obj(skill,bullet.atk_num == 2);
       
        let hurt = bullet.damage;
        if (skill.add_atk > 0)
        {
            hurt += (hurt * skill.add_atk);
        }
        let nnn = all_game_data.Instance.sub_hp(skill.role,skill.obj[0], bullet.dmg_type, hurt, bullet.atk_count, bullet.atk_time);
        if(nnn == 0 && skill.obj[0])
        {
            skill.obj[0].getComponent(sp.Skeleton).setAnimation(0,"die",false);
            this.del_Skill(skill.obj[0]);
            this.battle_end(skill.obj[0]);
        }
        else
        {
            if(skill.obj[0])
                skill.obj[0].getComponent(sp.Skeleton).setAnimation(0,"hit",false);
        }

        //还要继续处理子弹引起的buff
        if (bullet.special_buff && bullet.special_buff.length > 0)
        {
            for (let i = 0; i < bullet.special_buff.length; i++)
            {
                if (Math.random() < bullet.buff_rate[i])
                {
                    let buff = ConfigData.Instance.buffInfoMap.get(bullet.special_buff[i]);
                    this.deal_buff(skill, buff, skill.obj[0]);
                }
            }
        }
    }

    //处理具体的攻击掉血
    deal_atk(skill:skill,skill_info:SkillInfo,is_ji_tui:boolean = false)
    {
        let self = this;
        console.log("deal_atk",skill.role.name,skill_info);
        // if (skill_info.bullet_id.length > 0)
        // {
        //     //子弹飞出
        //     if (skill.camp == 0)
        //         skill.obj[0] = this.all_monster_list[0];
        //     else
        //         skill.obj[0] = this.all_player_list[0];
        //     this.deal_bullet(skill.role,skill.obj[0],skill_info);
        // }
        // else
        {
            //敌人直接掉血
            this.find_obj(skill,skill_info.atk_num == 2);
            let hurt = skill_info.damage;
            if (skill.add_atk > 0)
            {
                hurt += (hurt * skill.add_atk);
            }
            let nnn = all_game_data.Instance.sub_hp(skill.role,skill.obj[0], skill_info.dmg_type, hurt, skill_info.atk_count, skill_info.atk_time);
            if(nnn == 0 && skill.obj[0])
            {
                skill.obj[0].getComponent(sp.Skeleton).setAnimation(0,"die",false);
                this.del_Skill(skill.obj[0]);
                this.battle_end(skill.obj[0]);
            }
            else if(skill.obj[0])
            {
                skill.obj[0].getComponent(sp.Skeleton).setAnimation(1,"color",false);
                skill.obj[0].getComponent(sp.Skeleton).setAnimation(0,"hit",false);
                if (is_ji_tui)
                {
                    if (skill.camp == 0)
                        skill.obj[0].runAction(cc.sequence(
                            cc.moveBy(0.2,100,0),
                            cc.moveBy(0.2,-100,0),
                        ));
                    else
                        skill.obj[0].runAction(cc.sequence(
                            cc.moveBy(0.2,-100,0),
                            cc.moveBy(0.2,100,0),
                        ));
                }
                cc.game.emit("shake_screen",is_ji_tui);
            }
        }
    }

    deal_atk_end()
    {
        this.is_deal_skill = false;
    }

    // deal_bullet(src,obj,skill_info:SkillInfo)
    // {
    //     console.log("deal_bullet");
    //     let self = this;
    //     let bullet = cc.instantiate( all_game_data.Instance.skill_prefab[0]);
    //     bullet.parent = all_game_data.Instance.front_effect;
    //     bullet.x = src.x;
    //     bullet.y = src.y+160;
    //     let src_pos = src.getPosition();
    //     src_pos.y += 160;
    //     let obj_pos = obj.getPosition();
    //     obj_pos.y += 100;
    //     bullet.angle = MyMathUtills.GetShootAngle(src_pos,obj_pos);
    //     console.log("bullet.angle",bullet.angle);
    //     bullet.runAction(cc.sequence(
    //         cc.moveTo(1,obj.x,obj.y+100),
    //         cc.callFunc(function(){
    //             bullet.removeFromParent();
    //             let nnn = all_game_data.Instance.sub_hp(src,obj, skill_info.dmg_type, skill_info.damage, skill_info.atk_count, skill_info.atk_time);
    //             if(nnn == 0)
    //             {
    //                 obj.getComponent(sp.Skeleton).setAnimation(0,"die",false);
    //                 self.battle_end(obj);
    //             }
    //             else
    //             {
    //                 obj.getComponent(sp.Skeleton).setAnimation(0,"hit",false);
    //             }
    //             self.is_deal_skill = false;
    //         }),
    //         cc.delayTime(0.5),
    //         cc.callFunc(function(){
    //             self.is_deal_skill = false;
    //         }),
    //     ));
    // }

    add_Skill(skill:skill)
    {
        let skill_info = ConfigData.Instance.skillInfoMap.get(skill.id);
        if(skill_info.need_cartoon == 0)
        {
            //增强性的
            if (skill_info.buff_list && skill_info.buff_list.length > 0)
            {
                for (let i = 0; i < skill_info.buff_list.length; i++)
                {
                    let buff = ConfigData.Instance.buffInfoMap.get(skill_info.buff_list[i]);
                    this.deal_buff(skill,buff,null);
                }
            }
        }

        this.all_skill.push(skill);
    }

    del_Skill(obj:cc.Node)
    {
        for (let i = 0; i < this.all_skill.length; i++)
        {
            if (this.all_skill[i].role == obj)
            {
                this.all_skill.splice(i,1);
                i--;
            }
        }
    }

    deal_buff(skill:skill,buff:BuffInfo,obj:cc.Node)
    {
        for (let i = 0; i < buff.buff_type.length; i++)
        {
            switch(buff.buff_type[i])
            {
                case 1://减少生命
                    if (buff.target_type[0] == 1)
                    {
                        console.log("减少生命",buff.damage[i]*100,"%");
                        this.game_scene.change_attr(8,buff.damage[i]*100);  
                    }
                    else if(obj && buff.target_type[0] == 3)//固定角色
                    {
                        obj.getComponent("base_info").sub_hp_per(buff.damage[i]*100);
                        if (obj.getComponent("base_info").curr_hp <= 0)
                        {
                            obj.getComponent(sp.Skeleton).setAnimation(0,"die",false);
                            this.del_Skill(obj);
                            this.battle_end(obj);
                        }
                    }
                    break;
                case 2://减少攻击力  
                    if (buff.target_type[0] == 1)
                    {
                        console.log("减少攻击力",buff.damage[i]*100,"%");
                        this.game_scene.change_attr(5,buff.damage[i]*100);   
                    }
                    else if(obj && buff.target_type[0] == 3)//固定角色
                    {
                        obj.getComponent("base_info").sub_atk_per(buff.damage[i]*100);
                    }
                    break;
                case 3://减少防御力 
                    if (buff.target_type[0] == 1)
                    {
                        console.log("减少防御力",buff.damage[i]*100,"%");
                        this.game_scene.change_attr(10,buff.damage[i]*100);   
                    }
                    else if(obj && buff.target_type[0] == 3)//固定角色
                    {
                        obj.getComponent("base_info").sub_def_per(buff.damage[i]*100);
                    }
                    break;
                case 4://恢复生命   
                    if (buff.target_type[0] == 1)
                    {
                        console.log("恢复生命",buff.damage[i]*100,"%");
                        this.game_scene.change_attr(7,buff.damage[i]*100); 
                    }
                    else if(obj && buff.target_type[0] == 3)//固定角色
                    {
                        obj.getComponent("base_info").add_hp_per(buff.damage[i]*100);
                    }
                    break;
                case 5://恢复怒气  
                    if (buff.target_type[0] == 1)
                    {
                        console.log("恢复怒气",buff.damage[i]);
                        this.game_scene.add_angry(buff.damage[i]);
                    }
                    else if(obj && buff.target_type[0] == 3)//固定角色
                    {
                        obj.getComponent("base_info").add_angry(buff.damage[i]*100);
                    }
                    break;
                case 6://跳过本回合 duration    
                    if(buff.target_type[0] == 2)//所有敌人
                    {
                        if (skill.camp == 0)
                        {
                            //怪被冻
                            for (let n = 0; n < this.all_monster_list.length; n++)
                            {
                                this.all_monster_list[n].getComponent("base_info").set_dong(buff.duration);
                            }                            
                        }
                        else
                        {
                            //玩家被冻
                            for (let n = 0; n < this.all_player_list.length; n++)
                            {
                                this.all_player_list[n].getComponent("base_info").set_dong(buff.duration);
                            }
                        }
                    }         
                    break;
                case 7://冰冻 duration
                    if(buff.target_type[0] == 2)//所有敌人
                    {
                        if (skill.camp == 0)
                        {
                            //怪被冻
                            for (let n = 0; n < this.all_monster_list.length; n++)
                            {
                                this.all_monster_list[n].getComponent("base_info").set_dong(buff.duration);
                            }
                        }
                        else
                        {
                            //玩家被冻
                            for (let n = 0; n < this.all_player_list.length; n++)
                            {
                                this.all_player_list[n].getComponent("base_info").set_dong(buff.duration);
                            }
                        }
                    }       
                    break;
                case 8://减少技能CD-需配置技能ID  
                    for (let ii = 0; ii < this.all_skill.length; ii++)
                    {
                        let skill_info = ConfigData.Instance.skillInfoMap.get(this.all_skill[ii].id);
                        if (skill_info.skill_id == buff.target_value[i])
                        {
                            console.log("",skill_info.skill_name,"的CD 减少了：",buff.damage[i]);
                            this.all_skill[ii].new_cd -= buff.damage[i];
                            
                        }
                    }
                    break;  
                case 9://增加投射物个数-需配置技能ID  
                    for (let ii = 0; ii < this.all_skill.length; ii++)
                    {
                        let skill_info = ConfigData.Instance.skillInfoMap.get(this.all_skill[ii].id);
                        if (skill_info.skill_id == buff.target_value[i])
                        {
                            console.log("",skill_info.skill_name,"的改变子弹数量：+",buff.target_value[i]," x ",buff.damage[i]);
                            let bullet_id = skill_info.bullet_id[0];
                            this.all_skill[ii].new_bullet_id.push(bullet_id);
                            this.all_skill[ii].add_bullet_num.push(buff.damage[i]);
                        }
                    }
                    break;  
                case 10://减少最终伤害    
                    if (buff.target_type[0] == 1)
                    {
                        if (skill.camp == 0)
                        {
                            this.all_player_list[0].getComponent("base_info").sub_hurt = buff.damage[i];
                        }
                        else
                        {
                            for (let n = 0; n < this.all_monster_list.length; n++)
                            {
                                this.all_monster_list[n].getComponent("base_info").sub_hurt = buff.damage[i];
                            }
                        }
                    }
                    break;
                case 11://增加生命-数值面板会变化
                    console.log("增加生命",buff.damage[i]*100,"%");
                    this.game_scene.change_attr(7,buff.damage[i]*100);
                    break;
                case 12://增加攻击力-数值面板会变化  
                    console.log("增加攻击力",buff.damage[i]*100,"%");
                    this.game_scene.change_attr(4,buff.damage[i]*100); 
                    break; 
                case 13://增加防御力-数值面板会变化  
                    console.log("增加防御力",buff.damage[i]*100,"%");
                    this.game_scene.change_attr(9,buff.damage[i]*100);
                    break;  
                case 14://获得护盾   
                    if (buff.target_type[0] == 1)//自己获得护盾
                    {
                        skill.role.getComponent("base_info").add_dun(buff.damage[i],buff.trigger_value);
                    }
                    else if(obj && buff.target_type[0] == 3)//固定角色
                    {
                        obj.getComponent("base_info").add_dun(buff.damage[i],buff.trigger_value);
                    }
                    break; 
                case 15://普通攻击增加投射物-配置投射物ID
                    for (let ii = 0; ii < this.all_skill.length; ii++)
                    {
                        let skill_info = ConfigData.Instance.skillInfoMap.get(this.all_skill[i].id);
                        if (skill_info.skill_type == 1)
                        {
                            console.log("",skill_info.skill_name,"的增加子弹：+",buff.target_value[i]," x ",buff.damage[i]);
                            this.all_skill[ii].new_bullet_id.push(buff.target_value[i]);
                            this.all_skill[ii].add_bullet_num.push(buff.damage[i]);
                        }
                    }
                    break;
                case 16://改变投射物等级
                    for (let ii = 0; ii < this.all_skill.length; ii++)
                    {
                        let skill_info = ConfigData.Instance.skillInfoMap.get(this.all_skill[ii].id);
                        if (skill_info.bullet_id[0] == buff.target_value[i])
                        {
                            console.log("",skill_info.skill_name,"的子弹变化了：+",buff.damage[i]);
                            this.all_skill[ii].new_bullet_id.push(buff.damage[i]);
                            this.all_skill[ii].add_bullet_num.push(skill_info.bullet_num[0]);
                        }
                    }
                    break;
                case 17://增加冰冻成功率    
                    break;
                case 18://增加怒气技伤害 
                    for (let ii = 0; ii < this.all_skill.length; ii++)
                    {
                        let skill_info = ConfigData.Instance.skillInfoMap.get(this.all_skill[ii].id);
                        if (skill_info.skill_type == 2)
                        {
                            console.log("",skill_info.skill_name,"的伤害：+",buff.damage[i]);
                            this.all_skill[ii].add_atk = buff.damage[i];
                        }
                    }
                    break;
                case 19://百分比增加战斗中金币掉落
                    break;
                case 20://改变某类技能的连续释放次数
                    //找skill_type = buff.target_value[i]的技能，让其use_times变化为buff.damage[i];
                    for (let ii = 0; ii < this.all_skill.length; ii++)
                    {
                        let skill_info = ConfigData.Instance.skillInfoMap.get(this.all_skill[ii].id);
                        if (skill_info.skill_type == buff.target_value[i])
                        {
                            console.log("",skill_info.skill_name,"的攻击次数变为了：",buff.damage[i]);
                            this.all_skill[ii].atk_count = buff.damage[i];
                        }
                    }
                    break;
                case 21://改变指定技能的连续释放次数
                    //找skill_type = buff.target_value[i]的技能，让其use_times变化为buff.damage[i];
                    for (let ii = 0; ii < this.all_skill.length; ii++)
                    {
                        let skill_info = ConfigData.Instance.skillInfoMap.get(this.all_skill[ii].id);
                        if (skill_info.skill_id == buff.target_value[i])
                        {
                            console.log("",skill_info.skill_name,"的攻击次数变为了：",buff.damage[i]);
                            this.all_skill[ii].atk_count = buff.damage[i];
                        }
                    }
                    break;
            }
        }
    }

    //发现一个攻击目标
    find_obj(skill:skill,is_all:boolean)
    {
        let obj = null;
        let index = 0;
        if (skill.camp == 0)
        {
            for (let i = 0; i < this.all_monster_list.length; i++)
            {
                if(!this.all_monster_list[i].getComponent("base_info").is_die)
                {
                    obj = this.all_monster_list[i];
                    skill.obj[index] = obj;
                    index++;
                    if (!is_all)
                    {
                        break;
                    }
                }
            }
        }
        else
        {
            obj = this.all_player_list[0];
            skill.obj[0] = obj;
        }

        //return obj;
    }

    //得到距离
    get_obj_dis(skill:skill)
    {
        let obj = null;
        if (skill.camp == 0)
        {
            for (let i = 0; i < this.all_monster_list.length; i++)
            {
                if(!this.all_monster_list[i].getComponent("base_info").is_die)
                {
                    obj = this.all_monster_list[i];
                    return Math.abs(obj.x - skill.role.x);
                }
            }
        }
        else
        {
            obj = this.all_player_list[0];
            return Math.abs(obj.x - skill.role.x);
        }
        return 0;
    }

    del_all_skill()
    {
        this.all_skill.splice(0,100);
    }

    is_all_enemy_die()
    {
        for (let i = 0; i < this.all_monster_list.length; i++)
        {
            if(this.all_monster_list[i].active && this.all_monster_list[i].getComponent("base_info").curr_hp > 0)
            {
                return false;
            }
        }
        return true;
    }

    battle_end(obj:cc.Node)
    {
        let self = this;
        //如果玩家死了，就结束了
        if(this.all_player_list[0].active && this.all_player_list[0].getComponent("base_info").is_die)
        {
            for (let i = 0; i < self.all_monster_list.length; i++)
            {
                self.all_monster_list[i].stopAllActions();
            }
            for (let i = 0; i < self.all_monster_list.length; i++)
            {
                self.all_monster_list[i].active = false;
            }
            self.end();
            self.game_scene.game_end();
            return;
        }


        //先判断是不是所有的怪都死了
        for (let i = 0; i < this.all_monster_list.length; i++)
        {
            if(this.all_monster_list[i].active && !this.all_monster_list[i].getComponent("base_info").is_die)
            {
                console.log("怪还没有死光，继续");
                return;
            }
        }

        console.log("战斗结束了");
        this.is_pause = true;
        //this.battle_end_fun();
        
        setTimeout(function(){
            for (let i = 0; i < self.all_monster_list.length; i++)
            {
                self.all_monster_list[i].stopAllActions();
            }
            for (let i = 0; i < self.all_monster_list.length; i++)
            {
                self.all_monster_list[i].active = false;
            }
            // for (let i = 0; i < self.all_player_list.length; i++)
            // {
            //     self.all_player_list[i].stopAllActions();
            // }            
            self.end();
            self.game_scene.continue_move();
        },2100);
        
    }
}