// 游戏类型
export type GameType = 'zzz' | 'reversal';

// ==================== 绝区零（ZZZ）词条类型 ====================

// 绝区零主词条类型（4/5/6号位）
export enum ZZZMainStatType {
  // 通用属性（4/5/6号位都有）
  ATK_PERCENT = 'atk_percent',           // 攻击力百分比
  HP_PERCENT = 'hp_percent',             // 生命值百分比
  DEF_PERCENT = 'def_percent',           // 防御力百分比
  
  // 4号位特有
  CRIT_RATE = 'crit_rate',               // 暴击率
  CRIT_DMG = 'crit_dmg',                 // 暴击伤害
  ANOMALY_MASTERY = 'anomaly_mastery',   // 异常精通
  
  // 5号位特有
  PEN_RATIO = 'pen_ratio',               // 穿透率百分比
  PHYSICAL_DMG = 'physical_dmg',         // 物理伤害加成
  FIRE_DMG = 'fire_dmg',                 // 火属性伤害加成
  ICE_DMG = 'ice_dmg',                   // 冰属性伤害加成
  ELECTRIC_DMG = 'electric_dmg',         // 电属性伤害加成
  ETHER_DMG = 'ether_dmg',               // 以太属性伤害加成
  
  // 6号位特有
  ANOMALY_PROFICIENCY = 'anomaly_proficiency', // 异常掌控
  IMPACT = 'impact',                     // 冲击力
  ENERGY_REGEN = 'energy_regen'          // 能量自动回复百分比
}

// 绝区零副词条类型
export enum ZZZSubStatType {
  HP_FLAT = 'hp_flat',                   // 生命值
  ATK_FLAT = 'atk_flat',                 // 攻击力
  DEF_FLAT = 'def_flat',                 // 防御力
  HP_PERCENT = 'hp_percent',             // 生命值百分比
  ATK_PERCENT = 'atk_percent',           // 攻击力百分比
  DEF_PERCENT = 'def_percent',           // 防御力百分比
  CRIT_RATE = 'crit_rate',               // 暴击率
  CRIT_DMG = 'crit_dmg',                 // 暴击伤害
  PEN_VALUE = 'pen_value',               // 穿透值
  ANOMALY_MASTERY = 'anomaly_mastery'    // 异常精通
}

// ==================== 异环（Reversal）词条类型 ====================

// 异环主词条类型（卡带）
export enum ReversalMainStatType {
  HP_PERCENT = 'hp_percent',             // 生命值百分比
  ATK_PERCENT = 'atk_percent',           // 攻击力百分比
  DEF_PERCENT = 'def_percent',           // 防御力百分比
  CRIT_RATE = 'crit_rate',               // 暴击率
  CRIT_DMG = 'crit_dmg',                 // 暴击伤害
  LIGHT_DMG = 'light_dmg',               // 光属性伤害加成
  SPIRIT_DMG = 'spirit_dmg',             // 灵属性伤害加成
  CURSE_DMG = 'curse_dmg',               // 咒属性伤害加成
  DARK_DMG = 'dark_dmg',                 // 暗属性伤害加成
  SOUL_DMG = 'soul_dmg',                 // 魂属性伤害加成
  PHASE_DMG = 'phase_dmg',               // 相属性伤害加成
  FALL_INTENSITY = 'fall_intensity',     // 倾陷强度
  FUSION_INTENSITY = 'fusion_intensity'  // 环合强度
}

// 异环副词条类型（卡带与驱动块通用）
export enum ReversalSubStatType {
  HP_PERCENT = 'hp_percent',             // 生命值百分比
  ATK_PERCENT = 'atk_percent',           // 攻击力百分比
  DEF_PERCENT = 'def_percent',           // 防御力百分比
  HP_FLAT = 'hp_flat',                   // 生命值
  ATK_FLAT = 'atk_flat',                 // 攻击力
  DEF_FLAT = 'def_flat',                 // 防御力
  CRIT_RATE = 'crit_rate',               // 暴击率
  CRIT_DMG = 'crit_dmg',                 // 暴击伤害
  ALL_DMG = 'all_dmg',                   // 全伤害加成
  FALL_INTENSITY = 'fall_intensity',     // 倾陷强度
  FUSION_INTENSITY = 'fusion_intensity'  // 环合强度
}

// ==================== 词条显示名称映射 ====================

export const ZZZMainStatNames: Record<ZZZMainStatType, string> = {
  [ZZZMainStatType.ATK_PERCENT]: '攻击力%',
  [ZZZMainStatType.HP_PERCENT]: '生命值%',
  [ZZZMainStatType.DEF_PERCENT]: '防御力%',
  [ZZZMainStatType.CRIT_RATE]: '暴击率',
  [ZZZMainStatType.CRIT_DMG]: '暴击伤害',
  [ZZZMainStatType.ANOMALY_MASTERY]: '异常精通',
  [ZZZMainStatType.PEN_RATIO]: '穿透率%',
  [ZZZMainStatType.PHYSICAL_DMG]: '物理伤害加成',
  [ZZZMainStatType.FIRE_DMG]: '火属性伤害加成',
  [ZZZMainStatType.ICE_DMG]: '冰属性伤害加成',
  [ZZZMainStatType.ELECTRIC_DMG]: '电属性伤害加成',
  [ZZZMainStatType.ETHER_DMG]: '以太属性伤害加成',
  [ZZZMainStatType.ANOMALY_PROFICIENCY]: '异常掌控',
  [ZZZMainStatType.IMPACT]: '冲击力',
  [ZZZMainStatType.ENERGY_REGEN]: '能量自动回复%'
};

export const ZZZSubStatNames: Record<ZZZSubStatType, string> = {
  [ZZZSubStatType.HP_FLAT]: '生命值',
  [ZZZSubStatType.ATK_FLAT]: '攻击力',
  [ZZZSubStatType.DEF_FLAT]: '防御力',
  [ZZZSubStatType.HP_PERCENT]: '生命值%',
  [ZZZSubStatType.ATK_PERCENT]: '攻击力%',
  [ZZZSubStatType.DEF_PERCENT]: '防御力%',
  [ZZZSubStatType.CRIT_RATE]: '暴击率',
  [ZZZSubStatType.CRIT_DMG]: '暴击伤害',
  [ZZZSubStatType.PEN_VALUE]: '穿透值',
  [ZZZSubStatType.ANOMALY_MASTERY]: '异常精通'
};

export const ReversalMainStatNames: Record<ReversalMainStatType, string> = {
  [ReversalMainStatType.HP_PERCENT]: '生命值%',
  [ReversalMainStatType.ATK_PERCENT]: '攻击力%',
  [ReversalMainStatType.DEF_PERCENT]: '防御力%',
  [ReversalMainStatType.CRIT_RATE]: '暴击率',
  [ReversalMainStatType.CRIT_DMG]: '暴击伤害',
  [ReversalMainStatType.LIGHT_DMG]: '光属性伤害加成',
  [ReversalMainStatType.SPIRIT_DMG]: '灵属性伤害加成',
  [ReversalMainStatType.CURSE_DMG]: '咒属性伤害加成',
  [ReversalMainStatType.DARK_DMG]: '暗属性伤害加成',
  [ReversalMainStatType.SOUL_DMG]: '魂属性伤害加成',
  [ReversalMainStatType.PHASE_DMG]: '相属性伤害加成',
  [ReversalMainStatType.FALL_INTENSITY]: '倾陷强度',
  [ReversalMainStatType.FUSION_INTENSITY]: '环合强度'
};

export const ReversalSubStatNames: Record<ReversalSubStatType, string> = {
  [ReversalSubStatType.HP_PERCENT]: '生命值%',
  [ReversalSubStatType.ATK_PERCENT]: '攻击力%',
  [ReversalSubStatType.DEF_PERCENT]: '防御力%',
  [ReversalSubStatType.HP_FLAT]: '生命值',
  [ReversalSubStatType.ATK_FLAT]: '攻击力',
  [ReversalSubStatType.DEF_FLAT]: '防御力',
  [ReversalSubStatType.CRIT_RATE]: '暴击率',
  [ReversalSubStatType.CRIT_DMG]: '暴击伤害',
  [ReversalSubStatType.ALL_DMG]: '全伤害加成',
  [ReversalSubStatType.FALL_INTENSITY]: '倾陷强度',
  [ReversalSubStatType.FUSION_INTENSITY]: '环合强度'
};



// ==================== 优先级组结构 ====================

// 优先级组（支持同等优先级）
export interface PriorityGroup<T> {
  priority: number;    // 组优先级（1, 2, 3...）
  stats: T[];         // 组内词条（同等优先级）
}

// ==================== 装备套装类型 ====================

// 装备套装基础接口
export interface EquipmentSet {
  id: string;
  name: string;
  gameType: GameType;
  category?: string;  // 套装分类（如异环的"元素专属"/"通用"）
}

// ==================== 绝区零配置结构 ====================

// 绝区零角色配置
export interface ZZZBuildConfig {
  equipmentSets: string[];                              // 驱动盘套装ID列表（2-3个）
  slot4MainStats: PriorityGroup<ZZZMainStatType>[];    // 4号位主词条优先级组
  slot5MainStats: PriorityGroup<ZZZMainStatType>[];    // 5号位主词条优先级组
  slot6MainStats: PriorityGroup<ZZZMainStatType>[];    // 6号位主词条优先级组
  subStats: PriorityGroup<ZZZSubStatType>[];           // 副词条优先级组
}

// ==================== 异环配置结构 ====================

// 异环角色配置
export interface ReversalBuildConfig {
  cassette: string;                                      // 卡带ID（单选）
  mainStats: PriorityGroup<ReversalMainStatType>[];     // 空幕主词条优先级组
  subStats: PriorityGroup<ReversalSubStatType>[];       // 空幕副词条优先级组
}

// ==================== 统一角色配置接口 ====================

// 角色养成配置（联合类型）
export interface CharacterBuild {
  id: string;
  gameType: GameType;
  characterName: string;
  config: ZZZBuildConfig | ReversalBuildConfig;  // 根据游戏类型使用不同配置
  createdAt: number;
  updatedAt: number;
}

// ==================== 旧版兼容接口（数据迁移用）====================

// 旧版角色配置（仅用于数据迁移，不再导出旧枚举）
export interface LegacyCharacterBuild {
  id: string;
  gameType: GameType;
  characterName: string;
  setName: string;
  equipmentSet?: EquipmentSet;
  mainStats: string[];  // 旧的主词条类型（已废弃，仅用于迁移）
  subStats: string[];   // 旧的副词条类型（已废弃，仅用于迁移）
  createdAt: number;
  updatedAt: number;
}

// ==================== 应用配置存储 ====================

// 配置存储结构
export interface AppConfig {
  characters: CharacterBuild[];
}

// ==================== 绝区零部位词条池 ====================

// 4号位可用主词条
export const ZZZ_SLOT4_STATS: ZZZMainStatType[] = [
  ZZZMainStatType.ATK_PERCENT,
  ZZZMainStatType.HP_PERCENT,
  ZZZMainStatType.DEF_PERCENT,
  ZZZMainStatType.CRIT_RATE,
  ZZZMainStatType.CRIT_DMG,
  ZZZMainStatType.ANOMALY_MASTERY
];

// 5号位可用主词条
export const ZZZ_SLOT5_STATS: ZZZMainStatType[] = [
  ZZZMainStatType.ATK_PERCENT,
  ZZZMainStatType.HP_PERCENT,
  ZZZMainStatType.DEF_PERCENT,
  ZZZMainStatType.PEN_RATIO,
  ZZZMainStatType.PHYSICAL_DMG,
  ZZZMainStatType.FIRE_DMG,
  ZZZMainStatType.ICE_DMG,
  ZZZMainStatType.ELECTRIC_DMG,
  ZZZMainStatType.ETHER_DMG
];

// 6号位可用主词条
export const ZZZ_SLOT6_STATS: ZZZMainStatType[] = [
  ZZZMainStatType.ATK_PERCENT,
  ZZZMainStatType.HP_PERCENT,
  ZZZMainStatType.DEF_PERCENT,
  ZZZMainStatType.ANOMALY_PROFICIENCY,
  ZZZMainStatType.IMPACT,
  ZZZMainStatType.ENERGY_REGEN
];

// ==================== 类型守卫函数 ====================

// 判断是否为 ZZZ 配置
export function isZZZBuild(build: CharacterBuild): build is CharacterBuild & { config: ZZZBuildConfig } {
  return build.gameType === 'zzz';
}

// 判断是否为异环配置
export function isReversalBuild(build: CharacterBuild): build is CharacterBuild & { config: ReversalBuildConfig } {
  return build.gameType === 'reversal';
}

// 判断是否为旧版配置
export function isLegacyBuild(data: any): data is LegacyCharacterBuild {
  return data && typeof data === 'object' && 'setName' in data && Array.isArray(data.mainStats);
}