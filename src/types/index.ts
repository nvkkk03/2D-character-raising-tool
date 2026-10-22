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

// 异环副词条类型（卡带与驱动块通用，同时也是毕业面板的属性池；顺序 = 通用配置优先）
export enum ReversalSubStatType {
  CRIT_RATE = 'crit_rate',               // 暴击率
  CRIT_DMG = 'crit_dmg',                 // 暴击伤害
  ALL_DMG = 'all_dmg',                   // 全伤害加成（通用伤害增强）
  ATK_PERCENT = 'atk_percent',           // 攻击力百分比（大攻击）
  ATK_FLAT = 'atk_flat',                 // 攻击力（小攻击）
  FUSION_INTENSITY = 'fusion_intensity', // 环合强度
  HP_FLAT = 'hp_flat',                   // 生命值
  DEF_FLAT = 'def_flat',                 // 防御力
  HP_PERCENT = 'hp_percent',             // 生命值百分比
  DEF_PERCENT = 'def_percent',           // 防御力百分比
  FALL_INTENSITY = 'fall_intensity'      // 倾陷强度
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
  [ReversalSubStatType.CRIT_RATE]: '暴击率',
  [ReversalSubStatType.CRIT_DMG]: '暴击伤害',
  [ReversalSubStatType.ALL_DMG]: '通用伤害增强',
  [ReversalSubStatType.ATK_PERCENT]: '大攻击',
  [ReversalSubStatType.ATK_FLAT]: '小攻击',
  [ReversalSubStatType.FUSION_INTENSITY]: '环合强度',
  [ReversalSubStatType.HP_FLAT]: '生命值',
  [ReversalSubStatType.DEF_FLAT]: '防御力',
  [ReversalSubStatType.HP_PERCENT]: '生命值%',
  [ReversalSubStatType.DEF_PERCENT]: '防御力%',
  [ReversalSubStatType.FALL_INTENSITY]: '倾陷强度'
};

// ==================== 优先级组结构 ====================

// 优先级组（支持同等优先级）
export interface PriorityGroup<T> {
  priority: number;    // 组优先级（1, 2, 3...）
  stats: T[];          // 组内词条（同等优先级）
}

// ==================== 装备套装类型 ====================

// 装备套装基础接口
export interface EquipmentSet {
  id: string;
  name: string;
  gameType: GameType;
  category?: string;  // 套装分类（如异环的"元素专属"/"通用"）
  element?: string;   // 属性（异环元素专属卡带：暗/光/咒/灵/魂/相）
}

// ==================== 绝区零技能类型 ====================

// 技能养成类型（对应技能图标：普通攻击/闪避/支援技/特殊技/连携技）
export enum ZZZSkillType {
  BASIC = 'basic',        // 普通攻击
  DODGE = 'dodge',        // 闪避
  SUPPORT = 'support',    // 支援技
  SPECIAL = 'special',    // 特殊技
  CHAIN = 'chain'         // 终结技
}

export const ZZZSkillNames: Record<ZZZSkillType, string> = {
  [ZZZSkillType.BASIC]: '普通攻击',
  [ZZZSkillType.DODGE]: '闪避',
  [ZZZSkillType.SUPPORT]: '支援技',
  [ZZZSkillType.SPECIAL]: '特殊技',
  [ZZZSkillType.CHAIN]: '终结技'
};

// ==================== 绝区零毕业面板属性 ====================

// 毕业面板可选属性（卡片翻转背面展示，数值为自由文本，如 3200 / 24.5%）
export enum ZZZPanelStatType {
  CRIT_RATE = 'critRate',               // 暴击率
  CRIT_DMG = 'critDmg',                 // 暴击伤害
  ATK = 'atk',                          // 攻击力
  IMPACT = 'impact',                    // 冲击力
  PEN_RATIO = 'penRatio',               // 穿透率
  PEN_VALUE = 'penValue',               // 穿透值
  ANOMALY_CONTROL = 'anomalyControl',   // 异常掌控
  ANOMALY_MASTERY = 'anomalyMastery',   // 异常精通
  ENERGY_REGEN = 'energyRegen',         // 能量自动回复
  HP = 'hp',                            // 生命值
  DEF = 'def'                           // 防御力
}

export const ZZZPanelStatNames: Record<ZZZPanelStatType, string> = {
  [ZZZPanelStatType.CRIT_RATE]: '暴击率',
  [ZZZPanelStatType.CRIT_DMG]: '暴击伤害',
  [ZZZPanelStatType.ATK]: '攻击力',
  [ZZZPanelStatType.IMPACT]: '冲击力',
  [ZZZPanelStatType.PEN_RATIO]: '穿透率',
  [ZZZPanelStatType.PEN_VALUE]: '穿透值',
  [ZZZPanelStatType.ANOMALY_CONTROL]: '异常掌控',
  [ZZZPanelStatType.ANOMALY_MASTERY]: '异常精通',
  [ZZZPanelStatType.ENERGY_REGEN]: '能量自动回复',
  [ZZZPanelStatType.HP]: '生命值',
  [ZZZPanelStatType.DEF]: '防御力'
};

// ==================== 绝区零配置结构 ====================

// 绝区零角色配置
export interface ZZZBuildConfig {
  equipmentSets: string[];                              // 驱动盘套装ID列表（2-3个）
  slot4MainStats: PriorityGroup<ZZZMainStatType>[];     // 4号位主词条优先级组
  slot5MainStats: PriorityGroup<ZZZMainStatType>[];     // 5号位主词条优先级组
  slot6MainStats: PriorityGroup<ZZZMainStatType>[];     // 6号位主词条优先级组
  subStats: PriorityGroup<ZZZSubStatType>[];            // 副词条优先级组
  skillTargets?: Partial<Record<ZZZSkillType, number>>; // 技能养成等级目标（可选，1-16级）
  panelStats?: Partial<Record<ZZZPanelStatType, string>>; // 毕业面板数值（可选，卡片背面展示）
}

// ==================== 异环技能类型 ====================

// 异环技能养成类型（等级目标 1-10，可选）
export enum ReversalSkillType {
  BASIC = 'basic',        // 普通攻击
  TRACK = 'track',        // 变轨技能
  ULTIMATE = 'ultimate',  // 极轨终结
  ASSIST = 'assist'       // 援护技
}

export const ReversalSkillNames: Record<ReversalSkillType, string> = {
  [ReversalSkillType.BASIC]: '普通攻击',
  [ReversalSkillType.TRACK]: '变轨技能',
  [ReversalSkillType.ULTIMATE]: '极轨终结',
  [ReversalSkillType.ASSIST]: '援护技'
};

// ==================== 异环毕业面板属性 ====================

// 异环毕业面板属性池 = 空幕副词条全量（复用 ReversalSubStatType，名称/顺序自动跟随副词条定义）
// 数值为自由文本，如 22220 / 73.00%

// 旧版毕业面板键名（hp/atk/def/critRate/critDmg/allDmg）→ 副词条键名
const LEGACY_REVERSAL_PANEL_KEYS: Record<string, ReversalSubStatType> = {
  hp: ReversalSubStatType.HP_FLAT,
  atk: ReversalSubStatType.ATK_FLAT,
  def: ReversalSubStatType.DEF_FLAT,
  critRate: ReversalSubStatType.CRIT_RATE,
  critDmg: ReversalSubStatType.CRIT_DMG,
  allDmg: ReversalSubStatType.ALL_DMG
};

// 旧数据迁移：把旧键名映射为副词条键名，丢弃无法识别的键
// 返回 changed 标识本次是否发生迁移（用于决定是否回写持久化）
export const normalizeReversalPanelStats = (
  raw?: Partial<Record<string, string>> | null
): { stats: Partial<Record<ReversalSubStatType, string>>; changed: boolean } => {
  const stats: Partial<Record<ReversalSubStatType, string>> = {};
  let changed = false;
  if (raw) {
    const validKeys = Object.values(ReversalSubStatType) as string[];
    Object.keys(raw).forEach((key) => {
      const value = raw[key];
      if (typeof value !== 'string') {
        changed = true;
        return;
      }
      const legacy = LEGACY_REVERSAL_PANEL_KEYS[key];
      if (legacy) {
        stats[legacy] = value;
        changed = true;
        return;
      }
      if (validKeys.includes(key)) {
        stats[key as ReversalSubStatType] = value;
      } else {
        changed = true; // 无法识别的键丢弃
      }
    });
  }
  return { stats, changed };
};

// ==================== 异环配置结构 ====================

// 异环角色配置
export interface ReversalBuildConfig {
  cassette: string;                                     // 卡带ID（单选）
  mainStats: PriorityGroup<ReversalMainStatType>[];     // 空幕主词条优先级组
  subStats: PriorityGroup<ReversalSubStatType>[];       // 空幕副词条优先级组
  skillTargets?: Partial<Record<ReversalSkillType, number>>; // 技能养成等级目标（可选，1-10级）
  panelStats?: Partial<Record<ReversalSubStatType, string>>; // 毕业面板数值（可选，属性池=副词条全量）
}

// ==================== 统一角色配置接口 ====================

// 角色养成配置（联合类型）
export interface CharacterBuild {
  id: string;
  gameType: GameType;
  characterName: string;
  config: ZZZBuildConfig | ReversalBuildConfig;  // 根据游戏类型使用不同配置
  portrait?: string;                              // 皮肤立绘标识（如 '皮肤1'），缺省为原皮
  createdAt: number;
  updatedAt: number;
}

// ==================== 词条选项（选择器通用） ====================

export interface StatOption {
  type: string;
  name: string;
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
