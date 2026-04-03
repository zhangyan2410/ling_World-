// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

export enum Storage_Key {
    Player_Data = "Player_Data20250328",
    Bag_Data = "Bag_Data20250328",    
}

//单条道具数据
export class ItemDataStructure {
    id: number = 0;
    lv: number = 0;
    num: number = 0;
    equiped: boolean = false;   //记录装备是否在装备栏
}

//单条装备数据
// export class EquipDataStructure {
//     id: number = 0;
//     lv: number = 0;
//     equiped: boolean = false;   //记录装备是否在装备栏
// }

export class PlayerDataStructure {
    // 数据版本 大的为准
    version = 10000;

    //记录登录是哪一天。用于每日任务的刷新
    player_login_time: number = 0;
    //登录第几天
    login_days: number = 0;

    //玩家等级
    level: number = 1;
    //玩家atk
    atk: number = 10;
    //def
    def: number = 0;
    //max_hp
    max_hp:number = 100;


    talent_atk: number = 0;   // 天赋攻击加成
    talent_def: number = 0;   // 天赋防御加成
    talent_hp: number = 0;    // 天赋生命加成

    talent_level:number = 0;    //天赋阶数
    talent_atk_lv:number = 0;
    talent_def_lv:number = 0;
    talent_hp_lv:number = 0;

    coin:number = 0;            //金币
    diamonds:number = 0;
    energy:number = 30;

    //道具信息
    itemData:{ [key: string]: ItemDataStructure } = {};

    //装备数据
    equipData: { [key: string]: ItemDataStructure } = {};
}

//用法：
//PlayerDataManager.Instance.playerData.level = 10;
//PlayerDataManager.Instance.save();
@ccclass
export default class PlayerDataManager {

    private static _instance: PlayerDataManager;
    static get Instance(): PlayerDataManager {
        if (this._instance == null) {
            this._instance = new PlayerDataManager();
        }
        return this._instance;
    }

    playerData: PlayerDataStructure;

    constructor() {
        // 监听天赋变化事件
        cc.game.on('talent_bonus_changed', this.onTalentBonusChanged, this);
    }

    createNewPlayerData(): PlayerDataStructure {
        return new PlayerDataStructure();
    }

    //只需调用一次，可在loading页面中调用    
    loadPlayerData() {
        let data_str = cc.sys.localStorage.getItem(Storage_Key.Player_Data);
        let data;
        if (!data_str || data_str == 'undefined') {
            data = this.createNewPlayerData();            

        } else {
            data = JSON.parse(data_str);       
            
            if(data.coin == null)
            {
                data.talent_level = 0;    //天赋阶数
                data.talent_atk_lv = 0;
                data.talent_def_lv = 0;
                data.talent_hp_lv = 0;

                data.coin = 0;            //金币
                data.diamonds = 0;
                data.energy = 30;
            }
        }
        this.playerData = data;

        this.initTodayPlayerData();
    }

    save() {
        try {
            this.playerData.version++;
            cc.sys.localStorage.setItem(Storage_Key.Player_Data,JSON.stringify(this.playerData));
        } catch (err) {
            console.error("保存失败！" + err);
        }
    }

    clear() {
        cc.sys.localStorage.clearItem(Storage_Key.Player_Data);
    }

    initTodayPlayerData() {
        let loginTime = this.playerData.player_login_time;
        let date = new Date();
        let currTime = date.getDate();
        if (loginTime != currTime) {
            this.playerData.login_days++;
            this.playerData.player_login_time = currTime;

        }
    }

    getAllItemData() {
        if (!this.playerData) {
            this.loadPlayerData();
        }
        return this.playerData.itemData;
    }

    /** 增加道具 */
    addItem(id: number, num: number, isSilent = false) {
        if (!this.playerData) {
            this.loadPlayerData();
        }
        if (!this.hasItem(id)) {
            this.playerData.itemData[id] = new ItemDataStructure();
            this.playerData.itemData[id].id = id;
        }

        this.playerData.itemData[id].id = id;
        this.playerData.itemData[id].num += num;

        return this.playerData.itemData[id];
        // if (!isSilent) {
        //     let data = {};
        //     data[id] = num;
        //     cc.game.emit("onAddItem", data);
        // }
    }

    //批量加道具
    addItemMulti(data: { [key: string]: number }) {
        for (let key in data) {
            let id = parseInt(key);
            let num = data[key];
            this.addItem(id, num, true);
        }

        //cc.game.emit("onAddItem", data);
    }

    /** 减少道具 */
    reduceItem(id: number, num: number) {
        if (!this.playerData) {
            this.loadPlayerData();
        }
        if (!this.hasItem(id)) {
            console.warn("不存在道具" + id);
            return;
        }

        this.playerData.itemData[id].num = Math.max(this.playerData.itemData[id].num - num, 0);
        //cc.game.emit("onReduceItem", id, num);
    }

    /** 是否有道具 */
    hasItem(id: number): boolean {
        if (!this.playerData) {
            this.loadPlayerData();
        }
        const itemData = this.playerData.itemData[id];
        return itemData != undefined && itemData.num > 0;
    }

    /** 道具是否足够 */
    isItemEnough(id: number, num: number) {
        if (!this.playerData) {
            this.loadPlayerData();
        }
        return this.getItemData(id).num >= num;
    }

    /** 获取道具数据 */
    getItemData(id: number) {
        if (!this.playerData) {
            this.loadPlayerData();
        }
        let data = this.playerData.itemData[id];
        if (!data) {
            return { id: id, num: 0 };
        }
        if (data.num == null) {
            data.num = 0;
        }
        return data;
    }

    getAllEquipData() {
        if (!this.playerData) {
            this.loadPlayerData();
        }
        return this.playerData.equipData;
    }

    addEquip2(pos:number, id: number, lv: number = 0, equiped: boolean = false) {
        if (!this.playerData) {
            this.loadPlayerData();
        }
        if (this.hasEquip2(pos)) return;
        this.playerData.equipData[pos] = {
            id: id, lv: lv, num: 1, equiped: equiped
        }
    }

    hasEquip2(pos: number) {
        if (!this.playerData) {
            this.loadPlayerData();
        }
        return this.playerData.equipData[pos] != undefined;
    }

    setEquipLv2(pos:number,id: number, value) {
        if (!this.playerData) {
            this.loadPlayerData();
        }
        if (!this.hasEquip2(pos)) 
            return;        
        this.playerData.equipData[pos].lv = value;
    }

    // 设置装备是否在装备栏
    setEquipSlot2(pos: number, id: number, value) {
        if (!this.playerData) {
            this.loadPlayerData();
        }
        if (!this.hasEquip2(pos)) 
            return;     
        this.playerData.equipData[pos].id = id;   
        this.playerData.equipData[pos].equiped = value;
    }

    getEquipData2(pos: number) {
        if (!this.playerData) {
            this.loadPlayerData();
        }
        let data = this.playerData.equipData[pos];
        if (!data) {
            return {pos:pos, id: 0, lv: 0, equiped: false };
        }
        return data;        
    }

    private onTalentBonusChanged(data: {
        hp: number,
        attack: number,
        defense: number
    }) {
        if (!this.playerData) {
            this.loadPlayerData();
        }
        this.playerData.talent_hp = data.hp;
        this.playerData.talent_atk = data.attack;
        this.playerData.talent_def = data.defense;
        this.save();
    }

    onDestroy() {
        // 记得移除事件监听
        cc.game.off('talent_bonus_changed', this.onTalentBonusChanged, this);
    }

    canStartGame()
    {
        if (!this.playerData) {
            this.loadPlayerData();
        }
        return this.playerData.energy > 0;
    }

    useEnergy(n:number)
    {
        if (!this.playerData) {
            this.loadPlayerData();
        }
        this.playerData.energy -= n;
        return this.canStartGame();
    }

    restoreEnergy(n)
    {
        if (!this.playerData) {
            this.loadPlayerData();
        }
        this.playerData.energy += n;
    }
}
