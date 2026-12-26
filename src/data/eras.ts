import type { CivTag, EraDef, EraId, RegimeTag } from '../engine/types';

export const ERAS: EraDef[] = [
  {
    id: 1,
    name: '石器時代',
    shortName: '石器',
    techThreshold: 0,
    popCap: 5,
    baseLifespan: 48,
    yearFlavor: '蠻荒紀元',
    buildingTheme: '茅草屋與巨木營火',
    accentColor: '#8f6b43',
  },
  {
    id: 2,
    name: '青銅古典',
    shortName: '古典',
    techThreshold: 60,
    popCap: 7,
    baseLifespan: 58,
    yearFlavor: '禮樂紀元',
    buildingTheme: '夯土宮殿與列柱神廟',
    accentColor: '#b07d3c',
  },
  {
    id: 3,
    name: '中古封建',
    shortName: '中古',
    techThreshold: 160,
    popCap: 8,
    baseLifespan: 68,
    yearFlavor: '盛世紀元',
    buildingTheme: '飛簷閣樓與石造城堡',
    accentColor: '#9e3a2b',
  },
  {
    id: 4,
    name: '工業啟蒙',
    shortName: '工業',
    techThreshold: 300,
    popCap: 10,
    baseLifespan: 78,
    yearFlavor: '蒸汽紀元',
    buildingTheme: '紅磚工廠與議會鐘塔',
    accentColor: '#6d5d4e',
  },
  {
    id: 5,
    name: '現代星際',
    shortName: '星際',
    techThreshold: 480,
    popCap: 12,
    baseLifespan: 90,
    yearFlavor: '星穹紀元',
    buildingTheme: '玻璃摩天樓與火箭發射台',
    accentColor: '#365878',
  },
];

export function getEraDef(id: EraId): EraDef {
  return ERAS[id - 1];
}

export const REGIME_LABELS: Record<RegimeTag, string> = {
  tribal: '部落制',
  monarchy: '君主專制',
  feudal: '藩鎮割據',
  divided: '國家分裂',
  republic: '共和體制',
  merchant_league: '商業聯邦',
  anarchy_commune: '無君公社',
  technocracy: '科技烏托邦',
};

export const CIV_TAG_LABELS: Record<CivTag, string> = {
  martial: '尚武',
  enlightened: '啟蒙',
  decadent: '奢靡',
  superstitious: '迷信',
  visionary: '狂想',
  poetic: '詩意',
};

export const RANDOM_CITY_NAMES: string[] = [
  '長安新鎮',
  '新羅馬村',
  '火星長安',
  '紙上巴比倫',
  '塞納河畔亭',
  '鹹陽小島',
  '蒸汽汴京',
  '亞歷山大港',
  '歪史大都會',
  '桃花源特區',
];
