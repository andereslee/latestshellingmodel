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
const barrierStrengthInput = document.getElementById("barrierStrength");

const gridSizeValue = document.getElementById("gridSizeValue");
const emptyRatioValue = document.getElementById("emptyRatioValue");
const thresholdValue = document.getElementById("thresholdValue");
const moveQuotaValue = document.getElementById("moveQuotaValue");
const priceStrengthValue = document.getElementById("priceStrengthValue");
const incomeGapValue = document.getElementById("incomeGapValue");
const budgetRatioValue = document.getElementById("budgetRatioValue");
const amenityWeightValue = document.getElementById("amenityWeightValue");
const barrierStrengthValue = document.getElementById("barrierStrengthValue");

const satisfactionRate = document.getElementById("satisfactionRate");
const segregationRate = document.getElementById("segregationRate");
const avgPrice = document.getElementById("avgPrice");
const affordableVacancies = document.getElementById("affordableVacancies");
const emptyCount = document.getElementById("emptyCount");
const stepCount = document.getElementById("stepCount");
const statusText = document.getElementById("statusText");
const hoverInfo = document.getElementById("hoverInfo");
const modeDescription = document.getElementById("modeDescription");
const satisfactionPath = document.getElementById("satisfactionPath");
const segregationPath = document.getElementById("segregationPath");
const blockedPath = document.getElementById("blockedPath");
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
let barrierStrength = Number(barrierStrengthInput.value);
let mode = modeInput.value;
let steps = 0;
let timer = null;

let agents = [];
let prices = [];
let amenities = [];
let barriers = [];
let history = [];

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
  barrierStrengthValue.value = barrierStrength.toFixed(2);

  modeDescription.textContent = mode === "classic"
    ? "Classic mode only uses neighborhood similarity thresholds. 经典模式只按相似邻居阈值决定是否搬迁。"
    : "Market-constrained mode adds prices, budgets, amenities, and barriers. 市场约束模式会同时考虑房价、预算、区位与制度壁垒。";
}

function createLandscape() {
  prices = [];
  amenities = [];
  barriers = [];
  const center = (size - 1) / 2;

  for (let row = 0; row < size; row += 1) {
    const priceRow = [];
    const amenityRow = [];
    const barrierRow = [];

    for (let col = 0; col < size; col += 1) {
      const dx = (col - center) / center;
      const dy = (row - center) / center;
      const radial = Math.sqrt(dx * dx + dy * dy);
      const corePremium = 1 - clamp(radial, 0, 1);
      const corridorPremium = (Math.sin((col / size) * Math.PI * 2) + 1) / 2;
      const localNoise = Math.random() * 0.18;
      const amenity = clamp(0.25 + corePremium * 0.45 + corridorPremium * 0.2 + localNoise, 0, 1);
      const price = clamp(70 + amenity * 90 + priceStrength * 110 + corePremium * priceStrength * 90, 40, 260);
      const barrier = amenity > 0.68 && corePremium > 0.2 ? 1 : 0;

      amenityRow.push(amenity);
      priceRow.push(price);
      barrierRow.push(barrier);
    }

    prices.push(priceRow);
    amenities.push(amenityRow);
    barriers.push(barrierRow);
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
  const effectivePrice = getEffectivePrice(agent, row, col);
  const affordability = clamp((agent.income * budgetRatio - effectivePrice) / 80, -1, 1);
  const amenity = amenities[row][col];
  return similarity * 0.5 + amenity * amenityWeight + affordability * 0.3;
}

function getEffectivePrice(agent, row, col) {
  const basePrice = prices[row][col];
  if (mode === "classic" || !agent) {
    return basePrice;
  }

  if (agent.group === GROUP_B && barriers[row][col]) {
    return basePrice + barrierStrength * 65;
  }

  return basePrice;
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
    const canAfford = occupiedAgents.some((agent) => {
      const effectivePrice = getEffectivePrice(agent, emptyCell.row, emptyCell.col);
      return effectivePrice <= agent.income * budgetRatio;
    });
    if (canAfford) {
      count += 1;
    }
  }

  return count;
}

function getBestMarketMove(source, empties) {
  const agent = agents[source.row][source.col];
  if (!agent) {
    return { target: null, blocked: 0 };
  }

  const currentUtility = getCurrentUtility(source.row, source.col);
  let bestTarget = null;
  let bestScore = currentUtility;
  let blocked = 0;

  for (const emptyCell of empties) {
    const effectivePrice = getEffectivePrice(agent, emptyCell.row, emptyCell.col);
    if (effectivePrice > agent.income * budgetRatio) {
      if (barriers[emptyCell.row][emptyCell.col] && agent.group === GROUP_B) {
        blocked += 1;
      }
      continue;
    }

    const similarity = getSimilarityRatio(emptyCell.row, emptyCell.col, agent.group);
    const affordability = clamp((agent.income * budgetRatio - effectivePrice) / 80, -1, 1);
    const amenity = amenities[emptyCell.row][emptyCell.col];
    const utility = similarity * 0.5 + amenity * amenityWeight + affordability * 0.3;

    if (utility > bestScore + 0.03) {
      bestScore = utility;
      bestTarget = emptyCell;
    }
  }

  return { target: bestTarget, blocked };
}

function collectMetrics(lastBlockedMoves = 0) {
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

  return {
    unsatisfiedCount,
    empties,
    occupiedCount,
    satisfaction,
    segregation,
    meanPrice,
    incomeMin,
    incomeMax,
    blockedMoves: lastBlockedMoves,
  };
}

function updateHistoryChart() {
  const chartWidth = 720;
  const chartHeight = 240;
  const padding = 18;
  const maxX = Math.max(history.length - 1, 1);

  function buildPath(values, maxValue) {
    if (values.length === 0) {
      return "";
    }

    return values.map((value, index) => {
      const x = padding + ((chartWidth - padding * 2) * index) / maxX;
      const y = chartHeight - padding - ((chartHeight - padding * 2) * value) / Math.max(maxValue, 1);
      return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
    }).join(" ");
  }

  const satisfactionValues = history.map((item) => item.satisfaction);
  const segregationValues = history.map((item) => item.segregation);
  const blockedValues = history.map((item) => item.blockedMoves);
  const blockedMax = blockedValues.length === 0 ? 1 : Math.max(...blockedValues, 1);

  satisfactionPath.setAttribute("d", buildPath(satisfactionValues, 100));
  segregationPath.setAttribute("d", buildPath(segregationValues, 100));
  blockedPath.setAttribute("d", buildPath(blockedValues, blockedMax));
}

function stepSimulation() {
  const unsatisfied = shuffle(getUnsatisfiedAgents());
  const empties = shuffle(getEmptyCells());
  let moves = 0;
  let blockedMoves = 0;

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
      const result = getBestMarketMove(source, availableEmpties);
      blockedMoves += result.blocked;
      if (!result.target) {
        continue;
      }

      agents[result.target.row][result.target.col] = agents[source.row][source.col];
      agents[source.row][source.col] = null;
      moves += 1;
    }
  }

  if (moves > 0) {
    steps += 1;
  }

  render(blockedMoves);

  if (moves === 0 && timer) {
    toggleAutoRun();
  }
}

function formatCellInfo(row, col) {
  const agent = agents[row][col];
  const price = prices[row][col].toFixed(0);
  const amenity = amenities[row][col].toFixed(2);
  const barrierFlag = barriers[row][col]
    ? "Barrier active / 高机会区壁垒开启"
    : "No extra barrier / 无额外壁垒";

  if (!agent) {
    hoverInfo.innerHTML = `<strong>Vacancy / 空位</strong><span>Price ${price} | Amenity ${amenity} | ${barrierFlag}</span>`;
    return;
  }

  const similarity = Math.round(getSimilarityRatio(row, col) * 100);
  const effectivePrice = getEffectivePrice(agent, row, col).toFixed(0);
  hoverInfo.innerHTML = `
    <strong>${agent.group === GROUP_A ? "Group A / A 群体" : "Group B / B 群体"} | Income ${agent.income.toFixed(0)}</strong>
    <span>Price ${price} | Effective cost ${effectivePrice} | Similar neighbors ${similarity}% | Amenity ${amenity}</span>
  `;
}

function render(lastBlockedMoves = 0) {
  const metrics = collectMetrics(lastBlockedMoves);
  const { unsatisfiedCount, empties, occupiedCount, satisfaction, segregation, meanPrice, incomeMin, incomeMax } = metrics;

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

      if (barriers[row][col]) {
        cell.classList.add("blocked");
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

  const latest = history[history.length - 1];
  if (!latest || latest.step !== steps || latest.mode !== mode) {
    history.push({
      step: steps,
      mode,
      satisfaction,
      segregation,
      blockedMoves: lastBlockedMoves,
    });
    updateHistoryChart();
  } else {
    latest.satisfaction = satisfaction;
    latest.segregation = segregation;
    latest.blockedMoves = lastBlockedMoves;
    updateHistoryChart();
  }

  if (unsatisfiedCount === 0) {
    statusText.textContent = "System stabilized; no agents currently want to move. 系统已稳定，当前没有想搬迁的住户。";
  } else if (mode === "classic") {
    statusText.textContent = `${unsatisfiedCount} agents are below the similarity threshold in classic mode. 经典模式下有 ${unsatisfiedCount} 个住户低于相似阈值。`;
  } else {
    statusText.textContent = `${unsatisfiedCount} agents are searching for more affordable or higher-utility locations; ${lastBlockedMoves} candidate moves were blocked this step. 市场约束模式下有 ${unsatisfiedCount} 个住户在寻找更可负担或更高效用的位置，本轮受制度壁垒影响的候选空位数为 ${lastBlockedMoves}。`;
  }
}

function resetSimulation() {
  if (timer) {
    toggleAutoRun();
  }

  size = Number(gridSizeInput.value);
  emptyRatio = Number(emptyRatioInput.value);
  threshold = Number(thresholdInput.value);
  moveQuota = Number(moveQuotaInput.value);
  priceStrength = Number(priceStrengthInput.value);
  incomeGap = Number(incomeGapInput.value);
  budgetRatio = Number(budgetRatioInput.value);
  amenityWeight = Number(amenityWeightInput.value);
  barrierStrength = Number(barrierStrengthInput.value);
  mode = modeInput.value;

  updateLabels();
  createLandscape();
  createInitialGrid();
  history = [];
  render();
}

function toggleAutoRun() {
  if (timer) {
    window.clearInterval(timer);
    timer = null;
    toggleButton.textContent = "Auto Run / 自动演化";
    return;
  }

  timer = window.setInterval(stepSimulation, 180);
  toggleButton.textContent = "Pause / 暂停自动演化";
}

modeInput.addEventListener("change", () => {
  mode = modeInput.value;
  updateLabels();
  history = [];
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

barrierStrengthInput.addEventListener("input", () => {
  barrierStrength = Number(barrierStrengthInput.value);
  updateLabels();
});

resetButton.addEventListener("click", resetSimulation);
stepButton.addEventListener("click", stepSimulation);
toggleButton.addEventListener("click", toggleAutoRun);

updateLabels();
resetSimulation();
