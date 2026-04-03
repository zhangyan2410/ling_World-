import SkillInfo from "./info/SkillInfo";
import {AssetUtils} from "./utils/AssetUtils";
import QuestInfo from "./info/QuestInfo";
import NpcTalkInfo from "./info/NpcTalkInfo";
import BuffInfo from "./info/BuffInfo";
import RoleInfo from "./info/RoleInfo";
import ResourceInfo from "./info/ResourceInfo";
import BulletInfo from "./info/BulletInfo";
import ItemInfo from "./info/ItemInfo";
import TalentInfo from "./info/Talent"
import TalentState from "./info/TalentState"


export default class ConfigData {
    private static _instance: ConfigData;
    static get Instance(): ConfigData {
        if (this._instance == null) {
            this._instance = new ConfigData();
        }
        return this._instance;
    }

    skillInfoMap: Map<number, SkillInfo> = new Map();
    questInfoMap: Map<number, QuestInfo> = new Map();
    npcTalkInfoMap: Map<number, NpcTalkInfo> = new Map();
    buffInfoMap: Map<number, BuffInfo> = new Map();
    roleInfoMap: Map<number, RoleInfo> = new Map();
    resourceInfoMap: Map<number, ResourceInfo> = new Map();
    bulletInfoMap: Map<number, BulletInfo> = new Map();
    itemInfoMap: Map<number, ItemInfo> = new Map();
    talentInfoMap: Map<number, TalentInfo> = new Map();
    talentStateMap: Map<number, TalentState> = new Map();

    private _loadCount: number = 0;
    private _totalLoadCount: number = 10;
    private _onLoadComplete: Function = null;
    private _loadContext: any = null;

    //加载所有配置主入口
    load_all_config()
    {
        AssetUtils.loadConfigJson("skill", this.loadCallback_skill_info, this);
        AssetUtils.loadConfigJson("quest", this.loadCallback_quest_info, this);
        AssetUtils.loadConfigJson("talk", this.loadCallback_npc_talk_info, this);
        AssetUtils.loadConfigJson("buff", this.loadCallback_buff_info, this);
        AssetUtils.loadConfigJson("role", this.loadCallback_role_info, this);
        AssetUtils.loadConfigJson("resource", this.loadCallback_resource_info, this);
        AssetUtils.loadConfigJson("bullet", this.loadCallback_bullet_info, this);
        AssetUtils.loadConfigJson("item", this.loadCallback_item_info, this);
        AssetUtils.loadConfigJson("talent", this.loadCallback_talent_info, this);
        AssetUtils.loadConfigJson("talent_state", this.loadCallback_talent_state_info, this);
    }

    //加载所有配置并等待完成（带回调）
    load_all_config_with_callback(callback: Function, context?: any)
    {
        this._loadCount = 0;
        this._onLoadComplete = callback;
        this._loadContext = context;
        this.load_all_config();
    }

    private _checkLoadComplete() {
        this._loadCount++;
        if (this._loadCount >= this._totalLoadCount) {
            if (this._onLoadComplete) {
                this._onLoadComplete.call(this._loadContext);
                this._onLoadComplete = null;
                this._loadContext = null;
            }
        }
    }

    loadCallback_skill_info(name:string, json: any) {
        let list: Array<any> = json;
        this.skillInfoMap.clear();
        for (let i = 0; i < list.length; i++) {
            let data = list[i];
            let bean = new SkillInfo(data);
            this.skillInfoMap.set(bean.skill_id, bean);
        }
        this._checkLoadComplete();
    }

    loadCallback_quest_info(name:string, json: any) {
        let list: Array<any> = json;
        this.questInfoMap.clear();
        for (let i = 0; i < list.length; i++) {
            let data = list[i];
            let bean = new QuestInfo(data);
            this.questInfoMap.set(bean.id, bean);
        }
        this._checkLoadComplete();
    }

    loadCallback_npc_talk_info(name:string, json: any) {
        let list: Array<any> = json;
        this.npcTalkInfoMap.clear();
        for (let i = 0; i < list.length; i++) {
            let data = list[i];
            let bean = new NpcTalkInfo(data);
            this.npcTalkInfoMap.set(bean.id, bean);
        }
        this._checkLoadComplete();
    }

    loadCallback_buff_info(name:string, json: any) {
        let list: Array<any> = json;
        this.buffInfoMap.clear();
        for (let i = 0; i < list.length; i++) {
            let data = list[i];
            let bean = new BuffInfo(data);
            this.buffInfoMap.set(bean.buff_id, bean);
        }
        this._checkLoadComplete();
    }

    loadCallback_role_info(name:string, json: any) {
        let list: Array<any> = json;
        this.roleInfoMap.clear();
        for (let i = 0; i < list.length; i++) {
            let data = list[i];
            let bean = new RoleInfo(data);
            this.roleInfoMap.set(bean.role_id, bean);
        }
        this._checkLoadComplete();
    }

    loadCallback_resource_info(name:string, json: any) {
        let list: Array<any> = json;
        this.resourceInfoMap.clear();
        for (let i = 0; i < list.length; i++) {
            let data = list[i];
            let bean = new ResourceInfo(data);
            this.resourceInfoMap.set(bean.id, bean);
        }
        this._checkLoadComplete();
    }

    loadCallback_bullet_info(name:string, json: any) {
        let list: Array<any> = json;
        this.bulletInfoMap.clear();
        for (let i = 0; i < list.length; i++) {
            let data = list[i];
            let bean = new BulletInfo(data);
            this.bulletInfoMap.set(bean.bullet_id, bean);
        }
        this._checkLoadComplete();
    }

    loadCallback_item_info(name:string, json: any) {
        let list: Array<any> = json;
        this.itemInfoMap.clear();
        for (let i = 0; i < list.length; i++) {
            let data = list[i];
            let bean = new ItemInfo(data);
            this.itemInfoMap.set(bean.id, bean);
        }
        this._checkLoadComplete();
    }

    loadCallback_talent_info(name:string, json: any) {
        let list: Array<any> = json;
        this.talentInfoMap.clear();
        for (let i = 0; i < list.length; i++) {
            let data = list[i];
            let bean = new TalentInfo(data);
            this.talentInfoMap.set(bean.ID, bean);
        }
        this._checkLoadComplete();
    }

    loadCallback_talent_state_info(name:string, json: any) {
        let list: Array<any> = json;
        this.talentStateMap.clear();
        for (let i = 0; i < list.length; i++) {
            let data = list[i];
            let bean = new TalentState(data);
            this.talentStateMap.set(bean.ID, bean);
        }
        this._checkLoadComplete();
    }

}
