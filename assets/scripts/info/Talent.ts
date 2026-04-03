import StringUtils from "../utils/StringUtils";

export default class TalentInfo {
    ID: number;           // 唯一ID
    talent_type: number;  // 分类
    talent_level: number; // 等级
    add_value: number;    // 增值
    need_coin: number;    // 所需金币
    
    private _unlocked: boolean = false;  // 是否已解锁

    constructor(json: any) {
        this.ID = parseInt(json["ID"]);
        this.talent_type = parseInt(json["talent_type"]);
        this.talent_level = parseInt(json["talent_level"]);
        this.add_value = parseInt(json["add_value"]);
        this.need_coin = parseInt(json["need_coin"]);
    }

    // 获取天赋类型名称
    public getTalentTypeName(): string {
        switch(this.talent_type) {
            case 1: return "生命";
            case 2: return "攻击";
            case 3: return "防御";
            default: return "未知";
        }
    }

    // 获取增益描述
    public getBonusDescription(): string {
        return `+${this.add_value}`;
    }

    // 检查是否可以解锁
    public canUnlock(currentCoin: number): boolean {
        return !this._unlocked && currentCoin >= this.need_coin;
    }

    // 解锁天赋
    public unlock(): number {
        if (this._unlocked) return 0;
        this._unlocked = true;
        return this.add_value;
    }

    // 获取解锁状态
    public isUnlocked(): boolean {
        return this._unlocked;
    }

    // 设置解锁状态
    public setUnlocked(value: boolean): void {
        this._unlocked = value;
    }
}

