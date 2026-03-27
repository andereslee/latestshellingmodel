# 谢林隔离模型扩展版

这是一个用静态网页实现的 Schelling segregation model 演示项目。它保留了经典的邻里相似偏好机制，同时加入了房价、收入、区位吸引力和制度壁垒，用来展示学界对经典模型的常见补充与批评。

![项目预览](./assets/preview.svg)

## 在线访问

- GitHub 仓库：[andereslee/latestshellingmodel](https://github.com/andereslee/latestshellingmodel)
- GitHub Pages 预期地址：`https://andereslee.github.io/latestshellingmodel/`

GitHub Pages 工作流已经加入仓库。第一次推送到 `main` 后，如果仓库的 Pages 来源已设置为 `GitHub Actions`，站点会自动部署。

## 功能

- 经典模式：只根据相似邻居阈值决定是否搬迁
- 市场约束模式：同时考虑预算、房价和区位吸引力
- 制度壁垒变量：模拟部分高机会区域对弱势群体的额外准入成本
- 实时统计：满意比例、隔离指数、平均房价、可负担空位数
- 演化曲线：展示满意比例、隔离指数和受阻搬迁数的动态变化

## 文件结构

- `index.html`：页面结构与说明文案
- `styles.css`：页面样式、网格可视化和曲线图样式
- `script.js`：模型初始化、迁移规则、统计计算和交互逻辑
- `assets/preview.svg`：仓库首页预览图
- `.github/workflows/deploy-pages.yml`：GitHub Pages 自动部署工作流
- `.gitattributes`：统一文本文件的行尾规则

## 本地运行

直接用浏览器打开 `index.html` 即可。

## 参数说明

- `相似邻居阈值`：个体希望周围有多少比例的同类邻居
- `房价梯度强度`：整体高价区域和低价区域之间的差异程度
- `群体收入差`：A、B 两个群体的平均收入差距
- `预算宽松度`：住户可接受的房价上限相对收入的倍数
- `区位吸引力权重`：公共资源或位置优势对迁移效用的影响
- `制度壁垒强度`：高机会区对部分群体施加的额外进入成本

## 学术背景

经典 Schelling 模型说明，即使只是温和的局部偏好，也可能形成整体隔离。但学界长期指出，真实世界的居住隔离不能只靠偏好解释，还需要考虑：

- 房价与住房供给
- 收入与预算约束
- 搜索范围和可选住房集合
- 歧视、融资摩擦和制度性准入障碍

本项目不是严格的房地产均衡模型，而是一个适合教学和可视化演示的扩展版本。

## GitHub Pages 启用说明

如果页面没有自动上线，到 GitHub 仓库里检查一次：

1. 打开 `Settings`
2. 进入 `Pages`
3. 在 `Build and deployment` 中选择 `Source: GitHub Actions`

之后每次推送到 `main`，页面都会自动重新部署。
