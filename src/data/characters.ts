// 绝区零角色列表
export const ZZZ_CHARACTERS = [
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
  '琉音'
];

// 异环角色列表
export const REVERSAL_CHARACTERS = [
  '零',
  '娜娜莉',
  '薄荷',
  '早雾',
  '阿德勒',
  '安魂曲',
  '法帝娅',
  '翳',
  '白藏',
  '哈索尔',
  '浔',
  '真红',
  '哈尼娅·克雷斯维尔',
  '海月',
  '残虹',
  '奥涅伊洛伊',
  '灵可',
  '黑羽',
  '明音凛',
  '埃德嘉',
  '白夜',
  '朱莉·冯·克里格',
  '妮夏'
];

// 根据游戏类型获取角色列表
export const getCharactersByGame = (gameType: 'zzz' | 'reversal'): string[] => {
  return gameType === 'zzz' ? ZZZ_CHARACTERS : REVERSAL_CHARACTERS;
};

// 单字过滤角色
export const filterCharacters = (characters: string[], keyword: string): string[] => {
  if (!keyword.trim()) return characters;
  return characters.filter(char => char.includes(keyword.trim()));
};

// 获取角色立绘路径（根据游戏类型）
export const getCharacterImagePath = (characterName: string, gameType?: 'zzz' | 'reversal'): string => {
  // 根据游戏类型返回不同文件夹的路径
  const folder = gameType === 'reversal' ? 'yihuan_Character_Pic' : 'ZZZ_Character_Pic';
  return `/${folder}/${characterName}.png`;
};

// 检查立绘是否存在的辅助函数
export const checkImageExists = (imagePath: string): Promise<boolean> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = imagePath;
  });
};