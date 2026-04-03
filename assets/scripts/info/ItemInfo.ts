import StringUtils from "../utils/StringUtils";

export default class ItemInfo {

    id: number;
    name: string;  //
    desc: string;    //

    type: number;	//1普通道具（看不到）    2装备    3货币
    icon_path: string;  //图标路径
    quality: number;//品质 1灰色    2绿色    3蓝色    4紫色    5橙色    6红色    7金色
    equip_place: Array<number>;    //装备位置 1武器    2衣服    3项链    4戒指
    extra_skill: Array<number>;	//附加技能
    max_levelup:number;         //最大强化等级
    attr_type:Array<number>;  //1攻击力    2生命值    3防御力    4暴击率    5闪避率    6冰冻率
    attr_valule:Array<number>;  //
    pot_quality:Array<number>;   //潜力品质 1蓝    2紫    3橙    4红
    pot_type:number;        //1增加百分比攻击    2增加百分比血量    3增加百分比防御
    pot_value:number;
    pot_desc:Array<string>;    //潜力描述
    

    constructor(json: any) {
        this.id = parseInt(json["ID"]);
        this.name = json["name"];
        this.desc = json["desc"];
        

        this.type = parseInt(json["type"]);
        this.icon_path = json["icon_path"];
        this.quality = parseInt(json["quality"]);
        this.equip_place = StringUtils.stringToIntList(json["equip_place"]);
        this.extra_skill = StringUtils.stringToIntList(json["extra_skill"]);
        this.max_levelup = parseInt(json["max_levelup"]);
        this.attr_type = StringUtils.stringToIntList(json["attr_type"]);
        this.attr_valule = StringUtils.stringToIntList(json["attr_valule"]);
        this.pot_quality = StringUtils.stringToIntList(json["pot_quality"]);

        this.pot_type = parseInt(json["pot_type"]);
        this.pot_value = parseInt(json["pot_value"]);
        this.pot_desc = StringUtils.stringToStringList(json["pot_desc"]);
        
    }
}
