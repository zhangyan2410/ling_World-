
export default class StringUtils {

    static config_stringToIntListOfList(inputStr: string, split?: string): Array<Array<number>> {
        if (this.stringIsNull(inputStr))
            return null;
        if (split == null)
            split = "_";
        let str = inputStr.substring(1, inputStr.length - 1);
        let strList = StringUtils.stringToStringList(str);
        let list = new Array();
        for (let i = 0; i < strList.length; i++) {
            let strTmp = strList[i];
            let keyValue = StringUtils.stringToIntList(strTmp, split);
            list.push(keyValue);
        }

        return list;
    }

    static config_stringToIntList(inputStr: string, split?: string): Array<number> {
        if (this.stringIsNull(inputStr))
            return [];

        if (inputStr.indexOf("[") == -1) {
            return [StringUtils.stringToInt(inputStr)];
        }
        let str = inputStr.substring(1, inputStr.length - 1);
        return StringUtils.stringToIntList(str, split);
    }

    static config_stringToFloatListOfList(inputStr: string, split?: string): Array<Array<number>> {
        if (this.stringIsNull(inputStr))
            return null;

        if (split == null)
            split = "_";
        let str = inputStr.substring(1, inputStr.length - 1);
        let strList = StringUtils.stringToStringList(str);
        let list = new Array();
        for (let i = 0; i < strList.length; i++) {
            let strTmp = strList[i];
            let keyValue = StringUtils.stringToFloatList(strTmp, split);
            list.push(keyValue);
        }

        return list;
    }

    static config_stringToFloatList(inputStr: string, splitStr?: string): Array<number> {
        if (this.stringIsNull(inputStr))
            return null;

        if (inputStr.indexOf("[") == -1) {
            return [StringUtils.stringToFloat(inputStr)];
        }
        let str = inputStr.substring(1, inputStr.length - 1);
        return StringUtils.stringToFloatList(str, splitStr);
    }

    static stringToIntList(str: string, splitStr?: string): Array<number> {
        if (!str) return [];
        //去除左右中括号
        str = str.replace(/\[|\]/g, '');
        let array = new Array();
        let strList;
        if (splitStr == null)
            strList = str.split(",");
        else
            strList = str.split(splitStr);
        for (let i = 0; i < strList.length; i++) {
            if (strList[i] == "")
                continue;
            array.push(parseInt(strList[i]));
        }

        return array;
    }

    static stringToFloatList(str: string, splitStr?: string): Array<number> {
        //去除左右中括号
        str = str.replace(/\[|\]/g, '');
        let array = new Array();
        let strList;
        if (splitStr == null)
            strList = str.split(",");
        else
            strList = str.split(splitStr);
        for (let i = 0; i < strList.length; i++) {
            if (strList[i] == "")
                continue;
            array.push(parseFloat(strList[i]));
        }

        return array;
    }

    static stringToStringList(str: string, splitStr?: string): Array<string> {
        //去除左右中括号
        str = str.replace(/\[|\]/g, '');
        let array = new Array();
        let strList;
        if (splitStr == null)
            strList = str.split(",");
        else
            strList = str.split(splitStr);
        for (let i = 0; i < strList.length; i++) {
            if (strList[i] == "")
                continue;
            array.push(strList[i]);
        }

        return array;
    }

    static config_stringToStringListOfList(inputStr: string, split?: string): Array<Array<string>> {
        if (this.stringIsNull(inputStr))
            return null;

        if (split == null)
            split = "_";
        let str = inputStr.substring(1, inputStr.length - 1);
        let strList = StringUtils.stringToStringList(str);
        let list = new Array();
        for (let i = 0; i < strList.length; i++) {
            let strTmp = strList[i];
            let keyValue = StringUtils.stringToStringList(strTmp, split);
            list.push(keyValue);
        }

        return list;
    }

    static config_stringTostringList(inputStr: string, splitStr?: string): Array<string> {
        if (this.stringIsNull(inputStr))
            return null;

        if (inputStr.indexOf("[") == -1) {
            return StringUtils.stringToStringList(inputStr, splitStr);
        }
        let str = inputStr.substring(1, inputStr.length - 1);
        return StringUtils.stringToStringList(str, splitStr);
    }

    // static stringToStringListForRes(resName: string): Array<string> {
    //     let res = ConfigData.Instance.resourceMap.get(resName);
    //     let array = new Array();
    //     if (res == null)
    //         return array;
    //     let targetStr = res.resource_way;
    //     let strList;
    //     let splitStr = "-";
    //     if (splitStr == null)
    //         strList = targetStr.split(",");
    //     else
    //         strList = targetStr.split(splitStr);
    //     for (let i = 0; i < strList.length; i++) {
    //         if (strList[i] == "")
    //             continue;
    //         array.push(strList[i]);
    //     }

    //     return array;
    // }

    static stringToWord(num: number, xs: number = 100): string {
        // num = Math.floor(num);
        if (num >= 10000000000000000000000000) {
            num = Math.floor(num / 1000000000000000000000000 * xs) / xs;
            return num + "DD";
        } else if (num >= 10000000000000000000000) {
            num = Math.floor(num / 1000000000000000000000 * xs) / xs;
            return num + "CC";
        } else if (num >= 10000000000000000000) {
            num = Math.floor(num / 1000000000000000000 * xs) / xs;
            return num + "BB";
        } else if (num >= 10000000000000000) {
            num = Math.floor(num / 1000000000000000 * xs) / xs;
            return num + "AA";
        } else if (num >= 10000000000000) {
            num = Math.floor(num / 1000000000000 * xs) / xs;
            return num + "t";
        } else if (num >= 10000000000) {
            num = Math.floor(num / 1000000000 * xs) / xs;
            return num + "b";
        } else if (num >= 10000000) {
            num = Math.floor(num / 1000000 * xs) / xs;
            return num + "m";
        } else if (num >= 10000) {
            num = Math.floor(num / 1000 * xs) / xs;
            return num + "k";
        } else {
            return (Math.floor(num * xs) / xs) + "";
        }
    }

    // 保留小数点后几位
    static holdNumberPoint(num: number, ratio: number) {
        return Math.floor(num * ratio) / ratio;
    }

    // static stringToWord2(num: number): number[] {
    //     let nums = [0,1];
    //     num = Math.floor(num);
    //     if (num > 10000000000) {
    //         num = Math.floor(num / 1000000000);
    //         nums[1] = 4;
    //     } else if (num > 10000000) {
    //         num = Math.floor(num / 1000000);
    //         nums[1] = 3;
    //     } else if (num > 10000) {
    //         num = Math.floor(num / 1000);
    //         nums[1] = 2;
    //     } else {
    //         nums[1] = 1;
    //     }

    //     nums[0] = num;
    //     return nums;
    // }

    static stringToInt(str: string, defaultValue?: number) {
        if (str == null || str == "") {
            if (defaultValue != null)
                return defaultValue;
            else
                return 0;
        } else {
            return parseInt(str);
        }
    }

    static stringToFloat(str: string, defaultValue?: number) {
        if (str == null || str == "") {
            if (defaultValue != null)
                return defaultValue;
            else
                return 0;
        } else {
            return parseFloat((str + "").replace(" ", ""));
        }
    }

    /**
     * 时间秒格式化
     * @param second
     */
    static secondToStringFormat(second: number): string {
        let house = Math.floor(second / 3600);
        let min = Math.floor((second - house * 3600) / 60);
        let s = Math.floor(second % 60);

        let resultStr = "";
        if (house != 0)
            if (house < 10)
                resultStr += "0" + house + ":";
            else
                resultStr += house + ":";

        if (min != 0) {
            if (min < 10)
                resultStr += "0" + min + ":";
            else
                resultStr += min + ":";
        } else {
            resultStr += "00" + ":";
        }

        if (s != 0) {
            if (s < 10)
                resultStr += "0" + s;
            else
                resultStr += s + "";
        }
        else
            resultStr += "00";

        return resultStr;
    }

    /**
     * 时间秒格式化
     * @param second
     */
    static secondToStringFormatForDay(second: number): string {
        let house = Math.floor(second / 3600);
        let min = Math.floor((second - house * 3600) / 60);
        let s = Math.floor(second % 60);

        let day = Math.floor(house / 24);
        house = house % 24;

        let resultStr = "";
        if (day != 0) {
            resultStr = day + "天";
        }

        if (house != 0)
            if (house < 10)
                resultStr += "0" + house + "小时";
            else
                resultStr += house + "小时";

        if (min != 0) {
            if (min < 10)
                resultStr += "0" + min + "分";
            else
                resultStr += min + "分";
        } else {
            resultStr += "00" + "分";
        }

        if (s != 0) {
            if (s < 10)
                resultStr += "0" + s + "秒";
            else
                resultStr += s + "秒";
        }
        else
            resultStr += "00秒";

        return resultStr;
    }

    static stringIsNull(str: string): boolean {
        if (str == null || str == "")
            return true;
        else
            return false;
    }

    static intToStringByZero(num: number): string {
        if (num >= 10)
            return num + "";
        else
            return "0" + num;
    }

    static intFormate(num: number, count?: number): number {
        if (count == null)
            count = 2;
        if (count == 1) {
            return Math.floor(num * 10) / 10.0;
        } else if (count == 2) {
            return Math.floor(num * 100) / 100.0;
        } else if (count == 3) {
            return Math.floor(num * 1000) / 1000.0;
        } else if (count == 4) {
            return Math.floor(num * 10000) / 10000.0;
        } else {
            return Math.floor(num);
        }
    }

    static floatFormatPercent(num: number): number {
        num = Math.floor(num * 100);
        return num;
    }

    static stringToSubStr(str: string, length?: number) {
        if (length == null)
            length = 8;
        if (str.length > length)
            str = str.substr(0, length) + "...";
        return str;
    }


    static readonly SpChineseSymbol = ["！", "“", "”", "。", "，", "？", "【", "】","（","）","：","%","、"]
    static IsChinese(s) {
        let reg = new RegExp("[\\u4E00-\\u9FFF]+", "g")
        return reg.test(s) || this.SpChineseSymbol.includes(s);
    }

    static GetRichTextStr(str: string, lineCharMax: number) {
        let tempLen = 0;
        let newStr = "";
        let ignoreLenMark = false;
        for (let i = 0; i < str.length; i++) {
            let char = str[i];
            newStr += char;
            if (char == "<" && !ignoreLenMark) {
                ignoreLenMark = true;
            }
            if (!ignoreLenMark) {
                let addLen = this.IsChinese(char) ? 2 : 1;
                if (tempLen + addLen >= lineCharMax && i != str.length - 1) {
                    //换行
                    newStr += "\n"
                    tempLen = 0;
                } else if (char == "\n") {
                    tempLen = 0;
                }
                tempLen += addLen;
            }
            if (char == ">" && ignoreLenMark) {
                ignoreLenMark = false;
            }
        }
        return newStr;
    }

    static GetStringLen(str: string, fontSize: number) {
        let tempLen = 0;
        for (let i = 0; i < str.length; i++) {
            let char = str[i];
            if (this.IsChinese(char)) {
                tempLen += 2;
            } else {
                tempLen += 1;
            }
        }
        return tempLen * fontSize;
    }
    static GetStringCharCount(str: string) {
        let tempLen = 0;
        for (let i = 0; i < str.length; i++) {
            let char = str[i];
            if (this.IsChinese(char)) {
                tempLen += 2;
            } else {
                tempLen += 1;
            }
        }
        return tempLen;
    }
}
