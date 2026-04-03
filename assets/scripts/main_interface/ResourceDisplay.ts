import PlayerDataManager from "../PlayerDataManager";
import PlayerResourceManager from "./PlayerResource";
const {ccclass, property} = cc._decorator;

@ccclass
export default class ResourceDisplay extends cc.Component {
    @property(cc.Node)
    private coinItem: cc.Node = null;

    @property(cc.Label)
    private coinLabel: cc.Label = null;

    @property(cc.Node)
    private diamondItem: cc.Node = null;

    @property(cc.Label)
    private diamondLabel: cc.Label = null;


     // 体力相关
     @property(cc.Node)
     private energyItem: cc.Node = null;
 
     @property(cc.Label)
     private energyLabel: cc.Label = null;

    @property
    showCoins: boolean = true;

    @property
    showDiamonds: boolean = true;

    @property
    showEnergy: boolean = true;

    @property(cc.Node)
    private resourceContainer: cc.Node = null;

    start() {
        let layout = this.resourceContainer.getComponent(cc.Layout);
        if (!layout) {
            layout = this.resourceContainer.addComponent(cc.Layout);
        }
        
        layout.type = cc.Layout.Type.HORIZONTAL;
        layout.spacingX = 10;
        layout.resizeMode = cc.Layout.ResizeMode.CONTAINER;
        layout.updateLayout();


        
        
        if (this.energyItem) {
            this.energyItem.active = this.showEnergy;            
        }

        if (this.diamondItem) {
            this.diamondItem.active = this.showDiamonds;            
        }

        if (this.coinItem) {
            this.coinItem.active = this.showCoins;           
        }

        
        layout.updateLayout();
        // 注册更新回调
        this.updateDisplay();
        this.registerEvents();
    }

    private registerEvents() {
        // 监听资源变化事件
        cc.game.on('resource-changed', this.updateDisplay, this);
    }

    onDestroy() {
        // 记得移除事件监听
        cc.game.off('resource-changed', this.updateDisplay, this);
    }

    private updateDisplay() {
        // 确保玩家数据已加载
        if (!PlayerDataManager.Instance.playerData) {
            PlayerDataManager.Instance.loadPlayerData();
        }
        if (this.showCoins && this.coinLabel) {
            this.coinLabel.string = PlayerDataManager.Instance.playerData.coin.toString();
        }
        if (this.showDiamonds && this.diamondLabel) {
            this.diamondLabel.string = PlayerDataManager.Instance.playerData.diamonds.toString();
        }
        if(this.showEnergy && this.energyLabel){
            this.energyLabel.string = PlayerDataManager.Instance.playerData.energy.toString();
        }
    }
}
