export type FactoryId = 'air-jet' | 'rapier' | 'water-jet' | 'projectile';

export interface LoomSpec {
  id: string;
  model: string;
  count: number;
  widthCm: number;
  rpmNominal: number;
  weftInsertion: string;
  sheddingType: string;
  activeNow: number;
  efficiencyPct: number;
}

export interface FactoryUnit {
  id: FactoryId;
  unitNumber: string;
  name: string;
  shortName: string;
  location: string;
  loomCategory: string;
  insertionPrinciple: string;
  specialtyHeadline: string;
  description: string;
  image: string;
  fabricImage: string;
  primaryFabrics: string[];
  weaveStructures: string[];
  fiberFamilies: string[];
  gsmRange: string;
  reedWidth: string;
  loomCount: number;
  monthlyMeters: number;
  avgRpm: number;
  baseOee: number;
  baseWarpBreaksPer100k: number;
  baseWeftBreaksPer100k: number;
  defectRatePct: number;
  powerPerMeterKwh: number;
  waterPerKgLiters: number;
  leadTimeDays: string;
  moqMeters: string;
  accentHex: string;
  qaHighlights: { metric: string; value: string; standard: string }[];
  looms: LoomSpec[];
  hourlyOutput: number[];
}

export const FACTORIES: FactoryUnit[] = [
  {
    id: 'air-jet',
    unitNumber: 'UNIT 01',
    name: 'Air-Jet Weaving Mill',
    shortName: 'Air-Jet',
    location: 'Surat North Textile Park',
    loomCategory: 'High-Speed Air-Jet Looms',
    insertionPrinciple: 'Compressed air main & relay nozzles propel weft yarn through the shed at ultra-high speed.',
    specialtyHeadline: 'Fine Cotton & Crisp Shirting Fabrics',
    description:
      'Engineered for high-volume, ultra-clean natural fiber production. Climate-controlled bays maintain exact 68% relative humidity for zero static breakage across combed long-staple cotton warps.',
    image: '/images/unit-airjet.jpg',
    fabricImage: '/images/fabric-cotton.jpg',
    primaryFabrics: ['Poplin', 'Oxford', 'Percale', 'Voile', 'Sateen Shirting'],
    weaveStructures: ['Plain 1/1', 'Basket Oxford', 'Fine Satin 4/1'],
    fiberFamilies: ['100% Combed Cotton', 'Organic Cotton (GOTS)', 'Cotton / Linen', 'Cotton / Elastane'],
    gsmRange: '75 – 165 GSM',
    reedWidth: '190 – 340 cm',
    loomCount: 112,
    monthlyMeters: 1_650_000,
    avgRpm: 940,
    baseOee: 91.4,
    baseWarpBreaksPer100k: 2.1,
    baseWeftBreaksPer100k: 1.4,
    defectRatePct: 0.42,
    powerPerMeterKwh: 0.31,
    waterPerKgLiters: 18,
    leadTimeDays: '18 – 24 days',
    moqMeters: '3,000 m / colorway',
    accentHex: '#2C5E8A',
    qaHighlights: [
      { metric: 'Tensile Strength', value: '380 N', standard: 'ISO 13934-1' },
      { metric: 'Dimensional Shrinkage', value: '≤ 1.8%', standard: 'ISO 6330' },
      { metric: 'Pilling Resistance', value: 'Grade 4.5', standard: 'ISO 12945-2' },
      { metric: 'Color Fastness (Wash)', value: 'Grade 4–5', standard: 'ISO 105-C06' },
    ],
    looms: [
      {
        id: 'AJ-01',
        model: 'AJ-900 Pro Wide',
        count: 64,
        widthCm: 220,
        rpmNominal: 980,
        weftInsertion: 'Dual-channel compressed air + stretch nozzle',
        sheddingType: 'Electronic Cam (6-shaft)',
        activeNow: 62,
        efficiencyPct: 92.8,
      },
      {
        id: 'AJ-02',
        model: 'AJ-340 Sheeting',
        count: 48,
        widthCm: 340,
        rpmNominal: 880,
        weftInsertion: 'Multi-relay precision air jet',
        sheddingType: 'Electronic Dobby (16-shaft)',
        activeNow: 45,
        efficiencyPct: 89.6,
      },
    ],
    hourlyOutput: [88, 91, 93, 92, 89, 94, 95, 91, 90, 93, 92, 94],
  },
  {
    id: 'rapier',
    unitNumber: 'UNIT 02',
    name: 'Rapier Weaving Mill',
    shortName: 'Rapier',
    location: 'Ahmedabad Industrial Estate',
    loomCategory: 'Flexible Electronic Rapier Looms',
    insertionPrinciple: 'Precision twin rigid/flexible rapiers positively grip and transfer weft across the center shed.',
    specialtyHeadline: 'Twill, Jacquard & Architectural Suiting',
    description:
      'Built for weave versatility and complex multi-color patterns up to 12 weft selectors. Handles delicate fancy yarns, high-twist worsted blends, and crisp suiting diagonals with zero tension distortion.',
    image: '/images/unit-rapier.jpg',
    fabricImage: '/images/fabric-twill.jpg',
    primaryFabrics: ['Gabardine Twill', 'Herringbone', 'Jacquard Brocade', 'Worsted Suiting', 'Dobby Dress'],
    weaveStructures: ['Twill 2/2', 'Herringbone', 'Electronic Jacquard', 'Complex Dobby'],
    fiberFamilies: ['Wool / Poly Blends', 'Viscose / Linen', 'Tencel Lyocell', 'Structured Cotton'],
    gsmRange: '180 – 340 GSM',
    reedWidth: '190 – 260 cm',
    loomCount: 84,
    monthlyMeters: 820_000,
    avgRpm: 580,
    baseOee: 87.9,
    baseWarpBreaksPer100k: 2.8,
    baseWeftBreaksPer100k: 1.9,
    defectRatePct: 0.56,
    powerPerMeterKwh: 0.44,
    waterPerKgLiters: 22,
    leadTimeDays: '25 – 32 days',
    moqMeters: '1,500 m / pattern',
    accentHex: '#1B315B',
    qaHighlights: [
      { metric: 'Tear Strength', value: '42 N', standard: 'ISO 13937-1' },
      { metric: 'Martindale Abrasion', value: '45,000 rubs', standard: 'ISO 12947' },
      { metric: 'Pilling Resistance', value: 'Grade 4.0', standard: 'ISO 12945-2' },
      { metric: 'Crease Recovery', value: '142°', standard: 'ISO 2313' },
    ],
    looms: [
      {
        id: 'RP-01',
        model: 'RP-650 Electronic Dobby',
        count: 52,
        widthCm: 210,
        rpmNominal: 610,
        weftInsertion: 'Guided flexible carbon-fiber rapier (8-color)',
        sheddingType: 'Rotary Dobby (20-shaft)',
        activeNow: 49,
        efficiencyPct: 89.1,
      },
      {
        id: 'RP-02',
        model: 'RP-J260 Jacquard',
        count: 32,
        widthCm: 260,
        rpmNominal: 530,
        weftInsertion: 'Positive gripper rapier (12-color)',
        sheddingType: 'Electronic Jacquard (5,120 hooks)',
        activeNow: 30,
        efficiencyPct: 86.2,
      },
    ],
    hourlyOutput: [81, 84, 87, 89, 86, 88, 90, 88, 85, 87, 89, 88],
  },
  {
    id: 'water-jet',
    unitNumber: 'UNIT 03',
    name: 'Water-Jet Weaving Mill',
    shortName: 'Water-Jet',
    location: 'Vapi Technical Corridor',
    loomCategory: 'Closed-Loop Water-Jet Looms',
    insertionPrinciple: 'High-pressure laminar water stream propels hydrophobic filament yarns with ultra-low energy draw.',
    specialtyHeadline: 'Technical Synthetics & Performance Shell',
    description:
      'High-speed hydrophobic filament weaving powered by a 94% closed-loop ZLD water reclamation circuit. Produces razor-uniform ripstop, taffeta, parachute shells, and breathable outerwear textiles.',
    image: '/images/unit-waterjet.jpg',
    fabricImage: '/images/fabric-ripstop.jpg',
    primaryFabrics: ['Micro Ripstop', 'Taffeta Lining', 'Chiffon Georgette', 'DWR Shell', 'Technical Mesh'],
    weaveStructures: ['Grid Ripstop', 'High-Density Plain', 'Micro-Twill', 'Satin Filament'],
    fiberFamilies: ['Recycled Polyester (GRS)', 'Nylon 6 / 6.6', 'High-Tenacity Filament', 'Spandex Blends'],
    gsmRange: '48 – 190 GSM',
    reedWidth: '170 – 230 cm',
    loomCount: 96,
    monthlyMeters: 1_480_000,
    avgRpm: 1020,
    baseOee: 93.1,
    baseWarpBreaksPer100k: 1.3,
    baseWeftBreaksPer100k: 0.9,
    defectRatePct: 0.31,
    powerPerMeterKwh: 0.24,
    waterPerKgLiters: 9,
    leadTimeDays: '16 – 22 days',
    moqMeters: '4,000 m / lot',
    accentHex: '#1E6B7B',
    qaHighlights: [
      { metric: 'Hydrostatic Head', value: '5,000 mm', standard: 'ISO 811' },
      { metric: 'Tensile Strength', value: '620 N', standard: 'ISO 13934-1' },
      { metric: 'Color Fastness (Rub)', value: 'Grade 4.5', standard: 'ISO 105-X12' },
      { metric: 'Water Recycling Rate', value: '94%', standard: 'ZLD Audit' },
    ],
    looms: [
      {
        id: 'WJ-01',
        model: 'WJ-1050 Dual-Nozzle',
        count: 60,
        widthCm: 190,
        rpmNominal: 1060,
        weftInsertion: 'Twin-pump laminar pressurized water jet',
        sheddingType: 'Plain Crank (6-shaft)',
        activeNow: 59,
        efficiencyPct: 94.2,
      },
      {
        id: 'WJ-02',
        model: 'WJ-230 Tech-Dobby',
        count: 36,
        widthCm: 230,
        rpmNominal: 950,
        weftInsertion: 'High-pressure double-pick water jet',
        sheddingType: 'Electronic Dobby (12-shaft)',
        activeNow: 34,
        efficiencyPct: 91.5,
      },
    ],
    hourlyOutput: [91, 93, 94, 93, 92, 95, 94, 92, 93, 94, 93, 95],
  },
  {
    id: 'projectile',
    unitNumber: 'UNIT 04',
    name: 'Projectile & Shuttle Mill',
    shortName: 'Projectile & Shuttle',
    location: 'Bhilwara Heavy Weaving Unit',
    loomCategory: 'Heavy-Duty Projectile & Shuttle Looms',
    insertionPrinciple: 'Torsion-bar steel projectile grips thick yarns across wide heavy warps, paired with vintage shuttle looms for genuine closed selvedge edges.',
    specialtyHeadline: 'Heavy Selvedge Denim & Industrial Canvas',
    description:
      'Built for extreme beat-up force and high-GSM structural durability. Dedicated rope-dyed indigo lines and reinforced duck canvas bays serve global heritage denim labels, workwear, and industrial filtration.',
    image: '/images/unit-projectile.jpg',
    fabricImage: '/images/fabric-denim.jpg',
    primaryFabrics: ['Selvedge Denim', 'Duck Canvas', 'Heavy Bull Twill', 'Filter Cloth', 'Workwear Cordura'],
    weaveStructures: ['3/1 RHT Denim', 'Broken Twill', 'Heavy Duck Plain', 'Closed Shuttle Selvedge'],
    fiberFamilies: ['Rope-Dyed Indigo Cotton', 'Organic Recycled Denim', 'Cotton / Cordura', 'Heavy Industrial Twill'],
    gsmRange: '280 – 560 GSM',
    reedWidth: '150 – 390 cm',
    loomCount: 56,
    monthlyMeters: 650_000,
    avgRpm: 390,
    baseOee: 86.4,
    baseWarpBreaksPer100k: 3.1,
    baseWeftBreaksPer100k: 1.6,
    defectRatePct: 0.64,
    powerPerMeterKwh: 0.58,
    waterPerKgLiters: 27,
    leadTimeDays: '28 – 35 days',
    moqMeters: '2,000 m / wash lot',
    accentHex: '#B86B2B',
    qaHighlights: [
      { metric: 'Tensile Strength (Warp)', value: '1,180 N', standard: 'ISO 13934-1' },
      { metric: 'Tear Strength', value: '94 N', standard: 'ISO 13937-2' },
      { metric: 'Skew / Torque', value: '≤ 2.2%', standard: 'ASTM D3882' },
      { metric: 'Shrinkage (Sanforized)', value: '≤ 2.5%', standard: 'ISO 6330' },
    ],
    looms: [
      {
        id: 'PR-01',
        model: 'PR-390 Wide Projectile',
        count: 34,
        widthCm: 390,
        rpmNominal: 430,
        weftInsertion: 'High-inertia steel torsion-bar projectile',
        sheddingType: 'Heavy Cam (10-shaft)',
        activeNow: 31,
        efficiencyPct: 87.9,
      },
      {
        id: 'SH-02',
        model: 'SH-80 Heritage Shuttle',
        count: 22,
        widthCm: 150,
        rpmNominal: 210,
        weftInsertion: 'Continuous wooden shuttle closed-edge ticker',
        sheddingType: 'Mechanical Tappet (6-shaft)',
        activeNow: 20,
        efficiencyPct: 84.1,
      },
    ],
    hourlyOutput: [79, 82, 85, 84, 86, 87, 88, 86, 85, 84, 86, 87],
  },
];

export interface FabricSwatch {
  id: string;
  code: string;
  name: string;
  factoryId: FactoryId;
  factoryUnit: string;
  loomType: string;
  weave: string;
  composition: string;
  gsm: number;
  widthCm: number;
  finish: string;
  endUse: string[];
  tensileN: number;
  shrinkagePct: string;
  image: string;
  colorTone: string;
  certification: string;
  moq: string;
}

export const FABRIC_SWATCHES: FabricSwatch[] = [
  {
    id: 'sw-01',
    code: 'ST-AJ-124',
    name: 'AeroWeave Combed Poplin',
    factoryId: 'air-jet',
    factoryUnit: 'Unit 01',
    loomType: 'Air-Jet',
    weave: 'Plain 1/1',
    composition: '100% Long-Staple Combed Cotton (60s × 60s)',
    gsm: 118,
    widthCm: 150,
    finish: 'Mercerized · Easy-Care Soft',
    endUse: ['Dress Shirts', 'Hospitality', 'Uniforms'],
    tensileN: 390,
    shrinkagePct: '≤ 1.5%',
    image: '/images/fabric-cotton.jpg',
    colorTone: 'Optical White / Sky Chambray',
    certification: 'GOTS Organic',
    moq: '3,000 m',
  },
  {
    id: 'sw-02',
    code: 'ST-AJ-162',
    name: 'Royal Oxford Pinpoint',
    factoryId: 'air-jet',
    factoryUnit: 'Unit 01',
    loomType: 'Air-Jet',
    weave: 'Basket Oxford',
    composition: '98% Organic Cotton · 2% Elastane',
    gsm: 152,
    widthCm: 148,
    finish: 'Enzyme Wash · Breathable Crisp',
    endUse: ['Smart Casual', 'Resort Shirting'],
    tensileN: 420,
    shrinkagePct: '≤ 1.8%',
    image: '/images/fabric-cotton.jpg',
    colorTone: 'Glacier Blue / Ivory',
    certification: 'OEKO-TEX 100',
    moq: '3,000 m',
  },
  {
    id: 'sw-03',
    code: 'ST-RP-248',
    name: 'Meridian Herringbone Twill',
    factoryId: 'rapier',
    factoryUnit: 'Unit 02',
    loomType: 'Rapier',
    weave: 'Herringbone 2/2',
    composition: '65% Virgin Wool · 35% Recycled Polyester',
    gsm: 265,
    widthCm: 150,
    finish: 'Decatized · Anti-Crease Drape',
    endUse: ['Tailored Suiting', 'Blazers', 'Trousers'],
    tensileN: 540,
    shrinkagePct: '≤ 1.2%',
    image: '/images/fabric-twill.jpg',
    colorTone: 'Midnight Indigo / Charcoal',
    certification: 'GRS Recycled',
    moq: '1,500 m',
  },
  {
    id: 'sw-04',
    code: 'ST-RP-310',
    name: 'Architectural Jacquard Suiting',
    factoryId: 'rapier',
    factoryUnit: 'Unit 02',
    loomType: 'Rapier',
    weave: 'Electronic Jacquard',
    composition: '55% Tencel Lyocell · 45% Structured Cotton',
    gsm: 298,
    widthCm: 145,
    finish: 'Micro-Brushed Matte',
    endUse: ['Editorial Outerwear', 'Structured Dresses'],
    tensileN: 590,
    shrinkagePct: '≤ 1.6%',
    image: '/images/fabric-twill.jpg',
    colorTone: 'Deep Navy / Slate',
    certification: 'OEKO-TEX 100',
    moq: '1,500 m',
  },
  {
    id: 'sw-05',
    code: 'ST-WJ-082',
    name: 'HydroShield Micro Ripstop',
    factoryId: 'water-jet',
    factoryUnit: 'Unit 03',
    loomType: 'Water-Jet',
    weave: 'Grid Ripstop',
    composition: '100% GRS Recycled Nylon 6.6 Filament',
    gsm: 84,
    widthCm: 150,
    finish: 'PFC-Free DWR · PU Micro-Coat',
    endUse: ['Technical Outerwear', 'Packable Shells', 'Gear'],
    tensileN: 640,
    shrinkagePct: '≤ 0.8%',
    image: '/images/fabric-ripstop.jpg',
    colorTone: 'Steel Blue / Graphite',
    certification: 'GRS Recycled',
    moq: '4,000 m',
  },
  {
    id: 'sw-06',
    code: 'ST-WJ-114',
    name: 'AeroLiner High-Density Taffeta',
    factoryId: 'water-jet',
    factoryUnit: 'Unit 03',
    loomType: 'Water-Jet',
    weave: 'High-Density Plain',
    composition: '100% High-Tenacity Polyester',
    gsm: 108,
    widthCm: 152,
    finish: 'Anti-Static · Calendered Low-Friction',
    endUse: ['Apparel Lining', 'Industrial Bags', 'Activewear'],
    tensileN: 580,
    shrinkagePct: '≤ 0.6%',
    image: '/images/fabric-ripstop.jpg',
    colorTone: 'Slate Mist / Cool Silver',
    certification: 'ZDHC Level 3',
    moq: '4,000 m',
  },
  {
    id: 'sw-07',
    code: 'ST-PR-440',
    name: 'Heritage 14oz Copper-Ticker Selvedge',
    factoryId: 'projectile',
    factoryUnit: 'Unit 04',
    loomType: 'Projectile & Shuttle',
    weave: '3/1 RHT Closed Selvedge',
    composition: '100% Rope-Dyed Indigo Cotton',
    gsm: 468,
    widthCm: 82,
    finish: 'Raw Unwashed / Sanforized Option',
    endUse: ['Premium Denim', 'Workwear Jackets'],
    tensileN: 1210,
    shrinkagePct: '≤ 2.4%',
    image: '/images/fabric-denim.jpg',
    colorTone: 'Deep Raw Indigo / Copper Edge',
    certification: 'OEKO-TEX 100',
    moq: '2,000 m',
  },
  {
    id: 'sw-08',
    code: 'ST-PR-520',
    name: 'Fortress No. 10 Duck Canvas',
    factoryId: 'projectile',
    factoryUnit: 'Unit 04',
    loomType: 'Projectile & Shuttle',
    weave: 'Heavy Duck Plain',
    composition: '85% Heavy Cotton · 15% High-Tenacity Nylon',
    gsm: 525,
    widthCm: 160,
    finish: 'Wax-Ready · Water-Repellent Finish',
    endUse: ['Industrial Bags', 'Workwear', 'Filtration'],
    tensileN: 1380,
    shrinkagePct: '≤ 2.1%',
    image: '/images/fabric-denim.jpg',
    colorTone: 'Natural Ecru / Raw Indigo',
    certification: 'ISO 9001:2015',
    moq: '2,000 m',
  },
];

export const QA_PROCESS_STEPS = [
  {
    code: 'STAGE 01',
    title: 'Raw Yarn & Twist Audit',
    detail: 'Every incoming cone lot is checked for count variation (CV%), twist per inch, moisture regain, and tensile elongation before warping.',
    metric: 'CV% < 1.2%',
  },
  {
    code: 'STAGE 02',
    title: 'Loom Telemetry & Stop Logging',
    detail: 'Sensors track RPM, temperature, vibration, warp/weft yarn breaks, and downtime minutes standardized across all 348 looms in real time.',
    metric: '348 looms live',
  },
  {
    code: 'STAGE 03',
    title: 'Vision-Assisted Defect Inspection',
    detail: 'Inline inspection stations detect broken ends, missing picks, slubs, oil stains, and holes under standardized D65 illumination.',
    metric: '4-Point System',
  },
  {
    code: 'STAGE 04',
    title: 'Physical Lab & Fastness Certification',
    detail: 'Batch-wise GSM, tensile/tear strength, Martindale pilling, shrinkage, and wash/rub color fastness reports attached to every dispatch roll.',
    metric: 'ISO 13934-1',
  },
];
