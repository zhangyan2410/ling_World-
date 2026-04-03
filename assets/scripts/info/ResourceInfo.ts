import StringUtils from "../utils/StringUtils";

export default class ResourceInfo {

    id: number;
    front_spine_pos: number;
    front_spine: string;	
    front_ani_name: string;
    front_max_frame: number;	
    front_main_frame: number;	
    front_spine_angle:number;
    
    bullet_spine: string;
    bullet_ani_name: string;
    
    back_spine_pos: number;	    
    back_spine: string;
    back_spine_ani_name: string;
    back_max_frame: number;	
    back_main_frame: number;	
    back_spine_angle:number;
    
    obj_spine: string;
    obj_spine_ani_name: string;
    obj_spine_max_frame: number;	
    obj_spine_main_frame: number;

    constructor(json: any) {
        this.id = parseInt(json["id"]);
        this.front_spine_pos = parseInt(json["front_spine_pos"]);
        this.front_spine = json["front_spine"];	
        this.front_ani_name = json["front_ani_name"];	
        this.front_max_frame = parseInt(json["front_max_frame"]);	
        this.front_main_frame = parseInt(json["front_main_frame"]);	
        this.front_spine_angle = parseInt(json["front_spine_angle"]);	
        
        this.bullet_spine = json["bullet_spine"];	
        this.bullet_ani_name = json["bullet_ani_name"];	
        
        this.back_spine_pos = parseInt(json["back_spine_pos"]);	    
        this.back_spine = json["back_spine"];	
        this.back_spine_ani_name = json["back_spine_ani_name"];	
        this.back_max_frame = parseInt(json["back_max_frame"]);	
        this.back_main_frame = parseInt(json["back_main_frame"]);	
        this.back_spine_angle = parseInt(json["back_spine_angle"]);	
        
        this.obj_spine = json["obj_spine"];	
        this.obj_spine_ani_name = json["obj_spine_ani_name"];	
        this.obj_spine_max_frame = parseInt(json["obj_spine_max_frame"]);	
        this.obj_spine_main_frame = parseInt(json["obj_spine_main_frame"]);
        
    }
}
