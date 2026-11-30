export const SOURCE_URL = 'https://makerworld.com.cn/zh/models/3154058-jiang-jie-shi-yao-chi-kou-zhuo-mian-bai-jian-gua-j#profileId-3717645'

export type VersionId = 'desktop' | 'pendant'
export type ColorId = 'stone' | 'ash' | 'sand' | 'moss' | 'graphite'

export interface ProductColor {
  id: ColorId
  name: string
  english: string
  /** Printed filament colour. The same value tints the live 3D model. */
  hex: string
}

// These are filament colours for the print itself, not an official SKU list.
// The original author suggests matte grey or stone tones; every render uses the same geometry.
export const colors: ProductColor[] = [
  { id: 'stone', name: '石灰白', english: 'LIMESTONE', hex: '#E8E5DF' },
  { id: 'ash', name: '岩石灰', english: 'ASH GREY', hex: '#A9ABAE' },
  { id: 'sand', name: '沙岩米', english: 'SANDSTONE', hex: '#D8C6A6' },
  { id: 'moss', name: '苔原绿', english: 'MOSS GREEN', hex: '#7B8570' },
  { id: 'graphite', name: '石墨黑', english: 'GRAPHITE', hex: '#35373B' },
]

export const versions: Record<VersionId, { name: string; english: string; description: string; note: string; modelUrl: string }> = {
  desktop: {
    name: '桌面版', english: 'DESKTOP EDITION',
    description: '把一点不必言说的趣味，留在桌面。原作者介绍的无挂孔标准版，为桌面而生。配图由原作真实模型直接渲染。',
    note: '无挂孔标准版 · 原作模型渲染', modelUrl: 'models/desktop.glb',
  },
  pendant: {
    name: '挂件版', english: 'PENDANT EDITION',
    description: '换一种方式，随身带点个性。带孔与挂孔结构，让这块特别的石头走出桌面。',
    note: '带孔结构 · 随身挂件', modelUrl: 'models/pendant.glb',
  },
}

export const paletteImage = (version: VersionId, color: ColorId) => `images/palette/${version}-${color}.webp`
export const paletteDetail = (color: ColorId) => `images/palette/pendant-detail-${color}.webp`