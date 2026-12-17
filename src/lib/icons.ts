import {
  Armchair,
  Bath,
  BedDouble,
  BedSingle,
  Briefcase,
  ChefHat,
  Droplets,
  Home,
  Lamp,
  ShowerHead,
  Sofa,
  Sparkles,
  Tv,
  Utensils,
  UtensilsCrossed,
  WashingMachine,
  type LucideIcon,
} from 'lucide-react';

export interface EnvironmentIconOption {
  key: string;
  label: string;
  Icon: LucideIcon;
}

export const ENVIRONMENT_ICONS: EnvironmentIconOption[] = [
  { key: 'bed-double', label: 'Quarto Casal', Icon: BedDouble },
  { key: 'bed-single', label: 'Quarto Hóspedes', Icon: BedSingle },
  { key: 'lamp', label: '3º Quarto', Icon: Lamp },
  { key: 'utensils-crossed', label: 'Cozinha', Icon: UtensilsCrossed },
  { key: 'chef-hat', label: 'Chef / Gourmet', Icon: ChefHat },
  { key: 'sofa', label: 'Sala de Estar', Icon: Sofa },
  { key: 'tv', label: 'TV / Mídia', Icon: Tv },
  { key: 'utensils', label: 'Sala de Jantar', Icon: Utensils },
  { key: 'armchair', label: 'Poltrona / Hall', Icon: Armchair },
  { key: 'washing-machine', label: 'Área de Serviço', Icon: WashingMachine },
  { key: 'droplets', label: 'Lavanderia', Icon: Droplets },
  { key: 'bath', label: 'Banheiro', Icon: Bath },
  { key: 'shower-head', label: 'Chuveiro / Suíte', Icon: ShowerHead },
  { key: 'briefcase', label: 'Escritório', Icon: Briefcase },
  { key: 'home', label: 'Casa / Geral', Icon: Home },
  { key: 'sparkles', label: 'Decoração', Icon: Sparkles },
];

const ICON_MAP = new Map<string, LucideIcon>(
  ENVIRONMENT_ICONS.map((entry) => [entry.key, entry.Icon])
);

export function getEnvironmentIcon(key?: string): LucideIcon {
  if (!key) return Home;
  return ICON_MAP.get(key) ?? Home;
}
