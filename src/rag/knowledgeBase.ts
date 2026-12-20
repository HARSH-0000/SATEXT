import { siteConfig } from '../data/siteConfig';
import { FABRIC_SWATCHES, FACTORIES, QA_PROCESS_STEPS } from '../data/millData';
import { RagDocument } from './types';

/**
 * TEMPORARY KNOWLEDGE BASE LOADER
 * --------------------------------
 * IMPORTANT: This is a TEMPORARY knowledge base generated directly from the website's
 * current TypeScript data (`siteConfig.ts` and `millData.ts`).
 *
 * When official company PDF documents are available:
 *   1. Extract PDF pages into `RagDocument[]` (see `README.md` in this folder).
 *   2. Implement `loadPdfDocuments()`.
 *   3. Switch `loadDocuments()` below to return `loadPdfDocuments()`.
 */
export function loadDocuments(): RagDocument[] {
  return loadTemporaryWebsiteDocuments();
}

/**
 * Future swap point for parsed company PDFs.
 * Return one `RagDocument` per PDF page or logical heading section.
 */
export function loadPdfDocuments(): RagDocument[] {
  return [];
}

function loadTemporaryWebsiteDocuments(): RagDocument[] {
  const docs: RagDocument[] = [];

  // 1. Company Profile & Contact Information
  docs.push({
    id: 'company-overview',
    title: `${siteConfig.brandName} — Company Overview`,
    section: 'Company',
    sourceType: 'website-temporary',
    sourceLabel: 'Website · Company Profile',
    keywords: ['satvik', 'company', 'about', 'mills', 'capacity', 'looms', 'overview', 'export'],
    content: [
      `${siteConfig.brandName} operates 4 specialized textile weaving factories with 348 total looms installed (112 Air-Jet, 84 Rapier, 96 Water-Jet, and 56 Projectile & Shuttle looms).`,
      `Tagline: ${siteConfig.tagline}`,
      `Combined monthly output is approximately 4.6 million linear metres of finished fabric serving 28+ export markets across EU, UK, North America, and APAC.`,
      `Certifications held: ${siteConfig.certifications.join(', ')}.`,
    ].join(' '),
  });

  docs.push({
    id: 'company-contact',
    title: `${siteConfig.brandName} — Address & Contact`,
    section: 'Contact',
    sourceType: 'website-temporary',
    sourceLabel: 'Website · Footer & Contact',
    keywords: [
      'contact',
      'phone',
      'mobile',
      'number',
      'call',
      'address',
      'location',
      'ichalkaranji',
      'kolhapur',
      'maharashtra',
      '416115',
      'reach',
      'office',
    ],
    content: [
      `Business Name: ${siteConfig.fullLegalName}.`,
      `Address: ${siteConfig.headquarters}.`,
      `Mobile / Phone Number: ${siteConfig.phone}.`,
      `Working Hours: ${siteConfig.dispatchWindow}.`,
      `Buyers can request fabric swatch kits and bulk quotes directly through the Request RFQ drawer on the website or by calling ${siteConfig.phone}.`,
    ].join(' '),
  });

  // 2. Per-Factory / Loom Architecture Documents
  FACTORIES.forEach((f) => {
    const loomSummary = f.looms
      .map(
        (l) =>
          `${l.model} (${l.count} looms, ${l.activeNow} active, ${l.widthCm} cm width, ${l.rpmNominal} RPM nominal, ${l.sheddingType}, ${l.weftInsertion}, ${l.efficiencyPct}% efficiency)`
      )
      .join('; ');

    const qaSummary = f.qaHighlights
      .map((q) => `${q.metric}: ${q.value} (${q.standard})`)
      .join(', ');

    docs.push({
      id: `factory-${f.id}`,
      title: `${f.unitNumber} · ${f.name}`,
      section: 'Factories & Looms',
      sourceType: 'website-temporary',
      sourceLabel: `Website · ${f.unitNumber} (${f.shortName})`,
      keywords: [
        f.id,
        f.unitNumber.toLowerCase(),
        f.shortName.toLowerCase(),
        ...f.primaryFabrics.map((p) => p.toLowerCase()),
        ...f.fiberFamilies.map((p) => p.toLowerCase()),
        ...f.weaveStructures.map((p) => p.toLowerCase()),
        'factory',
        'unit',
        'mill',
        'loom',
        'rpm',
        'gsm',
        'moq',
        'lead time',
        'capacity',
      ],
      metadata: {
        factoryId: f.id,
        loomCount: f.loomCount,
        avgRpm: f.avgRpm,
      },
      content: [
        `${f.unitNumber} is the ${f.name}, located at ${f.location}. Specialty: ${f.specialtyHeadline}.`,
        `${f.description}`,
        `Loom Category: ${f.loomCategory}. Weft Insertion Principle: ${f.insertionPrinciple}`,
        `Key Specs: ${f.loomCount} looms installed, ${(f.monthlyMeters / 1_000_000).toFixed(2)}M metres/month capacity, average speed ${f.avgRpm} RPM, GSM range ${f.gsmRange}, reed width ${f.reedWidth}, baseline OEE ${f.baseOee}%, lead time ${f.leadTimeDays}, MOQ ${f.moqMeters}.`,
        `Resource Efficiency: ${f.powerPerMeterKwh} kWh per metre electricity, ${f.waterPerKgLiters} L/kg water, defect rate ${f.defectRatePct}%, warp breaks ${f.baseWarpBreaksPer100k} and weft breaks ${f.baseWeftBreaksPer100k} per 100k picks.`,
        `Core Fabrics: ${f.primaryFabrics.join(', ')}. Weave Structures: ${f.weaveStructures.join(', ')}. Fiber Families: ${f.fiberFamilies.join(', ')}.`,
        `Installed Loom Fleet: ${loomSummary}.`,
        `Lab QA Benchmarks: ${qaSummary}.`,
      ].join(' '),
    });
  });

  // 3. Factory Comparison Summary (helps answer "compare", "fastest", "heaviest", etc.)
  docs.push({
    id: 'factory-comparison',
    title: 'Four-Factory Quick Comparison',
    section: 'Factories & Looms',
    sourceType: 'website-temporary',
    sourceLabel: 'Website · Fleet Comparison',
    keywords: ['compare', 'comparison', 'difference', 'fastest', 'highest', 'heaviest', 'all factories', 'rpm', 'oee', 'capacity'],
    content: [
      `Quick comparison of all 4 Satvik Textile units:`,
      ...FACTORIES.map(
        (f) =>
          `${f.unitNumber} ${f.shortName}: ${f.loomCount} looms, ${f.avgRpm} avg RPM, ${f.gsmRange}, ${f.baseOee}% OEE, ${(f.monthlyMeters / 1_000_000).toFixed(2)}M m/mo, ${f.powerPerMeterKwh} kWh/m, ${f.waterPerKgLiters} L/kg, best for ${f.primaryFabrics.slice(0, 3).join(', ')}.`
      ),
      `Fastest loom unit: Unit 03 Water-Jet (1020 avg RPM, 93.1% OEE, lowest power 0.24 kWh/m and lowest water 9 L/kg with 94% ZLD recycling).`,
      `Highest monthly output: Unit 01 Air-Jet (1.65M m/mo, 112 looms).`,
      `Heaviest fabrics: Unit 04 Projectile & Shuttle (280–560 GSM selvedge denim & duck canvas).`,
      `Most versatile patterns: Unit 02 Rapier (up to 12-color electronic weft, jacquard & worsted suiting).`,
    ].join(' '),
  });

  // 4. Individual Fabric Swatch Records
  FABRIC_SWATCHES.forEach((sw) => {
    docs.push({
      id: `swatch-${sw.id}`,
      title: `${sw.code} · ${sw.name}`,
      section: 'Fabric Library',
      sourceType: 'website-temporary',
      sourceLabel: `Website · Swatch ${sw.code}`,
      keywords: [
        sw.code.toLowerCase(),
        sw.name.toLowerCase(),
        sw.loomType.toLowerCase(),
        sw.weave.toLowerCase(),
        ...sw.endUse.map((e) => e.toLowerCase()),
        'fabric',
        'swatch',
        'gsm',
        'width',
        'moq',
        'tensile',
        'shrinkage',
      ],
      metadata: {
        gsm: sw.gsm,
        factoryId: sw.factoryId,
        widthCm: sw.widthCm,
      },
      content: [
        `Fabric ${sw.name} (Code ${sw.code}) is woven at ${sw.factoryUnit} on ${sw.loomType} looms.`,
        `Composition: ${sw.composition}. Weave structure: ${sw.weave}.`,
        `Weight: ${sw.gsm} GSM. Usable width: ${sw.widthCm} cm. Tensile strength: ${sw.tensileN} N. Shrinkage: ${sw.shrinkagePct}.`,
        `Finish: ${sw.finish}. Colorways: ${sw.colorTone}. Certification: ${sw.certification}. MOQ: ${sw.moq}.`,
        `Recommended applications: ${sw.endUse.join(', ')}.`,
      ].join(' '),
    });
  });

  // 5. Loom Mechanics & Operations Telemetry
  docs.push({
    id: 'weaving-mechanics',
    title: 'How Our Looms Work — Shedding, Picking & Beat-Up',
    section: 'Loom Mechanics',
    sourceType: 'website-temporary',
    sourceLabel: 'Website · Loom Physics',
    keywords: ['how', 'loom', 'work', 'shedding', 'picking', 'beat-up', 'warp', 'weft', 'reed', 'heald', 'shuttle', 'air-jet', 'rapier', 'water-jet', 'projectile'],
    content: [
      `Every loom across Satvik Textile executes three synchronized motions to interlace warp (lengthwise) and weft (widthwise) yarns into fabric:`,
      `1. Shedding separates warp yarns into two layers using heald/heddle frames to create an opening called a shed.`,
      `2. Picking inserts the weft yarn through the open shed — via compressed air nozzles (Air-Jet, 850–1050 RPM), twin carbon rapiers (Rapier, 500–650 RPM), laminar water stream (Water-Jet, 950–1200 RPM), or steel projectile/wooden shuttle (Projectile & Shuttle, 210–440 RPM).`,
      `3. Beat-up pushes the newly inserted weft yarn tightly against the woven cloth using the reed.`,
    ].join(' '),
  });

  docs.push({
    id: 'telemetry-note',
    title: 'Live Mill Operations & Telemetry',
    section: 'Operations',
    sourceType: 'website-temporary',
    sourceLabel: 'Website · Operations Dashboard',
    keywords: ['telemetry', 'live', 'oee', 'shift', 'morning', 'evening', 'night', 'sensor', 'vibration', 'temperature', 'dashboard', 'mes', 'simulated'],
    content: [
      `The website's Real-Time Loom Pulse dashboard displays a simulated MES telemetry demonstration across Morning, Evening, and Night shifts.`,
      `It monitors overall OEE, active looms out of 348, weighted RPM, 24-hour output run-rate, warp/weft yarn breaks per 100k picks, defect percentage, bearing temperature, vibration (mm/s), and predictive maintenance status.`,
    ].join(' '),
  });

  // 6. Quality Control & Defect Prevention
  docs.push({
    id: 'quality-process',
    title: '4-Stage Quality Control & Testing Workflow',
    section: 'Quality Lab',
    sourceType: 'website-temporary',
    sourceLabel: 'Website · Quality Control',
    keywords: ['quality', 'qa', 'qc', 'testing', 'lab', 'inspection', 'iso', '4-point', 'd65', 'certification', 'defect', 'shrinkage', 'pilling', 'color fastness'],
    content: [
      `Satvik Textile enforces a 4-stage quality assurance workflow:`,
      ...QA_PROCESS_STEPS.map((s) => `${s.code} ${s.title} (${s.metric}): ${s.detail}`),
      `Common defects prevented include: Broken Ends (warp stop motion), Broken/Missing Picks (optical weft feeler), Slubs & Thick Places (pre-warping CV% audit), Oil Stains (sealed head & vision cameras), and Reed Marks (electronic let-off sync).`,
      `All inspection follows 4-point grading under standardized D65 illumination, with certifications: ${siteConfig.certifications.join(', ')}.`,
    ].join(' '),
  });

  // 7. RFQ & Sampling Guide
  docs.push({
    id: 'rfq-ordering',
    title: 'Requesting Fabric Swatches & Bulk Quotes (RFQ)',
    section: 'Ordering & RFQ',
    sourceType: 'website-temporary',
    sourceLabel: 'Website · RFQ Drawer',
    keywords: ['quote', 'rfq', 'sample', 'swatch', 'order', 'moq', 'minimum', 'delivery', 'lead time', 'bulk', 'buy', 'price', 'pricing', 'rolls'],
    content: [
      `To request physical fabric swatches or a bulk quotation, buyers can add swatches from the Fabric Library and open the Request RFQ drawer.`,
      `Minimum Order Quantities (MOQ) by unit: Air-Jet 3,000 m/colorway (18–24 days lead time), Rapier 1,500 m/pattern (25–32 days), Water-Jet 4,000 m/lot (16–22 days), Projectile & Shuttle 2,000 m/wash lot (28–35 days).`,
      `The RFQ volume estimator handles 1,000 to 50,000 metres (~100 m per roll). Orders over 5,000 m typically ship in 30–40 days. For direct inquiries, call ${siteConfig.phone}.`,
    ].join(' '),
  });

  return docs;
}
