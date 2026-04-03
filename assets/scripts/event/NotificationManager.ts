/**
 * 通知管理器 - 管理所有UI通知状态
 */
export default class NotificationManager {
    /** 通知状态映射表 */
    private static _notifications: Record<string, boolean> = {};
    
    /** 通知图标预制体 */
    private static _badgePrefab: cc.Prefab = null;
    
    /**
     * 初始化通知系统
     * 游戏启动时调用一次
     */
    static async init() {
        try {
            // 监听查询通知状态事件
            cc.game.on('query_notification_state', (key: string, callback: Function) => {
                callback(this.hasNotification(key));
            });
            
            // 加载感叹号预制体
            this._badgePrefab = await this.loadBadgePrefab();
            console.log('通知系统初始化成功');
            return true;
        } catch (err) {
            console.error('通知系统初始化失败:', err);
            return false;
        }
    }
    
    /**
     * 加载通知图标预制体
     */
    private static loadBadgePrefab(): Promise<cc.Prefab> {
        return new Promise((resolve, reject) => {
            cc.resources.load('prefabs/NotificationBadge', cc.Prefab, (err, prefab) => {
                if (err) reject(err);
                else resolve(prefab);
            });
        });
    }
    
    /**
     * 向指定节点添加通知徽章
     * @param node 目标节点
     * @param key 通知键值
     * @param options 配置选项
     * @returns 通知徽章节点
     */
    static addBadgeToNode(
        node: cc.Node, 
        key: string, 
        options: {
            offsetX?: number,
            offsetY?: number,
            scale?: number
        } = {}
    ): cc.Node {
        if (!this._badgePrefab) {
            console.error('NotificationManager未初始化，请先调用init()');
            return null;
        }
        
        // 实例化并添加徽章
        const badge = cc.instantiate(this._badgePrefab);
        node.addChild(badge);
        
        // 设置位置
        const offsetX = options.offsetX ?? 20;
        const offsetY = options.offsetY ?? 20;
        badge.setPosition(node.width/2 - offsetX, node.height/2 - offsetY);
        
        // 设置缩放
        if (options.scale) {
            badge.scale = options.scale;
        }
        
        // 设置通知键值
        const badgeComp = badge.getComponent('NotificationBadgeItem');
        if (badgeComp) badgeComp.setNotificationKey(key);
        
        // 初始化状态
        badge.active = this.hasNotification(key);
        
        return badge;
    }
    
    /**
     * 设置通知状态
     * @param key 通知键值
     * @param value 是否显示通知
     */
    static setNotification(key: string, value: boolean) {
        this._notifications[key] = value;
        cc.game.emit('notification_changed', {[key]: value});
    }
    
    /**
     * 批量设置通知
     * @param notifications 通知对象 {key: value}
     */
    static setNotifications(notifications: Record<string, boolean>) {
        Object.assign(this._notifications, notifications);
        cc.game.emit('notification_changed', notifications);
    }
    
    /**
     * 获取通知状态
     * @param key 通知键值
     * @returns 是否有通知
     */
    static hasNotification(key: string): boolean {
        return !!this._notifications[key];
    }
    
    /**
     * 清除指定通知
     * @param key 通知键值
     */
    static clearNotification(key: string) {
        this.setNotification(key, false);
    }
    
    /**
     * 清除所有通知
     */
    static clearAllNotifications() {
        for (const key in this._notifications) {
            this._notifications[key] = false;
        }
        cc.game.emit('notification_changed', this._notifications);
    }
} 