// import PlayerDataManager from "../data/PlayerDataManager";
// import DateUtils from "../utils/DateUtils";
import StringUtils from "./utils/StringUtils";

export class SoundManager {

    loadSoundState: boolean = false;
    sounds: { [key: number]: any } = {};
    jlMusic: string = "";
    music: string = '';
    /** 音效时间 */
    effectMap: Map<string, number> = new Map();
    effectIdMap: Map<string, number> = new Map();
    musicStatusAd: boolean = true;
    soundBundle: cc.AssetManager.Bundle;

    playSoundRecord: Map<string, number> = new Map();
    skillSoundPaths: Map<number, Array<string>> = new Map();


    // all_audio:Array<cc.AudioClip> = new Array<cc.AudioClip>();

    protected static instance: SoundManager;

    public static get Instance(): SoundManager {
        if (!this.instance) {
            this.instance = new SoundManager();
        }
        return this.instance;
    }

    loadStart(context: any, fun: Function) {
        if (this.loadSoundState) {
            fun.call(context, 2);
        }
        SoundManager.Instance.loadBundle(this, () => {
            fun.call(context, 1);
        });
    }

    addSound(key: string, clip: cc.AudioClip) {
        this.sounds[key] = clip;
    }

    setEffectsVolume(volume: number) {
        cc.audioEngine.setEffectsVolume(volume);
    }

    playSkillEffect(effectName: string, skillId: number) {
        if (skillId != 0) {
            let list = this.skillSoundPaths.get(skillId);
            if (list == null) {
                list = new Array();
                this.skillSoundPaths.set(skillId, list);
            }
            list.push(effectName);
        }

        this.playEffect(effectName, false, 2);
    }

    playSkillEffect2(effectName: string, skillId: number) {
        if (skillId != 0) {
            let list = this.skillSoundPaths.get(skillId);
            if (list == null) {
                list = new Array();
                this.skillSoundPaths.set(skillId, list);
            }
            list.push(effectName);
        }

        this.playEffect(effectName, false, 1);
    }

    playEffect(effectName: string, loop: boolean = false, timeState: number = 1): number {
        try {
            if (StringUtils.stringIsNull(effectName))
                return -1;
            if (!this.getEffectState())
                return -1;
            if (SoundManager.Instance.audioConfig[effectName] == null) {
                return -1;
            }

            let s = this.sounds[effectName];
            if (s == null) {
                this.loadBundleSound(effectName, this, this.playEffect);
                return -1;
            }

            //let time = this.effectMap.get(effectName);
            //let t1 = DateUtils.getTimeStampMSecond();
            //if (time != null) {
                // if (timeState == 1) {
                //     if (t1 - time < 1000) {
                //         return -1;
                //     }
                // } else if (timeState == 2) {
                //     if (t1 - time < 300) {
                //         return -1;
                //     }
                // }
            //}
            //this.effectMap.set(effectName, t1);

            let count = this.playSoundRecord.get(effectName);
            if (count == null) {
                count = 0;
            }
            count += 1;
            this.playSoundRecord.set(effectName, count);
            let num = cc.audioEngine.playEffect(s, loop);
            this.effectIdMap.set(effectName, num);
            return num;
        } catch (error) {
        }
    }


    playBtnEffect() {
        this.playEffect("sfx-destroy-enemy02", false, 2);
    }

    playSoundEffect2(name: string) {
        this.playEffect(name, false, 2);
    }

    stopEffectByPath(path: string) {
        let audioId = this.effectIdMap.get(path);
        if (audioId) {
            this.stopEffect(audioId);
        }
    }

    stopAllEffect()
    {
        let values = this.effectIdMap.values();
        this.effectIdMap.forEach(function(value, key)
        {
            cc.audioEngine.stopEffect(value);  
        });
    }

    stopSkillEffect(skillId: number) {
        let list = this.skillSoundPaths.get(skillId);
        if (list) {
            for (let i = 0; i < list.length; ++i) {
                let audioID = this.effectIdMap.get(list[i]);
                if (audioID) {
                    cc.audioEngine.stopEffect(audioID);
                }
            }
            this.skillSoundPaths.set(skillId, new Array());
        }
    }

    stopEffect(audioID: number) {
        if (audioID != -1) {
            try {
                cc.audioEngine.stopEffect(audioID);
            } catch (error) {
            }
        }
    }

    setMusicVolume(volume: number) {
        cc.audioEngine.setMusicVolume(volume);
    }

    playMusic(musicName: string) {
        try {
            // if (PublicConst.Platform == PLAT_FORM.Tt)
            //     return;
            this.jlMusic = musicName;
            if (musicName == this.music) {
                return;
            }
            if (StringUtils.stringIsNull(musicName))
                return;

            if (!this.getMusicState()) {
                cc.audioEngine.pauseAll();
                return;
            }

            if (SoundManager.Instance.audioConfig[musicName] == null)
                return;

            let s = this.sounds[musicName];
            if (s == null) {
                this.loadBundleSound(musicName, this, this.playMusic);
                return;
            }
            if (!this.getMusicState())
                cc.audioEngine.pauseAll();
            else {
                this.music = musicName;
                let count = this.playSoundRecord.get(musicName);
                if (count == null) {
                    count = 0;
                }
                count += 1;
                this.playSoundRecord.set(musicName, count);
                return cc.audioEngine.playMusic(s, true);
            }

        } catch (error) {
        }
    }

    resumeMusic() {
        if (this.music.length > 0) {
            cc.audioEngine.resumeAll();
        } else {
            this.playMusic(this.jlMusic);
        }
    }

    resumeMusicAd() {
        setTimeout(()=>{
            console.log("wx ad server soundmangewr  ss");
            this.playMusic(this.jlMusic);
        },100)
    }

    resumeAllEffects() {
        cc.audioEngine.resumeAllEffects();
    }

    pauseMusic() {
        cc.audioEngine.pauseAll();
    }

    stopMusic() {
        this.music = "";
        cc.audioEngine.stopMusic();
    }

    pauseMusicAd() {
        // this.musicStatusAd = false;
        // cc.audioEngine.pauseAll();
        //MainLogic.Instance.indexScene.pausepMusic();
    }

    pauseAllEffects() {
        cc.audioEngine.stopAllEffects();
    }

    stopAllEffects() {
        cc.audioEngine.stopAllEffects();
    }

    audioConfig: any = {};
    loadBundle(context: any, fun: Function) {
        let bundleName = "Sound";
        cc.assetManager.loadBundle(bundleName, (err: Error, bundle: cc.AssetManager.Bundle) => {
            this.soundBundle = bundle;
            let audioMap = bundle["_config"]["assetInfos"]["_map"];
            for (let key in audioMap) {
                let obj = audioMap[key];
                if (!SoundManager.Instance.audioConfig[obj["path"]]) {
                    let path = bundle["_config"]["base"] + "native/" + key.substr(0, 2) + "/" + obj["uuid"];
                    if (obj["nativeVer"] != null)
                        path += "." + obj["nativeVer"]
                    path += ".mp3"
                    SoundManager.Instance.audioConfig[obj["path"]] = path;
                }
            }

            fun.call(context);
        });
    }

    loadBundleSound(name: string, context: any, fun: Function) {
        // 加载其中的资源
        if (this.soundBundle == null)
            return;
        let _self = this;
        this.soundBundle.load(name, cc.AudioClip, function (err, assets: any) {
            if (err) {

            } else {
                _self.addSound(name, assets);
            }

            fun.call(context, name);
        });
    }

    loadBundleSound2(name: string, context: any, fun: Function) {
        // 加载其中的资源
        let soundPath = name;
        if (this.soundBundle == null) {
            fun.call(context, 0, soundPath);
            return;
        }
        let _self = this;
        this.soundBundle.load(name, cc.AudioClip, function (err, assets: any) {
            let errState = 0;
            if (err) {
                // errState = 1;
            } else {
                _self.addSound(name, assets);
            }

            fun.call(context, errState, soundPath);
        });
    }

    /** 加载资源组 */
    loadBundleSounds(name: Array<string>, context: any, fun: Function) {
        // 加载其中的资源
        if (this.loadSoundState) {
            fun.call(context, 2);
        }
        if (this.soundBundle == null)
            return;
        let _self = this;
        this.soundBundle.load(name, cc.AudioClip, function (err, assets: Array<cc.AudioClip>) {
            for (let i = 0; i < assets.length; ++i) {
                let asset = assets[i];
                _self.addSound(asset.name, asset);
            }
            _self.loadSoundState = true;
            fun.call(context, name);
        });
    }

    loadAllSounds(context: any, fun: Function) {
        let _self = this;
        this.soundBundle.loadDir("", cc.AudioClip, function (err, assets: Array<cc.AudioClip>) {
            for (let i = 0; i < assets.length; ++i) {
                let asset = assets[i];
                _self.addSound(asset.name, asset);
            }

            fun.call(context);
        });
    }

    releaseSounds() {
        let keys = new Array();
        this.playSoundRecord.forEach((value: number, key: string) => {
            this.releaseSound(key);
            keys.push(key);
        }, this);

        this.playSoundRecord.clear();
        return keys;
    }

    releaseSound(path: string) {
        if (path != "common/anniu" && path != "common/chuchang" && path != "common/get_item" && path != this.music) {
            this.soundBundle.release(path, cc.AudioClip);
            if (this.sounds[path])
                delete this.sounds[path];
            return true;
        }
        return false;
    }

    getMusicState() {
        return true;
    }

    getEffectState() {
        return true;
    }

    play_sound(sound_name) {
        this.playEffect(sound_name);
        // let str_array = ["airenzhishengjiattack","airenzhishengjideath","binhunattack","binhundeath","binnvattack",
        //                     "binnvdeath","chuanzhangattack","chuanzhangdeath","dayurenattack","dayurendeath",
        //                     "deluyiattack","deluyideath","doomattack","doomdeath","fenghuangattack",
        //                     "fenghuangdeath","fuwangattack","fuwangdeath","guangfaattack","guangfadeath",
        //                     "hasikaattack","hasikadeath","huomaoattack","huomaodeath","lunaattack",
        //                     "lunadeath","paipaixiongattack","paipaixiongdeath","shujinattack","shujindeath",
        //                     "TKattack","TKdeath","xiaopaoattack","xiaopaodeath","yinmoattack",
        //                     "yinmodeath","zhuoeryouxiaattack","zhuoeryouxiadeath","","",
        //                     "","","","","",
        //                 ];
        // for (let i = 0; i < str_array.length; i++)
        // {
        //     if (sound_name == str_array[i])
        //     {
        //         // cc.audioEngine.play(this.all_audio[i],false,1);
        //         break;
        //     }
        // }        
    }
}