import type { AppData, Cluster, DeliveryZone, Order, Pool, PriceItem, Runner, Trader, TraderCategory } from '../types';

// ==========================================
// ILLUSTRATIVE MVP DEMO DATA
// Trader profiles, stall numbers, phone numbers and prices are illustrative.
// ==========================================

export const CATEGORIES: TraderCategory[] = ['Foodstuff', 'Electronics', 'Phone Repair', 'Fabrics', 'Provisions'];
export const CLUSTERS: Cluster[] = ['Hilltop', 'Odim', 'Female Hostels', 'Franco'];

export const INITIAL_TRADERS: Trader[] = [
  {
    id: 'tr-1',
    name: 'Mama Ejima Wholesale Foodstuffs',
    verified: true,
    category: 'Foodstuff',
    oldLocation: 'Former Ogige Main Garri & Grains Shade, Line 3, Stall 18',
    newLocation: 'Opposite New Bus Terminal Gate B, Peace Temporary Plaza, Shop 04',
    specialties: ['Adani Long-Grain Rice', 'Yellow Garri (Painter)', 'Nsukka Yellow Pepper', 'Honey Beans'],
    phone: '08034128901',
    whatsapp: '2348034128901',
    openHours: '6:30 AM – 6:00 PM',
    rating: 4.9
  },
  {
    id: 'tr-2',
    name: 'Chukwuma & Sons Original Electronics',
    verified: true,
    category: 'Electronics',
    oldLocation: 'Former Ogige Main Electronics Line, Block C, Stall 42',
    newLocation: 'Aku Road Junction by Total Filling Station, Faith Complex, Ground Floor #14',
    specialties: ['Student Hotplates', 'Rechargeable Fans', 'Stabilizers', 'Extension Boxes'],
    phone: '08067891234',
    whatsapp: '2348067891234',
    openHours: '8:00 AM – 6:30 PM',
    rating: 4.8
  },
  {
    id: 'tr-3',
    name: 'Engr. Kenechukwu UNN Phone Clinic',
    verified: true,
    category: 'Phone Repair',
    oldLocation: 'Former Ogige GSM Village / Motor Park Entrance, Kiosk 9',
    newLocation: 'Enugu Road (Beside First Bank Nsukka), TechHub Upstairs, Suite B7',
    specialties: ['iPhone & Samsung Screen Fix', 'Charging Port Micro-soldering', 'Laptop Batteries'],
    phone: '08142239876',
    whatsapp: '2348142239876',
    openHours: '8:30 AM – 7:00 PM',
    rating: 4.9
  },
  {
    id: 'tr-4',
    name: 'Nwanyi Enugu-Ezike Red Oil & Spices',
    verified: true,
    category: 'Foodstuff',
    oldLocation: 'Former Ogige Palm Oil Alley, Near Old Abattoir',
    newLocation: 'Temporary Ogige Annex (Behind Fen Park / Market Road), Shade 22',
    specialties: ['Pure Unadulterated Palm Oil', 'Ogiri Okpei', 'Crayfish', 'Nsukka Bush Honey'],
    phone: '07039984512',
    whatsapp: '2347039984512',
    openHours: '6:00 AM – 5:30 PM',
    rating: 5.0
  },
  {
    id: 'tr-5',
    name: 'AdaZion Hollandais & Campus Fabrics',
    verified: false,
    category: 'Fabrics',
    oldLocation: 'Former Ogige Inner Boutique & Textile Row, Shop 105',
    newLocation: "University Market Road, St. Theresa's Cathedral Axis, Mercy Plaza #8",
    specialties: ['Ankara Wholesale', 'Departmental Wear Materials', 'Lace & Senator Fabrics'],
    phone: '08091123455',
    whatsapp: '2348091123455',
    openHours: '8:30 AM – 6:00 PM',
    rating: 4.7
  },
  {
    id: 'tr-6',
    name: 'Obinna Carton Provisions & Cosmetics',
    verified: true,
    category: 'Provisions',
    oldLocation: 'Former Ogige Wholesale Provision Line 1, Shop 11',
    newLocation: 'Opposite New Bus Terminal Exit Gate, Bethel Lock-Up Shops, #3',
    specialties: ['Carton Indomie', 'Peak & Three Crowns Packs', 'Detergents', 'Hostel Toiletries'],
    phone: '08105567321',
    whatsapp: '2348105567321',
    openHours: '7:30 AM – 6:30 PM',
    rating: 4.8
  }
];

export const DELIVERY_ZONES: DeliveryZone[] = [
  { id: 'unn-female', name: 'UNN Campus Hostels (Balewa / Okpara / Bello / Isa Kaita)', runnerFee: 750, transportFee: 600 },
  { id: 'unn-franco', name: 'UNN Franco / Abuja Building / Staff Quarters', runnerFee: 750, transportFee: 650 },
  { id: 'hilltop', name: 'Hilltop Off-Campus Lodges (Behind Flat)', runnerFee: 850, transportFee: 700 },
  { id: 'odim', name: 'Odim Gate & Green House Lodges', runnerFee: 800, transportFee: 650 },
  { id: 'odenigbo', name: "Odenigbo / Ikenga / St. Theresa's Axis", runnerFee: 700, transportFee: 500 },
  { id: 'onuiyi', name: 'Onuiyi Junction & Sullivan Road', runnerFee: 850, transportFee: 650 },
  { id: 'gra', name: 'Nsukka GRA / Barracks / Total Roundabout', runnerFee: 1000, transportFee: 800 }
];

export const RUNNERS: Runner[] = [
  {
    id: 'run-1',
    name: 'Chinedu Eze',
    initials: 'CE',
    badgeId: 'OG-RUN-014',
    rating: 4.95,
    trips: 318,
    specialty: 'Bulk Grains, Yams & Heavy Cartons',
    status: 'At Ogige Annex Now'
  },
  {
    id: 'run-2',
    name: 'Ngozi Ugwuanyi',
    initials: 'NU',
    badgeId: 'OG-RUN-007',
    rating: 4.98,
    trips: 442,
    specialty: 'Sharp Bargaining, Fresh Pepper, Soup & Oil',
    status: 'At Terminal Gate B'
  },
  {
    id: 'run-3',
    name: 'Tochukwu Attah',
    initials: 'TA',
    badgeId: 'OG-RUN-023',
    rating: 4.89,
    trips: 195,
    specialty: 'Electronics, Phone Parts & Fast Okada Dispatch',
    status: 'Aku Road Plaza'
  }
];

export const ORDER_STEPS = [
  { step: 0, label: 'Escrow Funded & Order Placed', desc: 'Payment locked safely in the OgigeConnect Escrow Vault.' },
  { step: 1, label: 'Runner Bargaining at Ogige', desc: 'Uniformed runner is verifying item quality & negotiating wholesale price.' },
  { step: 2, label: 'Scale & Receipt Photo Uploaded', desc: 'Digital scale check & handwritten stall receipt verified.' },
  { step: 3, label: 'Dispatched via Okada/Shuttle', desc: 'En route to your hostel/home gate. Keep your 4-digit PIN ready.' },
  { step: 4, label: 'PIN Verified • Escrow Released', desc: 'Items handed over and funds released to trader & runner.' }
] as const;

export const FINAL_STEP = 4;
export const POOL_DELIVERY_PER_SLOT = 400;

const HOUR = 3_600_000;

/** Today at the given local hour, pushed to tomorrow if already past. */
function todayAt(hour: number, minute = 0, now = Date.now()): string {
  const d = new Date(now);
  d.setHours(hour, minute, 0, 0);
  if (d.getTime() <= now) d.setDate(d.getDate() + 1);
  return d.toISOString();
}

export function seedPools(now = Date.now()): Pool[] {
  return [
    {
      id: 'pool-1',
      title: '50kg Adani Stone-Free Rice (5-Way Split = 10kg Each)',
      cluster: 'Hilltop',
      wholesaleTotal: 77500,
      retailEquivalent: 92500,
      totalSlots: 5,
      deliveryPerSlot: POOL_DELIVERY_PER_SLOT,
      closesAt: todayAt(16, 30, now),
      supplier: 'Mama Ejima Wholesale Foodstuffs',
      participants: ['Chisom (Divine Grace Lodge)', 'Ebuka (Toscany)', 'Amaka (De Royals)']
    },
    {
      id: 'pool-2',
      title: '25L Pure Enugu-Ezike Red Palm Oil (5L Keg Each)',
      cluster: 'Female Hostels',
      wholesaleTotal: 42500,
      retailEquivalent: 52000,
      totalSlots: 5,
      deliveryPerSlot: POOL_DELIVERY_PER_SLOT,
      closesAt: todayAt(17, 0, now),
      supplier: 'Nwanyi Enugu-Ezike Red Oil',
      participants: ['Nneka (Okpara Hall)', 'Zainab (Balewa)', 'Favour (Akintola)', 'Kosi (Okpara)']
    },
    {
      id: 'pool-3',
      title: 'Hostel Survival Combo: 2 Cartons Indomie + 2 Crates Jumbo Eggs',
      cluster: 'Odim',
      wholesaleTotal: 27600,
      retailEquivalent: 33200,
      totalSlots: 4,
      deliveryPerSlot: POOL_DELIVERY_PER_SLOT,
      closesAt: new Date(now + 26 * HOUR).toISOString(),
      supplier: 'Obinna Carton Provisions',
      participants: ['Somto (Odim Plaza)', 'David (Chukwuma Lodge)']
    },
    {
      id: 'pool-4',
      title: 'Wholesale Basket: Aromatic Nsukka Yellow Pepper + Fresh Tomatoes',
      cluster: 'Franco',
      wholesaleTotal: 24000,
      retailEquivalent: 31500,
      totalSlots: 6,
      deliveryPerSlot: POOL_DELIVERY_PER_SLOT,
      closesAt: new Date(now + 44 * HOUR).toISOString(),
      supplier: 'Ogige Perishables Farmers Union',
      participants: ['Uche (Franco Block B)', 'Kalu (Franco A)', 'Miracle (Mbanefo)', 'Ifeanyi (Franco C)']
    }
  ];
}

/**
 * Builds a believable observation history: `count` reports spread over the last
 * few days drifting from `from` towards `to`, ending `lastAgoMin` minutes ago.
 */
function history(from: number, to: number, count: number, lastAgoMin: number, zone: string, now: number) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 1 : i / (count - 1);
    // small deterministic wobble so the sparkline is not a straight line
    const wobble = Math.round(Math.sin(i * 1.7) * (Math.abs(to - from) * 0.15 + from * 0.015));
    const price = Math.round((from + (to - from) * t + wobble) / 50) * 50;
    const agoMin = lastAgoMin + (count - 1 - i) * 190;
    out.push({ price, at: new Date(now - agoMin * 60_000).toISOString(), zone });
  }
  return out;
}

export function seedPrices(now = Date.now()): PriceItem[] {
  return [
    { id: 'pr-1', item: 'Yellow Garri (1 Full Painter Bucket)', unit: '4kg Standard Painter', observations: history(3650, 3350, 19, 120, 'Gate B Foodstuff Annex', now) },
    { id: 'pr-2', item: 'Iron / Honey Beans (Oloyin)', unit: '1 Full Painter Bucket', observations: history(7100, 7150, 14, 180, 'Mama Ejima Line', now) },
    { id: 'pr-3', item: 'Nsukka Aromatic Yellow Pepper (Ose Nsukka)', unit: 'Medium Wholesale Basket', observations: history(4300, 5300, 27, 45, 'Morning Farmers Drop-off', now) },
    { id: 'pr-4', item: 'Cooking Gas (LPG Refill)', unit: 'Per 1kg (Verified Scale)', observations: history(1400, 1400, 31, 60, 'Aku Road / Enugu Rd Plants', now) },
    { id: 'pr-5', item: 'Enugu-Ezike Red Palm Oil', unit: '1.5L Eva Bottle', observations: history(2900, 2600, 16, 240, 'Behind Fen Park Oil Shade', now) },
    { id: 'pr-6', item: 'New Terminal to UNN Main Gate Shuttle / Keke', unit: 'Per Passenger Drop', observations: history(350, 350, 42, 30, 'New Bus Terminal Bay 1', now) }
  ];
}

export function seedOrders(now = Date.now()): Order[] {
  const created = new Date(now - 75 * 60_000).toISOString();
  return [
    {
      id: 'ORD-8942',
      type: 'runner',
      title: 'Runner Errand: Mama Ejima Foodstuffs',
      itemsSummary: '1 Painter Yellow Garri, 1.5L Palm Oil, Crayfish (₦2,000)',
      totalLocked: 9150,
      goodsCap: 7600,
      feesTotal: 1550,
      actualSpend: 7250,
      deliveryZone: 'Hilltop Off-Campus Lodges (Behind Flat)',
      runnerName: 'Ngozi Ugwuanyi (OG-RUN-007)',
      pin: '4829',
      step: 2,
      status: 'active',
      createdAt: created,
      updatedAt: created,
      voiceNote: { durationSec: 18 }
    }
  ];
}

export function createSeedData(now = Date.now()): AppData {
  return {
    version: 2,
    traders: INITIAL_TRADERS,
    pools: seedPools(now),
    prices: seedPrices(now),
    orders: seedOrders(now),
    favorites: []
  };
}
