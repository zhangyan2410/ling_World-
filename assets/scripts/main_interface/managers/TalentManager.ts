import TalentInfo from "../../info/Talent";
import TalentState from "../../info/TalentState";
import PlayerResourceManager from "../PlayerResource";
import NotificationManager from '../../event/NotificationManager';
import PlayerDataManager from '../../PlayerDataManager';


export enum TalentType {
    HP = 1,      // 生命天赋
    ATTACK = 2,  // 攻击天赋
    DEFENSE = 3  // 防御天赋
} 


export default class TalentManager {
    private static _instance: TalentManager = null;
    
    // 存储所有天赋数据
    private _talents: Map<number, TalentInfo> = new Map();
    private _talentStates: Map<number, TalentState> = new Map();    
    
    // 三个方向的天赋ID数组，按解锁顺序存储
    private _talentSequence: {
        [TalentType.HP]: number[];      // 生命天赋ID序列
        [TalentType.ATTACK]: number[];  // 攻击天赋ID序列
        [TalentType.DEFENSE]: number[]; // 防御天赋ID序列
    } = {
        [TalentType.HP]: [],
        [TalentType.ATTACK]: [],
        [TalentType.DEFENSE]: []
    };

    // 当前已解锁的天赋ID
    private _unlockedTalents: Set<number> = new Set();

    // 获取已解锁天赋的总数
    public getTotalUnlockedTalents(): number {
        return this._unlockedTalents.size;
    }

    // 获取当前解锁进度和下一个可解锁的状态信息
    public getProgressAndNextState(): { 
        currentCount: number, 
        currentLevel: number,
        nextLevel: number,
        progress: number,
        nextState: TalentState
    } {
        const currentCount = this.getTotalUnlockedTalents();
        
        // 定义区间大小为20
        const levelInterval = 20;
        
        // 计算当前等级和下一等级 - 移除硬编码的610
        // 基于当前解锁数计算当前等级区间
        const currentLevel = Math.floor(currentCount / levelInterval) * levelInterval;
        const nextLevel = currentLevel + levelInterval;
        
        // 计算当前区间内的进度
        const levelProgress = (currentCount % levelInterval) / levelInterval;
        
        // 获取下一个奖励状态
        const availableStates = Array.from(this._talentStates.values())
            .filter(state => !this.isStateUnlocked(state.ID))
            .sort((a, b) => a.sumvalue - b.sumvalue);
        
        const nextState = availableStates.length > 0 ? availableStates[0] : null;
        
        return {
            currentCount,
            currentLevel,
            nextLevel,
            progress: levelProgress,
            nextState
        };
    }

    // 检查状态是否已解锁
    public isStateUnlocked(stateId: number): boolean {
        const state = this._talentStates.get(stateId);
        if (!state) return false;
        
        // 检查当前天赋总数是否达到了解锁要求
        return this.getTotalUnlockedTalents() >= state.sumvalue;
    }

    // 获取所有已解锁的状态
    public getUnlockedStates(): TalentState[] {
        return Array.from(this._talentStates.values())
            .filter(state => this.isStateUnlocked(state.ID));
    }

    // 获取最近解锁的状态（用于显示新解锁提示）
    private _recentUnlockedStates: Set<number> = new Set();

    // 检查是否有新解锁的状态
    public checkNewUnlockedStates(): TalentState[] {
        const newUnlocked: TalentState[] = [];
        
        Array.from(this._talentStates.values()).forEach(state => {
            if (this.isStateUnlocked(state.ID) && !this._recentUnlockedStates.has(state.ID)) {
                newUnlocked.push(state);
                this._recentUnlockedStates.add(state.ID);
            }
        });
        
        return newUnlocked;
    }

    // 初始化单例
    public static async initialize(): Promise<void> {
        if (!this._instance) {
            this._instance = new TalentManager();
            // 加载配置
            await this._instance.loadTalentConfig();
            // 检查可升级状态
            this._instance.checkUpgradableNotification();
        }
    }

    // 获取实例前必须先初始化
    public static get instance(): TalentManager {
        if (!this._instance) {
            console.error('TalentManager 尚未初始化，请先调用 initialize()');
        }
        return this._instance;
    }

    // 初始化天赋数据
    public init(talentJsonList: any[], talentStateJsonList: any[]): void {
        // 初始化天赋数据
        // 先按类型和等级排序
        const sortedTalents = talentJsonList.sort((a, b) => {
            if (a.talent_type !== b.talent_type) {
                return a.talent_type - b.talent_type;
            }
            return a.talent_level - b.talent_level;
        });

        sortedTalents.forEach(json => {
            const talent = new TalentInfo(json);
            this._talents.set(talent.ID, talent);
            
            // 在这里将 number 转换为 TalentType
            const talentType = talent.talent_type as TalentType;
            switch(talentType) {
                case TalentType.HP:
                    this._talentSequence[TalentType.HP].push(talent.ID);
                    break;
                case TalentType.ATTACK:
                    this._talentSequence[TalentType.ATTACK].push(talent.ID);
                    break;
                case TalentType.DEFENSE:
                    this._talentSequence[TalentType.DEFENSE].push(talent.ID);
                    break;
            }
        });

        // 初始化天赋状态数据
        talentStateJsonList.forEach(json => {
            const state = new TalentState(json);
            this._talentStates.set(state.ID, state);
        });

        // 加载已解锁的天赋数据
        this.loadData();

        // 打印一下初始化后的序列，用于调试
        console.log('初始化后的天赋序列：', {
            HP: this._talentSequence[TalentType.HP],
            ATTACK: this._talentSequence[TalentType.ATTACK],
            DEFENSE: this._talentSequence[TalentType.DEFENSE]
        });
    }

    // 获取天赋等级（已解锁的数量）
    public getTalentLevel(type: TalentType): number {
        const sequence = this.getTalentSequence(type);
        let level = 0;
        for (const id of sequence) {
            if (this._unlockedTalents.has(id)) {
                level++;
            } else {
                break;
            }
        }
        return level;
    }

    // 获取天赋加成值总和
    public getTalentBonus(type: TalentType): number {
        const sequence = this.getTalentSequence(type);
        let totalBonus = 0;
        for (const id of sequence) {
            if (this._unlockedTalents.has(id)) {
                const talent = this._talents.get(id);
                if (talent) {
                    totalBonus += talent.add_value;
                }
            }
        }
        return totalBonus;
    }

    // 获取下一个可解锁的天赋ID
    private getNextTalentId(type: TalentType): number | null {
        const sequence = this.getTalentSequence(type);
        for (const id of sequence) {
            if (!this._unlockedTalents.has(id)) {
                return id;
            }
        }
        return null;
    }

    // 获取指定类型的天赋序列
    private getTalentSequence(type: TalentType): number[] {
        return this._talentSequence[type] || [];
    }

    // 尝试升级天赋
    public tryUpgradeTalent(type: TalentType): {
        success: boolean;
        newLevel?: number;
        addedBonus?: number;
        newUnlockedStates?: TalentState[];
    } {
        // 获取升级前的解锁状态数量
        const beforeUnlockedStatesCount = this.getUnlockedStates().length;

        if (type == 1 && PlayerDataManager.Instance.playerData.talent_hp_lv >= 10 || type == 2 && PlayerDataManager.Instance.playerData.talent_atk_lv >= 10 || type == 3 && PlayerDataManager.Instance.playerData.talent_def_lv >= 10)
        {
            return { success: false };
        }

        // 获取下一个要解锁的天赋ID
        const nextTalentId = this.getNextTalentId(type);
        if (!nextTalentId) {
            return { success: false }; // 已达到最大等级
        }

        const talent = this._talents.get(nextTalentId);
        if (!talent) {
            return { success: false };
        }

        // 检查金币是否足够
        if (PlayerDataManager.Instance.playerData.coin >= talent.need_coin) {
            return { success: false };
        }

        // 解锁天赋
        this._unlockedTalents.add(nextTalentId);
        
        // 保存数据
        this.saveData();

        // 发送天赋更新事件
        cc.game.emit('talent_bonus_changed', {
            type: type,
            hp: this.getTalentBonus(TalentType.HP),
            attack: this.getTalentBonus(TalentType.ATTACK),
            defense: this.getTalentBonus(TalentType.DEFENSE)
        });

        // 这里保留原有的代码，但在return前添加检查新解锁状态的逻辑
        const newUnlockedStates = this.checkNewUnlockedStates();
        
        return {
            success: true,
            newLevel: this.getTalentLevel(type),
            addedBonus: talent.add_value,
            newUnlockedStates: newUnlockedStates
        };
    }

    // 获取当前天赋信息
    public getCurrentTalentInfo(type: TalentType): TalentInfo | null {
        const nextTalentId = this.getNextTalentId(type);
        const talent = nextTalentId ? this._talents.get(nextTalentId) : null;
        return talent;
    }

    // 保存数据
    private saveData(): void {
        const data = {
            unlockedTalents: Array.from(this._unlockedTalents),
            recentUnlockedStates: Array.from(this._recentUnlockedStates)
        };
        cc.sys.localStorage.setItem('talentData', JSON.stringify(data));
    }

    // 加载数据
    public loadData(): void {
        const dataStr = cc.sys.localStorage.getItem('talentData');
        if (dataStr) {
            const data = JSON.parse(dataStr);
            this._unlockedTalents = new Set(data.unlockedTalents || []);
            this._recentUnlockedStates = new Set(data.recentUnlockedStates || []);
        }
    }

    // 获取所有天赋数据
    public getAllTalentData() {
        return {
            hp: {
                level: this.getTalentLevel(TalentType.HP),
                bonus: this.getTalentBonus(TalentType.HP)
            },
            attack: {
                level: this.getTalentLevel(TalentType.ATTACK),
                bonus: this.getTalentBonus(TalentType.ATTACK)
            },
            defense: {
                level: this.getTalentLevel(TalentType.DEFENSE),
                bonus: this.getTalentBonus(TalentType.DEFENSE)
            }
        };
    }

   

    // 加载天赋配置
    public async loadTalentConfig() {
        try {
            // 加载 talent.json 文件
            const talentJsonAsset = await new Promise((resolve, reject) => {
                cc.resources.load('Json/talent', (err, asset) => {
                    if (err) reject(err);
                    else resolve(asset);
                });
            });
            
            // 获取天赋数据并转换为对象数组
            const talentJsonData = talentJsonAsset['json'];
            const talentInfoList = talentJsonData.map(jsonItem => new TalentInfo(jsonItem));
            
            let talentStateList = [];
            
            try {
                // 加载 talent_state.json 文件
                const stateJsonAsset = await new Promise((resolve, reject) => {
                    cc.resources.load('Json/talent_state', (err, asset) => {
                        if (err) reject(err);
                        else resolve(asset);
                    });
                });
                
                const stateJsonData = stateJsonAsset['json'];
                talentStateList = stateJsonData.map(jsonItem => new TalentState(jsonItem));
            } catch (error) {
                console.log('talent_state 配置加载失败，使用空数组继续', error);
            }
            
            // 初始化天赋数据
            this.init(talentInfoList, talentStateList);
            
            console.log('天赋配置加载成功，序列长度：', {
                talent: talentInfoList.length,
                state: talentStateList.length
            });
        } catch (error) {
            console.error('加载天赋配置失败:', error);
            throw error;
        }
    }

    // 检查可升级通知
    public checkUpgradableNotification() {
        // 检查是否有可升级的天赋
        const canUpgradeHP = this.getCurrentTalentInfo(TalentType.HP) != null;
        const canUpgradeATK = this.getCurrentTalentInfo(TalentType.ATTACK) != null;
        const canUpgradeDEF = this.getCurrentTalentInfo(TalentType.DEFENSE) != null;
        
        // 设置通知状态
        NotificationManager.setNotifications({
            'talent_hp_upgrade': canUpgradeHP,
            'talent_atk_upgrade': canUpgradeATK,
            'talent_def_upgrade': canUpgradeDEF,
            // 总通知状态
            'talent_upgrade': canUpgradeHP || canUpgradeATK || canUpgradeDEF
        });
    }

    // 获取所有奖励状态及其解锁进度
    public getRewardStates(): { 
        state: TalentState, 
        unlocked: boolean, 
        progress: number,
        isNewest: boolean
    }[] {
        // 获取所有状态
        const allStates = Array.from(this._talentStates.values())
            .sort((a, b) => a.sumvalue - b.sumvalue);
        
        const currentCount = this.getTotalUnlockedTalents();
        const result = [];
        
        // 检查每个状态的解锁情况
        for (let i = 0; i < allStates.length; i++) {
            const state = allStates[i];
            const unlocked = currentCount >= state.sumvalue;
            
            // 计算进度
            let progress = Math.min(currentCount / state.sumvalue, 1);
            
            // 确定是否是最新解锁
            const isNewest = unlocked && this._recentUnlockedStates.has(state.ID);
            
            result.push({
                state,
                unlocked,
                progress,
                isNewest
            });
        }
        
        return result;
    }

    // 标记状态已查看
    public markStateAsViewed(stateId: number): void {
        if (this._recentUnlockedStates.has(stateId)) {
            this._recentUnlockedStates.delete(stateId);
            this.saveData();
        }
    }

 // 修改测试方法
 public static async test(): Promise<void> {
    console.log("=== 开始天赋系统测试 ===");
    
    // 确保有足够的金币进行测试
    PlayerDataManager.Instance.playerData.coin += 1000;
    console.log("初始金币: ", PlayerDataManager.Instance.playerData.coin);

    // 使用配置加载方法初始化天赋管理器
    await this.instance.loadTalentConfig();
    console.log("天赋系统初始化完成");

    // 3. 测试升级操作
    console.log("\n=== 测试生命天赋升级 ===");
    this.testTalentType(TalentType.HP, "生命");

    console.log("\n=== 测试攻击天赋升级 ===");
    this.testTalentType(TalentType.ATTACK, "攻击");

    console.log("\n=== 测试防御天赋升级 ===");
    this.testTalentType(TalentType.DEFENSE, "防御");

    console.log("\n=== 测试完成 ===");
    console.log("剩余金币: ", PlayerDataManager.Instance.playerData.coin);
    console.log("最终天赋状态: ", this.instance.getAllTalentData());
}

// 测试特定类型天赋的升级
private static testTalentType(type: TalentType, typeName: string): void {
    // 获取初始状态
    console.log(`${typeName}天赋初始等级:`, this.instance.getTalentLevel(type));
    console.log(`${typeName}天赋初始加成:`, this.instance.getTalentBonus(type));

    // 尝试升级两次
    for (let i = 0; i < 2; i++) {
        const nextTalent = this.instance.getCurrentTalentInfo(type);
        if (nextTalent) {
            console.log(`\n尝试升级 ${typeName}天赋:`);
            console.log(`需要金币: ${nextTalent.need_coin}`);
            console.log(`预期加成: ${nextTalent.add_value}`);

            const result = this.instance.tryUpgradeTalent(type);
            if (result.success) {
                console.log(`升级成功！`);
                console.log(`新等级: ${result.newLevel}`);
                console.log(`获得加成: ${result.addedBonus}`);
            } else {
                console.log(`升级失败！`);
            }
        } else {
            console.log(`${typeName}天赋已达到最高等级`);
            break;
        }
    }

    // 显示最终状态
    console.log(`\n${typeName}天赋最终等级:`, this.instance.getTalentLevel(type));
    console.log(`${typeName}天赋最终加成:`, this.instance.getTalentBonus(type));
}

} 