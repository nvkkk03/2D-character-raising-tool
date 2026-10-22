// ============================================
// 游戏素材 CDN 映射表（由 scripts 自动生成，勿手改）
// 图源：立绘/原皮 + 立绘/皮肤（游戏解包原图，版权归原游戏所有）+ B站游戏 wiki（异环/驱动盘）
// 图床：GitHub + jsDelivr（仓库：nvkkk03/gacha-tool-assets）
// ============================================

export type GameImageMap = Record<string, string>;

// 皮肤立绘映射：角色名 -> { 皮肤标识 -> URL }
export type CharacterSkinMap = Record<string, Record<string, string>>;

// 立绘选项（供选择器使用）
export interface CharacterSkinOption {
  label: string;
  url: string;
}

// CDN 基础路径
export const CDN_BASE = 'https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main';

// 缓存穿透版本号（每次同步素材后自动更新）
export const CDN_VERSION = '20261022014651';

// 绝区零角色立绘（角色名 -> URL）
export const ZZZ_CHARACTER_IMAGES: GameImageMap = {
  "11号": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/11%E5%8F%B7.png",
  "丽娜": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E4%B8%BD%E5%A8%9C.png",
  "仪玄": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E4%BB%AA%E7%8E%84.png",
  "伊德海莉": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E4%BC%8A%E5%BE%B7%E6%B5%B7%E8%8E%89.png",
  "伊芙琳": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E4%BC%8A%E8%8A%99%E7%90%B3.png",
  "佩洛伊斯": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E4%BD%A9%E6%B4%9B%E4%BC%8A%E6%96%AF.png",
  "克拉雷": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E5%85%8B%E6%8B%89%E9%9B%B7.png",
  "凯撒": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E5%87%AF%E6%92%92.png",
  "千夏": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E5%8D%83%E5%A4%8F.png",
  "南宫羽": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E5%8D%97%E5%AE%AB%E7%BE%BD.png",
  "卢西娅": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E5%8D%A2%E8%A5%BF%E5%A8%85.png",
  "可琳": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E5%8F%AF%E7%90%B3.png",
  "叶瞬光": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E5%8F%B6%E7%9E%AC%E5%85%89.png",
  "哲": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E5%93%B2.png",
  "奥菲丝&「鬼火」": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E5%A5%A5%E8%8F%B2%E4%B8%9D%26%E3%80%8C%E9%AC%BC%E7%81%AB%E3%80%8D.png",
  "妮可": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E5%A6%AE%E5%8F%AF.png",
  "安东": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E5%AE%89%E4%B8%9C.png",
  "安比": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E5%AE%89%E6%AF%94.png",
  "希希芙": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E5%B8%8C%E5%B8%8C%E8%8A%99.png",
  "希格莉德": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E5%B8%8C%E6%A0%BC%E8%8E%89%E5%BE%B7.png",
  "席德": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E5%B8%AD%E5%BE%B7.png",
  "悠真": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E6%82%A0%E7%9C%9F.png",
  "扳机": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E6%89%B3%E6%9C%BA.png",
  "星光比利": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E6%98%9F%E5%85%89%E6%AF%94%E5%88%A9.png",
  "星见雅": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E6%98%9F%E8%A7%81%E9%9B%85.png",
  "普罗米亚": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E6%99%AE%E7%BD%97%E7%B1%B3%E4%BA%9A.png",
  "本": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E6%9C%AC.png",
  "朱鸢": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E6%9C%B1%E9%B8%A2.png",
  "柏妮思": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E6%9F%8F%E5%A6%AE%E6%80%9D.png",
  "柚叶": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E6%9F%9A%E5%8F%B6.png",
  "柳": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E6%9F%B3.png",
  "格莉丝": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E6%A0%BC%E8%8E%89%E4%B8%9D.png",
  "橘福福": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E6%A9%98%E7%A6%8F%E7%A6%8F.png",
  "比利": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E6%AF%94%E5%88%A9.png",
  "波可娜": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E6%B3%A2%E5%8F%AF%E5%A8%9C.png",
  "派派": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E6%B4%BE%E6%B4%BE.png",
  "潘引壶": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E6%BD%98%E5%BC%95%E5%A3%B6.png",
  "照": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E7%85%A7.png",
  "爱丽丝": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E7%88%B1%E4%B8%BD%E4%B8%9D.png",
  "爱芮": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E7%88%B1%E8%8A%AE.png",
  "猫又": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E7%8C%AB%E5%8F%88.png",
  "珂蕾妲": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E7%8F%82%E8%95%BE%E5%A6%B2.png",
  "琉音": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E7%90%89%E9%9F%B3.png",
  "真斗": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E7%9C%9F%E6%96%97.png",
  "简": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E7%AE%80.png",
  "维琳娜": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E7%BB%B4%E7%90%B3%E5%A8%9C.png",
  "罗克西": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E7%BD%97%E5%85%8B%E8%A5%BF.png",
  "耀嘉音": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E8%80%80%E5%98%89%E9%9F%B3.png",
  "般岳": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E8%88%AC%E5%B2%B3.png",
  "艾莲": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E8%89%BE%E8%8E%B2.png",
  "苍角": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E8%8B%8D%E8%A7%92.png",
  "莱卡恩": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E8%8E%B1%E5%8D%A1%E6%81%A9.png",
  "莱特": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E8%8E%B1%E7%89%B9.png",
  "蕾米埃尔": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E8%95%BE%E7%B1%B3%E5%9F%83%E5%B0%94.png",
  "薇薇安": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E8%96%87%E8%96%87%E5%AE%89.png",
  "诺姆": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E8%AF%BA%E5%A7%86.png",
  "赛斯": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E8%B5%9B%E6%96%AF.png",
  "铃": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E9%93%83.png",
  "雨果": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E9%9B%A8%E6%9E%9C.png",
  "零号·安比": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E9%9B%B6%E5%8F%B7%C2%B7%E5%AE%89%E6%AF%94.png",
  "露西": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E9%9C%B2%E8%A5%BF.png",
  "青衣": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/characters/%E9%9D%92%E8%A1%A3.png"
};

// 绝区零角色皮肤立绘
export const ZZZ_CHARACTER_SKINS: CharacterSkinMap = {
  "仪玄": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E4%BB%AA%E7%8E%84-%E7%9A%AE%E8%82%A41.png"
  },
  "佩洛伊斯": {
    "变体-F": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E4%BD%A9%E6%B4%9B%E4%BC%8A%E6%96%AF-%E5%8F%98%E4%BD%93-F.png",
    "变体-M": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E4%BD%A9%E6%B4%9B%E4%BC%8A%E6%96%AF-%E5%8F%98%E4%BD%93-M.png"
  },
  "千夏": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E5%8D%83%E5%A4%8F-%E7%9A%AE%E8%82%A41.png",
    "皮肤2": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E5%8D%83%E5%A4%8F-%E7%9A%AE%E8%82%A42.png"
  },
  "南宫羽": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E5%8D%97%E5%AE%AB%E7%BE%BD-%E7%9A%AE%E8%82%A41.png",
    "皮肤2": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E5%8D%97%E5%AE%AB%E7%BE%BD-%E7%9A%AE%E8%82%A42.png"
  },
  "叶瞬光": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E5%8F%B6%E7%9E%AC%E5%85%89-%E7%9A%AE%E8%82%A41.png"
  },
  "哲": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E5%93%B2-%E7%9A%AE%E8%82%A41.png",
    "皮肤2": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E5%93%B2-%E7%9A%AE%E8%82%A42.png",
    "皮肤3": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E5%93%B2-%E7%9A%AE%E8%82%A43.png"
  },
  "妮可": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E5%A6%AE%E5%8F%AF-%E7%9A%AE%E8%82%A41.png"
  },
  "希格莉德": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E5%B8%8C%E6%A0%BC%E8%8E%89%E5%BE%B7-%E7%9A%AE%E8%82%A41.png"
  },
  "星见雅": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E6%98%9F%E8%A7%81%E9%9B%85-%E7%9A%AE%E8%82%A41.png"
  },
  "柚叶": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E6%9F%9A%E5%8F%B6-%E7%9A%AE%E8%82%A41.png"
  },
  "潘引壶": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E6%BD%98%E5%BC%95%E5%A3%B6-%E7%9A%AE%E8%82%A41.png"
  },
  "爱丽丝": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E7%88%B1%E4%B8%BD%E4%B8%9D-%E7%9A%AE%E8%82%A41.png"
  },
  "爱芮": {
    "变体-Form2": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E7%88%B1%E8%8A%AE-%E5%8F%98%E4%BD%93-Form2.png",
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E7%88%B1%E8%8A%AE-%E7%9A%AE%E8%82%A41.png",
    "皮肤2": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E7%88%B1%E8%8A%AE-%E7%9A%AE%E8%82%A42.png"
  },
  "真斗": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E7%9C%9F%E6%96%97-%E7%9A%AE%E8%82%A41.png"
  },
  "简": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E7%AE%80-%E7%9A%AE%E8%82%A41.png"
  },
  "维琳娜": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E7%BB%B4%E7%90%B3%E5%A8%9C-%E7%9A%AE%E8%82%A41.png"
  },
  "耀嘉音": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E8%80%80%E5%98%89%E9%9F%B3-%E7%9A%AE%E8%82%A41.png"
  },
  "艾莲": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E8%89%BE%E8%8E%B2-%E7%9A%AE%E8%82%A41.png"
  },
  "蕾米埃尔": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E8%95%BE%E7%B1%B3%E5%9F%83%E5%B0%94-%E7%9A%AE%E8%82%A41.png",
    "皮肤2": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E8%95%BE%E7%B1%B3%E5%9F%83%E5%B0%94-%E7%9A%AE%E8%82%A42.png",
    "皮肤3": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E8%95%BE%E7%B1%B3%E5%9F%83%E5%B0%94-%E7%9A%AE%E8%82%A43.png"
  },
  "薇薇安": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E8%96%87%E8%96%87%E5%AE%89-%E7%9A%AE%E8%82%A41.png"
  },
  "铃": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E9%93%83-%E7%9A%AE%E8%82%A41.png",
    "皮肤2": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E9%93%83-%E7%9A%AE%E8%82%A42.png",
    "皮肤3": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E9%93%83-%E7%9A%AE%E8%82%A43.png"
  },
  "露西": {
    "皮肤1": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/skins/%E9%9C%B2%E8%A5%BF-%E7%9A%AE%E8%82%A41.png"
  }
};

// 异环角色立绘（角色名 -> URL）
export const REVERSAL_CHARACTER_IMAGES: GameImageMap = {
  "九原": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E4%B9%9D%E5%8E%9F.png",
  "伊洛伊": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E4%BC%8A%E6%B4%9B%E4%BC%8A.png",
  "哈索尔": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E5%93%88%E7%B4%A2%E5%B0%94.png",
  "娜娜莉": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E5%A8%9C%E5%A8%9C%E8%8E%89.png",
  "安魂曲": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E5%AE%89%E9%AD%82%E6%9B%B2.png",
  "早雾": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E6%97%A9%E9%9B%BE.png",
  "明音凛": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E6%98%8E%E9%9F%B3%E5%87%9B.png",
  "残虹": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E6%AE%8B%E8%99%B9.png",
  "浔": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E6%B5%94.png",
  "灵可": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E7%81%B5%E5%8F%AF.png",
  "白藏": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E7%99%BD%E8%97%8F.png",
  "真红": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E7%9C%9F%E7%BA%A2.png",
  "薄荷": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E8%96%84%E8%8D%B7.png",
  "达芙蒂尔": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E8%BE%BE%E8%8A%99%E8%92%82%E5%B0%94.png",
  "零(女)": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E9%9B%B6(%E5%A5%B3).png",
  "黑羽": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E9%BB%91%E7%BE%BD.png",
  "哈尼娅": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E5%93%88%E5%B0%BC%E5%A8%85.png",
  "埃德嘉": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E5%9F%83%E5%BE%B7%E5%98%89.png",
  "海月": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E6%B5%B7%E6%9C%88.png",
  "翳": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E7%BF%B3.png",
  "阿德勒": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E9%98%BF%E5%BE%B7%E5%8B%92.png",
  "卡厄斯": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E5%8D%A1%E5%8E%84%E6%96%AF.png",
  "小吱": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E5%B0%8F%E5%90%B1.png",
  "法帝娅": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/reversal/characters/%E6%B3%95%E5%B8%9D%E5%A8%85.png"
};

// 绝区零驱动盘套装图标（套装ID -> URL）
export const ZZZ_SET_ICONS: GameImageMap = {
  "zzz_inferno_metal": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_inferno_metal.png",
  "zzz_polar_metal": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_polar_metal.png",
  "zzz_thunder_metal": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_thunder_metal.png",
  "zzz_chaos_metal": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_chaos_metal.png",
  "zzz_fang_metal": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_fang_metal.png",
  "zzz_hormone_punk": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_hormone_punk.png",
  "zzz_woodpecker": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_woodpecker.png",
  "zzz_pufferfish": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_pufferfish.png",
  "zzz_swing_jazz": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_swing_jazz.png",
  "zzz_freedom_blues": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_freedom_blues.png",
  "zzz_soul_rock": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_soul_rock.png",
  "zzz_shatter_disco": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_shatter_disco.png",
  "zzz_branch_song": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_branch_song.png",
  "zzz_serene_song": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_serene_song.png",
  "zzz_phaethon_song": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_phaethon_song.png",
  "zzz_shadow_companion": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_shadow_companion.png",
  "zzz_dawn_blossom": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_dawn_blossom.png",
  "zzz_moonlight_ballad": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_moonlight_ballad.png",
  "zzz_ocean_ballad": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_ocean_ballad.png",
  "zzz_aurora_aria": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_aurora_aria.png",
  "zzz_howling_salon": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_howling_salon.png",
  "zzz_dawn_chronicle": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_dawn_chronicle.png",
  "zzz_prophecy_oath": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_prophecy_oath.png",
  "zzz_thorn_rose": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_thorn_rose.png",
  "zzz_mountain_king": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_mountain_king.png",
  "zzz_immovable_self": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_immovable_self.png",
  "zzz_snow_rabbit_wonderland": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_snow_rabbit_wonderland.png",
  "zzz_prisoners_notes": "https://cdn.jsdelivr.net/gh/nvkkk03/gacha-tool-assets@main/zzz/sets/zzz_prisoners_notes.png"
};

// 获取角色默认（原皮）立绘 URL
export const getCharacterImageUrl = (name: string, gameType: 'zzz' | 'reversal'): string | undefined => {
  const map = gameType === 'zzz' ? ZZZ_CHARACTER_IMAGES : REVERSAL_CHARACTER_IMAGES;
  const url = map[name];
  return url ? `${url}?v=${CDN_VERSION}` : undefined;
};

// 获取指定皮肤立绘 URL
export const getCharacterSkinUrl = (name: string, label: string): string | undefined => {
  const url = ZZZ_CHARACTER_SKINS[name]?.[label];
  return url ? `${url}?v=${CDN_VERSION}` : undefined;
};

// 获取角色可用立绘选项（含皮肤；无皮肤返回空数组）
export const getCharacterSkins = (name: string): CharacterSkinOption[] => {
  const skins = ZZZ_CHARACTER_SKINS[name];
  if (!skins) return [];
  return Object.entries(skins).map(([label, url]) => ({ label, url: `${url}?v=${CDN_VERSION}` }));
};

// 获取角色最终展示立绘 URL（未选皮肤或皮肤缺失时回退原皮）
export const getCharacterPortraitUrl = (
  name: string,
  gameType: 'zzz' | 'reversal',
  portrait?: string
): string | undefined => {
  if (gameType === 'zzz' && portrait) {
    const skinUrl = ZZZ_CHARACTER_SKINS[name]?.[portrait];
    if (skinUrl) return `${skinUrl}?v=${CDN_VERSION}`;
  }
  return getCharacterImageUrl(name, gameType);
};

// 获取绝区零驱动盘套装图标 URL
export const getSetIconUrl = (setId: string): string | undefined => {
  const url = ZZZ_SET_ICONS[setId];
  return url ? `${url}?v=${CDN_VERSION}` : undefined;
};
