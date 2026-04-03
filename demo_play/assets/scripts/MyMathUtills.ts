export default class MyMathUtills {
    private static RADIAN_PER_ANGLE = Math.PI / 180;

     /** 生成一个随机种子 */
     public static generateRandomSeed(): number {
        return Math.floor(Math.random() * 1000000000);
    }

    public static randomWithSeed(seed) {
        const x = Math.sin(seed) * 10000;
        return x - Math.floor(x);
    }

    public static myRandom(): number {
        const seed = MyMathUtills.generateRandomSeed();
        return MyMathUtills.randomWithSeed(seed);
    }

    /**
     * 角度转弧度
     * @param angle 
     */
    public static toRadian(angle: number): number {
        return angle * MyMathUtills.RADIAN_PER_ANGLE;
    }

    /**
     * 弧度转角度
     */
    public static toAngle(radian: number): number {
        return radian / MyMathUtills.RADIAN_PER_ANGLE;
    }

    public static atan2(p1: cc.Vec2,p2: cc.Vec2) {
        return Math.atan2(p1.y - p2.y , p1.x - p2.x);
    }

    /**
     * 计算两点间距离
     * @param {number} x1
     * @param {number} y1
     * @param {number} x2
     * @param {number} y2
     * @return {number} // 距离
     */
    public static getDistance(x1: number, y1: number, x2: number, y2: number): number {
        const dx = x1 - x2;
        const dy = y1 - y2;
        return Math.sqrt((dx * dx) + (dy * dy));
    }

    public static getDistance1(positioin: cc.Vec2,positioin2: cc.Vec2) {
        let distX = positioin.x - positioin2.x;
        let distY = positioin.y - positioin2.y;
        return Math.sqrt(distX * distX + distY * distY);
    }

    public static getDistance2(positioin: cc.Vec2,positioin2: cc.Vec2) {
        let distX = positioin.x - positioin2.x;
        let distY = positioin.y - positioin2.y;
        return distX * distX + distY * distY;
    }

    /**
     * 圆与扇形橡胶
     * @param x 圆中心点
     * @param y 
     * @param r 圆半径
     * @param x1 扇形圆心
     * @param y1 
     * @param x2 扇形中线边上点
     * @param y2 
     * @param theta 夹角
     */
    public static IsCircleIntersectFan(x: number, y: number, r: number, x1: number, y1: number, x2: number, y2: number, theta: number): boolean {
        // 计算扇形正前方向量 v = p1p2
        let vx = x2 - x1;
        let vy = y2 - y1;

        // 计算扇形半径 R = v.length()
        let R = Math.sqrt(vx * vx + vy * vy);
        // assert(R > 0.00001f);

        // 圆不与扇形圆相交，则圆与扇形必不相交
        if ((x - x1) * (x - x1) + (y - y1) * (y - y1) > (R + r) * (R + r))
            return false;

        // assert(theta > 0.00001f && theta < 3.1416f);

        // 根据夹角 theta/2 计算出旋转矩阵，并将向量v乘该旋转矩阵得出扇形两边的端点p3,p4
        let h = theta * 0.5;
        let c = Math.cos(h);
        let s = Math.sin(h);
        let x3 = x1 + (vx * c - vy * s);
        let y3 = y1 + (vx * s + vy * c);
        let x4 = x1 + (vx * c + vy * s);
        let y4 = y1 + (-vx * s + vy * c);

        // 如果圆心在扇形两边夹角内，则必相交
        let d1 = MyMathUtills.EvaluatePointToLine(x, y, x1, y1, x3, y3);
        let d2 = MyMathUtills.EvaluatePointToLine(x, y, x4, y4, x1, y1);
        if (d1 >= 0 && d2 >= 0)
            return true;

        // 如果圆与任一边相交，则必相交
        if (MyMathUtills.IsCircleIntersectLineSeg(x, y, r, x1, y1, x3, y3))
            return true;
        if (MyMathUtills.IsCircleIntersectLineSeg(x, y, r, x1, y1, x4, y4))
            return true;

        return false;
    }

    // 判断点P(x, y)与有向直线P1P2的关系. 小于0表示点在直线左侧，等于0表示点在直线上，大于0表示点在直线右侧
    public static EvaluatePointToLine(x: number, y: number, x1: number, y1: number, x2: number, y2: number): number {
        let a = y2 - y1;
        let b = x1 - x2;
        let c = x2 * y1 - x1 * y2;
        // assert(fabs(a) > 0.00001f || fabs(b) > 0.00001f);
        return a * x + b * y + c;
    }

    // // 判断点P(x, y)是否在点P1(x1, y1), P2(x2, y2), P3(x3, y3)构成的三角形内（包括边）
    // public static IsPointInTriangle(x: number, y: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): boolean {
    //     // 分别计算点P与有向直线P1P2, P2P3, P3P1的关系，如果都在同一侧则可判断点在三角形内
    //     // 注意三角形有可能是顺时针(d>0)，也可能是逆时针(d<0)。
    //     let d1 = MyMathUtills.EvaluatePointToLine(x, y, x1, y1, x2, y2);
    //     let d2 = MyMathUtills.EvaluatePointToLine(x, y, x2, y2, x3, y3);
    //     if (d1 * d2 < 0)
    //         return false;

    //     let d3 = MyMathUtills.EvaluatePointToLine(x, y, x3, y3, x1, y1);
    //     if (d2 * d3 < 0)
    //         return false;

    //     return true;
    // }

    // 圆与线段碰撞检测
    // 圆心p(x, y), 半径r, 线段两端点p1(x1, y1)和p2(x2, y2)
    public static  IsCircleIntersectLineSeg(x: number, y: number, r: number, x1: number,y1: number, x2: number, y2: number): boolean {
        let vx1 = x - x1;
        let vy1 = y - y1;
        let vx2 = x2 - x1;
        let vy2 = y2 - y1;

        // assert(fabs(vx2) > 0.00001f || fabs(vy2) > 0.00001f);

        // len = v2.length()
        let len = Math.sqrt(vx2 * vx2 + vy2 * vy2);

        // v2.normalize()
        vx2 /= len;
        vy2 /= len;

        // u = v1.dot(v2)
        // u is the vector projection length of vector v1 onto vector v2.
        let u = vx1 * vx2 + vy1 * vy2;

        // determine the nearest point on the lineseg
        let x0 = 0;
        let y0 = 0;
        if (u <= 0) {
            // p is on the left of p1, so p1 is the nearest point on lineseg
            x0 = x1;
            y0 = y1;
        }
        else if (u >= len) {
            // p is on the right of p2, so p2 is the nearest point on lineseg
            x0 = x2;
            y0 = y2;
        }
        else {
            // p0 = p1 + v2 * u
            // note that v2 is already normalized.
            x0 = x1 + vx2 * u;
            y0 = y1 + vy2 * u;
        }

        return (x - x0) * (x - x0) + (y - y0) * (y - y0) <= r * r;
    }

    /**
     * @param num1 
     * @param num2 
     */
    public static random(num1: number,num2:number) {
        if(num1 == null && num2 != null) {
            return num2;
        } else if(num1 != null && num2 == null) {
            return num1;
        }
        let n1: number; // 小
        let n2: number; // 大
        if (num1 > num2) {
            n1 = num2;
            n2 = num1;
        } else {
            n1 = num1;
            n2 = num2;
        }
        return Math.random() * (n2 - n1) + n1;
    }

    public static randomInt(num1: number,num2:number) {
        let n1: number; // 小
        let n2: number; // 大
        if (num1 > num2) {
            n1 = num2;
            n2 = num1;
        } else {
            n1 = num1;
            n2 = num2;
        }
        return Math.floor(Math.random() * (n2 - n1) + n1);
    }

    // 曲线-- 参数依次为 运动时间、运动物体、运动终点、最高点、两控制点与y轴夹角
    public static getBezierAction(t: number, startPoint: cc.Vec2, endPoint: cc.Vec2, height: number, angle: number) {
        // 把角度转换为弧度
        let radian = angle * 3.14159 / 180;
        let cos = Math.cos(radian);
        // 第一个控制点为抛物线左半弧的中点
        let q1x = startPoint.x + (endPoint.x - startPoint.x) / 4;
        let q1 = cc.v2(q1x, height + startPoint.y + cos * Math.abs(q1x));
        // 第二个控制点为整个抛物线的中点
        let q2x = startPoint.x + (endPoint.x - startPoint.x) / 2;
        let q2 = cc.v2(q2x, height + startPoint.y + cos * Math.abs(q2x));
        // 曲线配置
        return cc.bezierTo(t, [q1, q2, endPoint]);
    }

    public static GetShootAngle(SPos:cc.Vec2,EPos:cc.Vec2){
        if (EPos.x >= SPos.x){
            return Math.atan((EPos.y - SPos.y) / (EPos.x - SPos.x)) * 180 / Math.PI;
        }
        else{
            return Math.atan((EPos.y - SPos.y) / (EPos.x - SPos.x)) * 180 / Math.PI - 180;
        }
    }

}