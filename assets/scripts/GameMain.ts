import NotificationManager from './event/NotificationManager';

const {ccclass, property} = cc._decorator;

@ccclass
export default class GameMain extends cc.Component {
    async start() {
        // 初始化通知系统
        await NotificationManager.init();
        
        // 示例：添加通知到按钮
        const talentBtn = this.node.getChildByName('UI_Root').getChildByName('TalentButton');
        if (talentBtn) {
            NotificationManager.addBadgeToNode(talentBtn, 'talent_upgrade');
        }
        
        // 模拟通知触发
        this.scheduleOnce(() => {
            NotificationManager.setNotification('talent_upgrade', true);
        }, 2);
    }
} 