// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class SlotMachine extends cc.Component {
    @property([cc.Node])
    private reels: cc.Node[] = [];  // 三个转轮节点

    @property(cc.Button)
    private spinButton: cc.Button = null;  // 转动按钮

    @property(cc.Label)
    result_str: cc.Label = null;  // 

    @property([cc.SpriteFrame])
    private symbolFrames: cc.SpriteFrame[] = [];  // 符号图片，只需要3张

    @property([cc.Node])
    private masks: cc.Node[] = [];  // 每个转轮的遮罩节点

    private isSpinning: boolean = false;
    private readonly spinDuration: number = 1;  // 旋转持续时间
    private readonly symbolHeight: number = 180;  // 每个符号的高度

    played_count:number = 0;    //玩了几次，目前只让玩两次

    // 简化为3个符号的配置
    private readonly symbolConfig = [
        { id: 0, coin: 100, weight: 50 }, // 普通符号，最高概率  
        { id: 1, coin: 200, weight: 30 }, // 中等符号，中等概率
        { id: 2, coin: 300, weight: 20 }  // 高级符号，最低概率
    ];

    private tweens: cc.Tween[] = [];
    private readonly visibleSymbols: number = 3; // 可见区域显示的符号数量
    private symbolSequences: number[][] = []; // 存储每个转轮的符号序列

    // 添加动画状态相关属性
    private reelStates: {
        isSpinning: boolean;
        currentSpeed: number;
        targetSpeed: number;
        spinTime: number;
        totalSpinTime: number;
        finalSymbol: number;
        sequence: number[];
    }[] = [];

    // 添加动画配置
    private readonly SPIN_CONFIG = {
        maxSpeed: 2000,           // 最大速度 (像素/秒)
        acceleration: 3000,       // 加速度 (像素/秒²)
        deceleration: 2000,       // 减速度 (像素/秒²)
        spinDuration: 3,          // 总旋转时间
        startDelay: 0.5,          // 每个转轮开始的延迟
    };

    onLoad() {
        this.initReels();
        this.spinButton.node.on('click', this.startSpin, this);
        
        // 初始化转轮状态
        this.reelStates = this.reels.map(() => ({
            isSpinning: false,
            currentSpeed: 0,
            targetSpeed: 0,
            spinTime: 0,
            totalSpinTime: 3,
            finalSymbol: 0,
            sequence: []
        }));
    }

    private initReels() {
        // 为每个转轮生成智能乱序的符号序列
        this.symbolSequences = [];
        
        // 初始化每个转轮
        this.reels.forEach((reel, index) => {
            // 生成该转轮的符号序列
            const sequence = this.generateSmartShuffledSequence();
            this.symbolSequences[index] = sequence;
            
            // 清空现有内容
            reel.removeAllChildren();
            
            // 使用序列设置初始符号
            for (let i = 0; i < this.visibleSymbols; i++) {
                const symbolNode = new cc.Node('Symbol');
                const sprite = symbolNode.addComponent(cc.Sprite);
                
                // 计算在序列中的位置
                const sequencePos = (i % sequence.length);
                const symbolId = sequence[sequencePos];
                
                sprite.spriteFrame = this.symbolFrames[symbolId];
                symbolNode.width = this.symbolHeight;
                symbolNode.height = this.symbolHeight;
                symbolNode.parent = reel;
                
                // 设置初始位置
                symbolNode.y = (this.visibleSymbols - 1 - i) * this.symbolHeight;
            }
            
            reel.active = true;
            console.log(`转轮 ${index} 初始序列:`, sequence);
        });
    }

    // 修改 generateSmartShuffledSequence 方法
    private generateSmartShuffledSequence(): number[] {
        // 创建基础序列，根据权重分配符号数量
        const result: number[] = [];
        
        // 按照权重比例创建序列
        for (let i = 0; i < this.symbolConfig.length; i++) {
            const symbol = this.symbolConfig[i];
            // 根据权重添加对应数量的符号
            const count = Math.floor(symbol.weight / 10); // 转换权重为数量
            for (let j = 0; j < count; j++) {
                result.push(i);
            }
        }
        
        // 确保序列足够长
        while (result.length < 15) {
            // 按权重随机添加额外符号
            let totalWeight = this.symbolConfig.reduce((sum, config) => sum + config.weight, 0);
            let random = Math.random() * totalWeight;
            
            for (let i = 0; i < this.symbolConfig.length; i++) {
                random -= this.symbolConfig[i].weight;
                if (random <= 0) {
                    result.push(i);
                    break;
                }
            }
        }
        
        // 打乱序列顺序（Fisher-Yates 算法）
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        
        // 防止连续三个相同符号
        for (let i = 0; i < result.length - 2; i++) {
            if (result[i] === result[i + 1] && result[i] === result[i + 2]) {
                // 替换中间符号为其他符号
                let newSymbol;
                do {
                    newSymbol = Math.floor(Math.random() * this.symbolFrames.length);
                } while (newSymbol === result[i]);
                
                result[i + 1] = newSymbol;
            }
        }
        
        // 特殊处理：确保高价值符号(id=2)不总是出现在最后
        const endIndex = result.length - 1;
        if (result[endIndex] === 2 && Math.random() < 0.7) {
            const swapIndex = Math.floor(Math.random() * (result.length - 5)) + 1;
            [result[endIndex], result[swapIndex]] = [result[swapIndex], result[endIndex]];
        }
        
        // 只确保第一个位置是索引0的符号，其他位置保持随机
        result[2] = 0;
        
        console.log("生成序列:", result);
        return result;
    }

    // 增加一个方法为最终旋转设置特定结果（可选使用）
    private getWeightedFinalSymbol(): number {
        // 根据权重随机选择一个符号
        const totalWeight = this.symbolConfig.reduce((sum, config) => sum + config.weight, 0);
        let random = Math.random() * totalWeight;
        
        for (let i = 0; i < this.symbolConfig.length; i++) {
            random -= this.symbolConfig[i].weight;
            if (random <= 0) {
                return i;
            }
        }
        
        return 0; // 默认返回第一个符号
    }

    // 修改开始旋转方法
    async startSpin() {
        if (this.isSpinning) return;
        if(++this.played_count > 2)
        {
            this.result_str.string = "超过上限，不能继续玩了";
            return;
        }
        
        this.isSpinning = true;
        this.spinButton.interactable = false;
        this.result_str.string = "";

        this.reelStates[0].isSpinning = true;
        this.reelStates[1].isSpinning = true;
        this.reelStates[2].isSpinning = true;
        this.reelStates[0].spinTime = 0;
        this.reelStates[1].spinTime = 0;
        this.reelStates[2].spinTime = 0;
        // 一次性启动所有转轮，但设置不同的延迟时间
        const startPromises = this.reels.map((_, index) => {
            return new Promise<void>(async resolve => {
                // 为每个转轮设置递增的延迟
                await this.sleep(index * this.SPIN_CONFIG.startDelay);
                await this.startReelSpin(index);
                resolve();
            });
        });

        // 等待所有转轮完成
        await Promise.all(startPromises);
    }

    // 新增启动单个转轮的方法
    private startReelSpin(index: number): Promise<void> {
        return new Promise<void>(resolve => {
            const state = this.reelStates[index];
            state.isSpinning = true;
            state.currentSpeed = 0;
            state.targetSpeed = this.SPIN_CONFIG.maxSpeed;
            state.spinTime = 0;
            state.totalSpinTime = this.SPIN_CONFIG.spinDuration;
            state.finalSymbol = this.getWeightedFinalSymbol();
            state.sequence = this.prepareSymbolSequence(index, state.finalSymbol);

            // 设置回调以在旋转完成时解析 Promise
            state['resolveCallback'] = resolve;
        });
    }

    // 修改 update 方法
    update(dt: number) {
        if (!this.isSpinning) return;

        let allComplete = true;
        
        this.reelStates.forEach((state, index) => {
            if (!state.isSpinning) return;

            state.spinTime += dt;
            const progress = state.spinTime / state.totalSpinTime;

            // 更新速度
            this.updateReelSpeed(state, progress, dt);
            
            // 更新位置
            this.updateReelPosition(this.reels[index], state, dt);

            // 检查是否完成
            if (progress >= 1 && Math.abs(state.currentSpeed) < 1) {
                this.finalizeReelSpin(index, state);
            } else {
                allComplete = false;
            }
        });

        // 所有转轮都停止后
        if (allComplete && this.isSpinning) {
            this.isSpinning = false;
            this.spinButton.interactable = true;
            this.checkResult();
        }
    }

    // 新增速度更新方法
    private updateReelSpeed(state: any, progress: number, dt: number) {
        if (progress < 0.2) {
            // 加速阶段
            state.currentSpeed = Math.min(
                state.currentSpeed + this.SPIN_CONFIG.acceleration * dt,
                this.SPIN_CONFIG.maxSpeed
            );
        } else if (progress > 0.7) {
            // 减速阶段
            state.currentSpeed = Math.max(
                state.currentSpeed - this.SPIN_CONFIG.deceleration * dt,
                0
            );
        }
        // 中间阶段保持最大速度
    }

    // 新增位置更新方法
    private updateReelPosition(reel: cc.Node, state: any, dt: number) {
        const movement = state.currentSpeed * dt;
        
        reel.children.forEach((symbol: cc.Node) => {
            symbol.y -= movement;
            
            // 如果符号移出视野，重置到顶部
            if (symbol.y < -180) {
                symbol.y = 180;
                
                // 更新符号图案
                const nextSymbolIndex = this.getNextSymbolIndex(state.sequence);
                const sprite = symbol.getComponent(cc.Sprite);
                sprite.spriteFrame = this.symbolFrames[nextSymbolIndex];
            }
        });
    }

    // 新增结束转轮旋转的方法
    private finalizeReelSpin(index: number, state: any) {
        state.isSpinning = false;
        state.currentSpeed = 0;
        
        // 确保符号对齐到正确位置
        const reel = this.reels[index];
        reel.children.forEach((symbol: cc.Node, i: number) => {
            symbol.y = 180 - i * 180;
        });

        // 调用完成回调
        if (state['resolveCallback']) {
            state['resolveCallback']();
            delete state['resolveCallback'];
        }
    }

    // 新增获取下一个符号索引的辅助方法
    private getNextSymbolIndex(sequence: number[]): number {
        sequence.push(sequence.shift());
        return sequence[0];
    }

    // 修改符号序列准备方法
    private prepareSymbolSequence(index: number, finalSymbol: number): number[] {
        const sequence = [...this.symbolSequences[index]];
        // 确保序列足够长
        while (sequence.length < 20) {
            sequence.push(...this.symbolSequences[index]);
        }
        // 在适当位置插入最终符号
        sequence[sequence.length - 3] = finalSymbol;
        return sequence;
    }

    private sleep(seconds: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, seconds * 1000));
    }

    // 修改显示最终结果方法
    private showFinalResult() {
        // 获取最终结果 - 应该总是使用中间位置的符号
        const results = this.reels.map(reel => {
            // 中间符号总是索引1
            const centerSymbol = reel.children[1];
            return centerSymbol.getComponent(cc.Sprite).spriteFrame;
        });
        
        // 计算奖励
        const resultIds = results.map(sprite => 
            this.symbolFrames.indexOf(sprite)
        );
        
        const reward = this.calculateReward(resultIds);
        
        if (reward > 0) {
            console.log(`获得奖励: ${reward} 金币!`);            
        }
        
        console.log("最终结果:", resultIds);
    }

    private checkResult() {
        // 获取每个转轮的中间符号
        const results = this.reels.map(reel => {
            const centerSymbol = reel.children[1];
            return this.symbolFrames.indexOf(centerSymbol.getComponent(cc.Sprite).spriteFrame);
        });
        
        const reward = this.calculateReward(results);
        if (reward > 0) {
            console.log(`恭喜获得 ${reward} 金币！`);
            // 这里可以添加中奖提示动画
            this.result_str.string = `获得奖励: ${reward} 金币!`;
            cc.game.emit("slot_machine",reward);
        }
    }

    private calculateReward(symbolIds: number[]): number {
        // 三连
        if (symbolIds[0] === symbolIds[1] && symbolIds[1] === symbolIds[2]) {
            return this.symbolConfig[symbolIds[0]].coin * 9;
        }
        
        // 两连
        if (symbolIds[0] === symbolIds[1] || symbolIds[1] === symbolIds[2]) {
            const totalCoins = symbolIds.reduce((sum, id) => {
                return sum + this.symbolConfig[id].coin;
            }, 0);
            return totalCoins * 2;
        }

        // 没有相连,直接相加
        return symbolIds.reduce((sum, id) => {
            return sum + this.symbolConfig[id].coin;
        }, 0);
    }

    onDestroy() {
        // 清理资源
        //this.stopAllTweens();
    }

    on_click_close()
    {
        this.node.parent.active = false;
    }
}
