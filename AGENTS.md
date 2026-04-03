# AGENTS.md - 项目指南

## 项目概述

**项目名称**: quick_play  
**引擎**: Cocos Creator 2.4.13  
**开发语言**: TypeScript  
**项目类型**: 2D回合制冒险战斗游戏

本项目是一个基于 Cocos Creator 2.4.13 开发的2D冒险战斗游戏 Demo，采用组件化开发方式。游戏包含英雄和怪物角色系统、技能系统、天赋系统、装备系统、对话/剧情系统和天数推进机制。

## 技术架构

### 核心框架
- **游戏引擎**: Cocos Creator 2.4.13 (JavaScript/TypeScript)
- **渲染**: 2D渲染，使用 Spine 骨骼动画
- **设计分辨率**: 960x640，适配高度(fit-height)
- **碰撞系统**: 内置碰撞检测，分组包括 enemy、player_bullet、player

### 项目结构

```
assets/
├── scene/              # 场景文件(.fire)
│   ├── loading.fire    # 加载场景
│   ├── main.fire       # 主界面场景
│   ├── game.fire       # 游戏战斗场景
│   └── equip.fire      # 装备场景
├── scripts/            # TypeScript 脚本
│   ├── info/           # 数据定义类
│   ├── utils/          # 工具类
│   ├── main_interface/ # 主界面相关
│   │   ├── components/ # UI组件
│   │   └── managers/   # 管理器
│   ├── GameMain.ts     # 游戏入口
│   ├── game_scene.ts   # 游戏主场景逻辑
│   ├── main_scene.ts   # 主场景逻辑
│   ├── SkillManager.ts # 技能管理器
│   ├── ConfigData.ts   # 配置数据管理
│   ├── all_game_data.ts# 全局游戏数据
│   ├── PlayerDataManager.ts # 玩家数据管理
│   └── SoundManager.ts # 音效管理
├── resources/          # 游戏资源
│   ├── imgs/           # 图片资源
│   ├── spine/          # Spine骨骼动画
│   ├── prefab/         # 预制体
│   ├── Json/           # 配置表(JSON)
│   └── Sound/          # 音效资源
└── Sound/              # 音效Bundle

settings/               # 项目设置
文档/                   # 项目文档
├── 技术文档/           # 技术相关文档
├── 策划文档/           # 策划文档
├── 配置表/             # 策划配置
└── 需求文档/           # 需求文档
```

## 核心系统

### 1. 数据管理系统
- **PlayerDataManager**: 玩家持久化数据管理(本地存储)
- **all_game_data**: 运行时游戏数据(单例模式)
- **ConfigData**: 配置表数据管理(JSON配置)

### 2. 配置表系统 (assets/resources/Json/)
| 文件名 | 说明 |
|--------|------|
| skill.json | 技能配置 |
| buff.json | Buff效果配置 |
| bullet.json | 子弹/弹道配置 |
| item.json | 道具配置 |
| role.json | 角色配置 |
| talent.json | 天赋等级配置 |
| talent_state.json | 天赋状态配置 |
| talk.json | NPC对话配置 |
| quest.json | 任务/关卡配置 |
| resource.json | 资源/特效配置 |

### 3. 技能系统
- **SkillManager**: 回合制技能管理
- 支持近战/远程技能
- Buff/Debuff 系统
- 技能CD管理
- 怒气系统

### 4. 天赋系统
- 三种天赋类型: 攻击、生命、防御
- 等级进阶系统
- 消耗金币升级

### 5. UI系统
- **MainUIController**: 主界面控制器
- 多Tab导航(冒险/装备/天赋)
- 页面切换动画
- 提示系统

## 代码规范

### 命名规范
- **类名**: PascalCase (如 `SkillManager`, `GameScene`)
- **方法名**: camelCase (如 `loadPlayerData`, `dealSkill`)
- **属性名**: camelCase，私有属性可加下划线前缀
- **常量**: UPPER_SNAKE_CASE

### 单例模式
项目大量使用单例模式管理全局状态:
```typescript
private static _instance: ClassName;
static get Instance(): ClassName {
    if (this._instance == null) {
        this._instance = new ClassName();
    }
    return this._instance;
}
```

### 事件系统
使用 Cocos 内置事件系统:
```typescript
// 发送事件
cc.game.emit("event_name", data);

// 监听事件
cc.game.on("event_name", callback, this);
```

### 常用事件名
- `change_attr`: 属性变化
- `level_up`: 玩家升级
- `shake_screen`: 屏幕震动
- `player_drop_effect`: 玩家掉落特效
- `slot_machine`: 老虎机触发
- `talent_bonus_changed`: 天赋加成变化

## 关键文件说明

### 场景入口
| 文件 | 说明 |
|------|------|
| loading_scene.ts | 游戏加载场景 |
| main_scene.ts | 主场景入口 |
| game_scene.ts | 战斗场景主逻辑 |
| equip_scene.ts | 装备界面逻辑 |

### 核心管理器
| 文件 | 说明 |
|------|------|
| SkillManager.ts | 技能释放、CD、战斗逻辑 |
| PlayerDataManager.ts | 玩家数据持久化 |
| ConfigData.ts | 配置表加载与查询 |
| SoundManager.ts | 音效和背景音乐管理 |
| all_game_data.ts | 运行时游戏状态 |

### 工具类
| 文件 | 说明 |
|------|------|
| AssetUtils.ts | 资源加载工具(Spine/图片/JSON) |
| MyMathUtills.ts | 数学计算工具 |
| StringUtils.ts | 字符串处理工具 |

## 开发指南

### 添加新技能
1. 在 `assets/resources/Json/skill.json` 中添加技能配置
2. 在 `assets/resources/Json/resource.json` 中添加特效资源配置
3. 如有Buff效果，在 `buff.json` 中配置

### 添加新配置表
1. 在 `assets/resources/Json/` 下创建 JSON 文件
2. 在 `assets/scripts/info/` 下创建对应的数据类
3. 在 `ConfigData.ts` 中添加加载逻辑

### 资源加载规范
使用 AssetUtils 工具类加载资源:
```typescript
// 加载图片
AssetUtils.loadSpriteFrame(node, "imgs/path", callback, context);

// 加载Spine动画
AssetUtils.loadSpine(spineComponent, "spine/path", skinName, callback, context);

// 加载配置
AssetUtils.loadConfigJson("config_name", callback, context);
```

## 构建设置

### 构建配置 (settings/builder.json)
- **包名**: org.cocos2d.demo
- **起始场景**: main.fire
- **屏幕方向**: 横屏 (landscape)
- **JS加密**: 启用 (xxteaKey)
- **MD5缓存**: 启用

### 排除目录
以下目录已加入 .gitignore:
- library/
- temp/
- local/
- build/
- native/
- node_modules/

## 注意事项

1. **版本控制**: 不要提交 library、temp、local、build 目录
2. **资源命名**: 使用英文或拼音命名资源文件
3. **内存管理**: 注意释放不再使用的 Spine 动画资源
4. **数据保存**: 玩家数据变更后需调用 `PlayerDataManager.Instance.save()`
5. **音效管理**: 使用 SoundManager 播放音效，支持 Bundle 加载

## 多语言

项目使用中文作为主要开发语言，包括:
- 代码注释
- 文档
- 游戏内文本
