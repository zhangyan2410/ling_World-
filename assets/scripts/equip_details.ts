// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

import ItemInfo from "./info/ItemInfo";
import { EquipDataStructure } from "./PlayerDataManager";
import { AssetUtils } from "./utils/AssetUtils";
import  ConfigData  from "./ConfigData";
import InventoryManager, {AttrType, EquipNameType} from "./InventoryManager";
import {SoundManager} from "./SoundManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class EquipDetails extends cc.Component {

    @property(cc.Label)
    equipName: cc.Label = null; // 用于显示装备名称

    @property(cc.Sprite)
    icon: cc.Sprite = null; // 装备图标

    @property(cc.Sprite)
    qualityIcon: cc.Sprite = null; // 装备品质图标

    @property(cc.Sprite)
    typeIcon: cc.Sprite = null; // 装备类型图标


    @property(cc.Label)
    attrFirstLabel: cc.Label = null; // 显示基础属性1

    @property(cc.Label)
    attrSecondLabel: cc.Label = null; // 显示基础属性2

    @property([cc.Node])
    potEntry: Array<cc.Node> = new Array<cc.Node>(); // 潜力属性

    @property(cc.Label)
    levelLabel: cc.Label = null; // 显示装备等级

    @property(cc.Label)
    equipTypeLabel: cc.Label = null; // 显示装备类型文本

    @property(cc.Button)
    equipButton: cc.Button = null; // 装备按钮

    @property(cc.Button)
    strengthButton: cc.Button = null; // 强化按钮

    @property(cc.Button)
    oneKeyStrengthButton: cc.Button = null; // 一键强化按钮

    @property([cc.SpriteFrame])
    qualityFrame: Array<cc.SpriteFrame> = new Array<cc.SpriteFrame>();

    @property([cc.SpriteFrame])
    equipFrame: Array<cc.SpriteFrame> = new Array<cc.SpriteFrame>(); // 装备类型图标


    private equipData : EquipDataStructure;
    private equip_type:number;

    // 设置装备详情
    public set(equipData: EquipDataStructure, equip_type) {
        this.equipData = equipData; // 保存装备数据
        this.equip_type = equip_type;
        // 获取物品信息
        const itemInfo = ConfigData.Instance.itemInfoMap.get(equipData.id);
        if (itemInfo) {
            // 设置装备名称
            this.equipName.string = itemInfo.name;

            // 加载装备图标
            AssetUtils.loadSpriteFrame(this.icon.node, "imgs/item_icon" + itemInfo.icon_path);

            // 设置基础属性
            this.attrFirstLabel.string = `${AttrType[itemInfo.attr_type[0] - 1]}` + " " + `${itemInfo.attr_valule[0]}`;
            if (itemInfo.attr_type[1]) {
                this.attrSecondLabel.string = `${AttrType[itemInfo.attr_type[1] - 1]}` + " " + `${itemInfo.attr_valule[1]}`;
            } else {
                this.attrSecondLabel.string = '';
            }

            // 设置装备等级
            this.levelLabel.string = `${equipData.lv}/${itemInfo.max_levelup}`;

            // 设置装备类型
            switch (itemInfo.equip_place[0]) {
                case 1:
                    this.equipTypeLabel.string = EquipNameType[0];
                    this.typeIcon.spriteFrame = this.equipFrame[0];
                    break;
                case 2:
                    this.equipTypeLabel.string = EquipNameType[1];
                    this.typeIcon.spriteFrame = this.equipFrame[1];
                    break;
                case 3:
                case 4:
                    this.equipTypeLabel.string = EquipNameType[2];
                    this.typeIcon.spriteFrame = this.equipFrame[2];
                    break;
                case 5:
                case 6:
                    this.equipTypeLabel.string = EquipNameType[3];
                    this.typeIcon.spriteFrame = this.equipFrame[3];
                    break;
                default:
                    break;
            }

            // 设置潜力属性
            for (let i = 0; i < this.potEntry.length; i++) {
                
                if (i < itemInfo.pot_desc.length) {
                    this.potEntry[i].getComponentInChildren(cc.Label).string = itemInfo.pot_desc[i]; // 设置属性文本
                    this.potEntry[i].active = true; // 确保该节点可见
                } else {
                    this.potEntry[i].active = false; // 隐藏多余的节点
                }
            }

            this.equipButton.getComponentInChildren(cc.Label).string = equipData.equiped ? "卸下" : "装备";
        } else {
            console.warn(`未找到装备ID=${equipData.id}的详细信息`);
        }
    }

    // 切换装备状态
    public toggleEquip() {
        const isEquipped = this.equipData.equiped; // 获取当前装备状态
        const inventoryManager = InventoryManager.Instance; // 获取InventoryManager实例
        if (isEquipped) {
            // 如果已装备，则卸下装备
            inventoryManager.unequipItem(this.equipData.id.toString(),this.equip_type);
            this.equipData.equiped = false; // 更新装备状态
        } else {
            // 如果未装备，则穿戴装备
            inventoryManager.equipItem(this.equipData.id.toString(),this.equip_type);
            this.equipData.equiped = true; // 更新装备状态
        }
        this.close();
    }

    // 关闭装备详情面板
    public close() {
        this.node.active = false; // 隐藏当前面板
    }

    start() {
        // 初始化逻辑
    }

    // update (dt) {}

    //强化
    on_click_strong()
    {
        SoundManager.Instance.playSoundEffect2("sfx_achievement");
    }

    //一键强化
    on_click_all_strong()
    {
        SoundManager.Instance.playSoundEffect2("sfx_achievement");
    }
}
