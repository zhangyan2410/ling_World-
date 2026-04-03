export class AssetUtils {

    static spriteFrameMap: Map<string, cc.SpriteFrame> = new Map();

    static spineMap: Map<string, sp.SkeletonData[]> = new Map();
    /**
     * 加载图片资源
     * @param imgUrl
     * @param loadCallback
     */
    static loadSpriteFrame(node: cc.Node, imgUrl: string, callback?: Function, context?: any) {
        if(!imgUrl){
            let sprite: cc.Sprite = node.getComponent(cc.Sprite);
            sprite.spriteFrame = undefined;
            if (callback != null) {
                callback.call(context);
            }
            return
        }
        let frame = AssetUtils.spriteFrameMap.get(imgUrl);
        if(frame) {
            let sprite: cc.Sprite = node.getComponent(cc.Sprite);
            sprite.spriteFrame = frame;
            if (callback != null) {
                callback.call(context);
            }
            return
        }
        cc.resources.load(imgUrl, cc.SpriteFrame, function (err, spriteFrame: any) {
            if (err) {
                console.warn("Load res fail,url:" + imgUrl);
                return;
            }
            try {
                let sprite: cc.Sprite = node.getComponent(cc.Sprite);
                sprite.spriteFrame = spriteFrame;
                AssetUtils.spriteFrameMap.set(imgUrl, spriteFrame);

                if (callback != null) {
                    callback.call(context);
                }
            } catch (error) {
            }
        });
    }

    static loadSpriteFrame2(imgUrl: string, callback?: Function, context?: any) {
        let frame = AssetUtils.spriteFrameMap.get(imgUrl);
        if(frame) {
            if (callback != null) {
                callback.call(context, frame);
            }
            return
        }
        cc.resources.load(imgUrl, cc.SpriteFrame, function (err, spriteFrame: any) {
            if (err) {
                console.warn("Load res fail,url:" + imgUrl);
                return;
            }
            try {
                if (callback != null) {
                    callback.call(context, spriteFrame);
                }
            } catch (error) {
            }
        });
    }


    static loadRemoteUrl2(node: cc.Node, remoteUrl: string) {
        cc.assetManager.loadRemote(remoteUrl,{ext: '.jpg'}, function (err, texture: any) {
            if (err) {
                console.warn("Load res fail,url:" + remoteUrl);
                return;
            }
            let sprite = node.getComponent(cc.Sprite);
            sprite.spriteFrame = new cc.SpriteFrame(texture);;
        });
    }

    /**
     * 加载预制体
     * @param url
     */
    static loadPrefab(url: string, callback: Function, context: any) {
        cc.resources.load(url, cc.Prefab, (error, assets: cc.Prefab) => {
            if (error) {
                console.warn("Load res fail,url:" + url);
                return;
            }
            callback.call(context, assets, url);
        });
    }

    /**
     * 远程加载资源
     * @param node
     * @param remoteUrl
     */
    static loadRemoteUrl(node: cc.Node, remoteUrl: string) {
        cc.assetManager.loadRemote(remoteUrl, function (err, texture: any) {
            if (err) {
                console.warn("Load res fail,url:" + remoteUrl);
                return;
            }
            let sprite = node.getComponent(cc.Sprite);
            sprite.spriteFrame = new cc.SpriteFrame(texture);;
        });
    }

    /**
     * 加载图片集合中的图片
     * @param node
     * @param imgUrl
     * @param spriteFrameName
     */
    static loadSpriteAtlas(node: cc.Node, imgUrl: string, spriteFrameName: string, isAutoRelease?: boolean) {
        cc.resources.load(imgUrl, cc.SpriteAtlas, function (err, spriteAtlas: cc.SpriteAtlas) {
            if (err) {
                console.warn("Load res fail,url:" + imgUrl);
                return;
            }
            let sprite = node.getComponent(cc.Sprite);
            sprite.spriteFrame = spriteAtlas.getSpriteFrame(spriteFrameName);
        });
    }

    /**
     * 动态加载龙骨
     * @param animationDisplay  龙骨组件
     * @param path              龙骨地址
     * @param armatureName      Armature名称
     * @param completeCallback  动画播放完毕的回调
     * @param playTimes         播放次数 -1是根据龙骨文件 0五险循环 >0是播放次数
     */
    // static loadDragonBones(armatureDisplay: dragonBones.ArmatureDisplay, path: string,
    //     armatureName: string, callback: Function, context: any, isAutoRelease?: boolean) {  //动态加载龙骨
    //     armatureDisplay.dragonAsset = null;
    //     armatureDisplay.dragonAtlasAsset = null;
    //     armatureDisplay.armatureName = "";
    //     cc.resources.loadDir(path, function (err, assets) {
    //         if (err || assets.length <= 0) {
    //             console.warn("Load res fail,url:" + path);
    //             return;
    //         }
    //         assets.forEach(asset => {
    //             if (asset instanceof dragonBones.DragonBonesAsset) {
    //                 armatureDisplay.dragonAsset = asset;
    //             }
    //             if (asset instanceof dragonBones.DragonBonesAtlasAsset) {
    //                 armatureDisplay.dragonAtlasAsset = asset;
    //             }
    //         });

    //         armatureDisplay.armatureName = armatureName;
    //         callback.call(context);
    //     });
    // }

    static loadSpine(spine: sp.Skeleton, path: string, skinName: string,  callback: Function, context: any) {
        // let assets = AssetUtils.spineMap.get(path);
        // if(assets) {

        //     assets.forEach(asset => {
        //         if (asset instanceof sp.SkeletonData) {
        //             spine.skeletonData = asset;
        //         }
        //     });


        //     if (callback != null) {
        //         callback.call(context);
        //     }
        //     return   不能用缓存，否则显示不出来，原因不明
        // }

        cc.resources.loadDir(path, function(err, assets) {
            if (err || assets.length <= 0) {
                console.warn("Load res fail,url:" + path);
                return;
            }

            //AssetUtils.spineMap.set(path, assets);
            assets.forEach(asset => {
                if (asset instanceof sp.SkeletonData) {
                    spine.skeletonData = asset;
                }
            });

            if(skinName == undefined || skinName.length == 0) {
                // 默认皮肤
            } else if(skinName.length > 0) {
                spine.setSkin(skinName);
            }
            callback.call(context);
        });
    }

    /**
     * 加载音效
     * @param url
     * @param audioClip
     */
    static loadSound(url: string, callback: Function, context: any) {
        cc.resources.load(url, cc.AudioClip, function (err, audio) {
            if (err) {
                console.warn("Load res fail,url:" + url);
                return;
            }
            callback.call(context, audio);
        });
    }

    /**
     * @param url resources下json
     * @param callback 加载完成回调函数
     * @param context 上下文
     */
    static loadConfigJson(jsonName: string, callback: Function, context: any) {
        let url = "Json/" + jsonName;
        cc.resources.load(url, cc.JsonAsset, function (err, jsonAsset: any) {
            if (err) {
                console.warn("Load Config Json fail,url:" + url);
                return;
            }
            callback.call(context, jsonName, jsonAsset.json);
        });
    }

    /**
     * 加载数组资源
     */
    static loadResArray(url: string[], progressCallback: Function, completeCallback: Function, context: any, isAutoRelease?: boolean) {
        cc.resources.preload(url, (completedCount: number, totalCount: number, item: any) => {
            progressCallback.call(context, completedCount, totalCount, item);
        }, (error: Error, resource: any[]) => {
            resource.forEach(asset => {
                //
            });
            completeCallback.call(context, error, resource);
        });
    }

        /**
     * 加载粒子
     */
    static loadParticles(particle: cc.ParticleSystem, path: string) {  //动态加载龙骨
        cc.resources.loadDir(path, cc.ParticleAsset, function (err, asset: any[]) {
            if (err) {
                console.warn("Load res fail,url:" + path);
                return;
            }
            particle.file = asset[0];
        })
    }


    //通用加载
    static loadRes<T extends cc.Asset>(bundle:string,path:string,callback:(asset:T)=>void){
        cc.assetManager.getBundle(bundle).load<T>(path,(err,res)=>{
            callback&&callback(res)
        })
    }
    static loadResP<T extends cc.Asset>(bundle:string,path:string):Promise<T>{
        return new Promise<T>((resolve,reject)=>{
            cc.assetManager.getBundle(bundle).load<T>(path,(err,res)=>{
                if(res){
                    resolve(res);
                }else{
                    resolve(undefined);
                }
            })
        })
    }
}
