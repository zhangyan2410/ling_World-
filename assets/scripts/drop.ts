// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class NewClass extends cc.Component {


    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}
    sp:any = null;
    material:any = null;

    time = [0,0,0,0,0];
    value = [0,0,0,0,0];
    is_can_run = [false,false,false,false,false];

    start () {
        var realpix = cc.winSize;
        var RW = realpix.width;
        var RH = realpix.height;
        this.sp = this.node.getComponent(cc.Sprite);
        this.material = this.sp.getMaterials()[0];
        if (this.material != null)
        {
            //this.init(this.node.height/this.node.width,0,0);
            this.init(RH/RW,0,0);
        }
    }

    update (dt) {
        for(let i = 0 ; i < 5; i++)
        {
            if(this.is_can_run[i])
            {
                this.time[i] += dt;
                
                this.value[i]++;
                
                this.material.setProperty("radio"+(i+1),0.01 + this.value[i] * 0.02);        
                this.material.setProperty("range"+(i+1),0.03*(1-this.time[i]));

                if (this.time[i] >= 0.8)
                {
                    this.time[i] = 0;
                    this.value[i] = 0;
                    this.is_can_run[i] = false;
                    this.material.setProperty('center_p'+(i+1),cc.v2(0,0));
                }
            }
        }
    }

    init(w_h_p,x:number,y:number)
    {
        this.material.setProperty('w_h_p',w_h_p);
        this.material.setProperty('center_p1',cc.v2(x,y));
        this.material.setProperty("radio1",0);
        this.material.setProperty('center_p2',cc.v2(x,y));
        this.material.setProperty("radio2",0);
        this.material.setProperty('center_p3',cc.v2(x,y));
        this.material.setProperty("radio3",0);
        this.material.setProperty('center_p4',cc.v2(x,y));
        this.material.setProperty("radio4",0);
        this.material.setProperty('center_p5',cc.v2(x,y));
        this.material.setProperty("radio5",0);
    }

    set_pos(x,y)
    {
        for(let i = 0; i < 5; i++)
        {
            if(!this.is_can_run[i])
            {
                let _x = (x + this.node.width / 2) / this.node.width;
                let _y = (y * (this.node.height/this.node.width) + this.node.height / 2) / this.node.height;
                //console.log("坐标：",x,y,_x,_y,"  宽高：",this.node.width,this.node.height);
                this.material.setProperty('center_p'+(i+1),cc.v2(_x,_y));
                this.time[i] = 0;
                this.value[i] = 0;
                this.is_can_run[i] = true;
                break;
            }
        }
    }
}
