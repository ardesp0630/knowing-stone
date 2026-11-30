import http from 'node:http'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve, extname } from 'node:path'
import { chromium } from 'playwright'

// Render the original MakerWorld GLB geometry in each print colour.
// Geometry, part structure and proportions are untouched; only material, light and camera differ.
const root = resolve(import.meta.dirname, '..')
const out = resolve(root, 'public/images/palette')
await mkdir(out, { recursive: true })

const COLORS = [
  ['stone', '#E8E5DF'],
  ['bone', '#D9D2C5'],
  ['ash', '#A9ABAE'],
  ['sand', '#D8C6A6'],
  ['clay', '#B2684F'],
  ['brick', '#A6473A'],
  ['cocoa', '#6E5546'],
  ['olive', '#6F7350'],
  ['moss', '#7B8570'],
  ['slate', '#5C6B78'],
  ['navy', '#3A4356'],
  ['graphite', '#35373B'],
]
const W = 1400, H = 1100

const html = `<!doctype html><html><head><style>html,body{margin:0;background:#fff;overflow:hidden}canvas{display:block}</style><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script></head><body><script type="module">
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(${W},${H});renderer.setPixelRatio(1);renderer.setClearColor(0xffffff,1);
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=0.95;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#ffffff');
scene.add(new THREE.HemisphereLight('#ffffff','#8f9298',0.85));
const key=new THREE.DirectionalLight('#ffffff',2.9);key.position.set(-3,5,6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-2;key.shadow.camera.right=2;key.shadow.camera.top=2;key.shadow.camera.bottom=-2;key.shadow.camera.near=.1;key.shadow.camera.far=20;key.shadow.bias=-.0001;key.shadow.normalBias=.0015;key.shadow.radius=5;scene.add(key);
const fill=new THREE.DirectionalLight('#f7f9ff',.45);fill.position.set(4,2,3);scene.add(fill);
const rim=new THREE.DirectionalLight('#ffffff',.55);rim.position.set(2,4,-4);scene.add(rim);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({color:'#9197a2',opacity:.18}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const camera=new THREE.PerspectiveCamera(29,${W}/${H},.01,100);
const decoder=new DRACOLoader();decoder.setDecoderPath('/node_modules/three/examples/jsm/libs/draco/gltf/');decoder.setWorkerLimit(1);
const loader=new GLTFLoader();loader.setDRACOLoader(decoder);
let current;
window.renderProduct=async function(version,detail,color){
 if(current){scene.remove(current);current.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})}
 const gltf=await loader.loadAsync('/public/models/'+version+'.glb');current=gltf.scene;
 current.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(current);const size=box.getSize(new THREE.Vector3());const center=box.getCenter(new THREE.Vector3());
 const outer=new THREE.Group();current.position.sub(center);outer.add(current);
 // 1.72 instead of 2 keeps clear margin above and below so the base and contact shadow are never cropped.
 outer.scale.setScalar(1.72/size.y);current=outer;scene.add(current);
 current.traverse(o=>{if(o.isMesh){o.material=new THREE.MeshStandardMaterial({color:new THREE.Color(color),roughness:.8,metalness:.08,side:THREE.DoubleSide});o.castShadow=true;o.receiveShadow=true}});
 floor.position.y=-.872;
 const target=new THREE.Vector3(0,detail?.06:0,0);
 const direction=new THREE.Vector3(detail?-.42:.22,detail?.16:.12,1).normalize();
 const distance=detail?4.12:4.55;camera.position.copy(target).addScaledVector(direction,distance);camera.lookAt(target);camera.updateProjectionMatrix();
 renderer.render(scene,camera);await new Promise(r=>requestAnimationFrame(r));renderer.render(scene,camera);
 let sourceTriangles=0;current.traverse(o=>{if(o.isMesh)sourceTriangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3});
 return {version,detail,color,sourceTriangles};
};window.ready=true;
</script></body></html>`

const mime = { '.js': 'text/javascript', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary' }
const server = http.createServer(async (req, res) => {
  try {
    if (req.url === '/') { res.setHeader('Content-Type', 'text/html'); return res.end(html) }
    const path = resolve(root, '.' + decodeURIComponent(req.url))
    if (!path.startsWith(root)) throw Error('path')
    res.setHeader('Content-Type', mime[extname(path)] || 'application/octet-stream')
    res.end(await readFile(path))
  } catch { res.statusCode = 404; res.end('Not found') }
})
await new Promise(r => server.listen(0, '127.0.0.1', r))

let browser
try {
  browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] })
  const page = await browser.newPage({ viewport: { width: W, height: H } })
  page.on('pageerror', error => console.error(error.message))
  await page.goto('http://127.0.0.1:' + server.address().port)
  await page.waitForFunction(() => window.ready)
  const only = process.argv.slice(2).find(argument => argument.startsWith('--only='))
  const picked = only ? COLORS.filter(color => color[0] === only.split('=')[1]) : COLORS
  for (const [id, hex] of picked) {
    for (const [version, detail] of [['desktop', false], ['pendant', false], ['pendant', true]]) {
      const info = await page.evaluate(({ version, detail, hex }) => window.renderProduct(version, detail, hex), { version, detail, hex })
      const name = `${version}${detail ? '-detail' : ''}-${id}.png`
      await page.locator('canvas').screenshot({ path: resolve(out, name) })
      console.log(JSON.stringify({ name, ...info }))
    }
  }
  await writeFile(resolve(out, 'palette.json'), JSON.stringify(COLORS))
} finally { await browser?.close(); await new Promise(r => server.close(r)) }