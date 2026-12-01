# 讲解石 · 它什么也没说，你却懂了

Apple 官网质感的静态产品站（React + TypeScript + Vite + Three.js），单页视觉叙事 + 真实 3D 模型交互。

- 正式地址（GitHub Pages，永久）：https://ardesp0630.github.io/knowing-stone/
- 代码仓库：https://github.com/ardesp0630/knowing-stone
- 原作品：https://makerworld.com.cn/zh/models/3154058-jiang-jie-shi-yao-chi-kou-zhuo-mian-bai-jian-gua-j#profileId-3717645

## 本地运行

```bash
npm install
npm run dev      # 开发
npm run build    # 生产构建（输出 dist/，资源全部为相对路径）
npm run preview  # 预览构建产物
```

`base: './'` 已开启，`dist/` 可直接放到任意静态托管的子路径（GitHub Pages 项目页也行）。

## 离线预览（不需要网络）

双击项目根目录的 `本地预览.cmd`，它会在 `http://127.0.0.1:5188/` 起一个只读本地服务器并打开浏览器。
页面、12 色产品图、两个 GLB 模型、Draco 解码器全部来自本机 `dist/`，断网也能完整浏览和转动模型。

等价命令：

```bash
npm run build      # 只有改过源码才需要
node scripts/serve.mjs
```

## 部署到 GitHub Pages

已完成：仓库 `ardesp0630/knowing-stone`（原名 `jiangjieshi`，为避免拼音域名误解已改名），Pages(Source = GitHub Actions) 已开启，推送 `main` 即自动构建部署。
线上地址：https://ardesp0630.github.io/knowing-stone/

以后更新只需：

```bash
git add -A
git commit -m "更新说明"
git push
```

约 1 分钟后线上自动生效。

## 目录

```
src/App.tsx                 页面八个区块
src/components/ModelExplorer.tsx  3D 查看器（懒加载）
src/lib/model.ts            模型加载：GLB / GLTF / STL / OBJ / 3MF(含 Draco)
src/lib/content.ts          文案、图片与模型路径（相对路径）
public/images/              原作品图片与模型渲染图
public/models/              原作品两版 GLB（desktop / pendant）
research/                   原始素材取证与校验记录
tests/                      Playwright 验收脚本与子路径托管模拟
scripts/                    构建与打包脚本
```

## 验收脚本

```bash
node tests/portable.mjs     # 单 HTML 交互
node tests/subpath.mjs      # 子路径托管（先启动 tests/static-subpath-server.mjs）
node tests/public-link.mjs  # 公网链接
```

## 已知限制（不虚构）

- 模型为原作 MakerWorld 公共预览 GLB，原始 STL / 3MF 可打印文件未公开提供；尺寸取 GLB 包围盒约 27.98 × 36.89 × 20.56 mm，非实物测量。
- 两个版本各为单一封闭实体，不提供“按零件拆分”的虚假拆解；如提供可装配分件模型，导入后自动识别独立零件。
- 原作使用 MakerWorld Exclusive License，公开发布/商用需原作者授权。