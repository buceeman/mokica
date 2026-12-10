// Math problem generator for ages 6-7 (ranges 1-5, 1-10, 1-20)

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateMathTask(maxRange, activeOps) {
  const ops = activeOps && activeOps.length > 0 ? activeOps : ['addition', 'subtraction', 'complementation'];
  const op = ops[randInt(0, ops.length - 1)];

  let a = 0;
  let b = 0;
  let total = 0;
  let answer = 0;
  let equation = '';
  let hintText = '';

  if (op === 'addition') {
    total = randInt(2, maxRange);
    a = randInt(1, total - 1);
    b = total - a;
    answer = total;
    equation = `${a} + ${b} = ?`;
    hintText = `Számold meg együtt: ${a} makk és még ${b} makk!`;
  } else if (op === 'subtraction') {
    a = randInt(2, maxRange);
    b = randInt(1, a - 1);
    answer = a - b;
    total = a;
    equation = `${a} − ${b} = ?`;
    hintText = `Volt ${a} makk, ebből ${b} darabot elvettünk. Mennyi maradt?`;
  } else {
    // Complementation (Pótlás): a + ? = total OR ? + b = total
    const useAnchor = Math.random() < 0.5;
    total = useAnchor ? maxRange : randInt(Math.max(3, Math.ceil(maxRange / 2)), maxRange);
    a = randInt(1, total - 1);
    b = total - a;
    answer = b;

    if (Math.random() < 0.6) {
      equation = `${a} + ? = ${total}`;
      hintText = `Már van ${a} makk. Hány kell még, hogy ${total} legyen?`;
    } else {
      equation = `? + ${a} = ${total}`;
      hintText = `Mennyit tegyünk ${a} makkhoz, hogy összesen ${total} legyen?`;
    }
  }

  // Generate 3 unique plausible distractors within [0, maxRange]
  const optionsSet = new Set([answer]);
  const offsets = [-3, -2, -1, 1, 2, 3, -4, 4];

  for (const offset of shuffle(offsets)) {
    if (optionsSet.size >= 4) break;
    const candidate = answer + offset;
    if (candidate >= 0 && candidate <= maxRange && !optionsSet.has(candidate)) {
      optionsSet.add(candidate);
    }
  }

  // Fallback fill if range is tight (e.g., 1-5)
  let safety = 0;
  while (optionsSet.size < 4 && safety < 30) {
    const candidate = randInt(0, maxRange);
    optionsSet.add(candidate);
    safety++;
  }

  return {
    op,
    a,
    b,
    total,
    answer,
    equation,
    hintText,
    options: shuffle([...optionsSet]),
  };
}

export const OP_LABELS_HU = {
  addition: 'Összeadás',
  subtraction: 'Kivonás',
  complementation: 'Pótlás',
};
