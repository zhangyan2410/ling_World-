import StringUtils from "../utils/StringUtils";

export default class TalentState {
    ID: number;                 // 唯一ID
    state_group: number;        // 状态组
    sumvalue: number;          // 三项总数值
    name: string;              // 名称
    reward_quality: number;     // 奖励品质
    reward_type: Array<number>;       // 奖励类型 1道具    2攻击    3防御    4血量    
    reward_value: Array<number>;      // 奖励数值
    reward_num: number;        // 奖励数量
    icon_path: string;         // 图标路径

    constructor(json: any) {
        this.ID = parseInt(json["ID"]);
        this.state_group = parseInt(json["state_group"]);
        this.sumvalue = parseInt(json["sumvalue"]);
        this.name = json["name"];
        this.reward_quality = parseInt(json["reward_quality"]);
        this.reward_type = StringUtils.stringToIntList(json["reward_type"]);
        this.reward_value = StringUtils.stringToIntList(json["reward_value"]);
        this.reward_num = parseInt(json["reward_num"]);
        this.icon_path = json["icon_path"];
    }

    // 检查是否达到解锁条件
    public checkUnlockCondition(currentStats: { hp: number, attack: number, defense: number }): boolean {
        const totalValue = currentStats.hp + currentStats.attack + currentStats.defense;
        return totalValue >= this.sumvalue;
    }

    // 获取奖励描述
    public getRewardDescription(): string {
        return `${this.name}: ${this.reward_num} ${this.reward_type}`;
    }

    // 获取奖励品质颜色
    public getQualityColor(): string {
        switch(this.reward_quality) {
            case 1: return "#FFFFFF"; // 白色
            case 2: return "#2CC417"; // 绿色
            case 3: return "#0041C2"; // 蓝色
            case 4: return "#9F00FF"; // 紫色
            case 5: return "#FFD700"; // 金色
            default: return "#FFFFFF";
        }
    }

    // 解析奖励数据
    public parseRewards(): { type: number, value: number, num: number }[] {
        try {
            // 解析字符串为数组
            const types = JSON.parse(this.reward_type.replace(/'/g, '"'));
            const values = JSON.parse(this.reward_value.replace(/'/g, '"'));
            // 处理reward_num，可能是单个数字或数组
            let nums: number[] = [];
            if (this.reward_num) {
                if (this.reward_num.startsWith('[') && this.reward_num.endsWith(']')) {
                    nums = JSON.parse(this.reward_num.replace(/'/g, '"'));
                } else {
                    // 如果是单个数字，则为所有奖励使用相同的数量
                    const num = Number(this.reward_num);
                    nums = Array(types.length).fill(num);
                }
            } else {
                // 如果reward_num为空，默认为1
                nums = Array(types.length).fill(0);
            }
            
            // 确保所有数组长度一致
            const length = Math.min(types.length, values.length, nums.length);
            
            // 创建结果数组
            const rewards = [];
            for (let i = 0; i < length; i++) {
                rewards.push({
                    type: Number(types[i]),
                    value: Number(values[i]),
                    num: Number(nums[i])
                });
            }
            
            return rewards;
        } catch (error) {
            cc.error("解析奖励数据失败:", error, this);
            return [];
        }
    }
    
    // 获取详细的奖励描述
    public getDetailedRewardDescription(): string {
        const rewards = this.parseRewards();
        if (rewards.length === 0) {
            return "无奖励";
        }
        
        return rewards.map(reward => {
            switch(reward.type) {
                case 1:
                    // 类型1是道具，value是道具ID
                    return `道具 ID:${reward.value} x${reward.num}`;
                case 2:
                    // 类型2是攻击力
                    return `攻击力 +${reward.value}`;
                case 3:
                    // 类型3是生命值
                    return `生命值 +${reward.value}`;
                case 4:
                    // 类型4是防御力
                    return `防御力 +${reward.value}`;
                default:
                    return `未知奖励类型${reward.type}: ${reward.value} x${reward.num}`;
            }
        }).join("，");
    }
    
    // 获取道具ID列表（仅类型1的奖励）
    public getItemRewards(): { itemId: number, count: number }[] {
        const rewards = this.parseRewards();
        return rewards
            .filter(reward => reward.type === 1)
            .map(reward => ({
                itemId: reward.value,
                count: reward.num
            }));
    }
    
    // 获取属性奖励
    public getAttributeRewards(): { attack: number, hp: number, defense: number } {
        const rewards = this.parseRewards();
        let result = { attack: 0, hp: 0, defense: 0 };
        
        rewards.forEach(reward => {
            switch(reward.type) {
                case 2:
                    result.attack += reward.value;
                    break;
                case 3:
                    result.hp += reward.value;
                    break;
                case 4:
                    result.defense += reward.value;
                    break;
            }
        });
        
        return result;
    }
}
