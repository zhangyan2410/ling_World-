import StringUtils from "../utils/StringUtils";

export default class RoleInfo {

    role_id: number;
    role_name: string;  //
    role_type: number;    //1普通怪    2精英怪    3BOSS怪    4技能npc    5属性npc    6奇遇npc    7宝箱    8营地     9玩家

    role_skills: Array<number>;	//
    hp: number;	//
    atk: number;
    def: number;
    crit:number;
    st_type:Array<number>;  //异常状态类型 1冰冻    2中毒
    st_def:Array<number>;   //异常状态抵抗率
    role_mod:string;
    

    constructor(json: any) {
        this.role_id = parseInt(json["role_id"]);
        this.role_name = json["role_name"];
        this.role_type = parseInt(json["role_type"]);
        this.role_skills = StringUtils.stringToIntList(json["role_skills"]);

        this.hp = parseInt(json["hp"]);
        this.atk = parseInt(json["atk"]);
        this.def = parseInt(json["def"]);
        this.crit = parseInt(json["crit"]);
        this.st_type = StringUtils.stringToIntList(json["st_type"]);
        this.st_def = StringUtils.stringToIntList(json["st_def"]);

        this.role_mod = json["role_mod"];
        
    }
}
