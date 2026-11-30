# 讲解石 · 有些石头，懂的都懂

Apple 官网质感的静态产品站（React + TypeScript + Vite + Three.js），单页视觉叙事 + 真实 3D 模型交互。

- 线上预览（临时隧道）：https://tours-instruction-belt-differ.trycloudflare.com
- 原作品：https://makerworld.com.cn/zh/models/3154058-jiang-jie-shi-yao-chi-kou-zhuo-mian-bai-jian-gua-j#profileId-3717645

## 本地运行

```bash
npm install
npm run dev      # 开发
npm run build    # 生产构建（输出 dist/，资源全部为相对路径）
npm run preview  # 预览构建产物
```

`base: './'` 已开启，`dist/` 可直接放到任意静态托管的子路径（GitHub Pages 项目页也行）。

## 部署到 GitHub Pages（永久免费托管）

1. 在 GitHub 新建仓库，例如 `jiangjieshi`（Public）。
2. 把本目录推上去（分支 `main`）：

   ```bash
   git remote add origin https://github.com/<你的账号>/jiangjieshi.git
   git push -u origin main
   ```

   本目录已 `git init` 并完成首次提交，`.github/workflows/deploy-pages.yml` 已就绪。
3. 仓库 **Settings → Pages → Build and deployment → Source 选 “GitHub Actions”**。
4. 推送后自动构建部署，地址：`https://<你的账号>.github.io/jiangjieshi/`。

之后每次 `git push` 都会自动更新。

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