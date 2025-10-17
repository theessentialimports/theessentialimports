const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
(async () => {
  const slugs = ['lavender-essential-oil','peppermint-essential-oil','lemon-essential-oil'];
  for (const slug of slugs) {
    const prod = await p.product.findUnique({ where: { slug }, include: { variants: { orderBy: { sortOrder: 'asc' } } } });
    console.log(slug, 'variant count:', prod?.variants.length, 'labels:', prod?.variants.map(v=>v.label));
  }
  await p.$disconnect();
})();
