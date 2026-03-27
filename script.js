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
const languageToggle = document.getElementById("languageToggle");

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
const LANGUAGE_KEY = "schelling-language";

const copy = {
  en: {
    pageTitle: "Schelling Segregation Model Plus",
    heroTitle: "Schelling Segregation Model Plus",
    introText: "The classic Schelling model focuses on neighborhood similarity preferences. This version adds prices, income, amenities, and barriers to show how housing markets and institutions shape segregation.",
    introSubcopy: "Use the language switch to view the interface in Chinese.",
    labelSatisfaction: "Satisfaction Rate",
    labelSegregation: "Segregation Index",
    labelAvgPrice: "Average Price",
    labelAffordable: "Affordable Vacancies",
    labelEmpty: "Vacancies",
    labelSteps: "Steps",
    controlsTitle: "Controls",
    modeLabel: "Mode",
    modeClassic: "Classic Threshold Model",
    modeMarket: "Market-Constrained Model",
    gridSizeLabel: "Grid Size",
    emptyRatioLabel: "Vacancy Ratio",
    thresholdLabel: "Similarity Threshold",
    moveQuotaLabel: "Max Moves per Step",
    priceStrengthLabel: "Price Gradient Strength",
    incomeGapLabel: "Income Gap",
    budgetRatioLabel: "Budget Flexibility",
    amenityWeightLabel: "Amenity Weight",
    barrierStrengthLabel: "Barrier Strength",
    resetButton: "Reset",
    stepButton: "Step",
    toggleAuto: "Auto Run",
    togglePause: "Pause",
    legendA: "Group A",
    legendB: "Group B",
    legendVacancy: "Vacancy",
    legendPrice: "Darker border means higher prices",
    legendBarrier: "Corner mark means a barrier in a high-opportunity area",
    gridTitle: "Grid State",
    hoverTitle: "Hover for details",
    hoverSubcopy: "Price, income, and similarity ratio",
    chartTitle: "Simulation History",
    chartNote: "Tracks satisfaction, segregation, and blocked moves over time.",
    chartLegendSatisfaction: "Satisfaction",
    chartLegendSegregation: "Segregation",
    chartLegendBlocked: "Blocked Moves",
    researchTitle: "Academic Extensions",
    researchItem1: "Many extensions add housing quality, income sorting, and neighborhood status instead of relying only on ethnic preference.",
    researchItem2: "Built environment and housing distribution can shape the final segregation pattern.",
    researchItem3: "Real households do not search all vacancies freely; affordability and restricted choice sets matter.",
    critiquesTitle: "Main Critiques",
    critique1: "The classic model often uses overly rigid preference functions and underplays heterogeneity.",
    critique2: "It usually downplays discrimination, institutional rules, credit access, and transaction frictions.",
    critique3: "This demo is not a full explanation of reality; it is a teaching-oriented synthesis of several mechanisms.",
    simplificationsTitle: "Simplifications in This Demo",
    simplificationsBody: "In market-constrained mode, each household has a group label and income, while vacancies have prices and amenity values. Agents search among affordable vacancies for higher utility. Utility depends on similarity, amenity, and price pressure. Institutional barriers add extra entry costs for some groups in high-opportunity areas.",
    simplificationsSubcopy: "These prices, utilities, and barriers are simplified for teaching rather than full equilibrium modeling.",
    modeDescriptionClassic: "Classic mode only uses neighborhood similarity thresholds.",
    modeDescriptionMarket: "Market-constrained mode adds prices, budgets, amenities, and barriers.",
    hoverVacancy: "Vacancy",
    hoverPrice: "Price",
    hoverAmenity: "Amenity",
    hoverBarrierOn: "Barrier active",
    hoverBarrierOff: "No extra barrier",
    hoverGroupA: "Group A",
    hoverGroupB: "Group B",
    hoverIncome: "Income",
    hoverEffectiveCost: "Effective cost",
    hoverSimilarNeighbors: "Similar neighbors",
    statusStable: "System stabilized; no agents currently want to move.",
    statusClassic: (count) => `${count} agents are below the similarity threshold in classic mode.`,
    statusMarket: (count, blocked) => `${count} agents are searching for more affordable or higher-utility locations; ${blocked} candidate moves were blocked this step.`,
    languageButton: "中文",
    boardAria: "Schelling segregation model grid",
    chartAria: "simulation statistics chart",
  },
  zh: {
    pageTitle: "谢林隔离模型扩展版",
    heroTitle: "谢林隔离模型扩展版",
    introText: "经典谢林模型主要强调邻里相似偏好。这个版本加入了房价、收入、区位吸引力和制度壁垒，用来展示住房市场与制度环境如何共同塑造隔离格局。",
    introSubcopy: "可通过右上角按钮切换为英文界面。",
    labelSatisfaction: "满意比例",
    labelSegregation: "隔离指数",
    labelAvgPrice: "平均房价",
    labelAffordable: "可负担空位",
    labelEmpty: "空位数量",
    labelSteps: "迭代次数",
    controlsTitle: "参数控制",
    modeLabel: "模拟模式",
    modeClassic: "经典阈值模型",
    modeMarket: "市场约束模型",
    gridSizeLabel: "网格大小",
    emptyRatioLabel: "空位比例",
    thresholdLabel: "相似邻居阈值",
    moveQuotaLabel: "每轮最大搬迁数",
    priceStrengthLabel: "房价梯度强度",
    incomeGapLabel: "群体收入差",
    budgetRatioLabel: "预算宽松度",
    amenityWeightLabel: "区位吸引力权重",
    barrierStrengthLabel: "制度壁垒强度",
    resetButton: "重新初始化",
    stepButton: "单步演化",
    toggleAuto: "开始自动演化",
    togglePause: "暂停自动演化",
    legendA: "A 群体",
    legendB: "B 群体",
    legendVacancy: "空位",
    legendPrice: "边框越深表示房价越高",
    legendBarrier: "右上角标记表示高机会区准入壁垒",
    gridTitle: "网格状态",
    hoverTitle: "悬停查看详情",
    hoverSubcopy: "显示房价、收入和同类邻居比例",
    chartTitle: "演化轨迹",
    chartNote: "显示每一轮的满意比例、隔离指数与受阻搬迁数。",
    chartLegendSatisfaction: "满意比例",
    chartLegendSegregation: "隔离指数",
    chartLegendBlocked: "受阻搬迁",
    researchTitle: "学界补充",
    researchItem1: "很多扩展模型会同时引入住房质量、收入分层和邻里经济地位，而不是只看族群偏好。",
    researchItem2: "建成环境和住房分布本身，也会改变最终的隔离图样。",
    researchItem3: "现实中的迁移不是看遍所有空房后自由移动，而是受可负担性、搜索范围和选择集限制。",
    critiquesTitle: "主要批评",
    critique1: "经典模型把偏好函数写得过于刚性，忽略了个体异质性。",
    critique2: "它通常弱化了歧视、制度规则、信贷与交易摩擦这些现实机制。",
    critique3: "因此，这个网页不是解释全部现实的模型，而是把若干重要机制拼接进一个可视化教学版本。",
    simplificationsTitle: "本页的简化设定",
    simplificationsBody: "市场约束模式里，每个住户都有群体标签和收入，空位有房价与区位吸引力。住户只会在可负担的空位中寻找更高效用的位置，效用由相似邻居比例、区位吸引力和房价压力共同决定。制度壁垒会让部分高机会区域对某些群体出现额外准入成本。",
    simplificationsSubcopy: "这里的房价、效用和壁垒都属于教学化简化，不是严格的房地产均衡模型。",
    modeDescriptionClassic: "经典模式只按相似邻居阈值决定是否搬迁。",
    modeDescriptionMarket: "市场约束模式会同时考虑房价、预算、区位与制度壁垒。",
    hoverVacancy: "空位",
    hoverPrice: "房价",
    hoverAmenity: "区位吸引力",
    hoverBarrierOn: "高机会区壁垒开启",
    hoverBarrierOff: "无额外壁垒",
    hoverGroupA: "A 群体",
    hoverGroupB: "B 群体",
    hoverIncome: "收入",
    hoverEffectiveCost: "有效成本",
    hoverSimilarNeighbors: "同类邻居",
    statusStable: "系统已稳定，当前没有想搬迁的住户。",
    statusClassic: (count) => `经典模式下有 ${count} 个住户低于相似阈值。`,
    statusMarket: (count, blocked) => `市场约束模式下有 ${count} 个住户在寻找更可负担或更高效用的位置，本轮受制度壁垒影响的候选空位数为 ${blocked}。`,
    languageButton: "EN",
    boardAria: "谢林隔离模型网格",
    chartAria: "模拟过程统计曲线",
  },
};

function tt(key, ...args) {
  const value = copy[currentLanguage][key];
  return typeof value === "function" ? value(...args) : value;
}

let currentLanguage = window.localStorage.getItem(LANGUAGE_KEY) || "en";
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

function setText(id, key) {
  document.getElementById(id).textContent = tt(key);
}

function updateStaticText() {
  document.documentElement.lang = currentLanguage === "zh" ? "zh-CN" : "en";
  document.title = tt("pageTitle");
  setText("heroTitle", "heroTitle");
  setText("introText", "introText");
  setText("introSubcopy", "introSubcopy");
  setText("labelSatisfaction", "labelSatisfaction");
  setText("labelSegregation", "labelSegregation");
  setText("labelAvgPrice", "labelAvgPrice");
  setText("labelAffordable", "labelAffordable");
  setText("labelEmpty", "labelEmpty");
  setText("labelSteps", "labelSteps");
  setText("controlsTitle", "controlsTitle");
  setText("modeLabel", "modeLabel");
  setText("gridSizeLabel", "gridSizeLabel");
  setText("emptyRatioLabel", "emptyRatioLabel");
  setText("thresholdLabel", "thresholdLabel");
  setText("moveQuotaLabel", "moveQuotaLabel");
  setText("priceStrengthLabel", "priceStrengthLabel");
  setText("incomeGapLabel", "incomeGapLabel");
  setText("budgetRatioLabel", "budgetRatioLabel");
  setText("amenityWeightLabel", "amenityWeightLabel");
  setText("barrierStrengthLabel", "barrierStrengthLabel");
  setText("legendA", "legendA");
  setText("legendB", "legendB");
  setText("legendVacancy", "legendVacancy");
  setText("legendPrice", "legendPrice");
  setText("legendBarrier", "legendBarrier");
  setText("gridTitle", "gridTitle");
  setText("hoverTitle", "hoverTitle");
  setText("hoverSubcopy", "hoverSubcopy");
  setText("chartTitle", "chartTitle");
  setText("chartNote", "chartNote");
  setText("chartLegendSatisfaction", "chartLegendSatisfaction");
  setText("chartLegendSegregation", "chartLegendSegregation");
  setText("chartLegendBlocked", "chartLegendBlocked");
  setText("researchTitle", "researchTitle");
  setText("researchItem1", "researchItem1");
  setText("researchItem2", "researchItem2");
  setText("researchItem3", "researchItem3");
  setText("critiquesTitle", "critiquesTitle");
  setText("critique1", "critique1");
  setText("critique2", "critique2");
  setText("critique3", "critique3");
  setText("simplificationsTitle", "simplificationsTitle");
  setText("simplificationsBody", "simplificationsBody");
  setText("simplificationsSubcopy", "simplificationsSubcopy");
  resetButton.textContent = tt("resetButton");
  stepButton.textContent = tt("stepButton");
  toggleButton.textContent = timer ? tt("togglePause") : tt("toggleAuto");
  languageToggle.textContent = tt("languageButton");
  modeInput.options[0].textContent = tt("modeClassic");
  modeInput.options[1].textContent = tt("modeMarket");
  board.setAttribute("aria-label", tt("boardAria"));
  document.getElementById("historyChart").setAttribute("aria-label", tt("chartAria"));
}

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
  modeDescription.textContent = mode === "classic" ? tt("modeDescriptionClassic") : tt("modeDescriptionMarket");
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
      const amenity = clamp(0.25 + corePremium * 0.45 + corridorPremium * 0.2 + Math.random() * 0.18, 0, 1);
      const price = clamp(70 + amenity * 90 + priceStrength * 110 + corePremium * priceStrength * 90, 40, 260);
      priceRow.push(price);
      amenityRow.push(amenity);
      barrierRow.push(amenity > 0.68 && corePremium > 0.2 ? 1 : 0);
    }
    prices.push(priceRow);
    amenities.push(amenityRow);
    barriers.push(barrierRow);
  }
}

function createAgent(group) {
  const meanIncome = group === GROUP_A ? 150 + incomeGap * 55 : 150 - incomeGap * 55;
  return { group, income: clamp(randomNormal(meanIncome, 18), 70, 260) };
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
  return neighbors.filter((neighbor) => neighbor.group === agent.group).length / neighbors.length;
}

function getEffectivePrice(agent, row, col) {
  const basePrice = prices[row][col];
  if (mode === "classic" || !agent) {
    return basePrice;
  }
  return agent.group === GROUP_B && barriers[row][col] ? basePrice + barrierStrength * 65 : basePrice;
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
  const affordability = clamp((agent.income * budgetRatio - getEffectivePrice(agent, row, col)) / 80, -1, 1);
  return similarity * 0.5 + amenities[row][col] * amenityWeight + affordability * 0.3;
}

function isSatisfied(row, col) {
  const agent = agents[row][col];
  if (!agent) {
    return true;
  }
  const similarity = getSimilarityRatio(row, col);
  return mode === "classic" ? similarity >= threshold : similarity >= threshold && getCurrentUtility(row, col) >= threshold * 0.75;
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
  const occupiedAgents = [];
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (agents[row][col]) {
        occupiedAgents.push(agents[row][col]);
      }
    }
  }
  return getEmptyCells().filter((emptyCell) => occupiedAgents.some((agent) => getEffectivePrice(agent, emptyCell.row, emptyCell.col) <= agent.income * budgetRatio)).length;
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
    const utility = similarity * 0.5 + amenities[emptyCell.row][emptyCell.col] * amenityWeight + affordability * 0.3;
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
  return {
    unsatisfiedCount,
    empties,
    satisfaction: occupiedCount === 0 ? 100 : Math.round(((occupiedCount - unsatisfiedCount) / occupiedCount) * 100),
    segregation: occupiedCount === 0 ? 0 : Math.round((similaritySum / occupiedCount) * 100),
    meanPrice: Math.round(priceSum / (size * size)),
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
  const blockedValues = history.map((item) => item.blockedMoves);
  satisfactionPath.setAttribute("d", buildPath(history.map((item) => item.satisfaction), 100));
  segregationPath.setAttribute("d", buildPath(history.map((item) => item.segregation), 100));
  blockedPath.setAttribute("d", buildPath(blockedValues, blockedValues.length === 0 ? 1 : Math.max(...blockedValues, 1)));
}

function formatCellInfo(row, col) {
  const agent = agents[row][col];
  const price = prices[row][col].toFixed(0);
  const amenity = amenities[row][col].toFixed(2);
  const barrierFlag = barriers[row][col] ? tt("hoverBarrierOn") : tt("hoverBarrierOff");
  if (!agent) {
    hoverInfo.innerHTML = `<strong>${tt("hoverVacancy")}</strong><span>${tt("hoverPrice")} ${price} | ${tt("hoverAmenity")} ${amenity} | ${barrierFlag}</span>`;
    return;
  }
  const similarity = Math.round(getSimilarityRatio(row, col) * 100);
  const effectivePrice = getEffectivePrice(agent, row, col).toFixed(0);
  hoverInfo.innerHTML = `<strong>${agent.group === GROUP_A ? tt("hoverGroupA") : tt("hoverGroupB")} | ${tt("hoverIncome")} ${agent.income.toFixed(0)}</strong><span>${tt("hoverPrice")} ${price} | ${tt("hoverEffectiveCost")} ${effectivePrice} | ${tt("hoverSimilarNeighbors")} ${similarity}% | ${tt("hoverAmenity")} ${amenity}</span>`;
}

function render(lastBlockedMoves = 0) {
  const metrics = collectMetrics(lastBlockedMoves);
  const { unsatisfiedCount, empties, satisfaction, segregation, meanPrice, incomeMin, incomeMax } = metrics;
  board.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
  board.innerHTML = "";
  const fragment = document.createDocumentFragment();
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const cell = document.createElement("button");
      const agent = agents[row][col];
      const priceAlpha = clamp((prices[row][col] - 40) / 220, 0, 1);
      const incomeScale = !agent || incomeMax === incomeMin ? 0.45 : clamp((agent.income - incomeMin) / (incomeMax - incomeMin), 0.15, 1);
      cell.className = "cell";
      cell.type = "button";
      cell.style.setProperty("--price-alpha", priceAlpha.toFixed(3));
      cell.style.setProperty("--income-scale", incomeScale.toFixed(3));
      cell.classList.add(!agent ? "empty" : (agent.group === GROUP_A ? "group-a" : "group-b"));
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
    history.push({ step: steps, mode, satisfaction, segregation, blockedMoves: lastBlockedMoves });
  } else {
    latest.satisfaction = satisfaction;
    latest.segregation = segregation;
    latest.blockedMoves = lastBlockedMoves;
  }
  updateHistoryChart();

  statusText.textContent = unsatisfiedCount === 0
    ? tt("statusStable")
    : (mode === "classic" ? tt("statusClassic", unsatisfiedCount) : tt("statusMarket", unsatisfiedCount, lastBlockedMoves));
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
    toggleButton.textContent = tt("toggleAuto");
    return;
  }
  timer = window.setInterval(stepSimulation, 180);
  toggleButton.textContent = tt("togglePause");
}

function toggleLanguage() {
  currentLanguage = currentLanguage === "en" ? "zh" : "en";
  window.localStorage.setItem(LANGUAGE_KEY, currentLanguage);
  updateStaticText();
  updateLabels();
  render();
}

modeInput.addEventListener("change", () => {
  mode = modeInput.value;
  updateLabels();
  history = [];
  render();
});
gridSizeInput.addEventListener("input", () => { size = Number(gridSizeInput.value); updateLabels(); });
emptyRatioInput.addEventListener("input", () => { emptyRatio = Number(emptyRatioInput.value); updateLabels(); });
thresholdInput.addEventListener("input", () => { threshold = Number(thresholdInput.value); updateLabels(); });
moveQuotaInput.addEventListener("input", () => { moveQuota = Number(moveQuotaInput.value); updateLabels(); });
priceStrengthInput.addEventListener("input", () => { priceStrength = Number(priceStrengthInput.value); updateLabels(); });
incomeGapInput.addEventListener("input", () => { incomeGap = Number(incomeGapInput.value); updateLabels(); });
budgetRatioInput.addEventListener("input", () => { budgetRatio = Number(budgetRatioInput.value); updateLabels(); });
amenityWeightInput.addEventListener("input", () => { amenityWeight = Number(amenityWeightInput.value); updateLabels(); });
barrierStrengthInput.addEventListener("input", () => { barrierStrength = Number(barrierStrengthInput.value); updateLabels(); });
languageToggle.addEventListener("click", toggleLanguage);
resetButton.addEventListener("click", resetSimulation);
stepButton.addEventListener("click", stepSimulation);
toggleButton.addEventListener("click", toggleAutoRun);

updateStaticText();
updateLabels();
resetSimulation();
