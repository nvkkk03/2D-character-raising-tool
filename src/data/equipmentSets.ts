import type { EquipmentSet, GameType } from '@/types';

// ==================== 绝区零驱动盘套装（24个）====================

export const ZZZ_EQUIPMENT_SETS: EquipmentSet[] = [
  // 其他系列（新）
  { id: 'zzz_thorn_rose', name: '荆棘玫瑰', gameType: 'zzz' },
  { id: 'zzz_prophecy_oath', name: '谶羽之誓', gameType: 'zzz' },
  { id: 'zzz_dawn_chronicle', name: '拂晓行纪', gameType: 'zzz' },
  { id: 'zzz_howling_salon', name: '呼啸沙龙', gameType: 'zzz' },
  { id: 'zzz_aurora_aria', name: '流光咏叹', gameType: 'zzz' },
  { id: 'zzz_ocean_ballad', name: '沧浪行歌', gameType: 'zzz' },
  { id: 'zzz_moonlight_ballad', name: '月光骑士颂', gameType: 'zzz' },
  { id: 'zzz_dawn_blossom', name: '拂晓生花', gameType: 'zzz' },
  { id: 'zzz_shadow_companion', name: '如影相随', gameType: 'zzz' },

  // 歌曲系列
  { id: 'zzz_phaethon_song', name: '法厄同之歌', gameType: 'zzz' },
  { id: 'zzz_serene_song', name: '静听嘉音', gameType: 'zzz' },
  { id: 'zzz_branch_song', name: '折枝剑歌', gameType: 'zzz' },

  // 朋克/电音系列
  { id: 'zzz_shatter_disco', name: '震星迪斯科', gameType: 'zzz' },
  { id: 'zzz_soul_rock', name: '灵魂摇滚', gameType: 'zzz' },
  { id: 'zzz_freedom_blues', name: '自由蓝调', gameType: 'zzz' },
  { id: 'zzz_swing_jazz', name: '摇摆爵士', gameType: 'zzz' },
  { id: 'zzz_pufferfish', name: '河豚电音', gameType: 'zzz' },
  { id: 'zzz_woodpecker', name: '啄木鸟电音', gameType: 'zzz' },
  { id: 'zzz_hormone_punk', name: '激素朋克', gameType: 'zzz' },

  // 重金属系列（老）
  { id: 'zzz_fang_metal', name: '獠牙重金属', gameType: 'zzz' },
  { id: 'zzz_chaos_metal', name: '混沌重金属', gameType: 'zzz' },
  { id: 'zzz_thunder_metal', name: '雷暴重金属', gameType: 'zzz' },
  { id: 'zzz_polar_metal', name: '极地重金属', gameType: 'zzz' },
  { id: 'zzz_inferno_metal', name: '炎狱重金属', gameType: 'zzz' },

  // 其他系列（补充）
  { id: 'zzz_mountain_king', name: '山大王', gameType: 'zzz' },
  { id: 'zzz_immovable_self', name: '云岿如我', gameType: 'zzz' },
  { id: 'zzz_snow_rabbit_wonderland', name: '雪兔梦游仙境', gameType: 'zzz' },
  { id: 'zzz_prisoners_notes', name: '囚徒手记', gameType: 'zzz' }
];

// ==================== 异环卡带套装（12个）====================

// 元素专属卡带（6种）
export const REVERSAL_ELEMENT_CASSETTES: EquipmentSet[] = [
  { id: 'rev_lost_radiance', name: '失落光芒 (Lost Radiance)', gameType: 'reversal', category: 'element' },
  { id: 'rev_crimson_twin', name: '真红：双生蝶 (Crimson: Twin Butterflies)', gameType: 'reversal', category: 'element' },
  { id: 'rev_fireflies_forest', name: '森林萤火之心 (Fireflies and the Forest)', gameType: 'reversal', category: 'element' },
  { id: 'rev_diabolos', name: '迪亚波罗斯 (Diabolos)', gameType: 'reversal', category: 'element' },
  { id: 'rev_skyrending_fang', name: '裂空之牙 (Skyrending Fang)', gameType: 'reversal', category: 'element' },
  { id: 'rev_devil_blood', name: '恶魔之血：诅咒 (Devil\'s Blood: Curse)', gameType: 'reversal', category: 'element' }
];

// 通用卡带（6种）
export const REVERSAL_UNIVERSAL_CASSETTES: EquipmentSet[] = [
  { id: 'rev_kingdom_guard', name: '守卫王国 (Kingdom\'s Guard)', gameType: 'reversal', category: 'universal' },
  { id: 'rev_quiet_manor', name: '静谧山庄 (Quiet Manor)', gameType: 'reversal', category: 'universal' },
  { id: 'rev_speedy_hedgehog', name: '音速蓝刺猬 (Speedy Hedgehog)', gameType: 'reversal', category: 'universal' },
  { id: 'rev_street_boxer', name: '街头拳王 (Street Boxer)', gameType: 'reversal', category: 'universal' },
  { id: 'rev_tiny_big', name: '小小大冒险 (Tiny Big Adventure)', gameType: 'reversal', category: 'universal' },
  { id: 'rev_shadow_creed', name: '影之信条 (Shadow Creed)', gameType: 'reversal', category: 'universal' }
];

// 异环所有卡带
export const REVERSAL_EQUIPMENT_SETS: EquipmentSet[] = [
  ...REVERSAL_ELEMENT_CASSETTES,
  ...REVERSAL_UNIVERSAL_CASSETTES
];

// ==================== 辅助函数 ====================

export const getEquipmentSets = (gameType: GameType): EquipmentSet[] => {
  return gameType === 'zzz' ? ZZZ_EQUIPMENT_SETS : REVERSAL_EQUIPMENT_SETS;
};

export const getEquipmentSetById = (id: string): EquipmentSet | undefined => {
  return [...ZZZ_EQUIPMENT_SETS, ...REVERSAL_EQUIPMENT_SETS].find((set) => set.id === id);
};

export const getEquipmentSetsByIds = (ids: string[]): EquipmentSet[] => {
  return ids
    .map((id) => getEquipmentSetById(id))
    .filter((set): set is EquipmentSet => set !== undefined);
};
