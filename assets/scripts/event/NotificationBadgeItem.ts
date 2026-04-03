const {ccclass, property} = cc._decorator;

/**
 * 通知徽章组件 - 附加到通知图标上
 */
@ccclass
export default class NotificationBadgeItem extends cc.Component {
    /** 通知键值 */
    private _notificationKey: string = "";
    
    onLoad() {
        // 注册通知事件监听
        cc.game.on('notification_changed', this.onNotificationChanged, this);
    }
    
    onDestroy() {
        // 移除事件监听
        cc.game.off('notification_changed', this.onNotificationChanged, this);
    }
    
    /**
     * 设置通知键值
     * @param key 通知键值
     */
    setNotificationKey(key: string) {
        this._notificationKey = key;
        
        // 使用事件来获取通知状态
        cc.game.emit('query_notification_state', key, (hasNotification: boolean) => {
            this.node.active = hasNotification;
        });
    }
    
    /**
     * 通知状态变化处理
     * @param data 变化的通知数据
     */
    onNotificationChanged(data) {
        if (this._notificationKey in data) {
            this.node.active = data[this._notificationKey];
        }
    }
    
    /**
     * 播放通知动画(可选实现)
     */
    playAnimation() {
        // 可以添加闪烁、缩放等动画效果
        const seq = cc.sequence(
            cc.scaleTo(0.2, 1.2),
            cc.scaleTo(0.2, 1.0)
        );
        this.node.runAction(seq);
    }
} 