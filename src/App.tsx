import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react'
import type { CSSProperties, ErrorInfo, ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight, Box, ChevronDown, Maximize2, Menu, X } from 'lucide-react'
import { colors, SOURCE_URL, paletteImage, versions } from './lib/content'
import type { ColorId, VersionId } from './lib/content'

const ModelExplorer = lazy(() => import('./components/ModelExplorer'))

class ViewerBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('3D explorer:', error, info.componentStack) }
  render() {
    return this.state.failed ? <div className="viewer-fallback"><Box size={32} /><h3>3D 视图暂时不可用</h3><p>你仍可浏览原作图片。刷新页面后可以重试模型导入。</p></div> : this.props.children
  }
}

function useReveals() {
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target) }
      })
    }, { threshold: 0.08 })
    document.querySelectorAll('[data-reveal]').forEach(node => observer.observe(node))
    return () => observer.disconnect()
  }, [])
}

function ProductImage({ src, alt, className = '', eager = false, onClick }: { src: string; alt: string; className?: string; eager?: boolean; onClick?: () => void }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [src])
  return failed ? <div className={`image-unavailable ${className}`}><Box size={28} /><span>图片暂时无法加载</span><a href={SOURCE_URL} target="_blank" rel="noreferrer">在原作品中查看 <ArrowUpRight size={14} /></a></div> : <img src={src} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : 'auto'} onError={() => setFailed(true)} onClick={onClick} />
}

function Palette({ colorId, onSelect, compact = false }: { colorId: ColorId; onSelect: (id: ColorId) => void; compact?: boolean }) {
  const active = colors.find(color => color.id === colorId) ?? colors[0]
  return <div className={`palette ${compact ? 'compact' : ''}`}>
    <span className="palette-label">配色<em>FILAMENT</em></span>
    <div className="palette-swatches" role="group" aria-label="选择打印配色">
      {colors.map(color => <button key={color.id} className={`swatch ${color.id === colorId ? 'selected' : ''}`} style={{ '--swatch': color.hex } as CSSProperties} onClick={() => onSelect(color.id)} aria-pressed={color.id === colorId} aria-label={`${color.name} ${color.english}`} title={color.name}><span /></button>)}
    </div>
    <span className="palette-name">{active.name}<em>{active.english}</em></span>
  </div>
}

function App() {
  const [version, setVersion] = useState<VersionId>('desktop')
  const [colorId, setColorId] = useState<ColorId>('stone')
  const [menuOpen, setMenuOpen] = useState(false)
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null)
  const [explorerReady, setExplorerReady] = useState(false)
  const exploreRef = useRef<HTMLElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const current = versions[version]
  const color = colors.find(item => item.id === colorId) ?? colors[0]
  const heroImage = paletteImage('desktop', color.id)
  const versionImage = paletteImage(version, color.id)
  useReveals()

  useEffect(() => {
    const target = exploreRef.current
    if (!target) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setExplorerReady(true); observer.disconnect() }
    }, { rootMargin: '300px' })
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (lightbox) {
      returnFocusRef.current = document.activeElement as HTMLElement
      dialogRef.current?.showModal()
      document.body.style.overflow = 'hidden'
      closeRef.current?.focus()
    } else {
      dialogRef.current?.close()
      document.body.style.overflow = ''
      returnFocusRef.current?.focus()
    }
    return () => { document.body.style.overflow = '' }
  }, [lightbox])

  // A faceted rock silhouette drawn from the real product outline — no bitmap, no extra request.
  const rockPath = 'M198 22 L232 30 L250 54 L272 66 L278 92 L296 108 L294 134 L308 152 L298 176 L302 202 L282 216 L276 242 L252 252 L236 274 L206 280 L180 292 L154 282 L128 270 L112 246 L92 228 L88 200 L74 180 L82 154 L70 132 L86 112 L86 86 L108 76 L118 50 L146 42 L166 26 Z'

  const printSpecs = [
    { label: '层高', value: '0.16', unit: 'mm', note: '原站上传配置' },
    { label: '墙数', value: '2', unit: '层', note: '外壁走两圈' },
    { label: '填充', value: '15', unit: '%', note: '内部稀疏网格' },
  ]

  return <>
    <a className="skip-link" href="#main">跳转至主要内容</a>
    <header className="site-header">
      <nav className="nav-shell" aria-label="主导航">
        <a className="wordmark" href="#top" aria-label="讲解石 首页"><span className="stone-mark" aria-hidden="true" />讲解石<span className="wordmark-en">THE KNOWING STONE</span></a>
        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <a href="#design" onClick={() => setMenuOpen(false)}>设计理念</a>
          <a href="#explore" onClick={() => setMenuOpen(false)}>3D 探索</a>
          <a href="#print" onClick={() => setMenuOpen(false)}>打印剖面</a>
        </div>
        <a className="source-link" href={SOURCE_URL} target="_blank" rel="noreferrer">MakerWorld <ArrowUpRight size={14} /></a>
        <button className="menu-button icon-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? '关闭导航' : '打开导航'} aria-expanded={menuOpen}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
      </nav>
    </header>

    <main id="main">
      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow hero-eyebrow"><span /> 一块石头，一点意思。</div>
          <h1>有些石头，<br className="mobile-break" />懂的都懂。</h1>
          <p>一块有点特别的石头，不需要太多解释。</p>
          <a className="text-link" href="#design">探索设计 <ArrowDown size={16} /></a>
        </div>
        <div className="hero-stage">
          <span className="hero-index">OBJECT / 001</span>
          <ProductImage src={heroImage} alt={`讲解石桌面版渲染图，${color.name}配色，展示岩石造型与表面细节`} eager className="hero-product" />
          <div className="hero-caption"><span>讲解石</span><span>小小一块。个性不小。</span></div>
          <span className="image-credit">ORIGINAL DESIGN · MAKERWORLD</span>
        </div>
        <div className="hero-bottom"><span>为会心一笑而设计</span><a href="#design" aria-label="向下探索"><ChevronDown size={20} /></a><span>DESIGNED TO MAKE YOU SMILE</span></div>
      </section>

      <section className="design-intro section-shell" id="design">
        <div className="section-kicker" data-reveal><span>01 / 设计理念</span><span>A LITTLE UNEXPECTED.</span></div>
        <div className="intro-grid" data-reveal><h2>看起来是石头。<br /><span>越看，越有意思。</span></h2><p>把粗犷的岩石质感，和一点心照不宣的幽默，放进同一个轮廓里。<br /><br />无需复杂的解释。放在那里，就足够特别。</p></div>
        <div className="design-visual" data-reveal>
          <div className="media-fit">
            <ProductImage src="images/hero.webp" alt="原作者实拍：金石质感的讲解石，放在绿植与斜阳之间" />
            <div className="photo-annotation"><span className="annotation-line" /><span>自然的纹理。<br />不太自然的趣味。</span></div>
            <button className="photo-zoom icon-button" onClick={() => setLightbox({ src: 'images/hero.webp', alt: '讲解石原作者实拍大图' })} aria-label="放大设计照片"><Maximize2 size={14} /><span>放大</span></button>
          </div>
        </div>
        <div className="design-foot" data-reveal><span>石头的外表。</span><p>独特的轮廓、凹凸的纹理，以及让人停留的视觉表达。<br />小小的设计，也可以让日常多一点趣味。</p><span className="tiny-label">A SMALL OBJECT.<br />A DISTINCT PERSONALITY.</span></div>
      </section>

      <section className="explore-section" id="explore" ref={exploreRef}>
        <div className="section-shell">
          <div className="section-kicker" data-reveal><span>02 / 3D 探索</span><span>A NEW PERSPECTIVE.</span></div>
          <div className="explore-intro" data-reveal>
            <div className="explore-heading"><h2>换个角度，<br /><span>认识这块石头。</span></h2><p>选一个版本，然后亲手转动它。</p></div>
            <div className="segmented" role="group" aria-label="选择产品版本">{(Object.keys(versions) as VersionId[]).map(id => <button key={id} aria-pressed={version === id} className={version === id ? 'selected' : ''} onClick={() => setVersion(id)}>{versions[id].name}</button>)}</div>
          </div>
          <div className="explore-version" aria-live="polite">
            <span className="tiny-label">{current.english} · {color.name}</span>
            <p>{current.description}</p>
            <span className="explore-version-note">{current.note}</span>
          </div>
          <div className="explore-stage">
            <ViewerBoundary><Suspense fallback={<div className="viewer-loading"><span className="loading-orbit" /><p>正在准备交互空间</p></div>}>
              {explorerReady ? <ModelExplorer image={versionImage} version={current.name} modelUrl={current.modelUrl} color={color.hex} colorName={color.name} /> : <div className="viewer-loading"><Box size={28} /><p>靠近一点，开启探索。</p></div>}
            </Suspense></ViewerBoundary>
          </div>
          <div className="explore-foot">
            <Palette colorId={colorId} onSelect={setColorId} compact />
            <p className="explore-note">原作真实模型，实时以{color.name}材质呈现。滚轮默认滚动页面，按住 Ctrl 再滚动可缩放模型。<a href={SOURCE_URL} target="_blank" rel="noreferrer">获取原作文件 <ArrowUpRight size={13} /></a></p>
          </div>
        </div>
      </section>

      <section className="print-section section-shell" id="print">
        <div className="section-kicker" data-reveal><span>03 / 打印剖面</span><span>LAYER BY LAYER.</span></div>
        <div className="print-heading" data-reveal>
          <h2>它是一层层<br /><span>长出来的。</span></h2>
          <p>没有雕刻，也没有拼接。一块石头，由一条 0.16 毫米的线，一圈一圈堆成。</p>
        </div>
        <div className="print-layout" data-reveal>
          <div className="print-figure">
            <svg viewBox="46 0 320 316" role="img" aria-label="讲解石打印剖面示意图：水平线表示 0.16 毫米层高，外缘实心带表示两层外墙，内部斜线表示 15% 填充">
              <defs>
                <clipPath id="stoneClip"><path d={rockPath} /></clipPath>
                <pattern id="infill" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="13" stroke="#b9b6a9" strokeWidth="1.1" /></pattern>
              </defs>
              <path d={rockPath} fill="#e9e6dc" />
              <g clipPath="url(#stoneClip)">
                <path d={rockPath} transform="translate(189 157) scale(.9) translate(-189 -157)" fill="url(#infill)" opacity=".75" />
                {Array.from({ length: 29 }, (_, index) => <line key={index} x1="40" x2="380" y1={16 + index * 10} y2={16 + index * 10} stroke="#cbc7ba" strokeWidth="1" />)}
                <rect x="40" y="150" width="340" height="10" fill="#9aa694" opacity=".5" />
              </g>
              <path d={rockPath} fill="none" stroke="#7c8074" strokeWidth="2.2" strokeLinejoin="round" />
              <path d={rockPath} transform="translate(189 157) scale(.9) translate(-189 -157)" fill="none" stroke="#b7b4a6" strokeWidth="1" strokeLinejoin="round" />
            </svg>
            <div className="print-legend">
              <span><i className="legend-line" />层线 · 0.16 mm</span>
              <span><i className="legend-wall" />外墙 · 2 圈</span>
              <span><i className="legend-infill" />填充 · 15%</span>
            </div>
          </div>
          <div className="print-specs">
            {printSpecs.map(spec => <div className="print-spec" key={spec.label}><span className="print-spec-label">{spec.label}</span><span className="print-spec-value">{spec.value}<em>{spec.unit}</em></span><span className="print-spec-note">{spec.note}</span></div>)}
            <p className="print-note">数据取自原作的打印配置：PLA、0.16 mm 层高、2 层墙、15% 填充。作者标题里的 0.2 mm / 3 层墙是推荐值，实际上传文件用的是这一组。</p>
          </div>
        </div>
      </section>

      <section className="scenes-section section-shell">
        <div className="section-kicker" data-reveal><span>05 / 日常一角</span><span>SMALL THINGS. GOOD COMPANY.</span></div>
        <div className="scene-heading" data-reveal><h2>让日常，<br /><span>多一点会心。</span></h2><p>桌面上，目光里。<br />为平凡的日子，留一份小小的特别。</p></div>
        <div className="scene-grid" data-reveal>
          <figure className="scene-figure">
            <button className="scene-frame" onClick={() => setLightbox({ src: 'images/scene-desk.webp', alt: '讲解石桌面摆放原作者实拍' })} aria-label="放大桌面摆放实拍照片">
              <ProductImage src="images/scene-desk.webp" alt="原作者实拍：讲解石摆在桌面上，旁边是绿植" />
              <span className="scene-zoom"><Maximize2 size={13} />放大</span>
            </button>
            <figcaption><span>桌面摆放</span><span className="tiny-label">ON A DESK · 原作者实拍</span></figcaption>
          </figure>
          <figure className="scene-figure">
            <button className="scene-frame" onClick={() => setLightbox({ src: 'images/scene-pendant.webp', alt: '讲解石挂件原作者实拍' })} aria-label="放大挂件实拍照片">
              <ProductImage src="images/scene-pendant.webp" alt="原作者实拍：讲解石穿上金属钥匙圈，挂起来的样子" />
              <span className="scene-zoom"><Maximize2 size={13} />放大</span>
            </button>
            <figcaption><span>随身穿戴</span><span className="tiny-label">ON THE GO · 原作者实拍</span></figcaption>
          </figure>
        </div>
      </section>

      <section className="info-section section-shell" data-reveal>
        <div><span className="section-label">06 / 作品信息</span><h2>轻松一点。<br />从打印开始。</h2><a className="text-link" href={SOURCE_URL} target="_blank" rel="noreferrer">查看完整打印配置 <ArrowUpRight size={16} /></a></div>
        <dl className="spec-list"><div><dt>作品名称</dt><dd>讲解石钥匙扣</dd></div><div><dt>产品版本</dt><dd>桌面摆件 / 挂件</dd></div><div><dt>模型尺寸</dt><dd>约 28 × 36.9 × 20.6 mm<span>来自预览模型元数据，非实物测量。</span></dd></div><div><dt>作者建议</dt><dd>0.2 mm 层高 · 3 层墙<span>约 5g / 30 分钟；哑光灰或石材色，更显岩纹。</span></dd></div><div><dt>上传配置</dt><dd>PLA · 0.16 mm · 2 层墙 · 15% 填充<span>当前配置 API 预估 6g / 约 42 分钟，以所选机型及切片为准。</span></dd></div><div><dt>打印配色</dt><dd>{color.name} · {color.english}<span>渲染预览，共 12 种耗材色可选；几何不变，实际颜色以耗材为准。</span></dd></div><div><dt>设计与文件</dt><dd><a href={SOURCE_URL} target="_blank" rel="noreferrer">MakerWorld 原作品 <ArrowUpRight size={14} /></a><span>尺寸、材料与切片参数请参阅原作者配置。</span></dd></div></dl>
      </section>

      <section className="closing-section">
        <div className="closing-visual"><ProductImage src={heroImage} alt="讲解石产品最终展示" /><div className="closing-shade" /></div>
        <div className="closing-copy" data-reveal><span className="eyebrow">讲解石</span><h2>一块石头，<br />也可以很有个性。</h2><a className="pill-button" href={SOURCE_URL} target="_blank" rel="noreferrer">前往 MakerWorld <ArrowUpRight size={17} /></a></div>
        <a className="back-top" href="#top">返回顶部 <ArrowUp size={15} /></a>
      </section>
    </main>
    <footer className="site-footer"><div><a className="wordmark" href="#top"><span className="stone-mark" aria-hidden="true" />讲解石</a><span>有些石头，懂的都懂。</span></div><p>产品视觉由 MakerWorld 原作真实模型渲染，采用展示材质。作品权利归原作者所有。</p><a href={SOURCE_URL} target="_blank" rel="noreferrer">原作与文件 <ArrowUpRight size={13} /></a></footer>
    <dialog ref={dialogRef} className="lightbox" onCancel={() => setLightbox(null)} onClick={event => { if (event.target === dialogRef.current) setLightbox(null) }} aria-label="产品图片大图查看">
      <button ref={closeRef} className="lightbox-close icon-button" onClick={() => setLightbox(null)} aria-label="关闭大图"><X size={24} /></button>
      {lightbox && <><img src={lightbox.src} alt={lightbox.alt} /><p>{lightbox.alt}<span>原作模型 · 展示渲染</span></p></>}
    </dialog>
  </>
}
export default App
