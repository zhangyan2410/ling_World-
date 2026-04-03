import StringUtils from "../utils/StringUtils";

export default class QuestInfo {

    id: number;
    level: number;  //关卡
    day: number;    //天数
    type: number;	//1随机对话     2战斗     3BOSS战    4固定对话    5营地
    value: Array<number>;	//类型值 对应npctalk配置里的talk_group
    

    constructor(json: any) {
        this.id = parseInt(json["id"]);
        this.level = parseInt(json["level"]);
        this.day = parseInt(json["day"]);
        this.type = parseInt(json["type"]);
        this.value = StringUtils.stringToIntList(json["type_value"]);
        
    }
}
