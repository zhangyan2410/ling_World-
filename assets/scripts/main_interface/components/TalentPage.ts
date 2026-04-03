import TalentManager from "../managers/TalentManager";
import PlayerDataManager from '../../PlayerDataManager';
import ConfigData from "../../ConfigData";
import all_game_data from "../../all_game_data";
import TalentInfo from "../../info/Talent"
import {AssetUtils} from "../../utils/AssetUtils";
import {SoundManager} from "../../SoundManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class TalentButton extends cc.Component {
    @property({
        type: cc.Integer,
        tooltip: "天赋类型：1-生命 2-攻击 3-防御"
    })
    talentType: number = 1;

    @property(cc.Label)
    player_title: cc.Label = null;

    @property([cc.Node])
    btn_img_node: Array<cc.Node> = new Array<cc.Node>();

    @property([cc.Label])
    levelLabel: Array<cc.Label> = new Array<cc.Label>();

    @property([cc.Label])
    bonusLabel: Array<cc.Label> = new Array<cc.Label>();

    @property([cc.Label])
    costLabel: Array<cc.Label> = new Array<cc.Label>();

    @property([cc.Label])
    nextBonusLabel: Array<cc.Label> = new Array<cc.Label>();

    @property(cc.Node)
    levelup_layer: cc.Node = null;

    @property(cc.Node)
    bar: cc.Node = null;

    @property(cc.Node)
    bar_state: cc.Node = null;

    @property(cc.Node)
    reward_grid: cc.Node = null;

    @property(cc.Prefab)
    reward_prefab: cc.Prefab = null;

    @property(sp.Skeleton)
    player: sp.Skeleton = null;

    curr_time:number = 0;

    start() {
        this.updateUI(1);
        this.updateUI(2);
        this.updateUI(3);
        this.updateBar();
        // 注册点击事件
        //this.node.on(cc.Node.EventType.TOUCH_END, this.onTalentClick, this);

        // 添加测试按钮（如果是测试按钮）
        /*if (this.node.name === "AddHP") {
            this.node.on(cc.Node.EventType.TOUCH_END, this.onTestClick, this);
        }*/
    }

    protected update(dt: number): void {
        this.curr_time += dt;
        if(this.curr_time >= 3)
        {
            this.curr_time = 0;
            let n = Math.floor(Math.random() * 10);
            switch(n)
            {
            case 0:
                this.player.setAnimation(0,"swing",false);
                this.scheduleOnce(function(){
                    this.player.setAnimation(0,"standby",true);
                },1.2);
                break;
            case 1:
                this.player.setAnimation(0,"stand2",false);
                this.scheduleOnce(function(){
                    this.player.setAnimation(0,"standby",true);
                },1.2);
                break;
            case 2:
                this.player.setAnimation(0,"happy",false);
                this.scheduleOnce(function(){
                    this.player.setAnimation(0,"standby",true);
                },0.8);
                break;
            default:
                this.player.setAnimation(0,"standby",true);
                break;
            }
        }
    }

    private onTestClick() {
        console.log("开始天赋系统测试...");
        TalentManager.test();
    }

    private onTalentClick(event,para1) {
        SoundManager.Instance.playSoundEffect2("sfx_button_default");
        let para = parseInt(para1);
        switch(para)
        {
            case 1://hp
                if (PlayerDataManager.Instance.playerData.talent_hp_lv >= 10)
                {
                    return;
                }

                if (PlayerDataManager.Instance.playerData.coin < all_game_data.Instance.get_talent_need_coin(para, PlayerDataManager.Instance.playerData.talent_level*10+PlayerDataManager.Instance.playerData.talent_hp_lv))
                {
                    return;
                }

                PlayerDataManager.Instance.playerData.coin -= all_game_data.Instance.get_talent_need_coin(para, PlayerDataManager.Instance.playerData.talent_level*10+PlayerDataManager.Instance.playerData.talent_hp_lv);
                PlayerDataManager.Instance.playerData.talent_hp_lv++;
                PlayerDataManager.Instance.playerData.talent_hp = all_game_data.Instance.get_talent_info(para, PlayerDataManager.Instance.playerData.talent_level*10+PlayerDataManager.Instance.playerData.talent_hp_lv).add_value
                
                break;
            case 2://atk
                if (PlayerDataManager.Instance.playerData.talent_atk_lv >= 10)
                {
                    return;
                }

                if (PlayerDataManager.Instance.playerData.coin < all_game_data.Instance.get_talent_need_coin(para, PlayerDataManager.Instance.playerData.talent_level*10+PlayerDataManager.Instance.playerData.talent_atk_lv))
                {
                    return;
                }

                PlayerDataManager.Instance.playerData.coin -= all_game_data.Instance.get_talent_need_coin(para, PlayerDataManager.Instance.playerData.talent_level*10+PlayerDataManager.Instance.playerData.talent_atk_lv);
                PlayerDataManager.Instance.playerData.talent_atk_lv++;
                PlayerDataManager.Instance.playerData.talent_atk = all_game_data.Instance.get_talent_info(para, PlayerDataManager.Instance.playerData.talent_level*10+PlayerDataManager.Instance.playerData.talent_atk_lv).add_value
                
                break;
            case 3://def
                if (PlayerDataManager.Instance.playerData.talent_def_lv >= 10)
                {
                    return;
                }

                if (PlayerDataManager.Instance.playerData.coin < all_game_data.Instance.get_talent_need_coin(para, PlayerDataManager.Instance.playerData.talent_level*10+PlayerDataManager.Instance.playerData.talent_def_lv))
                {
                    return;
                }

                PlayerDataManager.Instance.playerData.coin -= all_game_data.Instance.get_talent_need_coin(para, PlayerDataManager.Instance.playerData.talent_level*10+PlayerDataManager.Instance.playerData.talent_def_lv);
                PlayerDataManager.Instance.playerData.talent_def_lv++;
                PlayerDataManager.Instance.playerData.talent_def = all_game_data.Instance.get_talent_info(para, PlayerDataManager.Instance.playerData.talent_level*10+PlayerDataManager.Instance.playerData.talent_def_lv).add_value
                
                break;
        }

        if(PlayerDataManager.Instance.playerData.talent_hp_lv >= 10 && PlayerDataManager.Instance.playerData.talent_atk_lv >= 10 && PlayerDataManager.Instance.playerData.talent_def_lv >= 10)
        {
            PlayerDataManager.Instance.playerData.talent_level++;
            PlayerDataManager.Instance.playerData.talent_hp_lv = 0;
            PlayerDataManager.Instance.playerData.talent_atk_lv = 0;
            PlayerDataManager.Instance.playerData.talent_def_lv = 0;
            this.updateUI(1);
            this.updateUI(2);
            this.updateUI(3);

            this.levelup_layer.active = true;
        }

        this.updateBar();
        PlayerDataManager.Instance.save();
        cc.game.emit('resource-changed');
        // 更新UI显示
        this.updateUI(para);

        
    }

    updateBar()
    {
        let total = PlayerDataManager.Instance.playerData.talent_hp_lv + PlayerDataManager.Instance.playerData.talent_atk_lv + PlayerDataManager.Instance.playerData.talent_def_lv;
        this.bar.width = 1080 * total / 30;

        this.bar_state.x = Math.min(1000,Math.max(100,this.bar.width));
        this.bar_state.getChildByName("currStateLabel").getComponent(cc.Label).string = "" + Math.floor(this.bar.width);
    
        let all = all_game_data.Instance.get_talent_reward(PlayerDataManager.Instance.playerData.talent_level);
        if (all.length > 0)
        {
            for (let i = 0; i < all.length; i++)
            {
                let n = all[i].sumvalue - PlayerDataManager.Instance.playerData.talent_level * 30;
                let item = cc.instantiate(this.reward_prefab);
                item.parent = this.reward_grid;
                if (all[i].reward_type[0] == 1)
                {
                    AssetUtils.loadSpriteFrame(item,"imgs/item_icon/item/"+all[i].reward_value[0]);
                }
                else
                {
                    AssetUtils.loadSpriteFrame(item,"imgs/battle_wnd/icon02");
                }

                item.x = 1080 * n / 30;
                item.y = 0;
            }

            this.player_title.string = all[0].name;
        }
    }

    private updateUI(para) {
        console.log("updateUI",PlayerDataManager.Instance.playerData.talent_level,PlayerDataManager.Instance.playerData.talent_hp_lv);

        // 更新等级显示
        let info:TalentInfo = null;
        if (this.levelLabel) {
            if (para == 1)
            {
                this.btn_img_node[para-1].getComponent("attr_color").set_attr_img(PlayerDataManager.Instance.playerData.talent_hp_lv >= 10?1:0);
                this.levelLabel[para-1].string = "等级" + PlayerDataManager.Instance.playerData.talent_hp_lv;
                info = all_game_data.Instance.get_talent_info(para,PlayerDataManager.Instance.playerData.talent_level*10+PlayerDataManager.Instance.playerData.talent_hp_lv);
            }
            if (para == 2)
            {
                this.btn_img_node[para-1].getComponent("attr_color").set_attr_img(PlayerDataManager.Instance.playerData.talent_atk_lv >= 10?1:0);
                this.levelLabel[para-1].string = "等级" + PlayerDataManager.Instance.playerData.talent_atk_lv;
                info = all_game_data.Instance.get_talent_info(para,PlayerDataManager.Instance.playerData.talent_level*10+PlayerDataManager.Instance.playerData.talent_atk_lv);
            }
            if (para == 3)
            {
                this.btn_img_node[para-1].getComponent("attr_color").set_attr_img(PlayerDataManager.Instance.playerData.talent_def_lv >= 10?1:0);
                this.levelLabel[para-1].string = "等级" + PlayerDataManager.Instance.playerData.talent_def_lv;
                info = all_game_data.Instance.get_talent_info(para,PlayerDataManager.Instance.playerData.talent_level*10+PlayerDataManager.Instance.playerData.talent_def_lv);
            }
        }

        // // 更新当前加成值显示
        // if (this.bonusLabel) {
        //     const bonus = TalentManager.instance.getTalentBonus(para);
        //     this.bonusLabel[para-1].string = `+${bonus}`;
        // }

        // 更新下一级加成值显示
        if (this.nextBonusLabel) {
            if (info) {
                this.nextBonusLabel[para-1].string = "下一级:" +info.add_value;
            } else {
                this.nextBonusLabel[para-1].string = "已满级";
            }
        }

        // 更新消耗显示
        if (this.costLabel) {
            if (info) {
                this.costLabel[para-1].string = "" + info.need_coin;
            } else {
                this.costLabel[para-1].string = "--";
            }
        }
    }

    on_click_continue()
    {
        this.levelup_layer.active = false;
    }

    
} 