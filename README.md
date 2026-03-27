# Schelling Segregation Model Plus

An interactive Schelling segregation model demo built as a static web app.  
This version keeps the classic neighborhood similarity rule and adds housing prices, income, amenities, and institutional barriers to reflect common academic extensions and critiques.

![Project Preview](./assets/preview.svg)

## Live Demo

- Repository: [andereslee/latestshellingmodel](https://github.com/andereslee/latestshellingmodel)
- GitHub Pages: `https://andereslee.github.io/latestshellingmodel/`

If GitHub Pages is configured to use `GitHub Actions`, every push to `main` will redeploy the site automatically.

## Features

- Classic mode: agents move based only on neighborhood similarity thresholds
- Market-constrained mode: agents also face budgets, prices, and amenity differences
- Institutional barrier variable: simulates extra entry costs for some groups in high-opportunity areas
- Live metrics: satisfaction rate, segregation index, average price, affordable vacancies
- History chart: tracks satisfaction, segregation, and blocked moves over time

## Project Structure

- `index.html`: page structure and copy
- `styles.css`: layout, grid visualization, and chart styling
- `script.js`: model logic, migration rules, statistics, and interactions
- `assets/preview.svg`: repository preview image
- `.github/workflows/deploy-pages.yml`: GitHub Pages deployment workflow
- `.gitattributes`: line-ending normalization
- `LICENSE`: project license
- `CONTRIBUTING.md`: contribution guidelines
- `CHANGELOG.md`: version and release notes

## Run Locally

Open `index.html` directly in a browser.

## Parameters

- `Similarity threshold`: minimum share of similar neighbors preferred by an agent
- `Price gradient strength`: how strongly expensive and cheap areas diverge
- `Income gap`: average income difference between the two groups
- `Budget flexibility`: how much price relative to income agents can tolerate
- `Amenity weight`: how strongly location quality affects utility
- `Institutional barrier strength`: extra entry cost imposed on some groups in high-opportunity areas

## Academic Framing

The classic Schelling model shows how mild local preferences can generate strong aggregate segregation.  
But many studies argue that real residential segregation also depends on:

- housing prices and supply
- income and affordability constraints
- limited search ranges and restricted choice sets
- discrimination, financing friction, and institutional barriers

This project is not a full housing-market equilibrium model. It is a teaching-oriented visualization that combines several important mechanisms in a simplified form.

## GitHub Pages Setup

If the site does not go live automatically:

1. Open `Settings`
2. Go to `Pages`
3. Set `Build and deployment > Source` to `GitHub Actions`

After that, every push to `main` should redeploy the site.

---

# 中文说明

这是一个用静态网页实现的谢林隔离模型演示项目。它保留了经典的邻里相似偏好机制，同时加入房价、收入、区位吸引力和制度壁垒，用来展示学界对经典模型的常见补充与批评。

## 主要功能

- 经典模式：只根据相似邻居阈值决定是否搬迁
- 市场约束模式：同时考虑预算、房价和区位吸引力
- 制度壁垒变量：模拟部分群体进入高机会区时面临的额外成本
- 实时统计：满意比例、隔离指数、平均房价、可负担空位数
- 演化曲线：展示满意比例、隔离指数和受阻搬迁数的变化

## 本地运行

直接用浏览器打开 `index.html` 即可。

## 参数说明

- `相似邻居阈值`：个体希望周围有多少比例的同类邻居
- `房价梯度强度`：整体高价区和低价区之间的差异程度
- `群体收入差`：A、B 两个群体的平均收入差距
- `预算宽松度`：住户可接受的房价上限相对收入的倍数
- `区位吸引力权重`：公共资源或位置优势对迁移效用的影响
- `制度壁垒强度`：高机会区对部分群体施加的额外进入成本
