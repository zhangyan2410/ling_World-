import StringUtils from "../utils/StringUtils";

export default class BulletInfo {

    bullet_id:number;
    bullet_level:number;    //等级
    move_type:number;    //运动类型 1己方射出    2敌方头顶
    dmg_type:number;   //伤害类型 1基于攻击力    2基于生命值    3基于防御力
    atk_count:number;   //伤害段数
    damage:number;      //伤害倍率	
    atk_num:number;     //命中数量1单体    2全体
    dmg_range:number;     // 伤害浮动	整数，意思是正负百分比
    special_buff:Array<number>;  // 特殊效果	
    buff_rate:Array<number>;  // 特殊效果概率	
    atk_time:number;     // 伤害间隔	
    sound_path:string;     // 音效路径	
    sffx_path:string;     // 释放特效路径	
    mzfx_path:string;     // 命中特效路径

    constructor(json: any) {
        this.bullet_id = parseInt(json["bullet_id"]);
        this.bullet_level = json["bullet_level"];
        this.move_type = parseInt(json["move_type"]);
        this.dmg_type = parseInt(json["dmg_type"]);
        this.atk_count = parseInt(json["atk_count"]);
        this.damage = parseFloat(json["damage"]);
        this.dmg_range = parseFloat(json["dmg_range"]);
        this.atk_num = parseInt(json["atk_num"]);

        this.special_buff = StringUtils.stringToIntList(json["special_buff"]);
        this.buff_rate = StringUtils.stringToFloatList(json["buff_rate"]);

        this.atk_time = parseFloat(json["atk_time"]);
        
        this.sound_path = json["sound_path"];
        this.sffx_path = json["sffx_path"];
        this.mzfx_path = json["mzfx_path"];
        
        //this.sub_condition_value = StringUtils.config_stringToFloatListOfList(json["sub_condition_value"], "_");
        //this.sub_skill_time = StringUtils.stringToInt(json["sub_skill_time"]);

        
        
        
    }
}
