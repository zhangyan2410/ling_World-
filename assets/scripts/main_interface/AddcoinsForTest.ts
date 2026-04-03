// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html
import PlayerResourceManager from "./PlayerResource";
import PlayerDataManager from "../PlayerDataManager";
import TalentManager from "./managers/TalentManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class AddCoinsTest extends cc.Component {

    // onLoad () {}

    start () {
        // 添加点击事件
        this.node.on(cc.Node.EventType.TOUCH_END, this.onAddCoins, this);
        
        // 确保玩家数据已加载
        if (!PlayerDataManager.Instance.playerData) {
            PlayerDataManager.Instance.loadPlayerData();
        }

        // 添加长按检测
        let pressTimer;
        this.node.on(cc.Node.EventType.TOUCH_START, () => {
            pressTimer = setTimeout(() => {
                cc.game.canvas['_isLongPress'] = true;
                this.onAddCoins();
            }, 3000); // 3秒长按
        });

        this.node.on(cc.Node.EventType.TOUCH_END, () => {
            clearTimeout(pressTimer);
            cc.game.canvas['_isLongPress'] = false;
        });
    }

    private onAddCoins() {
        // 长按3秒清空数据（按住按钮不放）
        if (cc.game.canvas['_isLongPress']) { 
            PlayerDataManager.Instance.clear();
            PlayerDataManager.Instance.loadPlayerData();
            TalentManager.instance.loadData(); // 重新加载天赋数据
            console.log('玩家数据已重置');
            return;
        }

        // 添加1000金币
        PlayerDataManager.Instance.playerData.coin += 5000;
        PlayerDataManager.Instance.save();
        // 发送资源变化事件
        cc.game.emit('resource-changed');        
    }

    // update (dt) {}
}
