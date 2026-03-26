const board = document.getElementById("board");
const modeInput = document.getElementById("mode");
const gridSizeInput = document.getElementById("gridSize");
const emptyRatioInput = document.getElementById("emptyRatio");
const thresholdInput = document.getElementById("threshold");
const moveQuotaInput = document.getElementById("moveQuota");
const priceStrengthInput = document.getElementById("priceStrength");
const incomeGapInput = document.getElementById("incomeGap");
const budgetRatioInput = document.getElementById("budgetRatio");
const amenityWeightInput = document.getElementById("amenityWeight");

const gridSizeValue = document.getElementById("gridSizeValue");
const emptyRatioValue = document.getElementById("emptyRatioValue");
const thresholdValue = document.getElementById("thresholdValue");
const moveQuotaValue = document.getElementById("moveQuotaValue");
const priceStrengthValue = document.getElementById("priceStrengthValue");
const incomeGapValue = document.getElementById("incomeGapValue");
const budgetRatioValue = document.getElementById("budgetRatioValue");
const amenityWeightValue = document.getElementById("amenityWeightValue");

const satisfactionRate = document.getElementById("satisfactionRate");
const segregationRate = document.getElementById("segregationRate");
const avgPrice = document.getElementById("avgPrice");
const affordableVacancies = document.getElementById("affordableVacancies");
const emptyCount = document.getElementById("emptyCount");
const stepCount = document.getElementById("stepCount");
const statusText = document.getElementById("statusText");
const hoverInfo = document.getElementById("hoverInfo");
const modeDescription = document.getElementById("modeDescription");
const resetButton = document.getElementById("resetButton");
const stepButton = document.getElementById("stepButton");
const toggleButton = document.getElementById("toggleButton");

const EMPTY = 0;
const GROUP_A = 1;
const GROUP_B = 2;
const OFFSETS = [-1, 0, 1];

let size = Number(gridSizeInput.value);
let emptyRatio = Number(emptyRatioInput.value);
let threshold = Number(thresholdInput.value);
let moveQuota = Number(moveQuotaInput.value);
let priceStrength = Number(priceStrengthInput.value);
let incomeGap = Number(incomeGapInput.value);
let budgetRatio = Number(budgetRatioInput.value);
let amenityWeight = Number(amenityWeightInput.value);
let mode = modeInput.value;
let steps = 0;
let timer = null;

let agents = [];
let prices = [];
let amenities = [];

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function randomNormal(mean, spread) {
  const u1 = Math.random() || 0.0001;
  const u2 = Math.random() || 0.0001;
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + z * spread;
}

function updateLabels() {
  gridSizeValue.value = `${size} x ${size}`;
  emptyRatioValue.value = `${Math.round(emptyRatio * 100)}%`;
  thresholdValue.value = `${Math.round(threshold * 100)}%`;
  moveQuotaValue.value = String(moveQuota);
  priceStrengthValue.value = priceStrength.toFixed(2);
  incomeGapValue.value = incomeGap.toFixed(2);
  budgetRatioValue.value = budgetRatio.toFixed(2);
  amenityWeightValue.value = amenityWeight.toFixed(2);

  modeDescription.textContent = mode === "classic"
    ? "经典模式只按相似邻居阈值决定是否搬迁，不考虑房价和预算。"
    : "市场约束模式下，住户只会在可负担空位里寻找更高效用的位置，效用同时受相似性、区位和房价压力影响。";
}

function createLandscape() {
  prices = [];
  amenities = [];
  const center = (size - 1) / 2;

  for (let row = 0; row < size; row += 1) {
    const priceRow = [];
    const amenityRow = [];

    for (let col = 0; col < size; col += 1) {
      const dx = (col - center) / center;
      const dy = (row - center) / center;
      const radial = Math.sqrt(dx * dx + dy * dy);
      const corePremium = 1 - clamp(radial, 0, 1);
      const corridorPremium = (Math.sin((col / size) * Math.PI * 2) + 1) / 2;
      const localNoise = Math.random() * 0.18;
      const amenity = clamp(0.25 + corePremium * 0.45 + corridorPremium * 0.2 + localNoise, 0, 1);
      const price = clamp(70 + amenity * 90 + priceStrength * 110 + corePremium * priceStrength * 90, 40, 260);

      amenityRow.push(amenity);
      priceRow.push(price);
    }

    prices.push(priceRow);
    amenities.push(amenityRow);
  }
}

function createAgent(group) {
  const meanIncome = group === GROUP_A ? 150 + incomeGap * 55 : 150 - incomeGap * 55;
  const income = clamp(randomNormal(meanIncome, 18), 70, 260);
  return { group, income };
}

function createInitialGrid() {
  const total = size * size;
  const emptySlots = Math.round(total * emptyRatio);
  const occupied = total - emptySlots;
  const groupASlots = Math.floor(occupied / 2);
  const groupBSlots = occupied - groupASlots;

  const pool = [
    ...Array(groupASlots).fill(null).map(() => createAgent(GROUP_A)),
    ...Array(groupBSlots).fill(null).map(() => createAgent(GROUP_B)),
    ...Array(emptySlots).fill(null),
  ];

  shuffle(pool);
  agents = [];

  for (let row = 0; row < size; row += 1) {
    agents.push(pool.slice(row * size, row * size + size));
  }

  steps = 0;
}

function getNeighborAgents(row, col) {
  const list = [];

  for (const dy of OFFSETS) {
    for (const dx of OFFSETS) {
      if (dx === 0 && dy === 0) {
        continue;
      }

      const nextRow = row + dy;
      const nextCol = col + dx;

      if (nextRow < 0 || nextRow >= size || nextCol < 0 || nextCol >= size) {
        continue;
      }

      const candidate = agents[nextRow][nextCol];
      if (candidate) {
        list.push(candidate);
      }
    }
  }

  return list;
}

function getSimilarityRatio(row, col, groupOverride) {
  const agent = groupOverride ? { group: groupOverride } : agents[row][col];
  if (!agent) {
    return 1;
  }

  const neighbors = getNeighborAgents(row, col);
  if (neighbors.length === 0) {
    return 1;
  }

  const sameGroup = neighbors.filter((neighbor) => neighbor.group === agent.group).length;
  return sameGroup / neighbors.length;
}

function getCurrentUtility(row, col) {
  const agent = agents[row][col];
  if (!agent) {
    return 0;
  }

  const similarity = getSimilarityRatio(row, col);
  if (mode === "classic") {
    return similarity;
  }

  const price = prices[row][col];
  const affordability = clamp((agent.income * budgetRatio - price) / 80, -1, 1);
  const amenity = amenities[row][col];
  return similarity * 0.5 + amenity * amenityWeight + affordability * 0.3;
}

function isSatisfied(row, col) {
  const agent = agents[row][col];
  if (!agent) {
    return true;
  }

  const similarity = getSimilarityRatio(row, col);
  if (mode === "classic") {
    return similarity >= threshold;
  }

  const utility = getCurrentUtility(row, col);
  return similarity >= threshold && utility >= threshold * 0.75;
}

function getUnsatisfiedAgents() {
  const unsatisfied = [];

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (agents[row][col] && !isSatisfied(row, col)) {
        unsatisfied.push({ row, col });
      }
    }
  }

  return unsatisfied;
}

function getEmptyCells() {
  const empties = [];

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (!agents[row][col]) {
        empties.push({ row, col });
      }
    }
  }

  return empties;
}

function getAffordableVacancyCount() {
  const empties = getEmptyCells();
  const occupiedAgents = [];

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (agents[row][col]) {
        occupiedAgents.push(agents[row][col]);
      }
    }
  }

  if (occupiedAgents.length === 0) {
    return 0;
  }

  let count = 0;
  for (const emptyCell of empties) {
    const price = prices[emptyCell.row][emptyCell.col];
    const canAfford = occupiedAgents.some((agent) => price <= agent.income * budgetRatio);
    if (canAfford) {
      count += 1;
    }
  }

  return count;
}

function getBestMarketMove(source, empties) {
  const agent = agents[source.row][source.col];
  if (!agent) {
    return null;
  }

  const currentUtility = getCurrentUtility(source.row, source.col);
  let bestTarget = null;
  let bestScore = currentUtility;

  for (const emptyCell of empties) {
    const price = prices[emptyCell.row][emptyCell.col];
    if (price > agent.income * budgetRatio) {
      continue;
    }

    const similarity = getSimilarityRatio(emptyCell.row, emptyCell.col, agent.group);
    const affordability = clamp((agent.income * budgetRatio - price) / 80, -1, 1);
    const amenity = amenities[emptyCell.row][emptyCell.col];
    const utility = similarity * 0.5 + amenity * amenityWeight + affordability * 0.3;

    if (utility > bestScore + 0.03) {
      bestScore = utility;
      bestTarget = emptyCell;
    }
  }

  return bestTarget;
}

function stepSimulation() {
  const unsatisfied = shuffle(getUnsatisfiedAgents());
  const empties = shuffle(getEmptyCells());
  let moves = 0;

  if (mode === "classic") {
    const moveLimit = Math.min(moveQuota, unsatisfied.length, empties.length);
    for (let i = 0; i < moveLimit; i += 1) {
      const source = unsatisfied[i];
      const target = empties[i];
      agents[target.row][target.col] = agents[source.row][source.col];
      agents[source.row][source.col] = null;
      moves += 1;
    }
  } else {
    for (const source of unsatisfied) {
      if (moves >= moveQuota) {
        break;
      }

      const availableEmpties = shuffle(getEmptyCells()).slice(0, Math.max(24, Math.floor(size * 1.4)));
      const target = getBestMarketMove(source, availableEmpties);
      if (!target) {
        continue;
      }

      agents[target.row][target.col] = agents[source.row][source.col];
      agents[source.row][source.col] = null;
      moves += 1;
    }
  }

  if (moves > 0) {
    steps += 1;
  }

  render();

  if (moves === 0 && timer) {
    toggleAutoRun();
  }
}

function formatCellInfo(row, col) {
  const agent = agents[row][col];
  const price = prices[row][col].toFixed(0);
  const amenity = amenities[row][col].toFixed(2);

  if (!agent) {
    hoverInfo.innerHTML = `<strong>空位</strong><span>房价 ${price} | 区位吸引力 ${amenity}</span>`;
    return;
  }

  const similarity = Math.round(getSimilarityRatio(row, col) * 100);
  hoverInfo.innerHTML = `
    <strong>${agent.group === GROUP_A ? "A 群体" : "B 群体"} | 收入 ${agent.income.toFixed(0)}</strong>
    <span>房价 ${price} | 同类邻居 ${similarity}% | 区位吸引力 ${amenity}</span>
  `;
}

function render() {
  const unsatisfiedCount = getUnsatisfiedAgents().length;
  const empties = getEmptyCells();
  const occupiedCount = size * size - empties.length;
  const satisfiedCount = occupiedCount - unsatisfiedCount;
  const satisfaction = occupiedCount === 0 ? 100 : Math.round((satisfiedCount / occupiedCount) * 100);

  let similaritySum = 0;
  let priceSum = 0;
  let incomeMin = Infinity;
  let incomeMax = -Infinity;

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      priceSum += prices[row][col];
      if (agents[row][col]) {
        similaritySum += getSimilarityRatio(row, col);
        incomeMin = Math.min(incomeMin, agents[row][col].income);
        incomeMax = Math.max(incomeMax, agents[row][col].income);
      }
    }
  }

  const segregation = occupiedCount === 0 ? 0 : Math.round((similaritySum / occupiedCount) * 100);
  const meanPrice = Math.round(priceSum / (size * size));

  board.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
  board.innerHTML = "";

  const fragment = document.createDocumentFragment();

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const cell = document.createElement("button");
      const agent = agents[row][col];
      const priceAlpha = clamp((prices[row][col] - 40) / 220, 0, 1);
      const incomeScale = !agent || incomeMax === incomeMin
        ? 0.45
        : clamp((agent.income - incomeMin) / (incomeMax - incomeMin), 0.15, 1);

      cell.className = "cell";
      cell.type = "button";
      cell.style.setProperty("--price-alpha", priceAlpha.toFixed(3));
      cell.style.setProperty("--income-scale", incomeScale.toFixed(3));

      if (!agent) {
        cell.classList.add("empty");
      } else {
        cell.classList.add(agent.group === GROUP_A ? "group-a" : "group-b");
      }

      cell.addEventListener("mouseenter", () => formatCellInfo(row, col));
      fragment.appendChild(cell);
    }
  }

  board.appendChild(fragment);
  satisfactionRate.textContent = `${satisfaction}%`;
  segregationRate.textContent = `${segregation}%`;
  avgPrice.textContent = String(meanPrice);
  affordableVacancies.textContent = String(getAffordableVacancyCount());
  emptyCount.textContent = String(empties.length);
  stepCount.textContent = String(steps);

  if (unsatisfiedCount === 0) {
    statusText.textContent = "系统已稳定，当前没有想搬迁的住户。";
  } else if (mode === "classic") {
    statusText.textContent = `经典模式下有 ${unsatisfiedCount} 个住户低于相似阈值。`;
  } else {
    statusText.textContent = `市场约束模式下有 ${unsatisfiedCount} 个住户在寻找更可负担或更高效用的位置。`;
  }
}

function resetSimulation() {
  size = Number(gridSizeInput.value);
  emptyRatio = Number(emptyRatioInput.value);
  threshold = Number(thresholdInput.value);
  moveQuota = Number(moveQuotaInput.value);
  priceStrength = Number(priceStrengthInput.value);
  incomeGap = Number(incomeGapInput.value);
  budgetRatio = Number(budgetRatioInput.value);
  amenityWeight = Number(amenityWeightInput.value);
  mode = modeInput.value;

  updateLabels();
  createLandscape();
  createInitialGrid();
  render();
}

function toggleAutoRun() {
  if (timer) {
    window.clearInterval(timer);
    timer = null;
    toggleButton.textContent = "开始自动演化";
    return;
  }

  timer = window.setInterval(stepSimulation, 180);
  toggleButton.textContent = "暂停自动演化";
}

modeInput.addEventListener("change", () => {
  mode = modeInput.value;
  updateLabels();
  render();
});

gridSizeInput.addEventListener("input", () => {
  size = Number(gridSizeInput.value);
  updateLabels();
});

emptyRatioInput.addEventListener("input", () => {
  emptyRatio = Number(emptyRatioInput.value);
  updateLabels();
});

thresholdInput.addEventListener("input", () => {
  threshold = Number(thresholdInput.value);
  updateLabels();
});

moveQuotaInput.addEventListener("input", () => {
  moveQuota = Number(moveQuotaInput.value);
  updateLabels();
});

priceStrengthInput.addEventListener("input", () => {
  priceStrength = Number(priceStrengthInput.value);
  updateLabels();
});

incomeGapInput.addEventListener("input", () => {
  incomeGap = Number(incomeGapInput.value);
  updateLabels();
});

budgetRatioInput.addEventListener("input", () => {
  budgetRatio = Number(budgetRatioInput.value);
  updateLabels();
});

amenityWeightInput.addEventListener("input", () => {
  amenityWeight = Number(amenityWeightInput.value);
  updateLabels();
});

resetButton.addEventListener("click", resetSimulation);
stepButton.addEventListener("click", stepSimulation);
toggleButton.addEventListener("click", toggleAutoRun);

updateLabels();
resetSimulation();
