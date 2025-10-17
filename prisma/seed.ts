// Using require form to avoid potential type resolution hiccups during isolated type checks
// (runtime will still use generated client once prisma generate has been run)
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { PrismaClient } = require('@prisma/client');
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import * as XLSX from 'xlsx';

type VariantRow = {
  slug: string;
  label: string;
  priceCents: number;
  inStock: number;
  perUnitInfo?: string;
  processingTimeDays?: number;
  sortOrder?: number;
};

function loadVariantPricingCSV(): Record<string, VariantRow[]> | null {
  const csvPath = path.join(process.cwd(), 'data', 'variant-pricing.csv');
  if (!fs.existsSync(csvPath)) return null;
  const raw = fs.readFileSync(csvPath, 'utf8');
  const lines = raw.split(/\r?\n/).filter(l => l.trim().length && !l.startsWith('#'));
  if (!lines.length) return null;
  const [header, ...rows] = lines;
  // Basic header validation (optional)
  const expected = 'slug,label,priceCents,inStock,perUnitInfo,processingTimeDays,sortOrder';
  if (header.trim() !== expected) {
    console.warn(`variant-pricing.csv header mismatch. Expected: ${expected} Got: ${header.trim()}\nSkipping external pricing load.`);
    return null;
  }
  const map: Record<string, VariantRow[]> = {};
  for (const r of rows) {
    const parts = r.split(/,(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)/); // split commas not inside quotes
    if (parts.length < 7) continue;
    const [slug, label, priceCentsStr, inStockStr, perUnitInfoRaw, processingStr, sortStr] = parts.map(p => p.trim());
    const priceCents = Number(priceCentsStr) || 0;
    const inStock = Number(inStockStr) || 0;
    const processingTimeDays = processingStr ? Number(processingStr) : undefined;
    const sortOrder = sortStr ? Number(sortStr) : undefined;
    const perUnitInfo = perUnitInfoRaw ? (perUnitInfoRaw === '""' ? undefined : perUnitInfoRaw) : undefined;
    const row: VariantRow = { slug, label, priceCents, inStock, perUnitInfo, processingTimeDays, sortOrder };
    if (!map[slug]) map[slug] = [];
    map[slug].push(row);
  }
  // Ensure ordering & ensure zero priced "Contact us" remains last if present
  for (const key of Object.keys(map)) {
    const arr = map[key];
    arr.sort((a,b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    const contact = arr.filter(v => v.priceCents === 0);
    const rest = arr.filter(v => v.priceCents !== 0);
    map[key] = [...rest, ...contact];
  }
  return map;
}

function loadVariantPricingXLSX(): Record<string, VariantRow[]> | null {
  const xlsxPath = path.join(process.cwd(), 'data', 'variant-pricing.xlsx');
  if (!fs.existsSync(xlsxPath)) return null;
  try {
    const wb = XLSX.readFile(xlsxPath);
    const sheetName = wb.SheetNames[0];
    const sheet = wb.Sheets[sheetName];
    const json: any[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });
    const map: Record<string, VariantRow[]> = {};
    for (const row of json) {
      const slug = String(row.slug || row.Slug || '').trim();
      const label = String(row.label || row.Label || '').trim();
      if (!slug || !label) continue;
      const priceCents = Number(row.priceCents || row.PriceCents || 0) || 0;
      const inStock = Number(row.inStock || row.InStock || 0) || 0;
      const perUnitInfo = String(row.perUnitInfo || row.PerUnitInfo || '').trim() || undefined;
      const processingTimeDaysRaw = row.processingTimeDays || row.ProcessingTimeDays || row.processing || row.Processing;
      const processingTimeDays = processingTimeDaysRaw !== undefined && processingTimeDaysRaw !== '' ? Number(processingTimeDaysRaw) : undefined;
      const sortOrderRaw = row.sortOrder || row.SortOrder || row.order || row.Order;
      const sortOrder = sortOrderRaw !== undefined && sortOrderRaw !== '' ? Number(sortOrderRaw) : undefined;
      const obj: VariantRow = { slug, label, priceCents, inStock, perUnitInfo, processingTimeDays, sortOrder };
      if (!map[slug]) map[slug] = [];
      map[slug].push(obj);
    }
    for (const key of Object.keys(map)) {
      const arr = map[key];
      arr.sort((a,b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
      const contact = arr.filter(v => v.priceCents === 0);
      const rest = arr.filter(v => v.priceCents !== 0);
      map[key] = [...rest, ...contact];
    }
    return map;
  } catch (e) {
    console.warn('Failed to load variant-pricing.xlsx, falling back to CSV or embedded seeds.', e);
    return null;
  }
}

const prisma = new PrismaClient();

async function main() {
  const categories = [
    { name: 'Essential Oils', slug: 'essential-oils', description: 'Pure, aromatic essential oils.' },
    { name: 'Carrier Oils', slug: 'carrier-oils', description: 'Nourishing carrier oils for dilution.' },
    { name: 'Luxury Oils', slug: 'luxury-oils', description: 'Premium rare and exotic oils.' }
  ];

  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
  }

  // Allowed product list per current requirements (any other previously seeded oils will be removed)
  const products = [
    {
      name: 'Lavender Oil',
      slug: 'lavender-essential-oil',
      categorySlug: 'essential-oils',
      shortDescription: 'Calming & floral',
      description: 'A versatile oil known for its calming aroma and skin-soothing properties.',
      origin: 'France',
      aromaProfile: 'Floral, herbaceous',
      unitSize: '15ml',
      priceCents: 1299,
      imageUrl: '/images/lavender.jpg',
      isFeatured: true
    },
    {
      name: 'Peppermint Oil',
      slug: 'peppermint-essential-oil',
      categorySlug: 'essential-oils',
      shortDescription: 'Cooling & invigorating',
      description: 'Invigorating oil with menthol freshness ideal for focus and clarity.',
      origin: 'India',
      aromaProfile: 'Minty, sharp',
      unitSize: '15ml',
      priceCents: 999,
      imageUrl: '/images/peppermint.jpg'
    },
    {
      name: 'Rose Oil',
      slug: 'rose-essential-oil',
      categorySlug: 'essential-oils',
      shortDescription: 'Romantic & uplifting',
      description: 'Classic floral oil cherished for emotional balance and luxury blends.',
      origin: 'Turkey',
      aromaProfile: 'Rich, floral, sweet',
      unitSize: '5ml',
      priceCents: 3999,
      imageUrl: '/images/rose.jpg'
    },
    {
      name: 'Vetivert Oil',
      slug: 'vetivert-essential-oil',
      categorySlug: 'essential-oils',
      shortDescription: 'Grounding & earthy',
      description: 'Deep earthy base note prized in perfumery and calming blends.',
      origin: 'Haiti',
      aromaProfile: 'Earthy, smoky, woody',
      unitSize: '10ml',
      priceCents: 2499,
      imageUrl: '/images/vetivert.jpg',
      isFeatured: true
    },
    {
      name: 'Bergamot Oil',
      slug: 'bergamot-essential-oil',
      categorySlug: 'essential-oils',
      shortDescription: 'Bright & citrusy',
      description: 'Uplifting citrus oil used for mood balance and fresh accords.',
      origin: 'Italy',
      aromaProfile: 'Citrus, sweet, slightly floral',
      unitSize: '15ml',
      priceCents: 1499,
    imageUrl: '/images/Bergamot.jpg'
    },
    {
      name: 'Cinnamon Bark Oil',
      slug: 'cinnamon-bark-essential-oil',
      categorySlug: 'essential-oils',
      shortDescription: 'Warm & spicy',
      description: 'Potent warming oil used sparingly for diffusion and blends.',
      origin: 'Sri Lanka',
      aromaProfile: 'Spicy, sweet, warm',
      unitSize: '10ml',
      priceCents: 1599,
    imageUrl: '/images/Cinnamon.jpg'
    },
    {
      name: 'Eucalyptus Oil',
      slug: 'eucalyptus-essential-oil',
      categorySlug: 'essential-oils',
      shortDescription: 'Clearing & refreshing',
      description: 'Classic oil supporting clear breathing and invigorating spaces.',
      origin: 'Australia',
      aromaProfile: 'Camphoraceous, fresh',
      unitSize: '15ml',
      priceCents: 899,
      imageUrl: '/images/eucalyptus.jpg',
      isFeatured: true
    },
    {
      name: 'Geranium Oil',
      slug: 'geranium-essential-oil',
      categorySlug: 'essential-oils',
      shortDescription: 'Balancing & floral',
      description: 'Versatile floral oil often used for skin harmony and emotional balance.',
      origin: 'Egypt',
      aromaProfile: 'Floral, rosy, green',
      unitSize: '15ml',
      priceCents: 1799,
    imageUrl: '/images/Geranium.jpg'
    },
    {
      name: 'Juniper Berry Oil',
      slug: 'juniper-berry-essential-oil',
      categorySlug: 'essential-oils',
      shortDescription: 'Crisp & purifying',
      description: 'Refreshing oil traditionally used for cleansing and clarity.',
      origin: 'Hungary',
      aromaProfile: 'Fresh, piney, slightly fruity',
      unitSize: '10ml',
      priceCents: 1599,
    imageUrl: '/images/Juniperberry.jpg',
      isFeatured: true
    },
    {
      name: 'Lemon Oil',
      slug: 'lemon-essential-oil',
      categorySlug: 'essential-oils',
      shortDescription: 'Fresh & clean',
      description: 'Zesty oil popular for diffusion, cleaning blends, and uplifting mood.',
      origin: 'Spain',
      aromaProfile: 'Sharp, citrus, bright',
      unitSize: '15ml',
      priceCents: 899,
    imageUrl: '/images/Lemon.jpg'
    },
    {
      name: 'Lemongrass Oil',
      slug: 'lemongrass-essential-oil',
      categorySlug: 'essential-oils',
      shortDescription: 'Lemony & herbaceous',
      description: 'Sharp, energizing aroma widely used in freshening blends.',
      origin: 'India',
      aromaProfile: 'Citrus, grassy, sharp',
      unitSize: '15ml',
      priceCents: 999,
    imageUrl: '/images/Lemongrass.jpg'
    },
    {
      name: 'Orange Oil',
      slug: 'orange-essential-oil',
      categorySlug: 'essential-oils',
      shortDescription: 'Bright & sweet citrus',
      description: 'Cheerful citrus oil popular for uplifting and freshening blends.',
      origin: 'Brazil',
      aromaProfile: 'Sweet, citrus, juicy',
      unitSize: '15ml',
      priceCents: 899,
      imageUrl: '/images/orange.jpg'
    },
    {
      name: 'Patchouli Oil',
      slug: 'patchouli-essential-oil',
      categorySlug: 'essential-oils',
      shortDescription: 'Deep & grounding',
      description: 'Earthy base note often used in perfumery and balancing blends.',
      origin: 'Indonesia',
      aromaProfile: 'Earthy, sweet, woody',
      unitSize: '15ml',
      priceCents: 1399,
      imageUrl: '/images/patchouli.jpg'
    },
    {
      name: 'Palmarosa Oil',
      slug: 'palmarosa-essential-oil',
      categorySlug: 'essential-oils',
      shortDescription: 'Soft & rosy-grassy',
      description: 'Gentle floral-grassy note used for skin care and blends.',
      origin: 'India',
      aromaProfile: 'Floral, rosy, fresh',
      unitSize: '15ml',
      priceCents: 1399,
      imageUrl: '/images/palmarosa.jpg'
    },
    {
      name: 'Rosemary Oil',
      slug: 'rosemary-essential-oil',
      categorySlug: 'essential-oils',
      shortDescription: 'Herbaceous & clarifying',
      description: 'Stimulating oil valued for focus and hair/scalp formulations.',
      origin: 'Morocco',
      aromaProfile: 'Herbaceous, camphoraceous',
      unitSize: '15ml',
      priceCents: 1099,
      imageUrl: '/images/rosemary.jpg'
    },
    {
      name: 'Ylang Ylang Oil',
      slug: 'ylang-ylang-essential-oil',
      categorySlug: 'essential-oils',
      shortDescription: 'Exotic & floral-sweet',
      description: 'Intense floral note used to add richness to blends and perfumes.',
      origin: 'Madagascar',
      aromaProfile: 'Heavy, sweet, floral',
      unitSize: '10ml',
      priceCents: 2199,
    imageUrl: '/images/YlangYlang.jpg',
      isFeatured: true
    },
    {
      name: 'Jojoba Oil',
      slug: 'jojoba-oil',
      categorySlug: 'carrier-oils',
      shortDescription: 'Balancing & protective',
      description: 'Closely resembles skin sebum; excellent for facial blends.',
      origin: 'USA',
      aromaProfile: 'Neutral',
      unitSize: '100ml',
      priceCents: 1899,
      imageUrl: '/images/jojoba.jpg'
    },
    {
      name: 'Coconut Oil',
      slug: 'coconut-oil',
      categorySlug: 'carrier-oils',
      shortDescription: 'Light & versatile carrier',
      description: 'Popular carrier oil prized for skin moisturizing and dilution of essential oils.',
      origin: 'Philippines',
      aromaProfile: 'Neutral, faintly nutty',
      unitSize: '100ml',
      priceCents: 1299,
      imageUrl: '/images/coconut.jpg'
    }
  ];

  for (const p of products) {
    const category = await prisma.category.findUnique({ where: { slug: p.categorySlug } });
    if (!category) continue;
    const { categorySlug, ...data } = p as any;
    const isFeatured = !!data.isFeatured; // ensure boolean
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: { imageUrl: data.imageUrl, isFeatured, name: data.name },
      create: { ...data, isFeatured, categoryId: category.id },
    });
  }

  // Seed variants (multi-size tiers) - now extended for all products
  // We first attempt to load dynamic pricing from data/variant-pricing.csv. If not present or invalid, fall back to embedded seeds.
  let variantSeeds: Record<string, Array<{ label: string; priceCents: number; inStock: number; processingTimeDays?: number; sizeDisplay?: string; perUnitInfo?: string; sortOrder?: number }>> =
    loadVariantPricingXLSX() ||
    loadVariantPricingCSV() || {
    'lavender-essential-oil': [
      { label: '15 ml', priceCents: 1299, inStock: 120, sortOrder: 1 },
      { label: '100 ml', priceCents: 5499, inStock: 60, perUnitInfo: '$54.99 / 100ml', sortOrder: 2 },
      { label: '500 ml', priceCents: 19999, inStock: 20, perUnitInfo: '$39.99 / 100ml', sortOrder: 3 },
      { label: '1 kg', priceCents: 34999, inStock: 8, perUnitInfo: '$34.99 / 100ml', sortOrder: 4 },
      { label: '5 kg', priceCents: 152499, inStock: 2, perUnitInfo: '$30.49 / 100ml', processingTimeDays: 5, sortOrder: 5 },
      { label: '12 kg', priceCents: 339999, inStock: 1, perUnitInfo: '$28.33 / 100ml', processingTimeDays: 7, sortOrder: 6 },
      { label: '20 kg', priceCents: 529999, inStock: 0, perUnitInfo: '$26.50 / 100ml', processingTimeDays: 10, sortOrder: 7 },
      { label: '185 kg', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 14, sortOrder: 8 }
    ],
    'peppermint-essential-oil': [
      { label: '15 ml', priceCents: 999, inStock: 150, sortOrder: 1 },
      { label: '100 ml', priceCents: 4299, inStock: 80, perUnitInfo: '$42.99 / 100ml', sortOrder: 2 },
      { label: '500 ml', priceCents: 15499, inStock: 25, perUnitInfo: '$30.99 / 100ml', sortOrder: 3 },
      { label: '1 kg', priceCents: 27499, inStock: 10, perUnitInfo: '$27.49 / 100ml', sortOrder: 4 },
      { label: '5 kg', priceCents: 124999, inStock: 2, perUnitInfo: '$25.00 / 100ml', processingTimeDays: 5, sortOrder: 5 },
      { label: '12 kg', priceCents: 269999, inStock: 1, perUnitInfo: '$22.50 / 100ml', processingTimeDays: 7, sortOrder: 6 },
      { label: '20 kg', priceCents: 429999, inStock: 0, perUnitInfo: '$21.50 / 100ml', processingTimeDays: 10, sortOrder: 7 },
      { label: '185 kg', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 14, sortOrder: 8 }
    ],
    'lemon-essential-oil': [
      { label: '15 ml', priceCents: 899, inStock: 180, sortOrder: 1 },
      { label: '100 ml', priceCents: 1499, inStock: 90, perUnitInfo: '$14.99 / 100ml', sortOrder: 2 },
      { label: '500 ml', priceCents: 5299, inStock: 40, perUnitInfo: '$10.60 / 100ml', sortOrder: 3 },
      { label: '1 L', priceCents: 9099, inStock: 25, perUnitInfo: '$9.10 / 100ml', sortOrder: 4 },
      { label: '5 kg', priceCents: 38751, inStock: 6, perUnitInfo: '$77.51 / kg', processingTimeDays: 5, sortOrder: 5 },
      { label: '12 kg', priceCents: 85378, inStock: 3, perUnitInfo: '$71.15 / kg', processingTimeDays: 7, sortOrder: 6 },
      { label: '20 kg', priceCents: 137778, inStock: 2, perUnitInfo: '$68.89 / kg', processingTimeDays: 10, sortOrder: 7 },
      { label: '185 kg', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 14, sortOrder: 8 }
    ],
    'orange-essential-oil': [
      { label: '15 ml', priceCents: 899, inStock: 150, sortOrder: 1 },
      { label: '100 ml', priceCents: 1599, inStock: 85, perUnitInfo: '$15.99 / 100ml', sortOrder: 2 },
      { label: '500 ml', priceCents: 5799, inStock: 30, perUnitInfo: '$11.60 / 100ml', sortOrder: 3 },
      { label: '1 kg', priceCents: 9999, inStock: 18, perUnitInfo: '$10.00 / 100ml', sortOrder: 4 },
      { label: '5 kg', priceCents: 45499, inStock: 4, perUnitInfo: '$91.00 / kg', processingTimeDays: 5, sortOrder: 5 },
      { label: '12 kg', priceCents: 99999, inStock: 2, perUnitInfo: '$83.33 / kg', processingTimeDays: 7, sortOrder: 6 },
      { label: '20 kg', priceCents: 164999, inStock: 1, perUnitInfo: '$82.50 / kg', processingTimeDays: 10, sortOrder: 7 },
      { label: '185 kg', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 14, sortOrder: 8 }
    ],
    'lemongrass-essential-oil': [
      { label: '15 ml', priceCents: 999, inStock: 140, sortOrder: 1 },
      { label: '100 ml', priceCents: 1899, inStock: 70, perUnitInfo: '$18.99 / 100ml', sortOrder: 2 },
      { label: '500 ml', priceCents: 6699, inStock: 28, perUnitInfo: '$13.40 / 100ml', sortOrder: 3 },
      { label: '1 kg', priceCents: 11499, inStock: 15, perUnitInfo: '$11.50 / 100ml', sortOrder: 4 },
      { label: '5 kg', priceCents: 52499, inStock: 4, perUnitInfo: '$105.00 / kg', processingTimeDays: 5, sortOrder: 5 },
      { label: '12 kg', priceCents: 114999, inStock: 2, perUnitInfo: '$95.83 / kg', processingTimeDays: 7, sortOrder: 6 },
      { label: '20 kg', priceCents: 184999, inStock: 1, perUnitInfo: '$92.50 / kg', processingTimeDays: 10, sortOrder: 7 },
      { label: '185 kg', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 14, sortOrder: 8 }
    ],
    'bergamot-essential-oil': [
      { label: '15 ml', priceCents: 1499, inStock: 120, sortOrder: 1 },
      { label: '100 ml', priceCents: 6499, inStock: 55, perUnitInfo: '$64.99 / 100ml', sortOrder: 2 },
      { label: '500 ml', priceCents: 22999, inStock: 18, perUnitInfo: '$46.00 / 100ml', sortOrder: 3 },
      { label: '1 kg', priceCents: 39999, inStock: 10, perUnitInfo: '$40.00 / 100ml', sortOrder: 4 },
      { label: '5 kg', priceCents: 182499, inStock: 2, perUnitInfo: '$36.50 / 100ml', processingTimeDays: 5, sortOrder: 5 },
      { label: '12 kg', priceCents: 409999, inStock: 1, perUnitInfo: '$34.17 / 100ml', processingTimeDays: 7, sortOrder: 6 },
      { label: '20 kg', priceCents: 659999, inStock: 0, perUnitInfo: '$33.00 / 100ml', processingTimeDays: 10, sortOrder: 7 },
      { label: '185 kg', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 14, sortOrder: 8 }
    ],
    'cinnamon-bark-essential-oil': [
      { label: '10 ml', priceCents: 1599, inStock: 110, sortOrder: 1 },
      { label: '50 ml', priceCents: 5999, inStock: 50, perUnitInfo: '$119.98 / 100ml', sortOrder: 2 },
      { label: '100 ml', priceCents: 10999, inStock: 35, perUnitInfo: '$109.99 / 100ml', sortOrder: 3 },
      { label: '500 ml', priceCents: 44999, inStock: 12, perUnitInfo: '$90.00 / 100ml', sortOrder: 4 },
      { label: '1 kg', priceCents: 78999, inStock: 6, perUnitInfo: '$79.00 / 100ml', sortOrder: 5 },
      { label: '5 kg', priceCents: 374999, inStock: 2, perUnitInfo: '$75.00 / 100ml', processingTimeDays: 7, sortOrder: 6 },
      { label: '20 kg', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 14, sortOrder: 7 }
    ],
    'eucalyptus-essential-oil': [
      { label: '15 ml', priceCents: 899, inStock: 200, sortOrder: 1 },
      { label: '100 ml', priceCents: 1899, inStock: 95, perUnitInfo: '$18.99 / 100ml', sortOrder: 2 },
      { label: '500 ml', priceCents: 6999, inStock: 34, perUnitInfo: '$14.00 / 100ml', sortOrder: 3 },
      { label: '1 kg', priceCents: 11999, inStock: 18, perUnitInfo: '$12.00 / 100ml', sortOrder: 4 },
      { label: '5 kg', priceCents: 54999, inStock: 4, perUnitInfo: '$110.00 / kg', processingTimeDays: 5, sortOrder: 5 },
      { label: '12 kg', priceCents: 122999, inStock: 2, perUnitInfo: '$102.50 / kg', processingTimeDays: 7, sortOrder: 6 },
      { label: '20 kg', priceCents: 194999, inStock: 1, perUnitInfo: '$97.50 / kg', processingTimeDays: 10, sortOrder: 7 },
      { label: '185 kg', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 14, sortOrder: 8 }
    ],
    'geranium-essential-oil': [
      { label: '15 ml', priceCents: 1799, inStock: 130, sortOrder: 1 },
      { label: '100 ml', priceCents: 7499, inStock: 60, perUnitInfo: '$74.99 / 100ml', sortOrder: 2 },
      { label: '500 ml', priceCents: 26999, inStock: 22, perUnitInfo: '$54.00 / 100ml', sortOrder: 3 },
      { label: '1 kg', priceCents: 46999, inStock: 10, perUnitInfo: '$47.00 / 100ml', sortOrder: 4 },
      { label: '5 kg', priceCents: 214999, inStock: 2, perUnitInfo: '$43.00 / 100ml', processingTimeDays: 7, sortOrder: 5 },
      { label: '12 kg', priceCents: 469999, inStock: 1, perUnitInfo: '$39.17 / 100ml', processingTimeDays: 10, sortOrder: 6 },
      { label: '20 kg', priceCents: 739999, inStock: 0, perUnitInfo: '$37.00 / 100ml', processingTimeDays: 12, sortOrder: 7 },
      { label: '185 kg', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 16, sortOrder: 8 }
    ],
    'juniper-berry-essential-oil': [
      { label: '10 ml', priceCents: 1599, inStock: 140, sortOrder: 1 },
      { label: '50 ml', priceCents: 5799, inStock: 70, perUnitInfo: '$115.98 / 100ml', sortOrder: 2 },
      { label: '100 ml', priceCents: 9999, inStock: 40, perUnitInfo: '$99.99 / 100ml', sortOrder: 3 },
      { label: '500 ml', priceCents: 40999, inStock: 16, perUnitInfo: '$82.00 / 100ml', sortOrder: 4 },
      { label: '1 kg', priceCents: 69999, inStock: 8, perUnitInfo: '$70.00 / 100ml', sortOrder: 5 },
      { label: '5 kg', priceCents: 329999, inStock: 2, perUnitInfo: '$66.00 / 100ml', processingTimeDays: 7, sortOrder: 6 },
      { label: '20 kg', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 14, sortOrder: 7 }
    ],
    'rose-essential-oil': [
      { label: '5 ml', priceCents: 3999, inStock: 90, sortOrder: 1 },
      { label: '15 ml', priceCents: 10999, inStock: 45, perUnitInfo: '$73.33 / 5ml', sortOrder: 2 },
      { label: '30 ml', priceCents: 19999, inStock: 25, perUnitInfo: '$66.66 / 5ml', sortOrder: 3 },
      { label: '100 ml', priceCents: 59999, inStock: 10, perUnitInfo: '$59.99 / 5ml', sortOrder: 4 },
      { label: '500 ml', priceCents: 259999, inStock: 4, perUnitInfo: '$52.00 / 5ml', sortOrder: 5 },
      { label: '1 kg', priceCents: 459999, inStock: 2, perUnitInfo: '$46.00 / 5ml', processingTimeDays: 7, sortOrder: 6 },
      { label: '5 kg', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 14, sortOrder: 7 }
    ],
    'vetivert-essential-oil': [
      { label: '10 ml', priceCents: 2499, inStock: 100, sortOrder: 1 },
      { label: '50 ml', priceCents: 8999, inStock: 50, perUnitInfo: '$179.98 / 100ml', sortOrder: 2 },
      { label: '100 ml', priceCents: 15999, inStock: 28, perUnitInfo: '$159.99 / 100ml', sortOrder: 3 },
      { label: '500 ml', priceCents: 64999, inStock: 8, perUnitInfo: '$130.00 / 100ml', sortOrder: 4 },
      { label: '1 kg', priceCents: 114999, inStock: 4, perUnitInfo: '$115.00 / 100ml', sortOrder: 5 },
      { label: '5 kg', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 10, sortOrder: 6 }
    ],
    'patchouli-essential-oil': [
      { label: '15 ml', priceCents: 1399, inStock: 150, sortOrder: 1 },
      { label: '100 ml', priceCents: 5899, inStock: 70, perUnitInfo: '$58.99 / 100ml', sortOrder: 2 },
      { label: '500 ml', priceCents: 21499, inStock: 22, perUnitInfo: '$43.00 / 100ml', sortOrder: 3 },
      { label: '1 kg', priceCents: 37499, inStock: 10, perUnitInfo: '$37.50 / 100ml', sortOrder: 4 },
      { label: '5 kg', priceCents: 169999, inStock: 2, perUnitInfo: '$34.00 / 100ml', processingTimeDays: 7, sortOrder: 5 },
      { label: '20 kg', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 14, sortOrder: 6 }
    ],
    'palmarosa-essential-oil': [
      { label: '15 ml', priceCents: 1399, inStock: 140, sortOrder: 1 },
      { label: '100 ml', priceCents: 5799, inStock: 65, perUnitInfo: '$57.99 / 100ml', sortOrder: 2 },
      { label: '500 ml', priceCents: 19999, inStock: 20, perUnitInfo: '$40.00 / 100ml', sortOrder: 3 },
      { label: '1 kg', priceCents: 34999, inStock: 9, perUnitInfo: '$35.00 / 100ml', sortOrder: 4 },
      { label: '5 kg', priceCents: 157499, inStock: 2, perUnitInfo: '$31.50 / 100ml', processingTimeDays: 7, sortOrder: 5 },
      { label: '20 kg', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 14, sortOrder: 6 }
    ],
    'rosemary-essential-oil': [
      { label: '15 ml', priceCents: 1099, inStock: 160, sortOrder: 1 },
      { label: '100 ml', priceCents: 4299, inStock: 80, perUnitInfo: '$42.99 / 100ml', sortOrder: 2 },
      { label: '500 ml', priceCents: 15499, inStock: 26, perUnitInfo: '$31.00 / 100ml', sortOrder: 3 },
      { label: '1 kg', priceCents: 27499, inStock: 12, perUnitInfo: '$27.50 / 100ml', sortOrder: 4 },
      { label: '5 kg', priceCents: 124999, inStock: 3, perUnitInfo: '$25.00 / 100ml', processingTimeDays: 7, sortOrder: 5 },
      { label: '20 kg', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 14, sortOrder: 6 }
    ],
    'ylang-ylang-essential-oil': [
      { label: '10 ml', priceCents: 2199, inStock: 100, sortOrder: 1 },
      { label: '50 ml', priceCents: 7899, inStock: 55, perUnitInfo: '$157.98 / 100ml', sortOrder: 2 },
      { label: '100 ml', priceCents: 13999, inStock: 32, perUnitInfo: '$139.99 / 100ml', sortOrder: 3 },
      { label: '500 ml', priceCents: 56999, inStock: 10, perUnitInfo: '$114.00 / 100ml', sortOrder: 4 },
      { label: '1 kg', priceCents: 99999, inStock: 5, perUnitInfo: '$100.00 / 100ml', sortOrder: 5 },
      { label: '5 kg', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 12, sortOrder: 6 }
    ],
    'jojoba-oil': [
      { label: '100 ml', priceCents: 1899, inStock: 180, sortOrder: 1 },
      { label: '250 ml', priceCents: 3799, inStock: 120, perUnitInfo: '$15.20 / 100ml', sortOrder: 2 },
      { label: '500 ml', priceCents: 6299, inStock: 70, perUnitInfo: '$12.60 / 100ml', sortOrder: 3 },
      { label: '1 L', priceCents: 10999, inStock: 40, perUnitInfo: '$11.00 / 100ml', sortOrder: 4 },
      { label: '5 L', priceCents: 49999, inStock: 10, perUnitInfo: '$10.00 / 100ml', sortOrder: 5 },
      { label: '20 L', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 10, sortOrder: 6 }
    ],
    'coconut-oil': [
      { label: '100 ml', priceCents: 1299, inStock: 200, sortOrder: 1 },
      { label: '250 ml', priceCents: 2399, inStock: 140, perUnitInfo: '$9.60 / 100ml', sortOrder: 2 },
      { label: '500 ml', priceCents: 3999, inStock: 90, perUnitInfo: '$8.00 / 100ml', sortOrder: 3 },
      { label: '1 L', priceCents: 6999, inStock: 55, perUnitInfo: '$7.00 / 100ml', sortOrder: 4 },
      { label: '5 L', priceCents: 31999, inStock: 15, perUnitInfo: '$6.40 / 100ml', sortOrder: 5 },
      { label: '20 L', priceCents: 0, inStock: 0, perUnitInfo: 'Contact us', processingTimeDays: 10, sortOrder: 6 }
    ]
  };

  for (const slug of Object.keys(variantSeeds)) {
    const product = await prisma.product.findUnique({ where: { slug } });
    if (!product) continue;
    const variants = variantSeeds[slug];
    for (const v of variants) {
      await prisma.productVariant.upsert({
        where: { productId_label: { productId: product.id, label: v.label } },
        update: { priceCents: v.priceCents, inStock: v.inStock, perUnitInfo: v.perUnitInfo, processingTimeDays: v.processingTimeDays ?? 3, sortOrder: v.sortOrder ?? 0 },
        create: { productId: product.id, label: v.label, priceCents: v.priceCents, inStock: v.inStock, perUnitInfo: v.perUnitInfo, processingTimeDays: v.processingTimeDays ?? 3, sortOrder: v.sortOrder ?? 0 }
      });
    }
    // Optionally prune removed variant labels for that product
    const keepLabels = variants.map(v => v.label);
    await prisma.productVariant.deleteMany({ where: { productId: product.id, label: { notIn: keepLabels } } });
  }

  // Prune any products not in the allowed list of slugs
  const allowedSlugs = products.map(p => p.slug);
  const deleted = await prisma.product.deleteMany({
    where: { slug: { notIn: allowedSlugs } }
  });
  if (deleted.count) {
    console.log(`Pruned ${deleted.count} product(s) not in allowed list.`);
  }

  console.log('Seed complete.');
}

async function seedAdmin() {
  const username = 'sharath';
  const email = 'sharath@example.com';
  const password = process.env.ADMIN_PASSWORD || 'ChangeMeAdmin123!';
  const existing = await prisma.user.findFirst({ where: { OR: [{ username }, { email }] } });
  if (existing) {
    console.log('Admin user already exists.');
    return;
  }
  const hash = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: {
      username,
      email,
      name: 'Sharath Prasad',
      firstName: 'Sharath',
      lastName: 'Prasad',
      passwordHash: hash,
      role: 'ADMIN'
    }
  });
  console.log(`Admin user created. Username: ${username} Password: ${password}`);
}

main().then(seedAdmin).catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
