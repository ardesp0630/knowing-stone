# 讲解石 · 纯白产品展示网站

React + TypeScript + Vite + Three.js 独立项目。图片、两版真实 GLB 和 Draco 解码器均在本地。

## 直接发送给别人

`delivery/讲解石-完整交互官网.html` 为完整单文件，Chrome / Edge 直接打开即可，无需启动服务。模型、图片、解码器全部内嵌，离线可旋转、缩放、平移、切换版本。

## 本地运行

```powershell
npm install
npm run build
npm run preview -- --port 5188 --strictPort
```

访问 http://localhost:5188/ 。开发运行 `npm run dev`。重新打包 HTML：`node scripts/package-html.mjs`。

## 最新视觉与交互

- 全站纯白产品背景，展示图由原作真实 GLB 渲染，采用浅银灰哑光展示材质，不改变几何。
- 3D 区域只显示模型主体，没有边框面板、LIVE 3D、版本角标、图片切换、复位按钮和拆解控制。
- 鼠标拖动旋转、滚轮缩放、右键平移；手机单指旋转、双指缩放平移；操作提示位于模型画面外。
- 桌面版/挂件版切换位于产品版本区，同步更新图文和真实模型。
- 原模型是单体，已经移除拆解、进度条、自动播放、对象选择和导入界面。
- WebGL 不可用或模型读取失败时显示同样白底的产品渲染图。

## 验证

`node tests/portable.mjs` 验证单文件通过 file 地址离线打开、嵌入图片、真实 GLB/Draco、模型旋转、双版本切换、无外网请求、画面内无按钮/文字及纯白背景。截图和报告在 `tests/artifacts`。旧版 browser/interactions 测试针对已删除的工程控件，保留作历史参考，不再作为当前验收入口。

## 素材

来源：https://makerworld.com.cn/zh/models/3154058-jiang-jie-shi-yao-chi-kou-zhuo-mian-bai-jian-gua-j#profileId-3717645

原始证据详见 `research/SOURCE-REPORT.md`。原作的公开真实预览 GLB 与原始可打印 STL/3MF 不同，后者未取得。尺寸和打印参数来自原作资料。浅灰颜色为展示材质，非实物颜色承诺。原作采用 MakerWorld Exclusive License；公开发布、素材再分发与商业使用须核实原作者许可。
