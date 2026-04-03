// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

import ConfigData from "./ConfigData";
import QuestInfo from "./info/QuestInfo";
import NpcTalkInfo from "./info/NpcTalkInfo";
import PlayerDataManager,{ItemDataStructure} from "./PlayerDataManager";
import TalentInfo from "./info/Talent"
import TalentState from "./info/TalentState";

const {ccclass, property} = cc._decorator;

export default class all_game_data {

    private static _instance: all_game_data;
    
    game_level:number = 1;       //当前关卡
    day:number = 1;         //当前天

    level:number = 0;       //玩家在当前关卡中的等级
    exp:number = 0;
    max_hp:number = 150;
    hp:number = 150;
    atk:number = 20;
    def:number = 20;

    talk_max_index:number = 0;
    talk_index:number = 0;
    curr_talk:NpcTalkInfo = null;

    front_effect:cc.Node = null;
    skill_prefab:Array<cc.Prefab> = new Array<cc.Prefab>();
    learn_skill = [];       //已经学会的额外技能

    navigation_str:string = "";

    static get Instance(): all_game_data {
        if (this._instance == null) {
            this._instance = new all_game_data();
        }
        return this._instance;
    }

    load_role_info(templateId:number, is_player:boolean = false)
    {
        let role = ConfigData.Instance.roleInfoMap.get(templateId);
        if(role)
        {
            if (is_player)
            {
                //基础和天赋
                this.max_hp = role.hp + PlayerDataManager.Instance.playerData.talent_hp;
                this.hp = role.hp + PlayerDataManager.Instance.playerData.talent_hp;
                this.atk = role.atk + PlayerDataManager.Instance.playerData.talent_atk;
                this.def = role.def + PlayerDataManager.Instance.playerData.talent_def;

                //装备的效果
                let all_equip = PlayerDataManager.Instance.getAllEquipData();
                for (const equipId in all_equip) 
                {
                    const equipData: ItemDataStructure = all_equip[equipId];
                    const itemInfo = ConfigData.Instance.itemInfoMap.get(equipData.id);
                    if (itemInfo) 
                    {
                        for (let i = 0; i < itemInfo.attr_type.length; i++)
                        {
                            switch(itemInfo.attr_type[i])
                            {
                                case 1://1攻击力
                                    this.atk += itemInfo.attr_valule[i];
                                    break;
                                case 2://2生命值
                                    this.max_hp += itemInfo.attr_valule[i];
                                    this.hp = this.max_hp;
                                    break;
                                case 3://3防御力
                                    this.def += itemInfo.attr_valule[i];
                                    break;
                                case 4://4暴击率
                                    break;
                                case 5://5闪避率
                                    break;
                            }
                        }
                    }
                }
            }
        }
        return role;
    }

    init(level:number)
    {
        this.game_level = level;
        this.day = 1;
        this.level = 0;
        this.exp = 0;
        this.learn_skill = [];
    }

    init_quest_index()
    {
        let quest = this.get_quest_info();
        if (quest)
        {
            this.talk_max_index = quest.value.length;
            this.talk_index = 0;
        }
    }

    get_quest_info()
    {
        let info:QuestInfo = null;
        ConfigData.Instance.questInfoMap.forEach((value , key) =>{
            if (value.level == this.game_level && value.day == this.day)
            {
                info = value;
                return;
            }
        });
        if(info && this.talk_max_index == 0)
        {
            this.talk_max_index = info.value.length;
            this.talk_index = 0;
        }
        return info;
    }

    get_quest_info_from_day(day)
    {
        let info:QuestInfo = null;
        ConfigData.Instance.questInfoMap.forEach((value , key) =>{
            if (value.level == this.game_level && value.day == day)
            {
                info = value;
                return;
            }
        });
        return info;
    }

    //得到指定ID的npc_talk
    get_npc_talk_info(id)
    {
        this.curr_talk = ConfigData.Instance.npcTalkInfoMap.get(id);
        return ConfigData.Instance.npcTalkInfoMap.get(id);
    }

    //得到随机后的一条talk_info
    get_rand_npc_talk_info()
    {
        let quest = this.get_quest_info();
        if (quest)
        {
            this.init_quest_index();
            let info:Array<NpcTalkInfo> = new Array<NpcTalkInfo>();
            ConfigData.Instance.npcTalkInfoMap.forEach((value , key) =>{
                if (value.talk_group == quest.value[this.talk_index])
                {
                    info.push(value);
                }
            });
            //根据probability随机出一条具体的npc talk
            if(info.length > 0)
            {
                let total_value = 0;
                for (let i = 0; i < info.length; i++)
                {
                    total_value += info[i].probability;
                }
                let rand_value = Math.ceil(Math.random() * total_value);
                for (let i = 0; i < info.length; i++)
                {
                    if (rand_value <= info[i].probability)
                    {
                        this.curr_talk = info[i];
                        return info[i];
                    }
                    else
                    {
                        rand_value -= info[i].probability;
                    }
                }
            }
        }
        console.log("get_rand_npc_talk_info==null",quest,this.talk_index);
        return null;
    }

    getAttrName(attr_index,value)
    {
        let str = ["","增加经验", "增加百分比血上限", "减小百分比血上限", "增加百分比攻击", "减少百分比攻击", "增加金币","增加百分比生命","减少百分比生命"];
        return str[attr_index] + "+" + value;
    }

    change_attr_value(attr_type,attr_value)
    {
        //属性变化类型1 1增加经验     2增加百分比血上限     3减小百分比血上限     4增加百分比攻击     5减少百分比攻击     6增加金币    7增加百分比生命    8减少百分比生命   9增加百分比防御    10减少增加百分比防御
        switch(attr_type)
        {
            case 1:
                all_game_data.Instance.exp += attr_value;
                if (all_game_data.Instance.exp > 100)
                {
                    all_game_data.Instance.level++;
                    all_game_data.Instance.exp -= 100;
                    cc.game.emit("level_up");
                }
                break;
            case 2:
                all_game_data.Instance.max_hp += Math.ceil(all_game_data.Instance.max_hp * attr_value / 100);
                all_game_data.Instance.hp += Math.ceil(all_game_data.Instance.hp * attr_value / 100);
                break;
            case 3:
                all_game_data.Instance.max_hp -= Math.ceil(all_game_data.Instance.max_hp * attr_value / 100);
                all_game_data.Instance.hp -= Math.ceil(all_game_data.Instance.hp * attr_value / 100);
                break;
            case 4:
                all_game_data.Instance.atk += Math.ceil(all_game_data.Instance.atk * attr_value / 100);
                break;
            case 5:
                all_game_data.Instance.atk -= Math.ceil(all_game_data.Instance.atk * attr_value / 100);
                break;
            case 6:
                break;
            case 7:
                all_game_data.Instance.hp += Math.ceil(all_game_data.Instance.max_hp * attr_value / 100);
                if(all_game_data.Instance.hp > all_game_data.Instance.max_hp)
                    all_game_data.Instance.hp = all_game_data.Instance.max_hp;
                break;
            case 8:
                all_game_data.Instance.hp -= Math.ceil(all_game_data.Instance.max_hp * attr_value / 100);
                break;    
            case 9:
                all_game_data.Instance.def += Math.ceil(all_game_data.Instance.def * attr_value / 100);
                break;   
            case 10:
                all_game_data.Instance.def -= Math.ceil(all_game_data.Instance.def * attr_value / 100);
                break;                                  
        }
    }

    //减血
    sub_hp(src:cc.Node, obj:cc.Node, dmg_type, damage, atk_count, atk_time)
    {
        if(obj == null)
        {
            return;
        }
        let n = 0;
        if(dmg_type == 1)//1基于攻击力        2基于生命值        3基于防御力        
            n = Math.max(1, damage * (src.getComponent("base_info").atk - obj.getComponent("base_info").def));
        else if(dmg_type == 2)
            n = Math.max(1, damage * (src.getComponent("base_info").max_hp - obj.getComponent("base_info").def));
        else if(dmg_type == 2)
            n = Math.max(1, damage * (src.getComponent("base_info").def - obj.getComponent("base_info").def));

        if (obj.getComponent("base_info").sub_hurt > 0)
        {
            n = n - n * obj.getComponent("base_info").sub_hurt;
        }

        if (atk_count <= 1)
        {
            obj.getComponent("base_info").sub_hp(n);
            if (obj.getComponent("base_info").is_player)
            {
                this.hp -= n;
                if (this.hp < 0)
                    this.hp = 0;
                cc.game.emit("change_attr");
            }
            console.log(obj.name,"sub_hp:",n,obj.getComponent("base_info").curr_hp);
            return Math.max(0, obj.getComponent("base_info").curr_hp);
        }
        else 
        {
            let self = this;
            for (let i = 0; i < atk_count; i++)
            {
                setTimeout(function(){
                    obj.getComponent("base_info").sub_hp(n);
                    if (obj.getComponent("base_info").is_player)
                    {
                        self.hp -= n;
                        if (self.hp < 0)
                            self.hp = 0;
                        cc.game.emit("change_attr");
                    }
                },i*1000*atk_time);
            }

            return Math.max(0, obj.getComponent("base_info").curr_hp - atk_count * n);
        }
        
    }

    //返回3个随机技能，必须是额外技能并且能学的，按品质从低到高先取12个出来，然后从这6个里面随机3个出来
    get_rand_skill()
    {
        let skill_list = [];
        ConfigData.Instance.skillInfoMap.forEach((value , key) =>{
            if (value.skill_type == 3 && skill_list.length < 12 && !this.is_have_learn_skill(value.skill_id) && this.is_have_learn_skill2(value.need_skill))
            {
                skill_list.push(value);
            }
        });

        let return_skill = [];
        for(let i = 0; i < 3; i++)
        {
            let n = Math.floor(skill_list.length * Math.random());
            let item = skill_list[n];
            return_skill.push(item);
            skill_list.splice(n,1);
            if(skill_list.length == 0)
            {
                break;
            }
        }
        return return_skill;
    }

    //判断是不是学会了某个技能
    is_have_learn_skill(id)
    {
        for (let i = 0; i < this.learn_skill.length; i++)
        {
            if (this.learn_skill[i] == id)
            {
                return true;
            }
        }
        return false;
    }

    is_have_learn_skill2(skill_list:Array<number>)
    {
        if (skill_list == null || skill_list.length == 0)
        {
            return true;
        }

        for (let i = 0; i < skill_list.length; i++)
        {
            if(!this.is_have_learn_skill(skill_list[i]))
            {
                return false;
            }
        }
        return true;
    }

    //当到一个天赋需要多少金币
    get_talent_need_coin(type,level)
    {
        let need = 0;
        ConfigData.Instance.talentInfoMap.forEach((value , key) =>{
            if (value.talent_type == type && value.talent_level == level)
            {
                need = value.need_coin;
            }
        });
        return need;
    }

    get_talent_info(type,level)
    {
        let need:TalentInfo  = null;
        ConfigData.Instance.talentInfoMap.forEach((value , key) =>{
            if (value.talent_type == type && value.talent_level == level)
            {
                need = value;
            }
        });
        return need;
    }

    get_talent_reward(level)
    {
        let all:Array<TalentState>  = new Array<TalentState>();
        ConfigData.Instance.talentStateMap.forEach((value , key) =>{
            if (value.reward_quality > 0 && value.sumvalue >= level * 30 && value.sumvalue < level * 30 + 30)
            {
                all.push(value);
            }
        });
        return all;
    }

}