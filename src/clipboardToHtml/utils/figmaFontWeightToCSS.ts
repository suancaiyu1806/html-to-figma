/**
 * 将 Figma 字体样式转换为 CSS font-weight
 */
export function figmaFontWeightToCSS(style: string): string {
  const styleMap: Record<string, string> = {
    Thin: '100',
    'Extra Light': '200',
    ExtraLight: '200',
    Light: '300',
    Regular: '400',
    Normal: '400',
    Medium: '500',
    'Semi Bold': '600',
    SemiBold: '600',
    Bold: '700',
    'Extra Bold': '800',
    ExtraBold: '800',
    Black: '900',
  }

  return styleMap[style] || '400'
}



