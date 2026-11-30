# 讲解石 MakerWorld 原始素材研究

采集时间：2026-11-30 01:45–01:50（Asia/Shanghai；机器 UTC 2026-11-29T17:45 起）。仅新建 jiangjieshi-studio/research 与 jiangjieshi-studio/public/images 内文件，未读取或修改根目录旧项目、未使用旧模型。

## 可核验来源与采集限制

- 目标页：https://makerworld.com.cn/zh/models/3154058-jiang-jie-shi-yao-chi-kou-zhuo-mian-bai-jian-gua-j#profileId-3717645
- 公开详情 API：https://makerworld.com.cn/api/v1/design-service/design/3154058
- web_fetch 访问目标页 HTTP 200，仅提取到标题；访问公开 API HTTP 200，获得完整 JSON。完整工具响应保存在 design-api-web-fetch-evidence.txt；JSON 内容另存 design-api-web-fetch.json。该 JSON 由工具完整响应解析后格式化，非声称本地直接 fetch 成功。
- 本地 PowerShell 与 node fetch 的目标页面 / API 请求遇 Cloudflare HTTP 403。page-original.html 与 design-api-original.json 是该 403 挑战响应原文，绝非作品 HTML / 正常 API JSON。fetch-log.json 记录 HTTP 状态、头与时间。未执行挑战、未使用登录 Cookie、未绕过登录。无法交付成功的作品原始 HTML，作品事实以公开 API 为准。
- URL 中 #profileId-3717645 对应 API instances[0].id（打印配置实例ID），其内部 profileId 实际为208098069，注意两个ID不同。

## 作者与介绍

标题：讲解石钥匙扣｜桌面摆件/挂件两版｜5g·30分钟。作者：嗯嗯（uid2944145305，handle user_2944145305）。modelId：CN45ad987f7f224。

原介绍：把“讲解石”的梗做成3D打印小石头，粗犷岩纹＋标志性孔洞，放桌上或挂钥匙上。介绍写两版：标准版无孔、适合桌面摆件；钥匙扣版带孔和挂孔、随身携带。建议0.2mm层高、3层墙，约5g、30分钟；建议哑光灰/石材色，说明仅供观赏娱乐。更新栏只有“v1.0 首发两版”。

创建：2026-10-25T16:25:11Z；更新：2026-11-29T04:03:40Z。更新时间不等于新增了v1.1，未发现其他明确版本号。

## 打印配置与介绍差异

| 实例ID | 内部profileId | 参数 | API重量 | API预测总秒数 | 预览节点名称 |
|---|---|---|---|---|---|
|3717645（默认）|208098069|0.16mm、2层墙、15%填充|6g|2545秒≈42分25秒|讲解石钥匙扣.stl_fil1|
|3717665|208099143|0.16mm、2层墙、15%填充|6g|2527秒≈42分7秒|讲解石.stl_fil1|

两条配置标题完全相同、summary均为空。第一条节点名称支持“钥匙扣版”，第二条节点名称支持“标准版”的推断，但不能把这一推断伪装成API明确标注。介绍5g/30分钟与配置6g/约42分钟应分开描述；其他机型兼容配置时间不同，P1S配置可约28分钟。两份上传切片截图分别显示总耗材5.24g/5.16g，总时间42分19秒/41分57秒，也不可直接混同当前API整数重量。

## 图片与版本辨识

公开API递归提取到45个唯一图片URL（按URL去重），包含作品封面、7张design_pictures、竖版封面、配置图片、28个机型托盘图、原模型缩略图、作者头像、分类SVG。并非45张不同实拍图。全部HTTP200下载，URL、JSON字段路径、保存名见image-manifest.json；HTTP状态、字节数、SHA256与真实格式见image-download-results.json。

重要：封面 image-01-6db54818ca66c0b2.jpg 与竖版 image-45-d25ead639bde92d9.jpg 的实际字节格式都是PNG，已保留原文件并提供 .png 正确后缀副本，内容未重绘。

建议使用的来源图片：

| 本地路径（相对studio） | 来源 | 可确认内容 |
|---|---|---|
|public/images/image-01-6db54818ca66c0b2.png|https://makerworld.bblmw.cn/makerworld/model/CN45ad987f7f224/design/6db54818ca66c0b2.jpg|API作品封面，金黄色石头立在桌面、植物与斜光背景；顶部可见孔，不能据此称无孔标准版|
|public/images/image-37-318e606c7582d6af.jpg|https://makerworld.bblmw.cn/makerworld/model/CN45ad987f7f224/design/318e606c7582d6af.jpg|实拍带金属钥匙圈，明确挂件|
|public/images/image-40-4c31c9d9eb1d8fe8.jpg|https://makerworld.bblmw.cn/makerworld/model/CN45ad987f7f224/design/4c31c9d9eb1d8fe8.jpg|石头竖放桌面，顶部仍有孔；能证明摆放方式，不能证明无孔版|
|public/images/image-43-bd7434bc11936a13.png|https://makerworld.bblmw.cn/makerworld/model/CN45ad987f7f224/design/bd7434bc11936a13.png|竖向钥匙圈实拍|
|public/images/image-19-3791e54aaa877d5d.png|https://makerworld.bblmw.cn/makerworld/model/CN45ad987f7f224/208099561/instance/3791e54aaa877d5d.png|第一配置切片截图|
|public/images/image-35-62093d199b897514.png|https://makerworld.bblmw.cn/makerworld/model/CN45ad987f7f224/208099143/instance/62093d199b897514.png|第二配置切片截图|

切片截图逐张核对：image-19（866×599）在顶部附近可见一个深色开口及周围切片线，更支持带挂孔的钥匙扣版；image-35（927×599）相近区域未看到同样清晰的开口，但截图角度不同、顶部轮廓凹凸且截图分辨率有限，仅凭此图仍不能严格证明无贯通孔。结合原始GLB节点名，3717645推断为钥匙扣版、3717665推断为标准版，两个判断均保留“推断”限定；最终孔洞须实际解码旋转预览核对。

封面与实拍来源严格区分：image-01来自顶层coverUrl（无isRealLifePhoto标记），image-45来自coverPortrait（同样无实拍标记），本地未处理它们，但不能保证作者上传前未修图或生成背景。image-37至image-43来自designExtension.design_pictures，API标为isRealLifePhoto=1；其中image-43原名probe.png，此名称本身不证明未经处理。实拍标记是作者/平台元数据，不能当作第三方真实性认证。image-19和image-35明确是切片软件截图（isRealLifePhoto=0）。

照片视觉呈现亮金色。API打印配置耗材标注PLA、颜色#F6DA5A，未证实材料品牌/具体金丝耗材型号。不能从照片将其写成真实黄金或宣称发光功能。

## 模型可获得性（实测）

1. 原始STL：designExtension.model_files列出唯一原文件“讲解石钥匙扣.stl”，18,564,584字节，modelUpdateTime2026-10-25T15:43:02.149Z，modelUrl与modelFileName都为空。匿名详情响应没有可直接使用的原STL下载URL；没有拿到原STL。不能因为元数据存在就宣称可匿名下载，也不能仅据空值断言已实测下载接口要求登录。
2. 打印3MF：两条配置extention.modelInfo.f3mf.url/name均为空，size分别6,899,312和6,833,259。没有拿到可直接下载的打印3MF。
3. 公开预览GLB：API的instances[].extention.extensionModelFileList明确给出low_compression_glb签名ZIP URL，匿名fetch均HTTP200。保存public-preview-3717645.zip（1,209,838字节）与public-preview-3717665.zip（1,206,160字节）；各含input_plate_1.glb。签名URL有at/exp参数，此次约1小时有效，完整原始URL、SHA256、HTTP200证据见model-download-verification.json；后续可能过期，应重新请求公开API获取当时URL。
4. 解包后的文件：research/preview-3717645/input_plate_1.glb为1,213,768字节；research/preview-3717665/input_plate_1.glb为1,210,032字节。均验证magic glTF、version2、声明长度与文件长度一致。需KHR_draco_mesh_compression解码，节点分别“讲解石钥匙扣.stl_fil1”与“讲解石.stl_fil1”，节点和元数据详见glb-inspection.json。预览模型不是原始STL/3MF，不能宣传为原始可打印下载包。
5. 两份GLB的asset.extras自报尺寸27.97731×36.89297×20.56062mm，up_axis=y、pivot_mode=base-center；存储单位已转换为米。此为文件元数据，非实物测量。当前仅核验结构元数据，未渲染验证孔洞拓扑，不对两份预览的具体孔洞差别下结论。

## 许可事实

API license为MakerWorld Exclusive License，isExclusive=true，allowReCreation=true。licenseDescriptionInfo文字规定衍生作品仅在MakerWorld发布并署名，禁止对象或衍生作品跨平台上传/托管/分发，禁止商用。模型预览可公开请求不等于取得跨平台发布/商业授权。本目录为原始素材研究证据。
