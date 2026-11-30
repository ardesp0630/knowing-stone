export const SOURCE_URL = 'https://makerworld.com.cn/zh/models/3154058-jiang-jie-shi-yao-chi-kou-zhuo-mian-bai-jian-gua-j#profileId-3717645'
export type VersionId = 'desktop' | 'pendant'
export const versions: Record<VersionId, { name: string; english: string; description: string; image: string; note: string; modelUrl: string }> = {
  desktop: {
    name: '桌面版', english: 'DESKTOP EDITION',
    description: '把一点不必言说的趣味，留在桌面。原作者介绍的无挂孔标准版，为桌面而生。配图由原作真实模型直接渲染。',
    image: 'images/clean-desktop.png', note: '无挂孔标准版 · 原作模型渲染', modelUrl: 'models/desktop.glb',
  },
  pendant: {
    name: '挂件版', english: 'PENDANT EDITION',
    description: '换一种方式，随身带点个性。带孔与挂孔结构，让这块特别的石头走出桌面。',
    image: 'images/clean-pendant.png', note: '带孔结构 · 随身挂件', modelUrl: 'models/pendant.glb',
  },
}
export const images = {
  hero: 'images/clean-desktop.png',
  texture: 'images/clean-detail.png',
  detail: 'images/clean-detail.png',
  scene: 'images/clean-pendant.png',
}
