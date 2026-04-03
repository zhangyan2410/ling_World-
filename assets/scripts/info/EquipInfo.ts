import StringUtils from "../utils/StringUtils";
import { EquipType } from "../InventoryManager";

export default class EquipInfo {
    id: number;           // 唯一ID
    name: string;         // 道具名称
    desc: string;         // 道具描述
    type: number;         // 道具类别
    quality: number;      // 品质
    equip_place: number;  // 装备位置
    extra_skill: number;  // 附加技能
    max_levelup: number;  // 最大强化等级
    attr_type: number;    // 基础属性类型
    attr_value: number;   // 属性值
    pot_quality: number;  // 潜力品质
    pot_type: number;     // 潜力类型
    pot_value: number;    // 潜力类型值
    pot_desc: string;     // 潜力描述
    
    constructor(json: any) {
        this.id = parseInt(json["id"]);
        this.name = json["name"];
        this.desc = json["desc"];
        this.type = parseInt(json["type"]);
        this.quality = parseInt(json["quality"]);
        this.equip_place = parseInt(json["equip_place"]);
        this.extra_skill = parseInt(json["extra_skill"]);
        this.max_levelup = parseInt(json["max_levelup"]);
        this.attr_type = parseInt(json["attr_type"]);
        this.attr_value = parseInt(json["attr_value"]);
        this.pot_quality = parseInt(json["pot_quality"]);
        this.pot_type = parseInt(json["pot_type"]);
        this.pot_value = parseInt(json["pot_value"]);
        this.pot_desc = json["pot_desc"];
    }
    
    // 检查装备是否可以装备到指定位置
    public canEquipTo(equipType: EquipType): boolean {
        return this.equip_place === equipType;
    }
    
    // 获取装备对应的EquipType
    public getEquipType(): EquipType {
        return this.equip_place as EquipType;
    }
    
    // 获取装备品质颜色代码
    public getQualityColor(): string {
        switch (this.quality) {
            case 1: return "#FFFFFF"; // 白色 普通
            case 2: return "#00FF00"; // 绿色 优秀
            case 3: return "#0000FF"; // 蓝色 精良
            case 4: return "#800080"; // 紫色 史诗
            case 5: return "#FFA500"; // 橙色 传说
            default: return "#FFFFFF";
        }
    }
    
    // 获取装备的基础属性描述
    public getBaseAttrDesc(): string {
        // 根据attr_type获取不同属性的描述
        let attrName = "";
        switch (this.attr_type) {
            case 1: attrName = "攻击力"; break;
            case 2: attrName = "防御力"; break;
            case 3: attrName = "生命值"; break;
            case 4: attrName = "速度"; break;
            default: attrName = "未知属性"; break;
        }
        
        return `${attrName}: +${this.attr_value}`;
    }
    
    // 获取装备位置的名称
    public getEquipPositionName(): string {
        switch (this.equip_place) {
            case EquipType.weapon: return "武器";
            case EquipType.ringL: return "左戒指";
            case EquipType.necklaceL: return "左项链";
            case EquipType.armor: return "盔甲";
            case EquipType.ringR: return "右戒指";
            case EquipType.necklaceR: return "右项链";
            default: return "未知";
        }
    }
}