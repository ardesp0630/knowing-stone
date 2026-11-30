/// <reference types="vite/client" />
import * as THREE from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import dracoWasm from 'three/examples/jsm/libs/draco/gltf/draco_decoder.wasm?url';
import dracoWrapper from 'three/examples/jsm/libs/draco/gltf/draco_wasm_wrapper.js?url';
import dracoJS from 'three/examples/jsm/libs/draco/gltf/draco_decoder.js?url';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { ThreeMFLoader } from 'three/addons/loaders/3MFLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const MODEL_LIMITS = { fileBytes: 64 * 1024 * 1024, totalBytes: 96 * 1024 * 1024, triangles: 600_000, parts: 256 } as const;
export interface ModelPart { id: string; name: string; mesh: THREE.Mesh; meshes: THREE.Mesh[]; origin: THREE.Vector3; offset: THREE.Vector3 }
export interface ImportedModel { root: THREE.Group; parts: ModelPart[]; bounds: THREE.Box3; triangles: number; dispose: () => void }
const extension = (name: string) => name.split('.').pop()?.toLowerCase();
const allowed = new Set(['stl', '3mf', 'obj', 'glb', 'gltf']);

export function disposeObject(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  root.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      materials.add(material);
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) textures.add(value);
    }
  });
  geometries.forEach(value => value.dispose());
  textures.forEach(value => { value.dispose(); const image = value.source?.data; if (typeof ImageBitmap !== 'undefined' && image instanceof ImageBitmap) image.close(); });
  materials.forEach(value => value.dispose());
}

/** Exact-coordinate connectivity: never invents cuts, welds nearby surfaces, or moves vertices. */
export function splitSTLComponents(geometry: THREE.BufferGeometry): THREE.BufferGeometry[] {
  const source = geometry.index ? geometry.toNonIndexed() : geometry;
  const position = source.getAttribute('position');
  const faces = position.count / 3;
  if (!Number.isInteger(faces) || faces > MODEL_LIMITS.triangles) throw new Error('STL 面数超过安全限制（60 万三角面），请先简化模型。');
  const parent = new Int32Array(faces);
  for (let i = 0; i < faces; i++) parent[i] = i;
  const find = (value: number): number => { while (parent[value] !== value) { parent[value] = parent[parent[value]]; value = parent[value]; } return value; };
  const vertices = new Map<string, number>();
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    if (![x, y, z].every(Number.isFinite)) throw new Error('模型包含无效坐标。');
    const key = `${x},${y},${z}`;
    const face = Math.floor(i / 3), previous = vertices.get(key);
    if (previous === undefined) vertices.set(key, face); else parent[find(face)] = find(previous);
  }
  const groups = new Map<number, number[]>();
  for (let i = 0; i < faces; i++) { const key = find(i); const group = groups.get(key) ?? []; group.push(i); groups.set(key, group); }
  if (groups.size > MODEL_LIMITS.parts) throw new Error('拓扑分量超过 256 个，请先清理碎片或分批导入。');
  if (groups.size <= 1) { if (source !== geometry) geometry.dispose(); return [source]; }
  const result: THREE.BufferGeometry[] = [];
  for (const group of groups.values()) {
    const part = new THREE.BufferGeometry();
    for (const name of ['position', 'normal', 'color']) {
      const attribute = source.getAttribute(name);
      if (!attribute) continue;
      const values = new Float32Array(group.length * 3 * attribute.itemSize);
      let cursor = 0;
      for (const face of group) for (let v = 0; v < 3; v++) for (let c = 0; c < attribute.itemSize; c++) values[cursor++] = attribute.getComponent(face * 3 + v, c);
      part.setAttribute(name, new THREE.BufferAttribute(values, attribute.itemSize));
    }
    if (!part.hasAttribute('normal')) part.computeVertexNormals();
    result.push(part);
  }
  source.dispose();
  if (source !== geometry) geometry.dispose();
  return result;
}

function assertEmbedded(json: { buffers?: { uri?: string; byteLength?: number }[]; images?: { uri?: string }[]; accessors?: { count?: number }[] }) {
  if ((json.buffers ?? []).reduce((size, buffer) => size + (buffer.byteLength ?? 0), 0) > 192 * 1024 * 1024 || (json.accessors ?? []).some(accessor => (accessor.count ?? 0) > MODEL_LIMITS.triangles * 3)) throw new Error('模型解码后的数据量超过安全限制，请先简化。');
  for (const item of [...(json.buffers ?? []), ...(json.images ?? [])]) {
    if (item.uri && !/^data:/i.test(item.uri)) throw new Error(`模型引用了外部资源「${item.uri}」。请导出嵌入贴图与缓冲区的 GLB，或自包含 GLTF。`);
  }
}
function gltfJSON(buffer: ArrayBuffer, binary: boolean) {
  if (!binary) return JSON.parse(new TextDecoder().decode(buffer));
  const view = new DataView(buffer);
  if (buffer.byteLength < 20 || view.getUint32(0, true) !== 0x46546c67 || view.getUint32(12, true) + 20 > buffer.byteLength || view.getUint32(16, true) !== 0x4e4f534a) throw new Error('GLB 文件头或 JSON 数据无效。');
  return JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, view.getUint32(12, true))));
}

function inspect3MF(buffer: ArrayBuffer) {
  // Read ZIP central-directory sizes before the loader expands XML and textures.
  const view = new DataView(buffer);
  let end = buffer.byteLength - 22;
  const minimum = Math.max(0, buffer.byteLength - 65557);
  while (end >= minimum && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < minimum) throw new Error('3MF ZIP 文件目录损坏。');
  const count = view.getUint16(end + 10, true);
  let cursor = view.getUint32(end + 16, true), expanded = 0;
  if (count > 4096 || count === 0xffff) throw new Error('3MF 包含过多资源，请先简化。');
  for (let i = 0; i < count; i++) {
    if (cursor + 46 > buffer.byteLength || view.getUint32(cursor, true) !== 0x02014b50) throw new Error('3MF ZIP 文件目录损坏。');
    expanded += view.getUint32(cursor + 24, true);
    if (expanded > 192 * 1024 * 1024) throw new Error('3MF 解压后超过 192 MB 安全限制。');
    cursor += 46 + view.getUint16(cursor + 28, true) + view.getUint16(cursor + 30, true) + view.getUint16(cursor + 32, true);
  }
}

export async function importModel(files: File[]): Promise<ImportedModel> {
  if (!files.length) throw new Error('请选择模型文件。');
  if (files.length > MODEL_LIMITS.parts) throw new Error('一次最多导入 256 个文件。');
  if (files.some(file => !allowed.has(extension(file.name) ?? ''))) throw new Error('仅支持 STL、3MF、OBJ、GLB 或自包含 GLTF。');
  if (files.length > 1 && files.some(file => extension(file.name) !== 'stl')) throw new Error('多文件导入仅支持同一坐标系下的 STL；其他格式请一次选择一个文件。');
  if (files.some(file => file.size > MODEL_LIMITS.fileBytes) || files.reduce((sum, file) => sum + file.size, 0) > MODEL_LIMITS.totalBytes) throw new Error('文件过大：单文件上限 64 MB，总计上限 96 MB。请先简化模型。');
  const root = new THREE.Group();
  const manager = new THREE.LoadingManager();
  let resourcesLoading = false;
  let resourceError = '';
  let resourcesDone: (() => void) | undefined;
  manager.onStart = () => { resourcesLoading = true; };
  manager.onLoad = () => { resourcesLoading = false; resourcesDone?.(); };
  manager.onError = url => { resourceError = `模型内嵌资源读取失败：${url}`; };
  const decoderAssets: Record<string, string> = { 'draco_decoder.wasm': dracoWasm, 'draco_wasm_wrapper.js': dracoWrapper, 'draco_decoder.js': dracoJS };
  manager.setURLModifier(url => {
    if (decoderAssets[url]) return decoderAssets[url];
    if (/^(data:|blob:)/i.test(url)) return url;
    throw new Error(`检测到外部资源「${url}」，请导出自包含模型后重试。`);
  });
  try {
    for (const file of files) {
      const buffer = await file.arrayBuffer();
      const kind = extension(file.name);
      let object: THREE.Object3D;
      if (kind === 'stl') {
        const group = new THREE.Group();
        const binaryCount = buffer.byteLength >= 84 ? new DataView(buffer).getUint32(80, true) : 0;
        if (84 + binaryCount * 50 === buffer.byteLength) {
          if (binaryCount > MODEL_LIMITS.triangles) throw new Error('STL 超过 60 万三角面安全限制。');
        } else {
          const facets = new TextDecoder().decode(buffer).match(/\bfacet\s+normal\b/gi)?.length ?? 0;
          if (facets > MODEL_LIMITS.triangles) throw new Error('STL 超过 60 万三角面安全限制。');
        }
        const geometry = new STLLoader(manager).parse(buffer);
        for (const [index, part] of splitSTLComponents(geometry).entries()) {
          const mesh = new THREE.Mesh(part, new THREE.MeshStandardMaterial({ color: '#c7c2b8', roughness: 0.68, metalness: 0.08, vertexColors: part.hasAttribute('color'), side: THREE.DoubleSide }));
          mesh.name = `${file.name.replace(/\.stl$/i, '')}${index ? ` · 连通件 ${index + 1}` : ''}`;
          group.add(mesh);
        }
        object = group;
      } else if (kind === 'obj') {
        const text = new TextDecoder().decode(buffer);
        if (/^\s*mtllib\s+/mi.test(text)) throw new Error('OBJ 引用了外部 MTL 文件。请移除材质引用后导入，或导出为嵌入材质的 GLB。');
        object = new OBJLoader(manager).parse(text);
      } else if (kind === '3mf') {
        inspect3MF(buffer);
        object = new ThreeMFLoader(manager).parse(buffer);
      } else {
        assertEmbedded(gltfJSON(buffer, kind === 'glb'));
        const decoder = new DRACOLoader(manager);
        try {
          const gltf = await new GLTFLoader(manager).setDRACOLoader(decoder).parseAsync(kind === 'glb' ? buffer : new TextDecoder().decode(buffer), '');
          object = gltf.scene;
          object.traverse(child => {
            if (!(child instanceof THREE.Mesh) || !child.parent) return;
            const mapping = gltf.parser.associations.get(child);
            const parentMapping = gltf.parser.associations.get(child.parent);
            if (mapping?.meshes !== undefined && parentMapping?.meshes === mapping.meshes) child.userData.mxPartKey = child.parent.uuid;
          });
          if (gltf.animations.length) object.userData.animationNote = '以模型初始姿态展示';
        } finally { decoder.dispose(); }
      }
      object.name ||= file.name;
      // 3MF material batches belong to one source object, not separate mechanical parts.
      if (kind === '3mf') object.traverse(child => {
        if (child instanceof THREE.Mesh && child.parent && child.parent !== object && child.parent.children.every(sibling => sibling instanceof THREE.Mesh)) child.userData.mxPartKey = child.parent.uuid;
      });
      root.add(object);
      if (resourcesLoading) await new Promise<void>(resolve => { resourcesDone = resolve; });
      resourcesDone = undefined;
      if (resourceError) throw new Error(resourceError);
    }
    root.updateMatrixWorld(true);
    let triangles = 0;
    const meshes: THREE.Mesh[] = [];
    root.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return;
      const position = object.geometry.getAttribute('position');
      if (!position) return;
      const matrix = object.matrixWorld;
      if (!matrix.elements.every(Number.isFinite)) throw new Error('模型包含无效变换。');
      for (let i = 0; i < position.count; i++) if (![position.getX(i), position.getY(i), position.getZ(i)].every(Number.isFinite)) throw new Error('模型包含无效坐标。');
      if (object instanceof THREE.SkinnedMesh) throw new Error('暂不支持骨骼蒙皮模型，请先导出静态姿态。');
      if (object instanceof THREE.InstancedMesh) throw new Error('暂不支持实例化网格，请先导出独立静态对象。');
      triangles += (object.geometry.index?.count ?? position.count) / 3;
      meshes.push(object);
    });
    if (!meshes.length) throw new Error('文件中没有可显示的三角网格。');
    if (triangles > MODEL_LIMITS.triangles || meshes.length > MODEL_LIMITS.parts) throw new Error('模型超过显示限制（60 万三角面 / 256 个对象），请先简化。');
    // Bake each actual object's world transform once; preserve geometry, names and orientation.
    const flat = new THREE.Group();
    const grouped = new Map<string, ModelPart>();
    meshes.forEach((mesh, index) => {
      const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
      const material = Array.isArray(mesh.material) ? mesh.material.map(value => value.clone()) : mesh.material.clone();
      const copy = new THREE.Mesh(geometry, material);
      copy.name = mesh.name || mesh.parent?.name || `对象 ${index + 1}`;
      flat.add(copy);
      const key = mesh.userData.mxPartKey as string || mesh.uuid;
      const existing = grouped.get(key);
      if (existing) existing.meshes.push(copy);
      else grouped.set(key, { id: `part-${index}`, name: copy.name, mesh: copy, meshes: [copy], origin: new THREE.Vector3(), offset: new THREE.Vector3() });
    });
    const parts = [...grouped.values()];
    // The copied materials share textures, so dispose originals only after detaching texture ownership.
    const originalGeometries = new Set<THREE.BufferGeometry>();
    const originalMaterials = new Set<THREE.Material>();
    root.traverse(object => { if (object instanceof THREE.Mesh) { originalGeometries.add(object.geometry); for (const material of Array.isArray(object.material) ? object.material : [object.material]) originalMaterials.add(material); } });
    originalGeometries.forEach(geometry => geometry.dispose());
    originalMaterials.forEach(material => material.dispose());
    root.clear();
    // Textures remain shared and are disposed with the returned model.
    const bounds = new THREE.Box3().setFromObject(flat);
    const center = bounds.getCenter(new THREE.Vector3()), size = bounds.getSize(new THREE.Vector3());
    const extent = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(extent) || extent <= 0 || extent > 1e12) { disposeObject(flat); throw new Error('模型尺寸为空或超出可显示范围。'); }
    // Compute directions in the original shared coordinates before centering the group.
    for (const part of parts) {
      const partBounds = new THREE.Box3();
      for (const mesh of part.meshes) partBounds.union(new THREE.Box3().setFromObject(mesh));
      const direction = partBounds.getCenter(new THREE.Vector3()).sub(center);
      // Coincident centers cannot yield an evidence-based separation direction: leave them in place.
      if (direction.length() > extent * 1e-7) part.offset.copy(direction.normalize().multiplyScalar(extent * 0.65));
    }
    flat.position.copy(center).negate();
    return { root: flat, parts, bounds: bounds.clone().translate(center.clone().negate()), triangles, dispose: () => disposeObject(flat) };
  } catch (error) { disposeObject(root); throw error; }
}

export function setExplosion(model: ImportedModel, percent: number) {
  for (const part of model.parts) for (const mesh of part.meshes) mesh.position.copy(part.origin).addScaledVector(part.offset, THREE.MathUtils.clamp(percent, 0, 100) / 100);
}
