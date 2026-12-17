export interface ColorOption {
  id: string;
  label: string;
  accent: string;
  soft: string;
  border: string;
  text: string;
}

export const COLOR_PALETTE: ColorOption[] = [
  {
    id: 'sage',
    label: 'Verde Sálvia',
    accent: '#4F725E',
    soft: '#EBF2EE',
    border: '#C5D7CC',
    text: '#3C5949',
  },
  {
    id: 'terracotta',
    label: 'Terracota',
    accent: '#B87D4B',
    soft: '#FBF5EF',
    border: '#EBD8C5',
    text: '#935F34',
  },
  {
    id: 'sky',
    label: 'Azul Sereno',
    accent: '#4E7B96',
    soft: '#EDF4F8',
    border: '#C7DCE8',
    text: '#3A6078',
  },
  {
    id: 'lavender',
    label: 'Lavanda Suave',
    accent: '#7C6E9E',
    soft: '#F3F1F9',
    border: '#D7D0E9',
    text: '#5E517D',
  },
  {
    id: 'rose',
    label: 'Rosa Queimado',
    accent: '#B56E78',
    soft: '#FAF0F2',
    border: '#E8CDD2',
    text: '#8F4F59',
  },
  {
    id: 'mustard',
    label: 'Mostarda Suave',
    accent: '#B5943B',
    soft: '#FAF6EA',
    border: '#E8DCBA',
    text: '#8A6E24',
  },
  {
    id: 'slate',
    label: 'Cinza Ardósia',
    accent: '#5E6B78',
    soft: '#F0F2F5',
    border: '#D1D8DF',
    text: '#45515C',
  },
  {
    id: 'eucalyptus',
    label: 'Verde Eucalipto',
    accent: '#4A827A',
    soft: '#EAF4F2',
    border: '#C0DDD8',
    text: '#36635D',
  },
];

const COLOR_MAP = new Map<string, ColorOption>(
  COLOR_PALETTE.map((option) => [option.id, option])
);

const DEFAULT_COLOR = COLOR_PALETTE[0];

export function getColorTheme(colorKey?: string): ColorOption {
  if (!colorKey) return DEFAULT_COLOR;
  const preset = COLOR_MAP.get(colorKey);
  if (preset) return preset;

  // Suporte opcional para cores hexadecimais customizadas (#RRGGBB)
  if (/^#[0-9a-fA-F]{6}$/.test(colorKey)) {
    return {
      id: colorKey,
      label: 'Personalizada',
      accent: colorKey,
      soft: `${colorKey}18`,
      border: `${colorKey}4D`,
      text: colorKey,
    };
  }

  return DEFAULT_COLOR;
}
