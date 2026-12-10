// Math problem generator for ages 6-7 (ranges 1-5, 1-10, 1-20)
// Includes visual hint data, optional Hungarian story problems, and adaptive distractor generation.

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

function buildOptions(answer, maxRange) {
  const optionsSet = new Set([answer]);
  const offsets = [-3, -2, -1, 1, 2, 3, -4, 4];

  for (const offset of shuffle(offsets)) {
    if (optionsSet.size >= 4) break;
    const candidate = answer + offset;
    if (candidate >= 0 && candidate <= maxRange && !optionsSet.has(candidate)) {
      optionsSet.add(candidate);
    }
  }

  let safety = 0;
  while (optionsSet.size < 4 && safety < 30) {
    optionsSet.add(randInt(0, maxRange));
    safety++;
  }

  return shuffle([...optionsSet]);
}

function makeStory(op, a, b, total) {
  if (op === 'addition') {
    const templates = [
      `Julinak ${a} makkja volt, és talált még ${b}-t. Hány makkja lett összesen?`,
      `A fa alatt ${a} mogyoró volt, a bokorban pedig ${b}. Mennyi az összesen?`,
      `Reggel ${a} makkot gyűjtött Juli, délután még ${b}-t. Hány makkja van most?`,
    ];
    return templates[randInt(0, templates.length - 1)];
  }
  if (op === 'subtraction') {
    const templates = [
      `Julinak ${a} makkja volt, de ${b}-t megevett uzsonnára. Hány makkja maradt?`,
      `A kosárban ${a} mogyoró volt, ebből ${b} darabot odaadott a süninek. Mennyi maradt?`,
      `${a} levél volt az ágon, és ${b} elfújt a szél. Hány levél maradt?`,
    ];
    return templates[randInt(0, templates.length - 1)];
  }
  const templates = [
    `Julinak már van ${a} makkja. Hányat kell még gyűjtenie, hogy ${total} legyen?`,
    `A süninek ${total} makk kell, de csak ${a} van neki. Mennyi hiányzik még?`,
    `Egy dobozba ${total} mogyoró fér, és már ${a} benne van. Hány fér még bele?`,
  ];
  return templates[randInt(0, templates.length - 1)];
}

export function generateMathTask(maxRange, activeOps, options = {}) {
  const { includeStories = true, missedQueue = [] } = options;
  const ops = activeOps && activeOps.length > 0 ? activeOps : ['addition', 'subtraction', 'complementation'];

  // Adaptive practice: ~30% chance to revisit a previously missed task that fits current settings
  const matchingMissed = missedQueue.filter(
    (m) => m.maxRange === maxRange && ops.includes(m.op)
  );
  if (matchingMissed.length > 0 && Math.random() < 0.35) {
    const picked = matchingMissed[0];
    const useStory = includeStories && Math.random() < 0.35;
    return {
      ...picked,
      storyText: useStory ? makeStory(picked.op, picked.a, picked.b, picked.total) : null,
      options: buildOptions(picked.answer, maxRange),
      isRetryFromQueue: true,
    };
  }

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

  const useStory = includeStories && Math.random() < 0.35;

  return {
    op,
    maxRange,
    a,
    b,
    total,
    answer,
    equation,
    hintText,
    storyText: useStory ? makeStory(op, a, b, total) : null,
    options: buildOptions(answer, maxRange),
    isRetryFromQueue: false,
  };
}

export const OP_LABELS_HU = {
  addition: 'Összeadás',
  subtraction: 'Kivonás',
  complementation: 'Pótlás',
};
