export type TabId = 'directory' | 'runner' | 'sharebag' | 'prices';

export type TraderCategory = 'Foodstuff' | 'Electronics' | 'Phone Repair' | 'Fabrics' | 'Provisions';

export interface Trader {
  id: string;
  name: string;
  verified: boolean;
  category: TraderCategory;
  oldLocation: string;
  newLocation: string;
  specialties: string[];
  phone: string;
  whatsapp: string;
  openHours: string;
  rating: number;
  /** true for profiles the user added on this device */
  userAdded?: boolean;
}

export interface DeliveryZone {
  id: string;
  name: string;
  runnerFee: number;
  transportFee: number;
}

export interface Runner {
  id: string;
  name: string;
  initials: string;
  badgeId: string;
  rating: number;
  trips: number;
  specialty: string;
  status: string;
}

export type Cluster = 'Hilltop' | 'Odim' | 'Female Hostels' | 'Franco';

export interface Pool {
  id: string;
  title: string;
  cluster: Cluster;
  wholesaleTotal: number;
  retailEquivalent: number;
  totalSlots: number;
  deliveryPerSlot: number;
  /** ISO timestamp the pool stops accepting slots */
  closesAt: string;
  supplier: string;
  participants: string[];
}

export interface PriceObservation {
  price: number;
  /** ISO timestamp */
  at: string;
  zone: string;
}

export interface PriceItem {
  id: string;
  item: string;
  unit: string;
  observations: PriceObservation[];
}

export type Trend = 'Rising' | 'Dropped' | 'Stable';

export interface ShoppingItem {
  id: string;
  name: string;
  qty: string;
  targetPrice: number;
}

export type OrderType = 'runner' | 'sharebag';
export type OrderStatus = 'active' | 'released' | 'cancelled';

export interface Order {
  id: string;
  type: OrderType;
  title: string;
  itemsSummary: string;
  notes?: string;
  totalLocked: number;
  goodsCap?: number;
  feesTotal?: number;
  /** what the runner actually spent on goods once receipts are uploaded */
  actualSpend?: number;
  deliveryZone: string;
  runnerName: string;
  pin: string;
  step: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  poolId?: string;
  /** the participant label this order added to its pool */
  participant?: string;
  voiceNote?: VoiceNote | null;
}

export interface VoiceNote {
  durationSec: number;
  /** data: URL of the recording, absent when recording was simulated */
  dataUrl?: string;
}

export interface AppData {
  version: 2;
  traders: Trader[];
  pools: Pool[];
  prices: PriceItem[];
  orders: Order[];
  favorites: string[];
}
