// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

export default class all_game_data {

    private static _instance: all_game_data;
    static get Instance(): all_game_data {
        if (this._instance == null) {
            this._instance = new all_game_data();
        }
        return this._instance;
    }

}