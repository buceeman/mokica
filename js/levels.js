// 3 handcrafted, kid-friendly Mario-style forest levels
// Logical world height: 540, standard ground y: 450

function acornArc(startX, startY, count, spacing = 42, arcHeight = 28) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const yOffset = Math.sin(t * Math.PI) * arcHeight;
    list.push({
      x: Math.round(startX + i * spacing),
      y: Math.round(startY - yOffset),
      collected: false,
    });
  }
  return list;
}

export const LEVELS = [
  {
    id: 1,
    name: '1. pálya: Napfényes Erdő',
    skyTheme: 'sunny',
    width: 2650,
    spawn: { x: 80, y: 390 },
    platforms: [
      { x: 0, y: 450, w: 720, h: 90, type: 'ground' },
      { x: 320, y: 365, w: 150, h: 24, type: 'wood' },
      // Small stream gap (110px)
      { x: 830, y: 450, w: 680, h: 90, type: 'ground' },
      { x: 960, y: 360, w: 160, h: 24, type: 'wood' },
      { x: 1180, y: 300, w: 150, h: 24, type: 'wood' },
      // Small gap (110px)
      { x: 1620, y: 450, w: 1030, h: 90, type: 'ground' },
      { x: 1780, y: 365, w: 180, h: 24, type: 'wood' },
      { x: 2050, y: 320, w: 160, h: 24, type: 'wood' },
    ],
    mushrooms: [
      { x: 640, y: 424, w: 46, h: 26 },
      { x: 1430, y: 424, w: 46, h: 26 },
    ],
    blocks: [
      { id: 'b1', x: 375, y: 255, size: 44, reward: 'acorns', used: false },
      { id: 'b2', x: 1018, y: 245, size: 44, reward: 'superjump', used: false },
      { id: 'b3', x: 1850, y: 255, size: 44, reward: 'acorns', used: false },
    ],
    guardians: [
      { id: 'g1', x: 1320, y: 410, w: 48, h: 40, awake: false },
    ],
    beetles: [
      { x: 520, y: 424, minX: 430, maxX: 600, speed: 55, dir: 1 },
      { x: 2000, y: 424, minX: 1880, maxX: 2220, speed: 65, dir: -1 },
    ],
    acorns: [
      ...acornArc(190, 405, 3, 44, 0),
      ...acornArc(350, 325, 3, 44, 14),
      ...acornArc(735, 370, 3, 40, 32),
      ...acornArc(990, 315, 3, 46, 12),
      ...acornArc(1205, 255, 3, 44, 14),
      ...acornArc(1525, 370, 3, 40, 32),
      ...acornArc(1810, 320, 3, 46, 12),
      ...acornArc(2080, 275, 3, 44, 14),
    ],
    goal: { x: 2430, y: 310, w: 90, h: 140 },
  },
  {
    id: 2,
    name: '2. pálya: Gombás Völgy',
    skyTheme: 'meadow',
    width: 2850,
    spawn: { x: 80, y: 390 },
    platforms: [
      { x: 0, y: 450, w: 560, h: 90, type: 'ground' },
      { x: 250, y: 365, w: 140, h: 24, type: 'wood' },
      // Elevated stepping platforms
      { x: 670, y: 400, w: 180, h: 24, type: 'wood' },
      { x: 940, y: 350, w: 190, h: 24, type: 'wood' },
      // Mid ground
      { x: 1210, y: 450, w: 620, h: 90, type: 'ground' },
      { x: 1380, y: 350, w: 160, h: 24, type: 'wood' },
      { x: 1620, y: 290, w: 150, h: 24, type: 'wood' },
      // Gap with bridge platform
      { x: 1940, y: 410, w: 170, h: 24, type: 'wood' },
      { x: 2200, y: 450, w: 650, h: 90, type: 'ground' },
      { x: 2320, y: 355, w: 170, h: 24, type: 'wood' },
    ],
    mushrooms: [
      { x: 485, y: 424, w: 46, h: 26 },
      { x: 1260, y: 424, w: 46, h: 26 },
      { x: 2110, y: 384, w: 46, h: 26 },
    ],
    blocks: [
      { id: 'b1', x: 298, y: 255, size: 44, reward: 'acorns', used: false },
      { id: 'b2', x: 1015, y: 240, size: 44, reward: 'magnet', used: false },
      { id: 'b3', x: 1675, y: 180, size: 44, reward: 'superjump', used: false },
      { id: 'b4', x: 2380, y: 245, size: 44, reward: 'acorns', used: false },
    ],
    guardians: [
      { id: 'g1', x: 1750, y: 410, w: 48, h: 40, awake: false },
    ],
    beetles: [
      { x: 380, y: 424, minX: 250, maxX: 460, speed: 65, dir: 1 },
      { x: 1500, y: 424, minX: 1340, maxX: 1680, speed: 75, dir: -1 },
      { x: 2440, y: 424, minX: 2260, maxX: 2550, speed: 70, dir: 1 },
    ],
    acorns: [
      ...acornArc(160, 405, 3, 44, 0),
      ...acornArc(580, 330, 3, 38, 28),
      ...acornArc(700, 355, 3, 44, 12),
      ...acornArc(975, 305, 3, 44, 12),
      ...acornArc(1410, 305, 3, 44, 14),
      ...acornArc(1650, 245, 3, 42, 12),
      ...acornArc(1970, 365, 3, 44, 12),
      ...acornArc(2350, 310, 3, 44, 14),
    ],
    goal: { x: 2630, y: 310, w: 90, h: 140 },
  },
  {
    id: 3,
    name: '3. pálya: Tölgyfa-hegy',
    skyTheme: 'golden',
    width: 3000,
    spawn: { x: 80, y: 390 },
    platforms: [
      { x: 0, y: 450, w: 500, h: 90, type: 'ground' },
      { x: 240, y: 365, w: 150, h: 24, type: 'wood' },
      { x: 610, y: 410, w: 160, h: 24, type: 'stone' },
      { x: 880, y: 360, w: 170, h: 24, type: 'stone' },
      { x: 1160, y: 450, w: 560, h: 90, type: 'ground' },
      { x: 1310, y: 350, w: 160, h: 24, type: 'wood' },
      { x: 1550, y: 280, w: 160, h: 24, type: 'wood' },
      { x: 1830, y: 390, w: 180, h: 24, type: 'stone' },
      { x: 2120, y: 340, w: 180, h: 24, type: 'stone' },
      { x: 2390, y: 450, w: 610, h: 90, type: 'ground' },
      { x: 2490, y: 360, w: 160, h: 24, type: 'wood' },
    ],
    mushrooms: [
      { x: 430, y: 424, w: 46, h: 26 },
      { x: 1210, y: 424, w: 46, h: 26 },
      { x: 1755, y: 424, w: 46, h: 26 },
    ],
    blocks: [
      { id: 'b1', x: 295, y: 255, size: 44, reward: 'superjump', used: false },
      { id: 'b2', x: 945, y: 250, size: 44, reward: 'acorns', used: false },
      { id: 'b3', x: 1608, y: 170, size: 44, reward: 'magnet', used: false },
      { id: 'b4', x: 2190, y: 230, size: 44, reward: 'acorns', used: false },
    ],
    guardians: [
      { id: 'g1', x: 1640, y: 410, w: 48, h: 40, awake: false },
      { id: 'g2', x: 2560, y: 410, w: 48, h: 40, awake: false },
    ],
    beetles: [
      { x: 320, y: 424, minX: 200, maxX: 410, speed: 70, dir: 1 },
      { x: 1450, y: 424, minX: 1300, maxX: 1600, speed: 80, dir: -1 },
      { x: 1920, y: 364, minX: 1845, maxX: 1985, speed: 55, dir: 1 },
    ],
    acorns: [
      ...acornArc(140, 405, 3, 44, 0),
      ...acornArc(640, 365, 3, 42, 12),
      ...acornArc(915, 315, 3, 44, 12),
      ...acornArc(1340, 305, 3, 44, 14),
      ...acornArc(1580, 235, 3, 44, 14),
      ...acornArc(1865, 345, 3, 44, 12),
      ...acornArc(2155, 295, 3, 44, 12),
      ...acornArc(2520, 315, 3, 44, 14),
    ],
    goal: { x: 2790, y: 310, w: 90, h: 140 },
  },
];

export function cloneLevel(index) {
  const template = LEVELS[index % LEVELS.length];
  return JSON.parse(JSON.stringify(template));
}
