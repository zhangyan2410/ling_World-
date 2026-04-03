import SlotInfo, {SlotType} from "./slot_info";
import ItemInfo from "./info/ItemInfo";
import ConfigData from "./ConfigData";
import PlayerDataManager, { ItemDataStructure } from "./PlayerDataManager";
import EquipDetails from "./equip_details";
import { AssetUtils } from "./utils/AssetUtils";
import all_game_data from "./all_game_data";

const {ccclass, property} = cc._decorator;

// 装备类型
export enum EquipType {
    weapon = 1,
    armor = 2,
    necklaceL = 3,
    necklaceR = 4,
    ringL = 5,
    ringR = 6,
    
}

export const AttrType : string[] =
[
    "攻击力",
    "生命值",
    "防御力",
    "暴击率",
    "闪避率",
    "冰冻率",
]

export const EquipNameType : string[] =
[
    "武器",
    "衣服",
    "项链",
    "戒指",
]

@ccclass
export default class InventoryManager extends cc.Component {
    private static _instance: InventoryManager; // 静态实例属性

    @property(cc.Prefab)
    slotPrefab: cc.Prefab = null;       // 背包格子预制体
    
    @property(cc.Prefab)
    detailPrefab: cc.Prefab = null;       // 装备详情预制体
    

    @property(cc.Node)
    leftSlot: cc.Node = null;       // 左侧装备容器节点

    @property(cc.Node)
    rightSlot: cc.Node = null;       // 左侧装备容器节点


    @property(cc.Node)
    slotContainer: cc.Node = null;       // 背包容器节点
    
    @property(cc.Node)
    detailContainer: cc.Node = null;       // 装备详情
    
    @property(cc.Integer)
    slotCount: number = 20;             // 背包格子数量

    @property(sp.Skeleton)
    player: sp.Skeleton = null;       // 背包格子预制体

    @property(cc.Label)
    hp: cc.Label = null;       
    @property(cc.Label)
    atk: cc.Label = null;       
    @property(cc.Label)
    def: cc.Label = null;       

    private slots: SlotInfo[] = [];      // 存储所有格子的引用
    private equipSlots: Map<EquipType, SlotInfo> = new Map(); // 存储装备槽位的引用
    private equipData;//: { [key: string]: ItemDataStructure } = {}; // 存储装备数据
    private itemData;//: { [key: string]: ItemDataStructure } = {};

    public static get Instance(): InventoryManager {
        if (!this._instance) {
            console.error("InventoryManager 实例未初始化，请确保在场景中添加该组件。");
        }
        return this._instance;
    }

    onLoad() {        
        InventoryManager._instance = this; // 设置单例实例

        this.initEquipData();
        this.initializeSlots();
        this.initializeEquipSlots();
        this.setEquipToSlot();
        // 确保所有初始化完成后再设置事件监听器
        this.scheduleOnce(() => {
            this.setupEventListeners();
        }, 0);
    }
    
    private initEquipData() {
        // 获取所有装备数据
        this.equipData = PlayerDataManager.Instance.getAllEquipData();
        this.itemData = PlayerDataManager.Instance.getAllItemData();
    }

    // 初始化所有背包格子
    private initializeSlots() {
        let idx = 0;
        for (let i = 0; i < this.slotCount; i++) {
            console.log("创建第", i + 1, "个格子");
            const slotNode = cc.instantiate(this.slotPrefab);
            this.slotContainer.addChild(slotNode);
            const slotInfo = slotNode.getComponent(SlotInfo);
            slotInfo.init(i, SlotType.INVENTORY);
            this.slots.push(slotInfo);
        }
        // 动态计算容器大小
        this.slotContainer.height = Math.ceil(this.slotCount / 5.0) * 214;

    }
    
    // 初始化装备槽位
    private initializeEquipSlots() {
        // 初始化左侧装备槽位（武器、左戒指、左项链）
        this.initializeEquipSlotsSide(this.leftSlot, [EquipType.weapon, EquipType.ringL, EquipType.necklaceL]);
        
        // 初始化右侧装备槽位（盔甲、右戒指、右项链）
        this.initializeEquipSlotsSide(this.rightSlot, [EquipType.armor, EquipType.ringR, EquipType.necklaceR]);
    }
    
    // 初始化指定侧的装备槽位
    private initializeEquipSlotsSide(container: cc.Node, equipTypes: EquipType[]) {
        if (!container) {
            console.error("容器节点为空");
            return;
        }
        
        container.removeAllChildren();
        for (let i = 0; i < equipTypes.length; i++) {
            const equipType = equipTypes[i];
            console.log("创建装备槽位：", equipType);
            
            // 实例化格子预制体
            const slotNode = cc.instantiate(this.slotPrefab);
            container.addChild(slotNode);
            
            // 获取并初始化SlotInfo组件
            const slotInfo = slotNode.getComponent(SlotInfo);
            slotInfo.init(equipType, SlotType.EQUIPMENT);

            // 保存装备槽位引用
            this.equipSlots.set(equipType, slotInfo);
        }
    }
    
    private setEquipToSlot() {
        for (const equipId in this.equipData) {            
                const equipData: ItemDataStructure = this.equipData[equipId]; // 获取装备数据
                const itemInfo = ConfigData.Instance.itemInfoMap.get(equipData.id); // 根据装备ID获取物品信息

                if (itemInfo) {
                    //if (equipData.equiped) 
                    {
                        // 装备在装备槽位
                        const equipPlaces = itemInfo.equip_place; // 获取装备槽位数组
                        let equipSlot: SlotInfo | undefined;

                        // 放入第一个槽位
                        if (equipPlaces.length > 0) {
                            equipSlot = this.getEquipSlot(equipPlaces[0] as EquipType);
                            if (equipSlot && !equipSlot.is_empty) {
                                // 第一个槽位已满
                                if (equipPlaces.length > 1) {
                                    equipSlot = this.getEquipSlot(equipPlaces[1] as EquipType);
                                }
                            }
                        }

                        if (equipSlot) {
                            equipSlot.setItem(equipData); // 设置装备槽位信息
                            console.log(`装备 ${itemInfo.name} 已装备到槽位 ${equipPlaces.join(", ")}`);
                        } else {
                            console.warn(`未找到装备类型 ${equipPlaces.join(", ")} 的槽位`);
                        }
                    } 
                } else {
                    console.warn(`未找到装备ID=${equipData.id}的详细信息`);
                }
            
        }

        for (const item in this.itemData) {    
            const equipData: ItemDataStructure = this.itemData[item]; // 获取装备数据
            const itemInfo = ConfigData.Instance.itemInfoMap.get(equipData.id); // 根据装备ID获取物品信息
            if (itemInfo) {
                // 装备在背包
                let emptySlot = this.slots.find(slot => slot.is_empty); // 查找空的背包槽位

                if (!emptySlot) {
                    // 如果没有空格子，生成新的格子
                    const newSlotNode = cc.instantiate(this.slotPrefab);
                    this.slotContainer.addChild(newSlotNode);
                    emptySlot = newSlotNode.getComponent(SlotInfo);
                    emptySlot.init(this.slots.length, SlotType.INVENTORY); // 初始化新格子
                    this.slots.push(emptySlot); // 将新格子添加到格子数组中
                }

                emptySlot.setItem(equipData); // 设置背包槽位信息
                console.log(`装备 ${itemInfo.name} 已放入背包`);
            }
        }
    }

    // 获取指定索引的格子
    public getSlot(index: number): SlotInfo {
        if (index >= 0 && index < this.slots.length) {
            return this.slots[index];
        }
        return null;
    }
    
    // 获取指定装备类型的槽位
    public getEquipSlot(equipType: EquipType): SlotInfo {
        return this.equipSlots.get(equipType);
    }
    
    // 穿戴装备
    public equipItem(itemId: string,equip_type): boolean {
        

        // 获取装备槽位
        let equipType = equip_type;
        if(equipType == -1)
            equipType = ConfigData.Instance.itemInfoMap.get(parseInt(itemId)).equip_place[0] as EquipType; // 获取装备类型


        // 获取装备数据
        const equipData = this.itemData[itemId];
        if (!equipData) {
            console.error(`未找到装备ID=${equipType}的详细信息`);
            return false;
        }

        let equipSlot = this.getEquipSlot(equipType);
        if (!equipSlot) {
            console.error("找不到对应的装备槽位");
            return false;
        }

        if (ConfigData.Instance.itemInfoMap.get(equipData.id))
        {
            const equipPlaces = ConfigData.Instance.itemInfoMap.get(equipData.id).equip_place;
            if (!equipSlot.is_empty && equipPlaces.length > 1)
            {
                equipType = ConfigData.Instance.itemInfoMap.get(equipData.id).equip_place[1] as EquipType;
                equipSlot = this.getEquipSlot(equipType);
            }
        }

        // 如果装备槽位已有物品，则先卸下
        if (!equipSlot.is_empty) {
            this.unequipItem(equipSlot.item_id,equipType);
        }

        // 从背包中移除装备
        const emptySlot = this.slots.find(slot => slot.item_id === itemId);
        if (emptySlot) {
            emptySlot.clear(); // 清除背包中的装备信息

            PlayerDataManager.Instance.reduceItem(parseInt(itemId),1);
        }
        
        this.equipData[equipType] = equipData;
        PlayerDataManager.Instance.setEquipSlot2(equipType, equipData.id, true);

        // 将物品从背包移动到装备槽位
        equipSlot.setItem(equipData);
        
        //如果是武器，改变一下人物的换装
        if (equipType == EquipType.weapon)
        {
            if(equipData.id % 2 == 0)
                this.player.setSkin("weapon1");
            else
                this.player.setSkin("weapon4");
        }        

        console.log(`成功穿戴装备 ${itemId} 到位置 ${equipType}`);
        this.refrush_data();
        return true;
    }
    
    // 卸下装备
    public unequipItem(itemId: string,equip_type): boolean {
        // 获取装备数据
        const equipData = this.equipData[equip_type];
        if (!equipData) {
            console.error(`未找到装备ID=${equip_type}的详细信息`);
            return false;
        }

        // 获取装备槽位
        let equipType = equip_type;
        if(equip_type == -1)
            equipType = ConfigData.Instance.itemInfoMap.get(equipData.id).equip_place[0] as EquipType; // 获取装备类型
        const equipSlot = this.getEquipSlot(equipType);
        if (!equipSlot || equipSlot.is_empty) {
            console.error("没有装备可卸下");
            return false;
        }

        // 寻找背包中的空格子
        let emptySlot = this.slots.find(slot => slot.is_empty);

        if (!emptySlot) {
            // 如果没有空格子，生成新的格子
            const newSlotNode = cc.instantiate(this.slotPrefab);
            this.slotContainer.addChild(newSlotNode);
            emptySlot = newSlotNode.getComponent(SlotInfo);
            emptySlot.init(this.slots.length, SlotType.INVENTORY); // 初始化新格子
            this.slots.push(emptySlot); // 将新格子添加到格子数组中

            emptySlot.node.on('slot_clicked', this.onSlotClicked, this);
        }

        // 将物品从装备槽位移动到背包
        emptySlot.setItem(equipData);
        equipSlot.clear();

        let tmp = PlayerDataManager.Instance.addItem(parseInt(itemId),1);
        emptySlot.setItem(tmp);

        
        this.equipData[equip_type] = equipData;
        PlayerDataManager.Instance.setEquipSlot2(equipType, 0, false);

        

        if (equipType == EquipType.weapon)
        {
            this.player.setSkin("no_weapon");
        }  

        console.log(`成功卸下装备 ${itemId} 从位置 ${equipType}`);
        this.refrush_data();
        return true;
    }
    
    // 检查物品是否适合指定的装备类型
    public isItemEquippable(itemId: string, equipType: EquipType): boolean {
        return true;
    }
    
    // 监听槽位点击事件
    private onSlotClicked(slot: SlotInfo) {
        console.log(`槽位被点击：类型 ${slot.type}, 索引 ${slot.slot_index}`);
        
        // 显示装备详情面板
        this.showEquipDetails(slot);
    }
    
    // 设置事件监听器
    private setupEventListeners() {
        for (const slot of this.slots) {
            slot.node.off('slot_clicked', this.onSlotClicked, this);
            slot.node.on('slot_clicked', this.onSlotClicked, this);
        }
        
        this.equipSlots.forEach((slot) => {
            slot.node.off('slot_clicked', this.onSlotClicked, this);
            slot.node.on('slot_clicked', this.onSlotClicked, this);
        });
    }

    private showEquipDetails(slot: SlotInfo) {
        // 获取装备信息
        const itemInfo = ConfigData.Instance.itemInfoMap.get(parseInt(slot.item_id));
        if (itemInfo) {
            // 实例化装备详情面板
            const equipDetailsNode = cc.instantiate(this.detailPrefab);
            equipDetailsNode.parent = this.detailContainer; // 将面板添加到场景中

            // 获取 EquipDetails 组件
            const equipDetails = equipDetailsNode.getComponent(EquipDetails);

            // 使用 set 方法设置装备数据
            equipDetails.set(slot.equipData, slot.equip_type);

            // 显示面板
            equipDetailsNode.active = true;
        } else {
            console.warn(`未找到物品ID=${slot.item_id}的详细信息`);
        }
    }

    refrush_data()
    {
        let old_hp = parseInt(this.hp.string);
        let old_atk = parseInt(this.atk.string);
        let old_def = parseInt(this.def.string);
        all_game_data.Instance.load_role_info(9999,true);
        //this.hp.string = ""+all_game_data.Instance.hp;
        //this.atk.string = ""+all_game_data.Instance.atk;
        //this.def.string = ""+all_game_data.Instance.def;

        this.hp.node.getComponent("number_change").begin(old_hp,all_game_data.Instance.hp);
        this.atk.node.getComponent("number_change").begin(old_atk,all_game_data.Instance.atk);
        this.def.node.getComponent("number_change").begin(old_def,all_game_data.Instance.def);
    }
}
