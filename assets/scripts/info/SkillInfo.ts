import StringUtils from "../utils/StringUtils";

export default class SkillInfo {

    skill_id: number;
    skill_name: string;      //技能名称
    desc: string;      //技能描述
    quality:number;     //品质1普通 2稀有 3传说
    skill_type:number;  //技能类型 1普通攻击    2怒气技    3额外技能
    skill_group:number; //技能组ID 同一组的技能，有可能会在游戏中获得技能时随机一组出现
    need_skill: Array<number>;	//前置解锁技能
    dmg_type:number;        //伤害类型1基于攻击力    2基于生命值    3基于防御力
    damage:number;      //伤害倍率
    atk_count: number;	//伤害段数
    atk_time:number;    //伤害多段数时，每次间隔多少时间
    distance: number;	//攻击距离 1近战  2远程
    add_angry: number;	//恢复怒气
    need_angry: number;	//消耗怒气
    use_times:number;   //连续释放次数
    first_use:number;   //第一次能用的回合数
    cd: number;         //技能CD（回合数）
    atk_num:number;     //命中数量1单体    2全体

    //trigger_type:number;    //触发条件类型 1无条件    2低于百分比血量    3高于百分比血量
    bullet_id:Array<number>;       //子弹ID
    bullet_num:Array<number>;       //子弹数量
    buff_list:Array<number>;    //buff
    buff_rate:number;           //效果概率 0-1区间
    icon_path:string;
    sound_path:string;
    fx_path:string;

    need_cartoon:number;          //记录是不是攻击性的技能1   0增强性的技能


    //sub_skill_time:Array<number>; //一维数组示例
    //sub_condition_value:Array<Array<number>>;//二维数组示例

    
    

    constructor(json: any) {
        this.skill_id = parseInt(json["skill_id"]);
        this.skill_name = json["skill_name"];
        this.desc = json["desc"];
        this.quality = parseInt(json["quality"]);
        this.skill_type = parseInt(json["skill_type"]);
        this.skill_group = parseInt(json["skill_group"]);
        this.need_skill = StringUtils.stringToIntList(json["need_skill"]);
        this.dmg_type = parseInt(json["dmg_type"]);
        this.damage = parseFloat(json["damage"]);
        this.atk_count = parseInt(json["atk_count"]);
        this.atk_num = parseInt(json["atk_num"]);
        this.atk_time = parseFloat(json["atk_time"]);
        this.distance = parseInt(json["distance"]);
        this.add_angry = parseInt(json["add_angry"]);
        this.need_angry = parseInt(json["need_angry"]);
        this.use_times = parseInt(json["use_times"]);
        this.first_use = parseInt(json["first_use"]);
        this.cd = parseInt(json["cd"]);
        
        this.bullet_id = StringUtils.stringToIntList(json["bullet_id"]);
        this.bullet_num = StringUtils.stringToIntList(json["bullet_num"]);     
        this.buff_list = StringUtils.stringToIntList(json["buff_list"]);    
        this.buff_rate = parseInt(json["buff_rate"]);    
        this.icon_path = json["icon_path"];
        this.sound_path = json["sound_path"];
        this.fx_path = json["fx_path"];
        this.need_cartoon = parseInt(json["need_cartoon"]);
        
        //this.sub_condition_value = StringUtils.config_stringToFloatListOfList(json["sub_condition_value"], "_");
        //this.sub_skill_time = StringUtils.stringToInt(json["sub_skill_time"]);

        
        
        
    }
}
