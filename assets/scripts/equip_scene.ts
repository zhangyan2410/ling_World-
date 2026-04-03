import InventoryManager from "./InventoryManager";

const {ccclass, property} = cc._decorator;


@ccclass
export default class GameScene extends cc.Component {

    @property(cc.Node)
    slot_list:cc.Node = null;
    
    @property(cc.Node)
    player:cc.Node = null;
    
    @property(InventoryManager)
    inventoryManager: InventoryManager = null;
    
    onLoad () {
        if (!this.inventoryManager) {
            this.inventoryManager = this.getComponent(InventoryManager);
        }
    }

    start () {
    }
}
