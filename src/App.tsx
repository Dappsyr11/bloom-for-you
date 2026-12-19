import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

const flowers = [
  ['Pink Rose', 'Tender affection'], ['White Rose', 'Quiet elegance'], ['Pink Tulip', 'A little joy'],
  ['White Tulip', 'Grace in bloom'], ['Daisy', 'Simple happiness'], ['Sunflower', 'A ray of sunshine'],
  ['Lily', 'A touch of grace'], ["Baby’s Breath", 'Little clouds of joy'], ['Cosmos', 'Love in harmony'],
  ['Peony', 'Full-hearted romance'], ['Carnation', 'Sweet devotion'],
]
const papers = [
  ['Classic Cream', '#f0e1c7', '#fff5e5'], ['Pink Polka Dots', '#f5d6df', '#fff1f3'],
  ['White Minimalist', '#ece6df', '#fffdfa'], ['Soft Pink', '#edb8c9', '#fae0eb'],
  ['Sage Garden', '#b8c9ae', '#e0e9d8'], ['Vintage Floral', '#f2dfce', '#fff1e3'],
  ['Beige Kraft Paper', '#cba887', '#ebcbaa'], ['Pink Checkered', '#efc4d1', '#fff0f2'],
]
const ribbons = [
  ['Baby Pink', '#e6a7ba', '#ffd9e4', '#a96079'], ['Rose Pink', '#c56887', '#f4aec5', '#943d5b'],
  ['White', '#ede2df', '#fffdf9', '#aa9398'], ['Sage Green', '#a0b397', '#d2dfc9', '#687d61'],
  ['Cream', '#e6c79e', '#fff2d7', '#a68562'], ['Burgundy', '#883e55', '#c77d95', '#572339'],
]
const wraps = ['Classic Cone', 'Wide Open Wrap', 'Soft Rounded Wrap']
const bows = ['Classic Bow', 'Elegant Bow', 'Minimal Ribbon']
const cards = ['Minimal Cream', 'Soft Pink', 'Vintage Paper', 'Floral Border', 'Sage Garden']
const cardColors = ['#fffaf0', '#fce8ef', '#f1dfc4', '#fff8ef', '#edf2e8']
const steps = ['Flowers', 'Wrapping', 'Message', 'Preview']
const maxFlowers = 24
const storageKey = 'bloom-for-you.v1'
type Gift = { flowers: number[]; paper: number; wrap: number; ribbon: number; bow: number; card: number; to: string; from: string; message: string }
const fresh = (counts: Record<number, number> = {0: 3, 1: 2, 7: 2, 9: 2}): Gift => ({
  flowers: flowers.map((_, i) => counts[i] || 0), paper: 0, wrap: 0, ribbon: 0, bow: 0, card: 0, to: '', from: '', message: '',
})
const asset = (name: string) => `${import.meta.env.BASE_URL}bloom/${name}.webp`
const stemCount = (gift: Gift) => gift.flowers.reduce((a, b) => a + b, 0)

function validate(value: unknown): Gift {
  if (!value || typeof value !== 'object') throw new Error('Invalid gift')
  const g = value as Gift
  const indexes = [[g.paper, papers.length], [g.wrap, wraps.length], [g.ribbon, ribbons.length], [g.bow, bows.length], [g.card, cards.length]]
  if (!Array.isArray(g.flowers) || g.flowers.length !== flowers.length || !g.flowers.every(n => Number.isInteger(n) && n >= 0 && n <= maxFlowers) || stemCount(g) > maxFlowers ||
    indexes.some(([n, count]) => !Number.isInteger(n) || n < 0 || n >= count) ||
    typeof g.to !== 'string' || g.to.length > 80 || typeof g.from !== 'string' || g.from.length > 80 || typeof g.message !== 'string' || g.message.length > 500) throw new Error('Invalid gift')
  return g
}
function load(): Gift {
  try { return validate(JSON.parse(localStorage.getItem(storageKey) || 'null')) } catch { return fresh() }
}
function makeLink(gift: Gift) {
  const data = new TextEncoder().encode(JSON.stringify(gift))
  const url = new URL(window.location.href)
  url.search = ''
  url.hash = ''
  url.searchParams.set('gift', btoa(Array.from(data, byte => String.fromCharCode(byte)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''))
  if (url.href.length > 3000) throw new Error('This link is too long. Try shortening the message or names, then share again.')
  return url.href
}
function receive(token: string): Gift | null {
  try {
    if (!token || token.length > 3000 || !/^[A-Za-z0-9_-]+$/.test(token)) return null
    const bytes = Uint8Array.from(atob(token.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0))
    const gift = validate(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)))
    return stemCount(gift) > 0 ? gift : null
  } catch { return null }
}

type IconName = 'flower' | 'arrow' | 'down' | 'wrap' | 'letter' | 'send' | 'heart' | 'spark' | 'check' | 'link' | 'close'
const iconPaths: Record<IconName, ReactNode> = {
  flower: <><path d="M12 11c-5-2-5-7-2-8 2-1 3 1 3 3 2-3 5-3 6-1 1 3-2 6-6 7m-1-1C7 7 3 8 3 11s4 4 9 1m1 0c-2 3-2 6-2 10m0-4c-3-3-6-3-7-2 1 3 4 4 7 4m1-3c2-3 5-4 8-3-1 3-4 5-8 5"/></>,
  arrow: <><path d="M4 12h15m-6-6 6 6-6 6"/></>,
  down: <path d="M12 4v15m-6-6 6 6 6-6"/>,
  wrap: <><path d="m6 4 7 3 6-3-5 17h-3L6 4Zm2 8 9-3m-7 8h6"/><path d="m12 17-6 3m7-3 4 4"/></>,
  letter: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
  send: <><path d="m3 10 18-7-7 18-3-8-8-3Zm8 3L21 3"/></>,
  heart: <path d="M20.8 8.6c0 4.7-8.8 9.6-8.8 9.6S3.2 13.3 3.2 8.6C3.2 3.8 9 3.5 12 7c3-3.5 8.8-3.2 8.8 1.6Z"/>,
  spark: <path d="M12 2c0 7-3 10-10 10 7 0 10 3 10 10 0-7 3-10 10-10-7 0-10-3-10-10Z"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  link: <><path d="m10 14 4-4m-6 6-1 1a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m2 6a3 3 0 0 0 4 0l4-4a3 3 0 0 0-4-4l-1 1"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
}
function Icon({ name, className = 'size-5' }: { name: IconName; className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{iconPaths[name]}</svg>
}
function Sprig({ className }: { className: string }) {
  return <svg className={className} viewBox="0 0 112 145" fill="none" aria-hidden="true">
    <path d="M20 141C52 106 70 65 84 10M49 105C51 80 44 59 28 46M60 84c17-5 28-14 37-29M71 59c0-17-6-29-15-39" stroke="currentColor" strokeWidth="1.15"/>
    <path d="M83 25C78 13 83 6 94 2c1 11-3 18-11 23ZM70 50C56 43 51 33 53 20c10 5 16 16 17 30Zm7-6c6-16 17-19 28-20-7 12-17 18-28 20ZM64 73C48 70 41 60 34 48c15 1 26 13 30 25Zm-9 19c13-17 29-17 44-16-12 12-26 19-44 16Zm-13 19C23 101 15 91 11 77c16 5 27 18 31 34Zm-9 14c12-16 26-17 39-17-10 12-24 17-39 17ZM31 54C18 50 12 39 12 30c12 4 18 13 19 24Zm62 6c0-13 7-20 18-23-1 10-7 19-18 23Z" fill="currentColor" fillOpacity=".21" stroke="currentColor" strokeWidth=".85"/>
  </svg>
}
function FlowerImage({ i, className }: { i: number; className: string }) {
  const [failed, setFailed] = useState(false)
  return failed ? <Icon name="flower" className={`${className} text-rosewood`} /> : <img className={className} src={asset(`flower-${i}`)} alt="" onError={() => setFailed(true)} draggable={false} />
}

const positions = [
  [201,139,98,-8], [122,158,91,-18], [283,157,90,15], [163,94,83,-15], [255,96,91,12],
  [83,118,72,-22], [324,121,73,19], [257,206,89,16], [147,204,88,-13], [207,75,70,0],
  [97,199,66,-20], [307,199,65,20], [120,90,70,-12], [298,86,70,16], [205,187,88,0],
  [69,161,66,-26], [336,160,65,25], [226,109,70,11], [177,119,69,-13], [117,132,67,-14],
  [299,133,70,14], [176,186,72,-9], [232,169,73,12], [203,226,69,0],
]
const paperShapes = [
  ['M195 399 44 181Q63 149 110 156L182 170 218 153 295 151Q333 146 358 175L225 410Z', 'M44 181Q99 198 207 272L225 410Q198 420 169 406Z', 'M358 175Q326 248 212 294L169 406 225 410Z'],
  ['M189 405 25 166Q67 143 112 158L196 180 292 151Q335 133 375 166L229 409Z', 'M25 166Q104 203 212 277L229 409Q204 422 166 408Z', 'M375 166Q314 255 217 288L166 408 229 409Z'],
  ['M189 405Q89 321 53 240 25 187 56 162 93 143 194 178 312 135 346 164 375 188 345 242 310 326 224 410Z', 'M52 181Q58 236 213 281L224 410Q195 421 170 407 93 322 52 181Z', 'M352 183Q338 251 213 289L170 407 224 410Q325 311 352 183Z'],
]
function Bouquet({ gift, className = '' }: { gift: Gift; className?: string }) {
  const id = useId()
  const [failed, setFailed] = useState<number[]>([])
  const [ , paper, paperLight] = papers[gift.paper]
  const [ , ribbon, shine, dark] = ribbons[gift.ribbon]
  const [back, left, right] = paperShapes[gift.wrap]
  const blooms = positions.slice(0, stemCount(gift))
  const kinds: number[] = []
  for (let round = 0; kinds.length < blooms.length; round++) gift.flowers.forEach((n, i) => { if (n > round) kinds.push(i) })
  const heads = blooms.map(([x, y, size, rotate], i) => {
    const kind = kinds[i]
    return {x, y, size: size * ([2, 3].includes(kind) ? .86 : 1), rotate, kind, i}
  }).sort((a,b) => a.y-b.y)
  const greenery = [[65,148,-46],[110,88,-27],[185,68,-12],[262,67,15],[314,96,37],[347,150,49],[83,190,-64],[329,194,65]]
  const pattern = [0, 1, 5, 7].includes(gift.paper)
  const missing = (i: number) => setFailed(old => old.includes(i) ? old : [...old, i])
  return <svg className={`w-full ${className}`} viewBox="0 0 400 455" role="img" aria-label={blooms.length ? `Bouquet with ${blooms.length} ${blooms.length === 1 ? 'flower' : 'flowers'}, ${papers[gift.paper][0]} paper and a ${ribbons[gift.ribbon][0]} ribbon` : 'An empty bouquet wrap'}>
    <defs>
      <linearGradient id={`${id}paper`} x2="1" y2=".7" gradientUnits="objectBoundingBox"><stop stopColor={paperLight}/><stop offset=".62" stopColor={paper}/><stop offset="1" stopColor={paperLight}/></linearGradient>
      <linearGradient id={`${id}fold`} x1="1" x2="0" y2=".8"><stop stopColor={paperLight}/><stop offset=".48" stopColor={paper}/><stop offset="1" stopColor={paperLight}/></linearGradient>
      <linearGradient id={`${id}satin`} x1="0" x2=".8" y1="0" y2="1"><stop stopColor={dark}/><stop offset=".24" stopColor={ribbon}/><stop offset=".45" stopColor={shine}/><stop offset=".67" stopColor={ribbon}/><stop offset=".88" stopColor={dark}/><stop offset="1" stopColor={ribbon}/></linearGradient>
      <pattern id={`${id}print`} width="23" height="23" patternUnits="userSpaceOnUse" patternTransform="rotate(11)">
        {gift.paper === 7 ? <path d="M5 0v23M0 5h23" stroke="#c27089" strokeWidth="5" opacity=".28"/> : gift.paper === 5 ? <><path d="M11 18q-2-6 4-11m-5 7q-5 0-5-4 4-1 5 4m1 0q3-4 6-3-1 3-6 3" fill="none" stroke="#78886c" strokeWidth=".7"/><circle cx="15" cy="6" r="2" fill="#ba7385"/></> : <circle cx="10" cy="10" r={gift.paper === 0 ? '1.05' : '1.6'} fill={gift.paper === 0 ? '#64544e' : '#b96683'} opacity=".67"/>}
      </pattern>
      <radialGradient id={`${id}shadow`}><stop stopColor="#6f4c52" stopOpacity=".22"/><stop offset="1" stopColor="#6f4c52" stopOpacity="0"/></radialGradient>
    </defs>
    <ellipse cx="205" cy="419" rx="104" ry="18" fill={`url(#${id}shadow)`}/>
    <path d={back} fill={`url(#${id}fold)`} stroke="#a47f72" strokeOpacity=".23"/>
    <path d="M202 397 76 174Q202 200 327 170L220 405Z" fill="#8a7365" opacity=".17"/>
    {heads.map(({x, y, i}) => <path key={i} d={`M205 348Q${(x+205)/2} 248 ${x} ${y}`} fill="none" stroke={i % 2 ? '#81945d' : '#647a4d'} strokeWidth="3.1"/>)}
    {blooms.length > 0 && greenery.slice(0, Math.min(greenery.length, Math.ceil(blooms.length * .9))).map(([x,y,r], i) => failed.includes(11) ? <path key={i} d={`M${x} ${y+37}q-24-30 2-78 24 33-2 78`} fill="#8fa088"/> : <image key={i} href={asset('flower-11')} x={x-32} y={y-45} width="64" height="92" transform={`rotate(${r} ${x} ${y})`} onError={() => missing(11)}/>)}
    {heads.map(({x, y, size, rotate, kind, i}) => failed.includes(kind)
      ? <g key={i} transform={`translate(${x},${y}) scale(${size/105})`} fill={kind === 5 ? '#edbd50' : kind === 1 || kind === 3 ? '#fff9ed' : '#e6a5b9'}>{[0,60,120,180,240,300].map(angle => <ellipse key={angle} cx="0" cy="-19" rx="13" ry="20" transform={`rotate(${angle})`}/>)}<circle r="9" fill="#a6744a"/></g>
      : <image key={i} href={asset(`flower-${kind}`)} x={x-size/2} y={y-size/2} width={size} height={size} transform={`rotate(${rotate} ${x} ${y})`} onError={() => missing(kind)}/>)}
    <path d={left} fill={`url(#${id}paper)`}/><path d={right} fill={`url(#${id}fold)`}/>
    {pattern && <><path d={left} fill={`url(#${id}print)`}/><path d={right} fill={`url(#${id}print)`}/></>}
    <path d={left} fill="none" stroke="#ad8879" strokeOpacity=".28"/><path d={right} fill="none" stroke="#ad8879" strokeOpacity=".28"/>
    <path d="M84 216Q138 265 197 312m87-61q-44 63-74 80m-57-39 36 58" fill="none" stroke={paperLight} strokeWidth="1.4" opacity=".85"/>
    <path d="m174 334 58-1-8 15-48-1z" fill={dark} opacity=".75"/>
    <g fill={`url(#${id}satin)`} stroke={dark} strokeWidth=".7" strokeLinejoin="round">
      {gift.bow === 2 ? <><path d="M200 340q-8 29-30 49l17-1q18-22 18-45m1-4q9 21 26 33l11-3q-22-12-32-32"/><ellipse cx="202" cy="339" rx="13" ry="6"/></> : <>
        <path d={gift.bow === 1 ? 'M198 340Q188 387 133 425l27 1 6 14q41-51 41-98M208 340q15 40 64 70l-19 1-5 15q-44-43-46-82' : 'M199 339q-11 37-50 59l22 2 6 15q29-37 28-73M207 339q17 31 48 46l-19 5 1 14q-27-26-36-61'}/>
        <path d={gift.bow === 1 ? 'M201 340q-49-47-76-38-16 10 0 25 22 18 74 15m7-2q46-50 73-39 16 11-2 26-24 17-70 15' : 'M200 340q-27-37-54-36-18 2-10 21 8 19 64 17m7-2q27-35 53-35 17 3 11 19-8 19-64 18'}/>
        <path d="M196 332q10-4 16 2l-2 13q-9 5-16-2z"/>
      </>}
    </g>
  </svg>
}

const primary = 'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-rosewood px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rosehover disabled:cursor-not-allowed disabled:bg-[#e9dce0] disabled:text-ink'
const secondary = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-line bg-paper px-6 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-[#faedf0]'
const eyebrow = 'text-xs font-bold uppercase tracking-[.22em] text-rosewood'
function Brand() {
  return <a href="#home" className="inline-flex min-h-11 shrink-0 items-center gap-2.5 font-display text-[24px] tracking-[-.055em] text-ink"><Icon name="flower" className="size-7 text-rosewood"/><span>Bloom <i>for You</i></span></a>
}
function useHideOnScroll() {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    let lastY = window.scrollY
    let ticking = false
    const update = () => {
      const y = Math.max(0, window.scrollY)
      const delta = y - lastY
      if (y < 80) setHidden(false)
      else if (delta > 6) setHidden(true)
      else if (delta < -6) setHidden(false)
      if (Math.abs(delta) > 6 || y < 80) lastY = y
      ticking = false
    }
    const onScroll = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update) }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return [hidden, setHidden] as const
}
function Header({ route }: {route: string}) {
  const [hidden, setHidden] = useHideOnScroll()
  return <header onFocusCapture={() => setHidden(false)} className={`sticky top-0 z-40 border-b border-line/70 bg-paper transition-transform duration-300 ${hidden ? '-translate-y-full' : 'translate-y-0'}`}>
    <div className="mx-auto flex min-h-[76px] max-w-[1280px] flex-wrap items-center justify-between gap-x-4 px-5 sm:px-10">
      <Brand/>
      {route !== 'gift' && <nav aria-label="Main navigation" className="order-last flex w-full items-center justify-center gap-8 sm:order-none sm:w-auto sm:gap-10">
        <a href="#home" aria-current={route === 'home' ? 'page' : undefined} className={`inline-flex min-h-11 items-center text-sm font-medium hover:text-rosewood ${route === 'home' ? 'text-rosewood' : 'text-muted'}`}>Home</a>
        <a href="#how-it-works" aria-current={route === 'how-it-works' ? 'location' : undefined} className="inline-flex min-h-11 items-center text-sm font-medium text-muted hover:text-rosewood">How It Works</a>
      </nav>}
      {route !== 'gift' && <a href="#create" className={`${primary} min-h-11 px-4 sm:px-5`}><Icon name="flower" className="size-[17px]"/> <span>Create a Bouquet</span></a>}
    </div>
  </header>
}
const how = [
  ['flower', 'Choose Your Flowers', 'Select your favorite blooms.'], ['wrap', 'Wrap It Beautifully', 'Pick your paper and ribbon.'],
  ['letter', 'Write Your Message', 'Add a heartfelt personal note.'], ['send', 'Send Your Love', 'Share it with someone special.'],
] as const
const featured: {name: string; color: string; gift: Gift}[] = [
  {name: 'Pink Romance', color: '#fae9ed', gift: fresh()},
  {name: 'White Elegance', color: '#f4ede3', gift: {...fresh({1:4,3:3,7:3}), paper: 2, ribbon: 4}},
  {name: 'Sweet Garden', color: '#eaf0e4', gift: {...fresh({4:3,8:3,10:2,7:2}), paper: 4, ribbon: 3}},
  {name: 'Soft Spring', color: '#f7ebdf', gift: {...fresh({2:4,3:3,4:2,5:2}), paper: 6, ribbon: 4}},
  {name: 'Blush Bloom', color: '#f6e7ed', gift: {...fresh({6:3,9:4,10:2,7:2}), paper: 7, ribbon: 1}},
]
function Landing({ useGift }: {useGift: (gift: Gift) => void}) {
  const [photoFailed, setPhotoFailed] = useState(false)
  return <main>
    <section className="relative isolate overflow-hidden bg-[#fdf5f3]">
      <Sprig className="pointer-events-none absolute -bottom-12 -left-9 size-[174px] -rotate-[24deg] text-[#9eaa91] sm:size-[224px]"/>
      <div className="relative mx-auto grid max-w-[1280px] items-center gap-8 px-6 pt-12 pb-13 sm:px-10 lg:grid-cols-[1fr_1.04fr] lg:gap-14 lg:pt-[54px] lg:pb-[60px]">
        <div className="relative z-10 xl:pl-1">
          <p className={`${eyebrow} mb-[22px] inline-flex items-center gap-2 rounded-full border border-[#efd5dc] bg-[#fae9ed] px-3.5 py-2`}><Icon name="heart" className="size-3.5"/> A LITTLE BLOOM GOES A LONG WAY</p>
          <h1 className="font-display text-[clamp(3.1rem,6.15vw,5.65rem)] leading-[1.01] tracking-[-.066em]">Send a Little<br className="hidden lg:block"/> Bloom of<br className="hidden lg:block"/> <em className="font-normal text-rosewood">Happiness</em></h1>
          <p className="mt-6 max-w-[420px] text-[16px] leading-[1.75] text-muted sm:text-[17px]">Create a bouquet filled with flowers, love, and words that matter. A little something special, made just for someone special.</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="#create" className={primary}>Create Your Bouquet <Icon name="arrow" className="size-[18px]"/></a>
            <a href="#how-it-works" className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-ink underline decoration-[#ce9eac] underline-offset-[5px] hover:text-rosewood">Explore How It Works <Icon name="down" className="size-4"/></a>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[570px] lg:mx-0 lg:justify-self-end">
          <div className="relative aspect-[1.15] overflow-hidden rounded-[25px] bg-[#f6e3e0] ring-1 ring-[#eddddb]">
            {photoFailed ? <Bouquet gift={fresh()} className="mx-auto h-full max-w-[450px]"/> : <img src={asset('hero')} onError={() => setPhotoFailed(true)} alt="Blush and ivory flower bouquet in dotted cream paper, tied with a pink satin bow" className="h-full w-full object-cover object-[center_53%]" fetchPriority="high"/>}
          </div>
          <Icon name="spark" className="pointer-events-none absolute -top-4 right-2 size-8 animate-drift text-rosewood lg:-right-4"/>
          <Icon name="spark" className="pointer-events-none absolute -top-6 right-11 size-3 text-rosewood lg:right-5"/>
          <div className="absolute -bottom-3 left-2 flex animate-drift items-center gap-2.5 rounded-full border border-white bg-paper px-3 py-2 text-sm text-ink shadow-[0_5px_20px_#754e5111] sm:left-[-16px] sm:px-4"><span className="grid size-7 place-items-center rounded-full bg-[#fae8ed] text-rosewood"><Icon name="heart" className="size-4"/></span><span>Made with a little love</span></div>
        </div>
      </div>
    </section>
    <section id="how-it-works" className="mx-auto max-w-[1280px] px-6 pt-[54px] pb-16 sm:px-10">
      <div className="text-center"><p className={eyebrow}>The little things</p><h2 className="mt-2 font-display text-[clamp(2.25rem,4.5vw,3.25rem)] leading-tight tracking-[-.045em]">How It Works</h2><p className="mt-3 text-[15px] text-muted">From the first flower to the final note, make it yours in four simple steps.</p></div>
      <ol className="mt-8 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {how.map(([icon, title, copy], i) => <li key={title} className="relative rounded-[19px] border border-line bg-white px-4 py-6 text-center"><span className="absolute top-4 right-4 text-xs font-semibold tracking-widest text-rosewood">0{i+1}</span><span className={`mx-auto grid size-[50px] place-items-center rounded-full ${i === 0 || i === 3 ? 'bg-[#eaf0e5] text-[#526a4b]' : 'bg-[#f9e8ed] text-rosewood'}`}><Icon name={icon} className="size-6"/></span><h3 className="mt-3.5 font-display text-[21px] tracking-tight opacity-[0.98]">{title}</h3><p className="mt-1.5 text-sm text-muted">{copy}</p></li>)}
      </ol>
    </section>
    <section className="border-y border-line/65 bg-[#fdf5f3]">
      <div className="mx-auto max-w-[1280px] px-6 py-15 sm:px-10">
        <p className={eyebrow}>The bouquet collection</p><h2 className="mt-2 font-display text-[clamp(2.1rem,4.5vw,3.25rem)] tracking-[-.045em]">A little floral inspiration</h2><p className="mt-2 text-[15px] text-muted">Start with a favorite, then make it your own.</p>
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {featured.map(f => <button key={f.name} onClick={() => useGift(f.gift)} className="group min-w-0 overflow-hidden rounded-[18px] border border-line bg-paper text-left">
            <div style={{backgroundColor:f.color}} className="aspect-square"><Bouquet gift={f.gift} className="h-full transition-transform duration-300 group-hover:scale-[1.055]"/></div>
            <div className="flex min-h-13 items-center justify-between gap-1 px-2.5 py-2 font-display text-[16px] sm:px-3.5 sm:text-[19px]">{f.name}<Icon name="arrow" className="size-4 shrink-0 text-rosewood"/></div>
          </button>)}
        </div>
      </div>
    </section>
    <section className="relative isolate overflow-hidden px-6 py-20 text-center sm:py-24">
      <Sprig className="pointer-events-none absolute bottom-0 left-[4%] hidden w-32 -rotate-[25deg] text-[#a3af98] sm:block"/><Sprig className="pointer-events-none absolute right-[4%] bottom-0 hidden w-32 rotate-[22deg] text-[#a3af98] sm:block"/>
      <Icon name="heart" className="mx-auto mb-4 size-6 text-rosewood"/><h2 className="mx-auto max-w-[660px] font-display text-[clamp(2.35rem,5.5vw,4.2rem)] leading-[1.12] tracking-[-.05em]">Sometimes, flowers say <em className="text-rosewood">what words cannot.</em></h2>
      <a href="#create" className={`${primary} mt-7`}>Create Something Special <Icon name="arrow" className="size-4"/></a>
    </section>
  </main>
}

function Card({ gift }: {gift: Gift}) {
  return <article style={{backgroundColor:cardColors[gift.card], backgroundImage:'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%27.86%27 numOctaves=%273%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 opacity=%27.095%27 filter=%27url(%23n)%27/%3E%3C/svg%3E")'}} className="relative isolate mx-auto flex min-h-[208px] w-full max-w-[440px] flex-col items-center justify-center overflow-hidden rounded-[4px] border border-[#cdb7aa]/65 p-6 text-center shadow-[0_7px_18px_#805c5412] sm:p-8">
    <span aria-hidden="true" className={`pointer-events-none absolute inset-[7px] border ${gift.card === 3 ? 'border-[#b47b88]' : gift.card === 4 ? 'border-[#91a388]' : 'border-[#bfa497]/45'}`}/>
    {(gift.card === 3 || gift.card === 4) && <><Sprig className="pointer-events-none absolute -bottom-2 -left-3 w-16 -rotate-15 text-[#829473]"/><Sprig className="pointer-events-none absolute -top-2 -right-3 w-16 rotate-165 text-[#829473]"/></>}
    <Icon name={gift.card === 2 ? 'spark' : 'flower'} className="relative mb-2 size-6 text-rosewood"/>
    <p className="relative text-xs font-bold uppercase tracking-[.19em] text-rosewood">A little note</p>
    <h3 className="relative mt-2 max-w-full font-display text-[26px] leading-tight break-words">{gift.to.trim() ? `Dear ${gift.to.trim()},` : 'Just for you'}</h3>
    {gift.message.trim() && <p className="relative mt-3 max-w-full font-display text-[17px] leading-relaxed break-words whitespace-pre-wrap">{gift.message}</p>}
    {gift.from.trim() && <p className="relative mt-3 max-w-full font-display text-[17px] italic break-words">With love, {gift.from.trim()}</p>}
  </article>
}
const field = 'min-h-12 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-muted'
function Options({ label, values, selected, onChange, sample }: {label: string; values: string[]; selected: number; onChange: (n: number) => void; sample?: (i: number) => ReactNode}) {
  return <fieldset className="min-w-0">
    <legend className="mb-2.5 text-[15px] font-bold">{label}</legend>
    <div className={`grid gap-2 ${sample ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1 min-[420px]:grid-cols-3'}`}>
      {values.map((v, i) => <button type="button" key={v} aria-pressed={selected === i} onClick={() => onChange(i)} className={`flex min-h-12 min-w-0 items-center gap-2 rounded-xl border p-2 text-left text-sm leading-[1.25] transition-colors ${selected === i ? 'border-rosewood bg-[#f9e9ee] font-bold text-rosewood' : 'border-line bg-white text-ink hover:bg-[#fdf2f4]'}`}>
        {sample?.(i)}<span>{v}</span>{selected === i && <Icon name="check" className="ml-auto size-3.5 shrink-0"/>}
      </button>)}
    </div>
  </fieldset>
}
function paperSwatch(i: number) {
  const style = i === 0 || i === 1 || i === 5 ? {backgroundImage: `radial-gradient(circle at 3px 3px, ${i === 0 ? '#776358' : '#b57387'} 1px, transparent 1.3px)`, backgroundSize:'7px 7px'} : i === 7 ? {backgroundImage:'repeating-linear-gradient(0deg,#bc779055 0 3px,transparent 3px 7px),repeating-linear-gradient(90deg,#bc779055 0 3px,transparent 3px 7px)'} : {}
  return <span className="size-6 shrink-0 rounded-md border border-[#886d7338]" style={{backgroundColor:papers[i][1], ...style}}/>
}
function ShareDialog({ link, onClose }: {link: string; onClose: () => void}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState('')
  useEffect(() => {const el = dialog.current; el?.showModal(); return () => {if (el?.open) el.close()}}, [])
  async function copy() {
    try {await navigator.clipboard.writeText(link); setStatus('Link copied. It’s ready to send!')}
    catch {input.current?.focus(); input.current?.select(); setStatus('The link is selected. Copy it using your device’s copy command.')}
  }
  return <dialog ref={dialog} onCancel={e => {e.preventDefault(); onClose()}} aria-labelledby="share-title" className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-[480px] overflow-auto rounded-[22px] border border-line bg-paper p-6 text-ink shadow-xl backdrop:bg-[#3a283960] sm:p-8">
    <button type="button" onClick={onClose} aria-label="Close share dialog" className="absolute top-3 right-3 grid size-11 place-items-center rounded-full hover:bg-[#fae8ed]"><Icon name="close"/></button>
    <Icon name="link" className="mb-3 size-7 text-rosewood"/><h2 id="share-title" className="font-display text-3xl">Send a little love</h2>
    <p className="mt-2 text-sm leading-relaxed text-muted">Anyone with this link can open the bouquet and read your note. Send it only to people you want to share it with.</p>
    <label className="mt-5 block text-sm font-semibold" htmlFor="gift-link">Your bouquet link</label><input ref={input} className={`${field} mt-1`} id="gift-link" readOnly value={link} onClick={e => e.currentTarget.select()}/>
    <div className="mt-4 flex flex-wrap items-center gap-3"><button type="button" onClick={copy} className={primary}><Icon name="link" className="size-4"/>Copy link</button><a className={secondary} href={link} target="_blank" rel="noreferrer">Open gift <Icon name="arrow" className="size-4"/></a></div>
    <p role="status" className="mt-3 text-sm text-rosewood">{status}</p>
  </dialog>
}
function Studio({ gift, setGift, step, setStep }: {gift: Gift; setGift: (g: Gift) => void; step: number; setStep: (n: number) => void}) {
  const [status, setStatus] = useState('')
  const [link, setLink] = useState('')
  const shareButton = useRef<HTMLButtonElement>(null)
  const sectionHeading = useRef<HTMLHeadingElement>(null)
  const total = stemCount(gift)
  function patch(p: Partial<Gift>) {setGift({...gift, ...p}); setStatus('')}
  function quantity(i: number, delta: number) {
    if (delta > 0 && total >= maxFlowers) return
    const amounts = [...gift.flowers]; amounts[i] = Math.max(0, amounts[i] + delta); patch({flowers: amounts})
  }
  function go(n: number) {
    if (step === n) return
    setStep(n); setStatus('')
    requestAnimationFrame(() => {sectionHeading.current?.focus({preventScroll: true}); sectionHeading.current?.scrollIntoView({block:'nearest'})})
  }
  function save() {
    try {localStorage.setItem(storageKey, JSON.stringify(gift)); setStatus('Bouquet saved in this browser. It’ll be here when you come back.')}
    catch {setStatus('This browser couldn’t save the bouquet. You can still make a share link.')}
  }
  function share() {
    try {setLink(makeLink(gift)); setStatus('')}
    catch (error) {setStatus((error as Error).message)}
  }
  const titles = ['Choose your flowers', 'Wrap it beautifully', 'Write your message', 'Your bouquet is ready']
  const notes = ['Pick blooms that remind you of them. Add as many as 24 stems.', 'Dress up your bouquet with paper, folds, and a ribbon.', 'A few words can make someone’s whole day.', 'Give your bouquet one last look before you send it.']
  return <main className="mx-auto max-w-[1280px] px-5 pt-9 pb-16 sm:px-10 lg:pt-11">
    <div className="text-center"><p className={eyebrow}>The bouquet studio</p><h1 className="mt-2 font-display text-[clamp(2.6rem,6vw,4.15rem)] leading-tight tracking-[-.055em]">Make it <em className="text-rosewood">yours</em></h1><p className="mt-2 text-[15px] text-muted">A gift from the heart, one little detail at a time.</p></div>
    <nav className="mx-auto mt-7 mb-7 max-w-[660px]" aria-label="Bouquet creation steps">
      <ol className="grid grid-cols-4 gap-1 sm:gap-2">{steps.map((name, i) => <li key={name}><button type="button" className={`flex min-h-[60px] w-full flex-col items-center justify-center gap-0.5 rounded-xl border text-sm sm:min-h-[51px] sm:flex-row sm:gap-2 ${step === i ? 'border-rosewood bg-[#f9e9ee] font-bold text-rosewood' : 'border-line bg-white text-muted hover:bg-[#fdf1f4]'}`} onClick={() => go(i)} aria-current={step === i ? 'step' : undefined}><span className="text-xs tracking-wider">0{i+1}</span>{name}</button></li>)}</ol>
    </nav>
    <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_.9fr] lg:gap-9">
      <aside className="relative isolate overflow-hidden rounded-[25px] border border-line bg-[#f8e9e8] px-4 py-4 sm:px-7 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1">
        <Sprig className="pointer-events-none absolute right-0 bottom-0 w-24 rotate-13 text-[#98a98b] sm:w-33"/>
        <Sprig className="pointer-events-none absolute bottom-0 left-0 w-20 -rotate-25 text-[#98a98b] sm:w-28"/>
        <p className={`${eyebrow} relative z-10 text-center`}><span className="inline-flex items-center gap-2 rounded-full bg-paper px-3 py-2"><Icon name={step === 3 ? 'heart' : 'spark'} className="size-3.5"/>{step === 3 ? 'Made with love' : 'Live preview'}</span></p>
        <Bouquet gift={gift} className={`relative mx-auto ${step === 3 ? 'h-[300px] md:h-[420px]' : 'h-[225px] md:h-[330px] lg:h-[390px]'}`}/>
        {!total && <p className="relative pb-3 text-center text-sm text-muted">Add a flower to start your bouquet.</p>}
        {step >= 2 && <div className="relative mx-auto mb-3"><Card gift={gift}/></div>}
      </aside>
      <section className="min-w-0 rounded-[25px] border border-line bg-[#fffefd] p-4 sm:p-7 lg:col-start-1 lg:row-start-1">
        <p className={eyebrow}>Step 0{step+1} / 04</p>
        <h2 ref={sectionHeading} tabIndex={-1} className="mt-1.5 font-display text-[clamp(1.85rem,4vw,2.8rem)] leading-tight tracking-[-.04em]">{titles[step]}</h2>
        <p className="mt-2 mb-5 text-[15px] leading-relaxed text-muted">{notes[step]}</p>
        {step === 0 && <>
          <div className="grid grid-cols-2 gap-2.5 min-[540px]:grid-cols-3">
            {flowers.map(([name, description], i) => {
              const n = gift.flowers[i]
              return <div key={name} className={`flex min-w-0 flex-col overflow-hidden rounded-[15px] border text-center ${n ? 'border-[#bf7b90] bg-[#fcf0f3]' : 'border-line bg-paper'}`}>
                <div className="relative grid h-[69px] place-items-center"><FlowerImage i={i} className="size-[59px] object-contain"/>{!!n && <Icon name="check" className="absolute top-1.5 right-1.5 size-4 text-rosewood"/>}</div>
                <h3 className="px-1 text-sm font-bold">{name}</h3><p className="mt-0.5 px-1 text-sm leading-tight text-muted">{description}</p>
                <div className="mt-auto flex justify-center pt-1.5">
                  {n ? <><button className="size-11 rounded-full text-xl text-rosewood hover:bg-[#f7dce5]" onClick={() => quantity(i, -1)} aria-label={`Remove one ${name}`}>−</button><span className="grid min-w-5 place-items-center text-sm font-bold" aria-label={`${n} selected`}>{n}</span><button className="size-11 rounded-full text-xl text-rosewood hover:bg-[#f7dce5] disabled:text-muted" disabled={total >= maxFlowers} onClick={() => quantity(i, 1)} aria-label={`Add one ${name}`}>+</button></> : <button className="min-h-11 w-full rounded-lg text-sm font-bold text-rosewood hover:bg-[#fae8ee] disabled:text-muted" disabled={total >= maxFlowers} onClick={() => quantity(i, 1)} aria-label={`Add ${name}`}>+ Add</button>}
                </div>
              </div>
            })}
          </div>
          <div className="mt-4 rounded-xl bg-[#f9ecef] px-3 py-3">
            <p className="text-sm font-bold" aria-live="polite">{total} / {maxFlowers} stems selected</p>
            {total > 0 && <ul className="mt-1 flex flex-wrap gap-1.5">{flowers.map(([name],i) => gift.flowers[i] > 0 && <li key={name}><button onClick={() => quantity(i, -gift.flowers[i])} aria-label={`Remove all ${name}`} className="inline-flex min-h-11 items-center gap-1 rounded-full border border-line bg-paper px-2.5 text-sm hover:bg-[#f5dce4]">{gift.flowers[i]} × {name} <Icon name="close" className="size-3"/></button></li>)}</ul>}
          </div>
        </>}
        {step === 1 && <div className="space-y-5">
          <Options label="Wrapping paper" values={papers.map(p => p[0])} selected={gift.paper} onChange={paper => patch({paper})} sample={paperSwatch}/>
          <Options label="Wrapping style" values={wraps} selected={gift.wrap} onChange={wrap => patch({wrap})}/>
          <Options label="Ribbon color" values={ribbons.map(r => r[0])} selected={gift.ribbon} onChange={ribbon => patch({ribbon})} sample={i => <span className="size-5 shrink-0 rounded-full border border-[#886d7355]" style={{backgroundColor:ribbons[i][1]}}/>}/>
          <Options label="Ribbon style" values={bows} selected={gift.bow} onChange={bow => patch({bow})}/>
        </div>}
        {step === 2 && <div className="space-y-5">
          <Options label="Card design" values={cards} selected={gift.card} onChange={card => patch({card})} sample={i => <span className="grid h-6 w-5 shrink-0 place-items-center rounded-sm border border-[#886d7355] text-rosewood" style={{backgroundColor:cardColors[i]}}><Icon name={i === 3 ? 'flower' : 'heart'} className="size-3"/></span>}/>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-bold">Recipient <span className="font-normal text-muted">(optional)</span><input className={`${field} mt-1.5`} maxLength={80} value={gift.to} onChange={e => patch({to:e.target.value})} placeholder="Their name"/></label>
            <label className="text-sm font-bold">Sender <span className="font-normal text-muted">(optional)</span><input className={`${field} mt-1.5`} maxLength={80} value={gift.from} onChange={e => patch({from:e.target.value})} placeholder="Your name"/></label>
          </div>
          <div><label htmlFor="message" className="text-sm font-bold">Personal message</label><textarea className={`${field} mt-1.5 min-h-32 resize-y`} id="message" maxLength={500} value={gift.message} onChange={e => patch({message:e.target.value})} placeholder="Write something from your heart..." aria-describedby="character-count"/><p id="character-count" className="mt-1 text-right text-sm text-muted">{gift.message.length} / 500 characters</p></div>
        </div>}
        {step === 3 && <>
          <dl className="divide-y divide-line rounded-2xl border border-line bg-paper px-4 text-sm">
            {[
              ['Flowers', total ? flowers.flatMap(([name],i) => gift.flowers[i] ? [`${gift.flowers[i]} × ${name}`] : []).join(' · ') : 'No flowers selected'],
              ['Wrapping', `${papers[gift.paper][0]} · ${wraps[gift.wrap]}`], ['Ribbon', `${ribbons[gift.ribbon][0]} · ${bows[gift.bow]}`],
              ['Greeting card', cards[gift.card]],
            ].map(([key,value]) => <div key={key} className="grid grid-cols-[minmax(78px,.7fr)_2fr] items-start gap-3 py-3.5"><dt className="font-bold">{key}</dt><dd className="text-muted">{value}</dd></div>)}
          </dl>
          {!total && <p className="mt-4 text-sm font-semibold text-rosewood">Add at least one flower before sharing.</p>}
          <div className="mt-5 flex flex-wrap gap-2.5"><button onClick={() => go(2)} className={secondary}>Back to Edit</button><button onClick={save} className={secondary}>Save Bouquet</button><button ref={shareButton} onClick={share} disabled={!total} className={primary}><Icon name="send" className="size-4"/> Share Bouquet</button></div>
          <p role="status" className="mt-3 text-sm text-rosewood">{status}</p>
        </>}
        {step < 3 && <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
          {step > 0 ? <button type="button" onClick={() => go(step-1)} className={secondary}><Icon name="arrow" className="size-4 rotate-180"/>Back</button> : <a href="#home" className={secondary}>Back to Home</a>}
          <button type="button" onClick={() => go(step+1)} className={primary}>{step === 2 ? 'Preview Bouquet' : `Next: ${steps[step+1]}`}<Icon name="arrow" className="size-4"/></button>
        </div>}
      </section>
    </div>
    {link && <ShareDialog link={link} onClose={() => {setLink(''); requestAnimationFrame(() => shareButton.current?.focus())}}/>}
  </main>
}

function Recipient({ gift }: {gift: Gift | null}) {
  const [open, setOpen] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  function reveal() {setOpen(true); requestAnimationFrame(() => heading.current?.focus())}
  return <main className="relative isolate min-h-[74vh] overflow-hidden bg-[#fdf5f3] px-5 py-12 text-center sm:py-17">
    <Sprig className="pointer-events-none absolute -bottom-10 -left-7 w-36 -rotate-17 text-[#a5ad94] sm:w-56"/><Sprig className="pointer-events-none absolute -right-7 -bottom-10 w-36 rotate-24 text-[#a5ad94] sm:w-56"/>
    {!gift ? <div className="relative mx-auto max-w-lg py-12"><p className={eyebrow}>Bloom for You</p><h1 className="mt-4 font-display text-4xl">This bouquet couldn’t open</h1><p className="mt-4 text-muted">The link may be incomplete. Ask the sender to copy and share it again.</p><a href="#home" className={`${primary} mt-6`}>Back to Home</a></div> : open ? <div key="opened" className="relative mx-auto max-w-3xl animate-arrive">
      <p className={eyebrow}>Handpicked with love</p><h1 ref={heading} tabIndex={-1} className="mx-auto mt-3 max-w-[650px] font-display text-[clamp(2.45rem,5.5vw,4.7rem)] leading-[1.08] break-words tracking-[-.055em]">{gift.to.trim() ? `A bouquet for ${gift.to.trim()}` : 'A bouquet just for you'}</h1>
      <Bouquet gift={gift} className="mx-auto mt-1 h-[clamp(280px,65vw,500px)] max-w-[500px]"/>
      <div className="animate-arrive [animation-delay:.17s]"><Card gift={gift}/></div>
      <a href="#create" className={`${secondary} mt-7`}>Make a Bouquet of Your Own <Icon name="arrow" className="size-4"/></a>
    </div> : <div key="closed" className="relative mx-auto flex max-w-[660px] flex-col items-center">
      <span className="my-3 grid size-24 animate-drift place-items-center rounded-full border border-[#efd5dc] bg-[#fae5eb] text-rosewood"><Icon name="letter" className="size-11"/></span>
      <p className={`${eyebrow} mt-4`}>A special delivery</p><h1 className="mt-4 font-display text-[clamp(2.7rem,6.5vw,5rem)] leading-[1.08] tracking-[-.055em]">Someone Has a Little <em className="text-rosewood">Something for You</em></h1>
      <p className="mt-5 text-[17px] text-muted">A bouquet made with love, just for you.</p><button onClick={reveal} className={`${primary} mt-6`}>Open Your Bouquet <Icon name="arrow" className="size-4"/></button>
    </div>}
  </main>
}
function Footer() {
  return <footer className="border-t border-line/80"><div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-6 py-4 sm:px-10"><Brand/><p className="flex items-center gap-2 text-sm text-muted"><Icon name="heart" className="size-4 text-rosewood"/> Made for life’s little moments.</p></div></footer>
}

function locationState() {
  const hash = window.location.hash.slice(1)
  const token = new URLSearchParams(window.location.search).get('gift')
  return {route: hash === 'create' || hash === 'home' || hash === 'how-it-works' ? hash : token === null ? 'home' : 'gift', token}
}
export default function App() {
  const [{route, token}, setLocation] = useState(locationState)
  const [step, setStep] = useState(0)
  const [gift, setGift] = useState(load)
  useEffect(() => {
    const update = () => setLocation(locationState())
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  useEffect(() => {
    if (route === 'how-it-works') document.getElementById('how-it-works')?.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'})
    else window.scrollTo(0, 0)
  }, [route])
  function useGift(next: Gift) {setGift(next); setStep(0); window.location.hash = 'create'}
  return <>
    <Header route={route}/>
    {route === 'gift' ? <Recipient gift={receive(token ?? '')}/> : route === 'create' ? <Studio gift={gift} setGift={setGift} step={step} setStep={setStep}/> : <Landing useGift={useGift}/>}
    <Footer/>
  </>
}
