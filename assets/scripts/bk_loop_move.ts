// Learn TypeScript:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class NewClass extends cc.Component {
    @property(cc.Node)
    player:cc.Node = null;

    @property(cc.Node)
    npc_layer:cc.Node = null;

    @property
    move_speed:number = 500;

    bk_material: cc.Material = null;
    offx:number = 0;
    is_pause:boolean = false;
    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    start () {

        this.bk_material = this.node.getComponent(cc.Sprite).getMaterial(0);
        this.bk_material.setProperty("off_x", this.offx);
        this.bk_material.setProperty("off_y", 0);
        this.bk_material.setProperty("texture_w", 1080);
        this.bk_material.setProperty("texture_h", 2160);

    }

    update (dt) {
        
        if(!this.is_pause)
        {
            var realpix = cc.winSize;
            var RW = realpix.width;
            var RH = realpix.height;
            let n = dt* this.move_speed*1080/RW * this.node.width/1080;
            this.offx += dt* this.move_speed * (1080/RW);
            // if(this.offx < 0)
            //     this.offx +=1080;
            if(this.offx > 1080)
                this.offx -=1080;
            this.bk_material.setProperty("off_x", this.offx);
            
            if (this.npc_layer != null)
            {
                for (let i = 0; i < this.npc_layer.childrenCount; i++)
                {
                    this.npc_layer.children[i].x -= n;
                    if(this.npc_layer.children[i].x < -800)
                    {
                        this.npc_layer.children[i].removeFromParent(true);
                    }
                }
            }
        }

        if (this.player)
        {
            let x = 1024 + this.player.x / 2 + 30;
            this.bk_material.setProperty("player_x", x);
        }
        //console.log("player_x",x,RW);
    }

    set_speed(speed)
    {
        this.move_speed = speed;
    }

    add_speed()
    {
        this.move_speed *= 10;
    }

    sub_speed()
    {
        this.move_speed /= 10;
    }

    pause()
    {
        this.is_pause = true;
    }

    resume()
    {
        this.is_pause = false;
    }
}
