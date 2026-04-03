import StringUtils from "../utils/StringUtils";

export default class NpcTalkInfo {

    id: number;
    talk_group: number;      //对话组
    next_talk: number;      //后置对话
    quality: number;	//品质1普通     2稀有     3史诗    4较差
    content: string;	//内容
    type: number;	    //会话类型 1普通对话     2战斗     3BOSS战     4转盘 （弹窗）     5幸运宝藏（弹窗）    6营地    7技能NPC    8属性NPC    9奇遇NPC（弹窗）
    attr_type: Array<number>;	    //属性变化类型 1增加经验     2增加百分比血上限     3减小百分比血上限     4增加百分比攻击     5减少百分比攻击     6增加金币    7增加百分比生命    8减少百分比生命
    attr_value: Array<number>;	//属性值
    
    other: string;	        //点评
    probability: number;	//随机概率
    role_group: Array<number>;//角色组
    skill_group: Array<number>;	//技能组

    icon:Array<string>;     //选项按钮上的文字
    opinion_result:Array<number>;   //选项类型 1增加经验     2增加百分比血上限     3减小百分比血上限     4增加百分比攻击     5减少百分比攻击     6增加金币    7增加百分比生命    8减少百分比生命    9学习技能
    result_value:Array<number>;     //选项类型值
    result_talk:Array<number>;      //选项跳转对话

    
    

    constructor(json: any) {
        this.id = parseInt(json["id"]);
        this.talk_group = parseInt(json["talk_group"]);
        this.next_talk = parseInt(json["next_talk"]);
        this.quality = parseInt(json["quality"]);
        this.content = json["content"];
        this.type = parseInt(json["type"]);
        this.attr_type = StringUtils.stringToIntList(json["attr_type"]);
        this.attr_value = StringUtils.stringToIntList(json["attr_value"]);
    
        this.other = json["other"];
        this.probability = parseInt(json["probability"]);
        this.role_group = StringUtils.stringToIntList(json["role_group"]);
        this.skill_group = StringUtils.stringToIntList(json["skill_group"]);

        this.icon = StringUtils.stringToStringList(json["icon"]);
        this.opinion_result = StringUtils.stringToIntList(json["opinion_result"]);
        this.result_value = StringUtils.stringToIntList(json["result_value"]);
        this.result_talk = StringUtils.stringToIntList(json["result_talk"]);

    }
}
