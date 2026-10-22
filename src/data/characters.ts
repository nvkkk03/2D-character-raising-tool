// 绝区零角色列表
export const ZZZ_CHARACTERS: string[] = [
  '妮可',
  '莱卡恩',
  '丽娜',
  '珂蕾妲',
  '派派',
  '露西',
  '11号',
  '南宫羽',
  '千夏',
  '仪玄',
  '潘引壶',
  '叶瞬光',
  '卢西娅',
  '蕾米埃尔',
  '诺姆',
  '维琳娜',
  '佩洛伊斯',
  '照',
  '琉音',
  '艾莲',
  '爱丽丝',
  '爱芮',
  '安比',
  '安东',
  '奥菲丝&「鬼火」',
  '柏妮思',
  '扳机',
  '般岳',
  '本',
  '比利',
  '波可娜',
  '苍角',
  '格莉丝',
  '简',
  '橘福福',
  '凯撒',
  '可琳',
  '克拉雷',
  '莱特',
  '铃',
  '零号·安比',
  '柳',
  '罗克西',
  '猫又',
  '普罗米亚',
  '青衣',
  '赛斯',
  '薇薇安',
  '希格莉德',
  '希希芙',
  '席德',
  '星光比利',
  '星见雅',
  '耀嘉音',
  '伊德海莉',
  '伊芙琳',
  '悠真',
  '柚叶',
  '雨果',
  '哲',
  '真斗',
  '朱鸢'
];

// 异环角色列表（与 assets-cdn/reversal/characters 立绘库保持一致；新加角色插到最上面）
export const REVERSAL_CHARACTERS: string[] = [
  '哈尼娅',
  '埃德嘉',
  '海月',
  '翳',
  '阿德勒',
  '卡厄斯',
  '小吱',
  '法帝娅',
  '黑羽',
  '明音凛',
  '零(女)',
  '娜娜莉',
  '薄荷',
  '早雾',
  '安魂曲',
  '白藏',
  '哈索尔',
  '浔',
  '真红',
  '残虹',
  '灵可',
  '九原',
  '伊洛伊',
  '达芙蒂尔'
];

// 根据游戏类型获取角色列表
export const getCharactersByGame = (gameType: 'zzz' | 'reversal'): string[] => {
  return gameType === 'zzz' ? ZZZ_CHARACTERS : REVERSAL_CHARACTERS;
};

// 关键字过滤角色
export const filterCharacters = (characters: string[], keyword: string): string[] => {
  if (!keyword.trim()) return characters;
  return characters.filter((char) => char.includes(keyword.trim()));
};
