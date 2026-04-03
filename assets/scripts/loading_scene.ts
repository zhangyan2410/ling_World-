// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html
import PlayerDataManager from "./PlayerDataManager";
import ConfigData from "./ConfigData";
import {SoundManager} from "./SoundManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class NewClass extends cc.Component {

    @property(cc.Node)
    loadingPanel: cc.Node = null;

    @property(cc.ProgressBar)
    progressBar: cc.ProgressBar = null;

    @property(cc.Label)
    loadingText: cc.Label = null;

    @property(cc.Prefab)
    gold: cc.Prefab = null;

    private _configLoaded: boolean = false;
    private _scenePreloaded: boolean = false;
    private _isLoading: boolean = false;


    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    start () {
        // 先加载玩家数据（同步）
        PlayerDataManager.Instance.loadPlayerData();
        
        // 初始化玩家数据
        PlayerDataManager.Instance.playerData.coin = 10000;
        PlayerDataManager.Instance.addItem(220001,5);
        PlayerDataManager.Instance.addItem(230001,5);
        PlayerDataManager.Instance.addItem(200002,1);
        PlayerDataManager.Instance.addItem(200001,1);
        PlayerDataManager.Instance.addItem(210001,1);
        
        PlayerDataManager.Instance.addEquip2(2,220001,5,true);
        PlayerDataManager.Instance.addEquip2(3,230001,5,true);        
        PlayerDataManager.Instance.addEquip2(5,210002,5,true);
        PlayerDataManager.Instance.addEquip2(6,220002,5,true);
        PlayerDataManager.Instance.addEquip2(7,230002,5,true);

        // 加载配置和音效（异步）
        ConfigData.Instance.load_all_config_with_callback(() => {
            console.log("所有配置加载完成");
            this._configLoaded = true;
            this._trySwitchToMainScene();
        }, this);

        SoundManager.Instance.loadStart(this, () => {
            SoundManager.Instance.playSoundEffect2("droidhen_logo_sound");
        });
    }

    on_click_begin() {
        this.showLoadingPanel();
        this.preloadMainScene();

    }

    private showLoadingPanel() {
        if (this.loadingPanel) {
            this.loadingPanel.active = true;
            this.loadingPanel.opacity = 0;
            // 使用缓动效果使过渡更平滑
            cc.tween(this.loadingPanel)
                .to(0.3, { opacity: 255 }, { easing: 'sineOut' })
                .start();
        }
    }

    private preloadMainScene() {
        cc.director.preloadScene("main", (completedCount, totalCount) => {
            const progress = completedCount / totalCount;
            this.updateProgress(progress);
        }, (error) => {
            if (!error) {
                this.onScenePreloaded();
            } else {
                cc.error('Failed to preload main scene:', error);
            }
        });
    }

    private _trySwitchToMainScene() {
        if (this._configLoaded && this._scenePreloaded && !this._isLoading) {
            this._isLoading = true;
            this.switchToMainScene();
        }
    }

    private updateProgress(progress: number) {
        if (this.progressBar) {
            this.progressBar.progress = progress;
        }
        if (this.loadingText) {
            this.loadingText.string = `Loading... ${Math.floor(progress * 100)}%`;
        }
    }

    private onScenePreloaded() {
        this._scenePreloaded = true;
        this._trySwitchToMainScene();
    }

    private initializeGameData() {
        console.log("Initializing game data...");
    }

    private switchToMainScene() {
        // 添加淡出效果
        cc.tween(this.node)
            .to(0.1, { opacity: 0 }, { easing: 'sineIn' })
            .call(() => {
                cc.director.loadScene("main", () => {
                    // 场景加载完成后的回调
                    console.log("Main scene loaded successfully");
                });
            })
            .start();
    }
    // update (dt) {}

}
