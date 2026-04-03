import StringUtils from "../utils/StringUtils";

export default class BuffInfo {

    buff_id:number;
    buff_name:string;
    trigger_type:number;    //触发条件类型1无条件    2低于百分比血量    3高于百分比血量    4使用指定类型的技能后
    trigger_value:number;   //触发类型值
    buff_type:Array<number>;    //效果 1减少生命    2减少攻击力    3减少防御力    4恢复生命    5恢复怒气    6跳过本回合
    //7冰冻    8减少技能CD-需配置技能ID    9增加投射物个数-需配置技能ID    10减少最终伤害    11增加生命-数值面板会变化
    //12增加攻击力-数值面板会变化    13增加防御力-数值面板会变化    14获得护盾    15普通攻击增加投射物-配置投射物ID
    //16改变投射物等级    17增加冰冻成功率    18增加怒气技伤害    19百分比增加战斗中金币掉落     20改变某类技能的连续释放次数
    target_type:Array<number>;  //生效对象  1自己    2全部敌方    3固定角色类型
    target_value:Array<number>; //对象值 效果为1时，target_value取role表的role_type字段值。
    //效果为8时，取skill表的唯一ID，将其对应的cd字段值，修改为后面的damage字段填写的值。    
    //效果为9时，取skill表的唯一ID，将其对应的bullet_num字段值，修改为后面的damage字段填写的值。    
    //效果为15时，找skill表的skill_type为[1]的技能，向bullet_id字段增加值，后面的damage字段，向bullet_num字段增加值。    
    //效果为16时，skill表里所有bullet_id字段值为填写值的技能，将bullet_id改为后面的damage字段填写的值。    
    //效果为20时，找skill表的skill_type为[1]的技能，修改其use_times字段为后面的damage字段填写的值。

    max_stack:number;       //最大层数
    duration:number;        //持续回合
    dmg_type:Array<number>; //伤害类型 1固定数值    2基于生命值    3基于攻击力    4基于防御力    5基于暴击率    6基于闪避率    7基于冰冻抵抗    8基于中毒抵抗
    damage:Array<number>;   //伤害倍率
    
    icon_path:string;    

    
    

    constructor(json: any) {
        this.buff_id = parseInt(json["buff_id"]);
        this.buff_name = json["buff_name"];
        this.trigger_type = parseInt(json["trigger_type"]);
        this.trigger_value = parseInt(json["trigger_value"]);
        this.buff_type = StringUtils.stringToIntList(json["buff_type"]);
        this.target_type = StringUtils.stringToIntList(json["target_type"]);
        this.target_value = StringUtils.stringToIntList(json["target_value"]);

        this.max_stack = parseInt(json["max_stack"]);
        this.duration = parseInt(json["duration"]);
        this.dmg_type = StringUtils.stringToIntList(json["dmg_type"]);
        this.damage = StringUtils.stringToFloatList(json["damage"]);
             
        this.icon_path = json["icon_path"];
        
        //this.sub_condition_value = StringUtils.config_stringToFloatListOfList(json["sub_condition_value"], "_");
        //this.sub_skill_time = StringUtils.stringToInt(json["sub_skill_time"]);

        
        
        
    }
}
