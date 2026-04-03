const {ccclass, property} = cc._decorator;

@ccclass
export default class PlayerResourceManager extends cc.Component {
    private static _instance: PlayerResourceManager = null;

    // 资源属性
    // private _coins: number = 0;      // 金币
    // private _diamonds: number = 0;    // 钻石
    // private _energy: number = 30;     // 体力，初始30
    private readonly MAX_ENERGY = 30; // 体力上限

    onLoad() {
        if (PlayerResourceManager._instance) {
            this.node.destroy();
            return;
        }
        PlayerResourceManager._instance = this;
        cc.game.addPersistRootNode(this.node);
        //this.loadData();
    }

    public static get Instance(): PlayerResourceManager {
        return this._instance;
    }

    // public static get coins(): number {
    //     return this.Instance ? this.Instance._coins : 0;
    // }

    // public static get diamonds(): number {
    //     return this.Instance ? this.Instance._diamonds : 0;
    // }

    // public static get energy(): number {
    //     return this.Instance ? this.Instance._energy : 0;
    // }

    // 修改资源的方法
    // public static addCoins(amount: number): boolean {
    //     if (!this.Instance) return false;
    //     if (amount < 0 && Math.abs(amount) > this.coins) return false;
        
    //     this.Instance._coins += amount;
    //     this.Instance.saveData();
    //     // 发送资源变化事件
    //     cc.game.emit('resource-changed');
    //     return true;
    // }

    // public static addDiamonds(amount: number): boolean {
    //     if (!this.Instance) return false;
    //     if (amount < 0 && Math.abs(amount) > this.diamonds) return false;
        
    //     this.Instance._diamonds += amount;
    //     this.Instance.saveData();
    //     // 发送资源变化事件
    //     cc.game.emit('resource-changed');
    //     return true;
    // }

    // public static useEnergy(amount: number = 1): boolean {
    //     if (!this.Instance) return false;
    //     if (this.Instance._energy < amount) return false;
        
    //     this.Instance._energy -= amount;
    //     this.Instance.saveData();
    //     // 发送资源变化事件
    //     cc.game.emit('resource-changed');
    //     return true;
    // }
    // 检查是否可以开始游戏
    // public static canStartGame(requiredEnergy: number = 1): boolean {
    //     return this.Instance ? this.Instance._energy >= requiredEnergy : false;
    // }

    // public static restoreEnergy(amount: number = 1): boolean {
    //     if (!this.Instance) return false;
    //     if (this.Instance._energy >= this.Instance.MAX_ENERGY) return false;
        
    //     this.Instance._energy = Math.min(this.Instance._energy + amount, this.Instance.MAX_ENERGY);
    //     this.Instance.saveData();
    //     // 发送资源变化事件
    //     cc.game.emit('resource-changed');
    //     return true;
    // }

    // // 数据持久化
    // private saveData(): void {
    //     const data = {
    //         coins: this._coins,
    //         diamonds: this._diamonds,
    //         energy: this._energy
    //     };
    //     cc.sys.localStorage.setItem('playerResource', JSON.stringify(data));
    // }

    // private loadData(): void {
    //     const dataStr = cc.sys.localStorage.getItem('playerResource');
    //     if (dataStr) {
    //         const data = JSON.parse(dataStr);
    //         this._coins = data.coins || 0;
    //         this._diamonds = data.diamonds || 0;
    //         this._energy = data.energy || this.MAX_ENERGY;
    //     }
    // }
}
