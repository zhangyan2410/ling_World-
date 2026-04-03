import ConfigData from "./ConfigData";
import { AssetUtils } from "./utils/AssetUtils";
import { EquipDataStructure } from "./PlayerDataManager";

const {ccclass, property} = cc._decorator;

export enum SlotType {
    EQUIPMENT = 'equipment',
    INVENTORY = 'inventory'
}

@ccclass
export default class SlotInfo extends cc.Component {
    @property(cc.Sprite)
    item_icon: cc.Sprite = null;        // 物品图标

    @property(cc.Label)
    item_count: cc.Label = null;        // 物品数量标签

    @property(cc.Sprite)
    slot_bg: cc.Sprite = null;          // 槽位背景

    @property(cc.Label)
    equip_level: cc.Label = null;        // 装备等级

    is_empty: boolean = true;           // 槽位是否为空
    item_id: string = '';               // 物品ID
    current_count: number = 0;          // 当前数量
    max_count: number = 99999;          // 最大堆叠数量
    slot_index: number = -1;            // 槽位索引
    type: SlotType;                     // 槽位类型
    equip_type: number = -1;            // 装备类型（仅当type为EQUIPMENT时有效）

    equipData: EquipDataStructure;

    onLoad() {
        // 确保slot_bg存在
        if (!this.slot_bg) {
            // 尝试找到背景组件
            this.slot_bg = this.node.getComponentInChildren(cc.Sprite);
        }
        
        // 如果物品图标或数量标签不存在，尝试在子节点中查找
        if (!this.item_icon) {
            const iconNode = this.node.getChildByName("ItemIcon");
            if (iconNode) {
                this.item_icon = iconNode.getComponent(cc.Sprite);
            }
        }
        
        if (!this.item_count) {
            const countNode = this.node.getChildByName("CountLabel");
            if (countNode) {
                this.item_count = countNode.getComponent(cc.Label);
            }
        }
        
        // 注册点击事件
        this.node.on(cc.Node.EventType.TOUCH_END, this.onSlotClicked, this);
    }

    // 初始化槽位
    public init(index: number, type: SlotType) {
        this.slot_index = index;
        this.type = type;
        
        // 如果是装备槽位，则将索引作为装备类型
        if (type === SlotType.EQUIPMENT) {
            this.equip_type = index;
            // 为装备槽位设置特殊背景（如果有slot_bg属性）
            if (this.slot_bg) {
                // 这里可以根据装备类型设置不同的背景
                // TODO: 设置不同装备类型的背景
            }
        }
        
        this.clear();
    }

    // 槽位点击事件处理
    private onSlotClicked(event: cc.Event.EventTouch) {
        const currentType = this.type;
        const currentIndex = this.slot_index;
        const currentEquipType = this.type === SlotType.EQUIPMENT ? this.equip_type : -1;
        
        if (!this.is_empty) {
            // 显示装备详情
            this.node.emit('slot_clicked', this);
        } else {
            console.log("槽位为空，无法显示装备详情");
        }
    }

    // 清空槽位
    public clear() {
        this.is_empty = true;
        this.item_id = '';
        this.current_count = 0;
        if (this.item_icon) {
            this.item_icon.spriteFrame = null;
        }
        this.updateLabel();
    }

    // 更新文本显示
    private updateLabel() {
        if (this.item_count) {
            if (this.type === SlotType.EQUIPMENT) {
                this.item_count.string = ''; // 装备槽位不显示数量
            } else {
                this.item_count.string = this.current_count > 1 ? this.current_count.toString() : '';
            }
        }

        if (this.equip_level) {
            if (this.is_empty) {
                this.equip_level.string = ''; // 槽位为空时不显示装备等级
            } else {
                this.equip_level.string = "等级"+this.equipData.lv.toString();
            }
        }
    }

    // 设置物品，参数改为EquipDataStructure
    public setItem(equipData: EquipDataStructure) {
        this.item_id = equipData.id.toString();
        this.current_count = 1;
        this.equipData = equipData;
        this.is_empty = false;
        // 加载图标
        const itemInfo = ConfigData.Instance.itemInfoMap.get(equipData.id);
        if (itemInfo) {
            AssetUtils.loadSpriteFrame(this.item_icon.node, "imgs/item_icon" + itemInfo.icon_path);
        }

        this.updateLabel();
    }

    // 获取槽位信息
    public getSlotInfo() {
        return {
            is_empty: this.is_empty,
            item_id: this.item_id,
            current_count: this.current_count,
            slot_index: this.slot_index,
            type: this.type,
            equip_type: this.equip_type
        };
    }

    public getType(): SlotType {
        return this.type;
    }

    public setType(type: SlotType): void {
        this.type = type;
    }
    
    public getEquipType(): number {
        if (this.type === SlotType.EQUIPMENT) {
            return this.equip_type;
        }
        return -1;
    }
}
