// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

import MyMathUtills from "./utils/MyMathUtills";
import SkillManager,{skill} from "./SkillManager";
import all_game_data from "./all_game_data";
import {AssetUtils} from "./utils/AssetUtils";
import ConfigData from "./ConfigData";
import NpcTalkInfo from "./info/NpcTalkInfo";
import PlayerDataManager from "./PlayerDataManager";
import {SoundManager} from "./SoundManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class GameScene extends cc.Component {

    @property([cc.Node])
    hero:Array<cc.Node> = new Array<cc.Node>();

    @property([cc.Node])
    monster:Array<cc.Node> = new Array<cc.Node>();

    @property([cc.Prefab])
    skill:Array<cc.Prefab> = new Array<cc.Prefab>();

    @property(cc.Node)
    front_bk:cc.Node = null;

    @property(cc.Node)
    battle_layer:cc.Node = null;

    @property(cc.Node)
    npc_layer:cc.Node = null;

    @property(cc.Node)
    front_effect:cc.Node = null;

    @property(cc.Node)
    day_auto_scroll:cc.Node = null;
    
    @property(cc.Prefab)
    talk_item:cc.Prefab = null;

    @property(cc.Prefab)
    skill_prefab:cc.Prefab = null;

    @property(cc.Prefab)
    npc_prefab:cc.Prefab = null;

    @property(cc.ScrollView)
    scroll_view:cc.ScrollView = null;

    @property(cc.Node)
    talk_view_content:cc.Node = null;

    @property([cc.Node])
    btn_arr:Array<cc.Node> = new Array<cc.Node>();

    @property([cc.Node])
    loop_bk:Array<cc.Node> = new Array<cc.Node>();

    @property([cc.Label])
    attr_node:Array<cc.Label> = new Array<cc.Label>();

    @property([cc.Node])
    attr_bar:Array<cc.Node> = new Array<cc.Node>();

    @property(cc.Node)
    choice_skill_layer:cc.Node = null;

    @property(cc.Node)
    choice_skill2_layer:cc.Node = null;
    
    @property(cc.Node)
    choice_attr_layer:cc.Node = null;

    @property(cc.Label)
    speed_text:cc.Label = null;

    @property(cc.Sprite)
    total_bk: cc.Sprite = null;
    texture1: cc.RenderTexture;
    spriteFrame = new cc.SpriteFrame();

    @property(cc.Camera)
    camera: cc.Camera = null;

    @property(cc.Node)
    bk_img: cc.Node = null;

    @property(cc.Node)
    fail_layer:cc.Node = null;

    @property(cc.Node)
    success_layer:cc.Node = null;

    @property(cc.Node)
    pause_layer:cc.Node = null;

    @property(cc.Prefab)
    slot_machine_prefab:cc.Prefab = null;
    slot_machine:cc.Node = null

    @property(cc.Prefab)
    tttt:cc.Prefab = null;

    is_pause_move:boolean = false;
    atk_count:number = 0;
    skill_list = [];
    curr_speed:number = 1;

 

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        console.log("cc.winSize.width, cc.winSize.height=",cc.winSize.width, cc.winSize.height);
        this.texture1 = new cc.RenderTexture();
        this.texture1.initWithSize(cc.winSize.width, cc.winSize.height);
        //this.texture1.initWithSize(1080, 2160);
        this.spriteFrame.setFlipY(true);
        this.spriteFrame.setTexture(this.texture1);
        this.total_bk.spriteFrame = this.spriteFrame;
        this.total_bk.node.width = cc.winSize.width;
        this.total_bk.node.height = cc.winSize.height;
    }

    start () {

        SoundManager.Instance.playMusic("fem_talk");
        //ConfigData.Instance.load_all_config();
        //PlayerDataManager.Instance.loadPlayerData();

        all_game_data.Instance.init(1);
        all_game_data.Instance.skill_prefab = new Array<cc.Prefab>();
        for (let i = 0; i < this.skill.length; i++)
        {
            all_game_data.Instance.skill_prefab.push(this.skill[i]);
        }
        all_game_data.Instance.front_effect = this.front_effect;
        SkillManager.Instance.all_player_list = [];
        SkillManager.Instance.all_monster_list = [];
        SkillManager.Instance.all_player_list.push(this.hero[0]);
        SkillManager.Instance.all_monster_list.push(this.monster[0]);
        SkillManager.Instance.all_monster_list.push(this.monster[1]);
        SkillManager.Instance.game_scene = this;
        SkillManager.Instance.skill_prefab = this.skill_prefab;

        this.hero[0].getComponent("base_info").role_template_id = 9999;
        all_game_data.Instance.load_role_info(9999, true);
        
        this.talk_view_content.removeAllChildren();
        
        this.change_attr(0, 0);        

        cc.game.on("change_attr",this.change_attr,this);
        cc.game.on("level_up",this.level_up,this);
        cc.game.on("shake_screen",this.shake_screen,this);
        cc.game.on("player_drop_effect", this.player_drop_effect,this);
        cc.game.on("slot_machine", this.slot_machine_get, this);

        // let count = 0;
        // let self = this;
        // this.hero[0].getComponent(sp.Skeleton).setEventListener((trackEntry,event)=>{
        //     let name = trackEntry.animation?trackEntry.animation.name:"";
            
        //     if(name == "attack" && ++count%2==0)
        //     {
        //         console.log("setEventListener",name);
        //         self.deal_bullet();
        //     }
        // });

        // this.monster[0].getComponent(sp.Skeleton).setCompleteListener((trackEntry, loopCount)=>{
        //     let name = trackEntry.animation?trackEntry.animation.name:"";
            
        //     if(name == "hit")
        //     {
        //         console.log("setCompleteListener",name,this.atk_count);
        //         if(this.atk_count == 3)
        //         {
        //             console.log("死了");
        //             this.monster[0].getComponent(sp.Skeleton).setAnimation(0,"die",true);
        //             this.atk_count++;
        //         }
        //         else if(this.atk_count < 3)
        //         {
        //             this.monster[0].getComponent(sp.Skeleton).setAnimation(0,"standby",true);
        //             this.atk_count++;
        //         }
        //     }
        //     else if(name == "die")
        //     {
        //         this.monster[0].active = false;
        //         this.continue_move();
        //     }
        // });

        this.day_auto_scroll.getComponent("day_item_auto_scroll").set_day(all_game_data.Instance.day);

        this.scheduleOnce(function(){
            //确保配置数据已加载
            if (ConfigData.Instance.skillInfoMap.size === 0) {
                ConfigData.Instance.load_all_config();
            }

            //玩家初始的普攻和大招
            SkillManager.Instance.del_all_skill();
            let skill_info = ConfigData.Instance.skillInfoMap.get(100001);
            if (!skill_info) {
                console.error("技能配置未加载，请从 loading 场景开始游戏");
                return;
            }
            let ss = new skill(skill_info.skill_id,skill_info.cd,this.hero[0],0, skill_info.first_use);
            SkillManager.Instance.add_Skill(ss);

            skill_info = ConfigData.Instance.skillInfoMap.get(200001);
            if (!skill_info) {
                console.error("技能配置未加载，请从 loading 场景开始游戏");
                return;
            }
            ss = new skill(skill_info.skill_id,skill_info.cd,this.hero[0],0, skill_info.first_use);
            SkillManager.Instance.add_Skill(ss);

            //测试技能
            // skill_info = ConfigData.Instance.skillInfoMap.get(100601);
            // ss = new skill(skill_info.skill_id,skill_info.cd,this.hero[0],0, skill_info.first_use);
            // SkillManager.Instance.add_Skill(ss);

            // skill_info = ConfigData.Instance.skillInfoMap.get(100602);
            // ss = new skill(skill_info.skill_id,skill_info.cd,this.hero[0],0, skill_info.first_use);
            // SkillManager.Instance.add_Skill(ss);

            // skill_info = ConfigData.Instance.skillInfoMap.get(100501);
            // ss = new skill(skill_info.skill_id,skill_info.cd,this.hero[0],0, skill_info.first_use);
            // SkillManager.Instance.add_Skill(ss);

            // skill_info = ConfigData.Instance.skillInfoMap.get(100502);
            // ss = new skill(skill_info.skill_id,skill_info.cd,this.hero[0],0, skill_info.first_use);
            // SkillManager.Instance.add_Skill(ss);
        },1);

        //老虎机
        this.slot_machine = cc.instantiate(this.slot_machine_prefab);
        this.slot_machine.parent = this.node;
        this.slot_machine.active = false;
        
        

        //搞定变速控制
        cc.director._kSpeed = 1;

        var _originCalculateDeltaTime = cc.Director.prototype.calculateDeltaTime;
        cc.director.calculateDeltaTime = function (now) {
            _originCalculateDeltaTime.call(this, now);
            this._deltaTime *= this._kSpeed;
        }

        // 将方法挂到 cc 对象上
        cc.kSpeed = function (speed) {
            cc.director._kSpeed = speed;
        }
    }

    slot_machine_get(num:number)
    {
        let self = this;
        this.scheduleOnce(function(){
            let tttt = cc.instantiate(self.tttt);
            tttt.parent = self.node;
            tttt.x = 0;
            tttt.y = 0;
            tttt.active = true;
            tttt.getComponent("tttt").begin(15,280,1040);
        },1);
    }

    gen_talk_from_id(id,replace_str = "")
    {
        let item = cc.instantiate(this.talk_item);
        item.scale = 0.1;
        let title = cc.find("title",item);
        let content = cc.find("text_border/text",item);
        let tips_item1 = cc.find("tips_list/item1",item);
        let tips_item2 = cc.find("tips_list/item2",item);
        let other = cc.find("other",item);
        let talk = all_game_data.Instance.get_npc_talk_info(id);
        console.log("随机到的talk:",talk);
        title.getComponent(cc.Label).string = "第 "+all_game_data.Instance.day+" 天";
        
        let sss = talk.content;
        if(replace_str != "")
        {
            sss = sss.replace("%s",replace_str);
            sss = sss.replace("%d",replace_str);
        }
        content.getComponent(cc.Label).string = sss;

        other.getComponent(cc.Label).string = talk.other;

        if (talk.type != 6)
        {
            let str = ["","增加经验", "增加百分比血上限", "减小百分比血上限", "增加百分比攻击", "减少百分比攻击", "增加金币","增加百分比生命","减少百分比生命"];
            let color = [cc.color(0,0,0,255),cc.color(0,0,0,255),cc.color(255,255,0,255),cc.color(128,255,128,255),cc.color(96,96,96,255)];//普通，稀有，史诗，较差
            content.color = color[talk.quality];
            if(talk.attr_type[0] == null)
            {
                tips_item1.active = false;
            }
            else
            {
                tips_item1.getChildByName("text").getComponent(cc.Label).string = str[talk.attr_type[0]] + "+" + talk.attr_value[0];
                tips_item1.getChildByName("text").color = color[talk.quality];            
                this.change_attr(talk.attr_type[0],talk.attr_value[0]);
            }

            if(talk.attr_type[1] == null)
            {
                tips_item2.active = false;
            }
            else
            {
                tips_item2.getChildByName("text").getComponent(cc.Label).string = str[talk.attr_type[1]] + "+" + talk.attr_value[1];
                tips_item2.getChildByName("text").color = color[talk.quality];
                this.change_attr(talk.attr_type[1],talk.attr_value[1]);
            }
        }

        this.talk_view_content.addChild(item);
        item.runAction(cc.sequence(cc.scaleTo(0,0),cc.scaleTo(0.1,1,1).easing(cc.easeIn(3))));
        this.scroll_view.scrollToBottom(0.2);

        this.day_auto_scroll.getComponent("day_item_auto_scroll").set_day(all_game_data.Instance.day);
        if (this.deal_talk_event(talk))
        {
            return;
        }
        this.deal_next_talk();
    }

    gen_talk_from_string(str)
    {
        let item = cc.instantiate(this.talk_item);
        item.scale = 0.1;
        let title = cc.find("title",item);
        let content = cc.find("text_border/text",item);
        let tips_item1 = cc.find("tips_list/item1",item);
        let tips_item2 = cc.find("tips_list/item2",item);
        let other = cc.find("other",item);
        
        title.getComponent(cc.Label).string = "";
        
        content.getComponent(cc.Label).string = str;

        other.getComponent(cc.Label).string = "";
        let color = [cc.color(0,0,0,255),cc.color(0,0,0,255),cc.color(255,255,0,255),cc.color(128,255,128,255),cc.color(96,96,96,255)];//普通，稀有，史诗，较差
        content.color = color[0];        
        tips_item1.active = false;        
        tips_item2.active = false;

        this.talk_view_content.addChild(item);
        item.runAction(cc.sequence(cc.scaleTo(0,0),cc.scaleTo(0.1,1,1).easing(cc.easeIn(3))));
        this.scroll_view.scrollToBottom(0.2);
    }
    

    on_click_next_btn()
    {
        SoundManager.Instance.playBtnEffect();
        if(this.is_pause_move)
        {
            this.is_pause_move = false;
            for (let i = 0; i < this.loop_bk.length; i++)
            {
                this.loop_bk[i].getComponent("bk_loop_move").resume();
            }
            this.hero[0].getComponent(sp.Skeleton).setAnimation(0,"move",true);
            this.hero[0].runAction(cc.moveBy(2,-250,0));
            return;
        }

        let item = cc.instantiate(this.talk_item);
        item.scale = 0;
        let title = cc.find("title",item);
        let content = cc.find("text_border/text",item);
        let tips_item1 = cc.find("tips_list/item1",item);
        let tips_item2 = cc.find("tips_list/item2",item);
        let other = cc.find("other",item);
        let talk = all_game_data.Instance.get_rand_npc_talk_info();        
        console.log("随机到的talk:",talk);
        if (talk == null)
        {
            this.scheduleOnce(function(){
                this.success_layer.active = true;
                SoundManager.Instance.playSoundEffect2("bulid_upgrade");
            },2); 
            return;
        }
        title.getComponent(cc.Label).string = "第 "+all_game_data.Instance.day+" 天";
        content.getComponent(cc.Label).string = talk.content;
        other.getComponent(cc.Label).string = talk.other;
        //let str = ["","增加经验", "增加百分比血上限", "减小百分比血上限", "增加百分比攻击", "减少百分比攻击", "增加金币","增加百分比生命","减少百分比生命"];
        let color = [cc.color(0,0,0,255),cc.color(0,0,0,255),cc.color(128,96,0,255),cc.color(0,128,128,255),cc.color(96,96,0,255)];//普通，稀有，史诗，较差
        content.color = color[talk.quality];
        if(talk.attr_type[0] == null)
        {
            tips_item1.active = false;
        }
        else
        {
            tips_item1.getChildByName("text").getComponent(cc.Label).string = all_game_data.Instance.getAttrName(talk.attr_type[0],talk.attr_value[0]);
            tips_item1.getChildByName("text").color = color[talk.quality];
            this.change_attr(talk.attr_type[0],talk.attr_value[0]);
        }

        if(talk.attr_type[1] == null)
        {
            tips_item2.active = false;
        }
        else
        {
            tips_item2.getChildByName("text").getComponent(cc.Label).string = all_game_data.Instance.getAttrName(talk.attr_type[1],talk.attr_value[1]);
            tips_item2.getChildByName("text").color = color[talk.quality];
            this.change_attr(talk.attr_type[1],talk.attr_value[1]);
        }

        this.talk_view_content.addChild(item);
        item.runAction(cc.sequence(cc.scaleTo(0,0),cc.scaleTo(0.1,1,1).easing(cc.easeIn(3))));
        this.scroll_view.scrollToBottom(0.2);

        this.day_auto_scroll.getComponent("day_item_auto_scroll").set_day(all_game_data.Instance.day);
        if (this.deal_talk_event(talk))
        {
            return true;
        }

        this.deal_next_talk();

        // let quest = all_game_data.Instance.get_quest_info();
        // if (quest == null)
        // {
        //     //成功通关
        // }
        // else if(quest.type == 2 || quest.type == 3)//战斗
        // {
        //     this.btn_arr[0].active = false;
        //     this.btn_arr[1].active = false;
        //     this.btn_arr[2].active = true;
        //     this.btn_arr[2].runAction(cc.sequence(
        //         cc.moveTo(0,0,-1175),
        //         cc.moveTo(0.5,0,this.base_btn_y).easing(cc.easeIn(3.0))
        //     ));
        // }
        // else if (quest.type == 5)
        // {
        //     this.btn_arr[0].active = false;
        //     this.btn_arr[1].active = true;
        //     this.btn_arr[2].active = false;
        //     this.btn_arr[1].runAction(cc.sequence(
        //         cc.moveTo(0,0,-1175),
        //         cc.moveTo(0.5,0,this.base_btn_y).easing(cc.easeIn(3.0))
        //     ));
        // }      
        //this.deal_talk_event(talk);

        //this.total_bk.getComponent("drop").set_pos(this.hero[0].x,this.hero[0].y+100);
    }

    player_drop_effect()
    {
        this.total_bk.getComponent("drop").set_pos(this.hero[0].x,this.hero[0].y+100);
    }


    deal_talk_event(talk:NpcTalkInfo)
    {
        if (talk.type == 2 || talk.type == 3)//对战
        {
            this.btn_arr[0].active = false;
            this.btn_arr[1].active = false;
            this.btn_arr[2].active = true;
            this.btn_arr[2].y -= 200;
            this.btn_arr[2].runAction(cc.sequence(
                cc.moveBy(0,0,0),
                cc.moveBy(0.5,0,200).easing(cc.easeIn(3.0))
            ));
            return true;
        }
        else if (talk.type == 4)//老虎机
        {
            this.btn_arr[0].active = false;
            this.scheduleOnce(function(){
                this.slot_machine.active = true;
                this.btn_arr[0].active = true;

                this.day_auto_scroll.getComponent("day_item_auto_scroll").set_day(all_game_data.Instance.day);
                all_game_data.Instance.day++;
            },2);   
            return true;
        }
        else if (talk.type == 6)//营地
        {
            this.btn_arr[0].active = false;
            this.btn_arr[1].active = false;
            this.btn_arr[2].active = false;
            this.deal_meet_npc(0);
            this.scheduleOnce(function(){
                this.btn_arr[0].active = false;
                this.btn_arr[1].active = true;
                this.btn_arr[1].y -= 200;
                this.btn_arr[2].active = false;
                this.btn_arr[1].runAction(cc.sequence(
                    cc.moveBy(0,0,0),
                    cc.moveBy(0.5,0,200).easing(cc.easeIn(3.0))
                ));
            },2);   
            
            return true;
        }      
        else if (talk.type == 7)//技能NPC
        {
            this.deal_meet_npc(1);
            this.btn_arr[0].active = false;
            this.btn_arr[1].active = false;
            this.btn_arr[2].active = false;
            this.scheduleOnce(function(){
                this.deal_skill();
            },2);   
            return true;         
        }
        else if (talk.type == 8)//属性NPC
        {
            this.deal_meet_npc(2);
            this.btn_arr[0].active = false;
            this.btn_arr[1].active = false;
            this.btn_arr[2].active = false;
            this.scheduleOnce(function(){
                this.choice_attr_layer.active = true;
                let btn = [];
                btn.push(cc.find("btn_attr1",this.choice_attr_layer));
                btn.push(cc.find("btn_attr2",this.choice_attr_layer));
                btn.push(cc.find("btn_attr3",this.choice_attr_layer));

                btn[0].active = false;
                btn[1].active = false;
                btn[2].active = false;
                let tmp_talk = all_game_data.Instance.curr_talk;
                for (let i = 0; i < tmp_talk.opinion_result.length; i++)
                {
                    btn[i].active = true;
                    btn[i].getChildByName("Label").getComponent(cc.Label).string = all_game_data.Instance.getAttrName(tmp_talk.opinion_result[i],tmp_talk.result_value[i]);
                }
            },2);    
            return true;        
        }
        else if (talk.type == 9)//9奇遇NPC（弹窗）
        {
            this.deal_meet_npc(2);
            this.btn_arr[0].active = false;
            this.btn_arr[1].active = false;
            this.btn_arr[2].active = false;
            this.scheduleOnce(function(){
                this.deal_skill2();
            },2);   
            return true;   
        }
        return false;
    }

    //恢复移动
    refrush_move()
    {
        this.hero[0].getComponent(sp.Skeleton).setAnimation(0,"move",true);
        for (let i = 0; i < this.loop_bk.length; i++)
        {
            this.loop_bk[i].getComponent("bk_loop_move").resume();
        }
        SoundManager.Instance.playMusic("fem_talk");
    }

    //休息
    on_click_rest_btn()
    {
        SoundManager.Instance.playBtnEffect();
        this.btn_arr[0].active = true;
        this.btn_arr[1].active = false;

        // //恢复血量
        for (let i = 0; i < all_game_data.Instance.curr_talk.attr_type.length; i++)
        {
            this.change_attr(all_game_data.Instance.curr_talk.attr_type[i],all_game_data.Instance.curr_talk.attr_value[i]);
            this.gen_talk_from_string("恢复了生命值" + all_game_data.Instance.curr_talk.attr_value[i] + "%");
        }

        this.day_auto_scroll.getComponent("day_item_auto_scroll").set_day(all_game_data.Instance.day);
        all_game_data.Instance.day++;

        this.refrush_move();
    }

    //战斗
    on_click_battle_btn()
    {
        SoundManager.Instance.playBtnEffect();
        this.btn_arr[2].active = false;
        this.deal_event(2,true);
    }

    //处理遇见NPC
    deal_meet_npc(index:number)
    {
        let npc = cc.instantiate(this.npc_prefab);
        npc.getComponent("attr_color").set_attr_img(index);
        npc.x = 800;
        npc.y = 520;
        npc.parent = this.npc_layer;

        // npc.runAction(cc.sequence(
        //     cc.moveTo(2,0,520),
        //     cc.delayTime(1)
        // ));

        for (let i = 0; i < this.loop_bk.length; i++)
        {
            this.loop_bk[i].getComponent("bk_loop_move").add_speed();
        }
        this.hero[0].runAction(cc.sequence(
            cc.callFunc(function(){
                self.hero[0].getComponent(sp.Skeleton).setAnimation(0,"run",true);
            }),            
            cc.delayTime(2),
            cc.callFunc(function(){
                self.hero[0].getComponent(sp.Skeleton).setAnimation(0,"standby",true);
            }),            
        ));

        //2秒后恢复原速
        let self = this;
        this.scheduleOnce(function(){
            for (let i = 0; i < self.loop_bk.length; i++)
            {
                self.loop_bk[i].getComponent("bk_loop_move").sub_speed();
                self.loop_bk[i].getComponent("bk_loop_move").pause();
            }
            self.hero[0].getComponent(sp.Skeleton).timeScale = 1;                
        },2);
    }

    //升级了
    level_up()
    {
        //弹技能选择
        this.btn_arr[0].active = false;
        this.btn_arr[1].active = false;
        this.btn_arr[2].active = false;
        //this.scheduleOnce(function(){
            this.deal_skill();
        //},1);  
    }

    //抖屏
    shake_screen(is_must:boolean)
    {
        if(is_must || Math.random() < 0.2)
        {
            let bei = 3;
            this.battle_layer.runAction(cc.sequence(
                cc.moveTo(0.1,2*bei,1*bei),
                cc.moveTo(0.1,1*bei,-1*bei),
                cc.moveTo(0.1,-1*bei,1*bei),
                cc.moveTo(0.1,-2*bei,-2*bei),
                // cc.moveTo(0.1,1*bei,2*bei),
                // cc.moveTo(0.1,-2*bei,1*bei),
                // cc.moveTo(0.1,1*bei,-2*bei),
                cc.moveTo(0.1,0,0),

            ));
        }  
    }

    //处理技能窗口的显示，会显示一个NPC
    deal_skill()
    {
        this.choice_skill_layer.active = true;
        let skill = [];
        skill.push(cc.find("btn_skill1",this.choice_skill_layer));
        skill.push(cc.find("btn_skill2",this.choice_skill_layer));
        skill.push(cc.find("btn_skill3",this.choice_skill_layer));
        skill[0].active = false;
        skill[1].active = false;
        skill[2].active = false;
        this.skill_list = all_game_data.Instance.get_rand_skill();
        for(let i = 0; i < this.skill_list.length; i++)
        {
            skill[i].active = true;
            let name = cc.find("choice_skill_item/item_name",skill[i]);
            let desc = cc.find("choice_skill_item/item_desc",skill[i]);
            let quality = cc.find("choice_skill_item/bk",skill[i]);
            let border = cc.find("choice_skill_item/item_border",skill[i]);
            let title = cc.find("choice_skill_item/item_border/item_title",skill[i]);
            let title_text = cc.find("choice_skill_item/item_border/item_title/title_text",skill[i]);
            let icon = cc.find("choice_skill_item/item_border/item_icon",skill[i]);
            AssetUtils.loadSpriteFrame(icon,"imgs/item_icon"+this.skill_list[i].icon_path);
            name.getComponent(cc.Label).string = this.skill_list[i].skill_name;
            desc.getComponent(cc.Label).string = this.skill_list[i].desc;
            quality.getComponent("attr_color").set_attr_img(this.skill_list[i].quality);
            border.getComponent("attr_color").set_attr_img(this.skill_list[i].quality);
            title.getComponent("attr_color").set_attr_img(this.skill_list[i].quality);
            let str = ["","普通","稀有","传说"];
            title_text.getComponent(cc.Label).string = str[this.skill_list[i].quality];
        }

        this.day_auto_scroll.getComponent("day_item_auto_scroll").set_day(all_game_data.Instance.day);
        all_game_data.Instance.day++;
    }

    //会弹出宝箱动画，不显示NPC
    deal_skill2()
    {
        SoundManager.Instance.playSoundEffect2("kaibaoxaing");
        this.choice_skill2_layer.active = true;

        let skill = [];
        skill.push(cc.find("btn_skill1",this.choice_skill2_layer));
        skill.push(cc.find("btn_skill2",this.choice_skill2_layer));
        skill.push(cc.find("btn_skill3",this.choice_skill2_layer));
        skill[0].active = false;
        skill[1].active = false;
        skill[2].active = false;

        this.skill_list = all_game_data.Instance.get_rand_skill();
        let box = this.choice_skill2_layer.getChildByName("box");
        box.active = false;
        let self = this;
        this.choice_skill2_layer.runAction(cc.sequence(            
            cc.callFunc(function(){
                box.active = true;
                box.getChildByName("宝箱01").active = true;
                box.getChildByName("宝箱02").active = false;
                box.getChildByName("宝箱03").active = false;
                box.getChildByName("光").active = false;
            }),
            cc.delayTime(0.1),
            cc.callFunc(function(){
                box.getChildByName("宝箱01").active = false;
                box.getChildByName("宝箱02").active = true;
                box.getChildByName("宝箱03").active = false;
            }),
            cc.delayTime(0.1),
            cc.callFunc(function(){
                box.getChildByName("宝箱01").active = false;
                box.getChildByName("宝箱02").active = false;
                box.getChildByName("宝箱03").active = true;
            }),
            cc.delayTime(0.1),
            cc.callFunc(function(){
                box.getChildByName("光").active = true;
            }),
            cc.delayTime(0.1),
            cc.callFunc(function(){
                for(let i = 0; i < self.skill_list.length; i++)
                {
                    skill[i].active = true;
                    let name = cc.find("choice_skill_item/item_name",skill[i]);
                    let desc = cc.find("choice_skill_item/item_desc",skill[i]);
                    let quality = cc.find("choice_skill_item/bk",skill[i]);
                    let border = cc.find("choice_skill_item/item_border",skill[i]);
                    let title = cc.find("choice_skill_item/item_border/item_title",skill[i]);
                    let title_text = cc.find("choice_skill_item/item_border/item_title/title_text",skill[i]);
                    let icon = cc.find("choice_skill_item/item_border/item_icon",skill[i]);
                    AssetUtils.loadSpriteFrame(icon,"imgs/item_icon"+self.skill_list[i].icon_path);
                    name.getComponent(cc.Label).string = self.skill_list[i].skill_name;
                    desc.getComponent(cc.Label).string = self.skill_list[i].desc;
                    quality.getComponent("attr_color").set_attr_img(self.skill_list[i].quality);
                    border.getComponent("attr_color").set_attr_img(self.skill_list[i].quality);
                    title.getComponent("attr_color").set_attr_img(self.skill_list[i].quality);
                    let str = ["","普通","稀有","传说"];
                    title_text.getComponent(cc.Label).string = str[self.skill_list[i].quality];
                }                
            }),
        ));

        
        

        this.day_auto_scroll.getComponent("day_item_auto_scroll").set_day(all_game_data.Instance.day);
        all_game_data.Instance.day++;
    }

    change_attr(attr_type, attr_value)
    {   
        let old_exp = all_game_data.Instance.exp;
        let old_hp = all_game_data.Instance.hp;
        let old_max_hp = all_game_data.Instance.max_hp;
        let old_atk = all_game_data.Instance.atk;
        let old_def = all_game_data.Instance.def;
        all_game_data.Instance.change_attr_value(attr_type, attr_value);

        //this.attr_node[0].string = ""+all_game_data.Instance.exp;
        //this.attr_node[1].string = ""+all_game_data.Instance.hp + "/" + all_game_data.Instance.max_hp;
        //this.attr_node[2].string = ""+all_game_data.Instance.atk;
        //this.attr_node[3].string = ""+all_game_data.Instance.def;

        this.attr_node[0].node.getComponent("number_change").begin2(old_exp,all_game_data.Instance.exp,100,100);
        this.attr_node[1].node.getComponent("number_change").begin2(old_hp,all_game_data.Instance.hp,old_max_hp,all_game_data.Instance.max_hp);
        this.attr_node[2].node.getComponent("number_change").begin(old_atk,all_game_data.Instance.atk);
        this.attr_node[3].node.getComponent("number_change").begin(old_def,all_game_data.Instance.def);

        //198
        this.attr_bar[0].width = 198 * all_game_data.Instance.exp / 100;
        this.attr_bar[1].width = 198 * all_game_data.Instance.hp / all_game_data.Instance.max_hp;

        this.hero[0].getComponent("base_info").max_hp = all_game_data.Instance.max_hp;
        this.hero[0].getComponent("base_info").curr_hp = all_game_data.Instance.hp;
        this.hero[0].getComponent("base_info").atk = all_game_data.Instance.atk;
        this.hero[0].getComponent("base_info").def = all_game_data.Instance.def;
    }

    //增加怒气值
    add_angry(n)
    {
        this.hero[0].getComponent("base_info").angry += n;
    }

    update (dt) {
        SkillManager.Instance.update(dt);
    }

    lateUpdate(dt)
    {
        //  
        this.total_bk.node.active = false;
        this.camera.targetTexture = this.texture1;      
        this.camera.render(this.bk_img);
        this.camera.targetTexture = null;
        this.total_bk.node.active = true;
        
    }

    game_end()
    {
        console.log("game_end");
        this.scheduleOnce(function(){
            this.fail_layer.active = true;
            SoundManager.Instance.playSoundEffect2("lose");
        },2);
    }

    continue_move()
    {
        console.log("continue_move");

        //如果还有波
        all_game_data.Instance.talk_index++;
        console.log("talk_index,talk_max_index:",all_game_data.Instance.talk_index, all_game_data.Instance.talk_max_index);
        if(all_game_data.Instance.talk_index < all_game_data.Instance.talk_max_index)
        {
            //发现还有波
            this.deal_event(2,false);
            
            return;
        }


        this.hero[0].getComponent(sp.Skeleton).setAnimation(0,"move",true);
        for (let i = 0; i < this.loop_bk.length; i++)
        {
            this.loop_bk[i].getComponent("bk_loop_move").resume();
        }

        let quest = all_game_data.Instance.get_quest_info();
        if (quest == null)
        {
            //成功通关
            console.log("成功通关");
            this.scheduleOnce(function(){
                this.success_layer.active = true;
                SoundManager.Instance.playSoundEffect2("bulid_upgrade");
            },2);            
            return;
        }

        this.btn_arr[0].active = true;
        this.btn_arr[1].active = false;
        this.btn_arr[2].active = false;
        this.btn_arr[0].runAction(cc.sequence(
            cc.moveBy(0,0,-200),
            cc.moveBy(0.5,0,200).easing(cc.easeIn(3.0))
        ));
        this.atk_count = 0;

        this.deal_next_talk();
    }

    deal_next_talk()
    {
        if(all_game_data.Instance.curr_talk.next_talk)
        {
            this.btn_arr[0].active = false;
            this.scheduleOnce(function(){
                this.gen_talk_from_id(all_game_data.Instance.curr_talk.next_talk);
            },1);

            return;
        }
    
        this.day_auto_scroll.getComponent("day_item_auto_scroll").set_day(all_game_data.Instance.day);
        all_game_data.Instance.day++;

        this.btn_arr[0].active = true;
        this.btn_arr[1].active = false;
        this.btn_arr[2].active = false;
        this.btn_arr[0].runAction(cc.sequence(
            cc.moveBy(0,0,-200),
            cc.moveBy(0.5,0,200).easing(cc.easeIn(3.0))
        ));
    }

    //特殊的处理
    deal_event(type,is_begin_ani:boolean)
    {   
        let self = this;
        if (type == 2)//遇怪
        {
            SoundManager.Instance.playMusic("fem_talk_scared");
            SoundManager.Instance.playSoundEffect2("zhandoukaishi");
            let tmp_talk = all_game_data.Instance.curr_talk;
            if(is_begin_ani)
            {
                this.btn_arr[0].active = false;
                //遇怪
                for (let i = 0; i < this.loop_bk.length; i++)
                {
                    this.loop_bk[i].getComponent("bk_loop_move").add_speed();
                }

                this.hero[0].getComponent(sp.Skeleton).timeScale = 1;
                this.hero[0].runAction(cc.sequence(
                    cc.callFunc(function(){
                        self.hero[0].getComponent(sp.Skeleton).setAnimation(0,"run",true);
                    }),
                    //cc.moveBy(2,250,0),
                    //cc.moveBy(1,-250,0),
                    cc.delayTime(2),
                    cc.callFunc(function(){
                        self.hero[0].getComponent(sp.Skeleton).setAnimation(0,"standby",true);
                    }),
                    cc.delayTime(0.3),
                    cc.callFunc(function(){
                        //self.deal_battle();
                        SkillManager.Instance.begin(/*self.continue_move*/);
                    })
                ));

                //2秒后恢复原速
                let self = this;
                this.scheduleOnce(function(){
                    for (let i = 0; i < self.loop_bk.length; i++)
                    {
                        self.loop_bk[i].getComponent("bk_loop_move").sub_speed();
                        self.loop_bk[i].getComponent("bk_loop_move").pause();
                    }
                    self.hero[0].getComponent(sp.Skeleton).timeScale = 1;                
                },2);

                //怪物的处理
                this.monster[0].active = true;
                this.monster[0].getComponent("base_info").clear_all_text();
                this.monster[0].getComponent(sp.Skeleton).setAnimation(0,"move",true);
                this.monster[0].x = 1100;
                this.monster[0].runAction(cc.sequence(
                    //cc.moveTo(2,153,316),
                    cc.moveTo(2,300,316),
                    cc.callFunc(function(){
                        self.monster[0].getComponent(sp.Skeleton).setAnimation(0,"standby",true);
                    })
                ));

                if (tmp_talk.role_group.length > 1)
                {
                    this.monster[1].active = true;
                    this.monster[1].getComponent("base_info").clear_all_text();
                    this.monster[1].getComponent(sp.Skeleton).setAnimation(0,"move",true);
                    this.monster[1].x = 1100+138;
                    this.monster[1].runAction(cc.sequence(
                        //cc.moveTo(2,153+138,316),
                        cc.moveTo(2,300+138,316),
                        cc.callFunc(function(){
                            self.monster[1].getComponent(sp.Skeleton).setAnimation(0,"standby",true);
                        })
                    ));
                }
            }
            else
            {
                //怪物的处理
                this.monster[0].active = true;
                this.monster[0].getComponent("base_info").clear_all_text();
                this.monster[0].getComponent(sp.Skeleton).setAnimation(0,"move",true);
                this.monster[0].x = 1100;
                this.monster[0].runAction(cc.sequence(                    
                    cc.moveTo(1,300,316),
                    cc.callFunc(function(){
                        self.monster[0].getComponent(sp.Skeleton).setAnimation(0,"standby",true);
                        SkillManager.Instance.begin(/*self.continue_move*/);
                    })
                ));

                if (tmp_talk.role_group.length > 1)
                {
                    this.monster[1].active = true;
                    this.monster[1].getComponent("base_info").clear_all_text();
                    this.monster[1].getComponent(sp.Skeleton).setAnimation(0,"move",true);
                    this.monster[1].x = 1100 + 138;
                    this.monster[1].runAction(cc.sequence(
                        //cc.moveTo(2,153+138,316),
                        cc.moveTo(1,300+138,316),
                        cc.callFunc(function(){
                            self.monster[1].getComponent(sp.Skeleton).setAnimation(0,"standby",true);
                        })
                    ));
                }
            }
            

            //虚拟怪的技能
            //敌人只会普攻
            let role = ConfigData.Instance.roleInfoMap.get(tmp_talk.role_group[0]);
            for (let i = 0; i < role.role_skills.length; i++)
            {
                let skill_info = ConfigData.Instance.skillInfoMap.get(role.role_skills[i]);
                let ss = new skill(skill_info.skill_id,skill_info.cd,this.monster[0],1, skill_info.first_use);
                SkillManager.Instance.add_Skill(ss);
            }
            this.monster[0].getComponent("base_info").role_template_id = tmp_talk.role_group[0];
            this.monster[0].getComponent("base_info").init2(all_game_data.Instance.load_role_info(tmp_talk.role_group[0]));
            AssetUtils.loadSpine(this.monster[0].getComponent(sp.Skeleton), role.role_mod, null, () => {
                //skill_list[0].getComponent(sp.Skeleton).setAnimation(0,res.front_ani_name, false);  
                console.log("加载",role.role_mod,"成功");              
            }, this);

            if (tmp_talk.role_group.length > 1)
            {
                role = ConfigData.Instance.roleInfoMap.get(tmp_talk.role_group[1]);
                for (let i = 0; i < role.role_skills.length; i++)
                {
                    let skill_info = ConfigData.Instance.skillInfoMap.get(role.role_skills[i]);
                    let ss = new skill(skill_info.skill_id,skill_info.cd,this.monster[1],1, skill_info.first_use);
                    SkillManager.Instance.add_Skill(ss);
                }
                this.monster[1].getComponent("base_info").role_template_id = tmp_talk.role_group[1];
                this.monster[1].getComponent("base_info").init2(all_game_data.Instance.load_role_info(tmp_talk.role_group[1]));
                AssetUtils.loadSpine(this.monster[1].getComponent(sp.Skeleton), role.role_mod, null, () => {
                    //skill_list[0].getComponent(sp.Skeleton).setAnimation(0,res.front_ani_name, false);  
                    console.log("加载",role.role_mod,"成功");              
                }, this);
            }

        }
        else if (type == 5)
        {
            this.btn_arr[0].active = false;
            this.is_pause_move = true;
            //加速并停下
            for (let i = 0; i < this.loop_bk.length; i++)
            {
                this.loop_bk[i].getComponent("bk_loop_move").add_speed();
            }

            this.hero[0].getComponent(sp.Skeleton).timeScale = 5;
            this.hero[0].runAction(cc.moveBy(2,250,0));

            //2秒后恢复原速并停止跑到
            let self = this;
            this.scheduleOnce(function(){
                for (let i = 0; i < self.loop_bk.length; i++)
                {
                    self.loop_bk[i].getComponent("bk_loop_move").sub_speed();
                    self.loop_bk[i].getComponent("bk_loop_move").pause();
                }
                self.hero[0].getComponent(sp.Skeleton).timeScale = 1;
                self.hero[0].getComponent(sp.Skeleton).setAnimation(0,"standby",true);
                self.btn_arr[0].active = true;
            },2);
        }
    }

    // deal_battle()
    // {
    //     this.hero[0].getComponent(sp.Skeleton).setAnimation(0,"attack",true);
    // }

    // deal_bullet()
    // {
    //     let self = this;
    //     let bullet = cc.instantiate(this.skill[0]);
    //     bullet.parent = this.front_effect;
    //     bullet.x = this.hero[0].x;
    //     bullet.y = this.hero[0].y+160;
    //     let src_pos = this.hero[0].getPosition();
    //     src_pos.y += 160;
    //     let obj_pos = this.monster[0].getPosition();
    //     obj_pos.y += 100;
    //     bullet.angle = MyMathUtills.GetShootAngle(src_pos,obj_pos);
    //     console.log("bullet.angle",bullet.angle);
    //     bullet.runAction(cc.sequence(
    //         cc.moveTo(1,this.monster[0].x,this.monster[0].y+100),
    //         cc.callFunc(function(){
    //             bullet.removeFromParent();
    //             if(self.atk_count <= 3)
    //                 self.monster[0].getComponent(sp.Skeleton).setAnimation(0,"hit",false);
    //             else
    //                 self.hero[0].getComponent(sp.Skeleton).setAnimation(0,"standby",true);
    //         })
    //     ));
    // }

    on_click_choice_skill_item(event,para:number)
    {
        SoundManager.Instance.playBtnEffect();
        this.choice_skill_layer.active = false;
        this.choice_skill2_layer.active = false;
        this.btn_arr[0].active = true;
        console.log("学会了技能",para,this.skill_list[para].skill_name);
        all_game_data.Instance.learn_skill.push(this.skill_list[para].skill_id);
        this.gen_talk_from_string("学会了技能" + this.skill_list[para].skill_name);
        let ss = new skill(this.skill_list[para].skill_id,this.skill_list[para].cd,this.hero[0],0, this.skill_list[para].first_use);
        SkillManager.Instance.add_Skill(ss);

        this.refrush_move();
    }

    on_click_choice_attr_item(event,para:number)
    {
        SoundManager.Instance.playBtnEffect();
        this.choice_attr_layer.active = false;
        

        let tmp_talk = all_game_data.Instance.curr_talk;
        this.change_attr(tmp_talk.opinion_result[para], tmp_talk.result_value[para]);

        if(tmp_talk.result_talk.length > 0)
        {
            this.scheduleOnce(function(){
                this.gen_talk_from_id(tmp_talk.result_talk[para],tmp_talk.icon[para]);
                this.btn_arr[0].active = false;
            },0.5);

            this.scheduleOnce(function(){
                this.btn_arr[0].active = true;
                all_game_data.Instance.day++;
            },1);

            
        }
        else
        {
            this.btn_arr[0].active = true;
        }

        this.refrush_move();
    }

    on_click_add_speed_btn()
    {
        SoundManager.Instance.playBtnEffect();
        if (this.curr_speed == 1)
        {
            this.speed_text.string = "x2";
            this.curr_speed = 2;
        }
        else if (this.curr_speed == 2)
        {
            this.speed_text.string = "x4";
            this.curr_speed = 4;
        }
        else 
        {
            this.speed_text.string = ">>";
            this.curr_speed = 1;
        }
        cc.kSpeed(this.curr_speed);

        //this.slot_machine.active = true;
        //this.deal_skill();
        //this.deal_meet_npc(1);
    }
    
    on_click_fail_quit()
    {
        SoundManager.Instance.playBtnEffect();
        this.fail_layer.active = false;
        all_game_data.Instance.navigation_str = "";
        cc.director.loadScene("main");
    }

    on_click_success_quit()
    {
        SoundManager.Instance.playBtnEffect();
        this.success_layer.active = false;
        all_game_data.Instance.navigation_str = "success";
        cc.director.loadScene("main");
    }

    on_click_fail_equipment()
    {
        SoundManager.Instance.playBtnEffect();
        this.fail_layer.active = false;
        all_game_data.Instance.navigation_str = "equipment";
        cc.director.loadScene("main");
    }

    on_click_fail_talent()
    {
        SoundManager.Instance.playBtnEffect();
        this.fail_layer.active = false;
        all_game_data.Instance.navigation_str = "talent";
        cc.director.loadScene("main");
    }

    on_click_pause()
    {
        SoundManager.Instance.playBtnEffect();
        this.pause_layer.active = true;
    }

    on_click_return()
    {
        SoundManager.Instance.playBtnEffect();
        this.pause_layer.active = false;
    }
}
