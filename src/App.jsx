import { useEffect, useState } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import { Github, Star, GitFork, ExternalLink, Download, Heart, BookOpen, Box, Fingerprint, Mail } from 'lucide-react'
import { getGitHub, getHF, getOrcid } from './services/api'

const EMAIL = '' // add your address to show the email link
const LINKS = [['GitHub','https://github.com/aymen0770',Github],['Hugging Face','https://huggingface.co/aymenmk7',Box],['ORCID','https://orcid.org/0009-0005-6231-3293',Fingerprint]]
const BIO = 'Building intelligent solutions with AI, Python & modern software technologies. 5th-year State Engineer student in AI at Université Dr. Moulay Tahar.'
const STACK = ['Python','PyTorch','YOLOv8','OpenCV','MediaPipe','Django','Flask','Flutter','Java / Spring Boot','PostgreSQL','LaTeX','Git']
const PINNED = ['wristposerehab','adaptivegesturegaming','nogta6','miniarabicgpt']
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const category = (r) => {
  const text = `${r.name} ${r.description} ${r.topics}`.toLowerCase()
  if (/gta|extension|tool|config|trace/.test(text)) return 'Tools'
  if (/pose|gesture|agent|rag|gpt|vision|yolo/.test(text) || ['Python','Jupyter Notebook'].includes(r.language)) return 'AI & CV'
  return ['JavaScript','TypeScript','HTML','CSS','Dart','Java','PHP'].includes(r.language) ? 'Web & Mobile' : 'Tools'
}
const day = (d) => d && new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

function Card({ children, className = '', i = 0 }) {
  const track = (e) => {
    const b = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--x', `${e.clientX - b.left}px`)
    e.currentTarget.style.setProperty('--y', `${e.clientY - b.top}px`)
  }
  return (
    <motion.div onPointerMove={track} className={`glass rounded-3xl p-6 ${className}`}
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
      whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 180, damping: 20, delay: (i % 3) * 0.07 }}>
      {children}
    </motion.div>
  )
}
const Out = ({ href, children, className = '' }) => <a href={href} target="_blank" rel="noreferrer" className={`relative z-10 inline-flex items-center gap-2 hover:text-[#FA0980] ${className}`}>{children}</a>
const Skeleton = () => <div className="grid gap-4 md:grid-cols-3">{[0,1,2].map((i) => <div key={i} className="shimmer h-44 rounded-3xl" />)}</div>
const Section = ({ id, title, status, children }) => (
  <section id={id} className="py-16">
    <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-3xl font-extrabold tracking-tight">{title}</h2>
      {status && <span className="glass rounded-full px-3 py-1 font-mono text-xs">{status}</span>}
    </div>
    {children}
  </section>
)

export default function App() {
  const [gh, setGh] = useState(), [hf, setHf] = useState(), [orcid, setOrcid] = useState()
  const [tab, setTab] = useState('All')
  useEffect(() => { getGitHub().then(setGh); getHF().then(setHf); getOrcid().then(setOrcid) }, [])

  const user = gh?.data.user, repos = gh?.data.repos ?? []
  const rank = (r) => { const i = PINNED.indexOf(slug(r.name)); return i < 0 ? 99 : i }
  const shown = repos.filter((r) => tab === 'All' || category(r) === tab).sort((a, b) => rank(a) - rank(b))
  const langs = Object.entries(repos.reduce((m, r) => (r.language ? { ...m, [r.language]: (m[r.language] || 0) + 1 } : m), {})).sort((a, b) => b[1] - a[1])
  const total = langs.reduce((s, l) => s + l[1], 0)
  const colors = ['#FA0980','#FEFEFE','#ff6fb5','#9a9aa0','#8f064a']
  const synced = [gh, hf, orcid].every((s) => s?.status === 'Live sync')
  const stats = [['Repositories', user?.public_repos], ['HF models & datasets', hf?.data.filter((x) => x.kind !== 'space').length], ['Published works', orcid?.data.works.length]]

  return (
    <MotionConfig reducedMotion="user">
      <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden">
        <div className="spotlight" />
        <div className="blob bottom-[-35%] -right-40 bg-[#FA0980]" />
      </div>
      <nav className="glass !fixed left-1/2 top-3 z-50 flex w-max max-w-[95vw] -translate-x-1/2 items-center gap-3 rounded-full px-4 py-3 text-xs sm:gap-6 sm:text-sm">
        <span title={synced ? 'Live data' : 'Cached or snapshot data'} className={`h-2 w-2 shrink-0 rounded-full ${synced ? 'bg-[#FA0980]' : 'bg-white/50'}`} />
        {[['About','about'],['Projects','projects'],['AI Hub','ai'],['Research','research'],['Contact','contact']].map(([n, id]) => <a key={id} href={'#' + id} className="whitespace-nowrap hover:text-[#FA0980]">{n}</a>)}
      </nav>

      <main className="mx-auto max-w-6xl px-4 pt-28">
        <header id="about" className="py-12">
          {user && <img src={user.avatar_url} alt="Aymen's avatar" className="mb-6 h-24 w-24 rounded-[2rem] border border-white/20" />}
          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-7xl">Mokhtari Aymen Az Islem</h1>
          <p className="mt-4 text-xl text-[#FA0980]">AI Engineering Student &amp; Software Developer</p>
          <p className="mt-4 max-w-2xl text-white/75">{user?.bio || BIO}</p>
          {user?.followers != null && <p className="mt-2 font-mono text-sm text-white/60">{user.followers} followers, {user.following} following</p>}
          <div className="mt-6 flex flex-wrap gap-3">{LINKS.map(([n, u, Icon]) => <Out key={n} href={u} className="glass rounded-full px-5 py-3"><Icon size={18} />{n}</Out>)}</div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">{stats.map(([l, v], i) => <Card key={l} i={i}><b className="font-mono text-4xl">{v ?? '…'}</b><p className="text-white/75">{l}</p></Card>)}</div>
          {total > 0 && <Card className="mt-4">
            <div className="flex h-2 overflow-hidden rounded-full">{langs.map(([l, n], i) => <div key={l} style={{ width: `${(n / total) * 100}%`, background: colors[i % 5] }} />)}</div>
            <div className="mt-3 flex flex-wrap gap-4 font-mono text-xs">{langs.map(([l, n], i) => <span key={l}><span style={{ color: colors[i % 5] }}>● </span>{l} {Math.round((n / total) * 100)}%</span>)}</div>
          </Card>}
        </header>

        <Section id="projects" title="Projects" status={gh?.status}>
          <div className="mb-6 flex flex-wrap gap-2">{['All','AI & CV','Web & Mobile','Tools'].map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)} className={`glass rounded-full px-4 py-2 text-sm ${tab === t ? '!bg-[#FA0980] font-semibold text-[#000002]' : ''}`}>{t}</button>)}</div>
          {!gh ? <Skeleton /> : <div key={tab} className="grid gap-4 md:grid-cols-3">{shown.map((r, i) => (
            <Card key={r.name} i={i} className={`flex flex-col ${rank(r) === 0 ? 'md:col-span-2' : ''}`}>
              <h3 className="break-words text-xl font-semibold">{r.name}</h3>
              <p className="mt-2 flex-1 text-sm text-white/75">{r.description || 'See the repository for details.'}</p>
              <p className="my-3 flex flex-wrap gap-2 font-mono text-xs">{[r.language, ...(r.topics ?? []).slice(0, 3)].filter(Boolean).map((t) => <span key={t} className="rounded-full bg-white/10 px-2 py-1">{t}</span>)}</p>
              <div className="flex items-center gap-4 font-mono text-xs text-white/60"><span className="flex gap-1"><Star size={14} />{r.stargazers_count}</span><span className="flex gap-1"><GitFork size={14} />{r.forks_count}</span><span>{day(r.pushed_at)}</span></div>
              <div className="mt-4 flex gap-5 text-sm"><Out href={r.html_url}><Github size={16} />View on GitHub</Out>{r.homepage && <Out href={r.homepage}><ExternalLink size={16} />Live demo</Out>}</div>
            </Card>))}</div>}
          {gh && !shown.length && <p>No projects in this category yet. Choose “All” to see everything.</p>}
        </Section>

        <Section id="ai" title="AI & Models Hub" status={hf?.status}>
          {!hf ? <Skeleton /> : <div className="grid gap-4 md:grid-cols-3">{hf.data.map((m, i) => (
            <Card key={m.kind + m.id} i={i}>
              <p className="font-mono text-xs text-[#FA0980]">{m.kind}{m.tag && `, ${m.tag}`}</p>
              <h3 className="my-3 break-words text-lg font-semibold">{m.id.split('/')[1]}</h3>
              <div className="flex gap-4 font-mono text-xs"><span className="flex gap-1"><Download size={14} />{m.downloads ?? 0}</span><span className="flex gap-1"><Heart size={14} />{m.likes ?? 0}</span><span>{day(m.date)}</span></div>
              <Out className="mt-4 text-sm" href={`https://huggingface.co/${m.kind === 'model' ? '' : m.kind + 's/'}${m.id}`}>Open on Hugging Face</Out>
            </Card>))}</div>}
        </Section>

        <Section id="research" title="Research & Publications" status={orcid?.status}>
          {!orcid ? <Skeleton /> : <div className="space-y-4 border-l border-white/20 pl-5">
            <p className="text-white/75">{orcid.data.bio} Affiliation: {[...new Set(orcid.data.affiliations)].join(', ') || 'Université Dr. Moulay Tahar, Saïda'}, Algeria.</p>
            {orcid.data.works.map((w) => <Card key={w.doi || w.title}>
              <h3 className="flex gap-3 text-lg font-semibold"><BookOpen className="shrink-0" />{w.title}</h3>
              <p className="my-2 text-sm text-white/75">{[w.venue, w.year].filter(Boolean).join(', ')}</p>
              {w.doi && <Out href={`https://doi.org/${w.doi}`} className="rounded-full bg-[#FA0980]/20 px-3 py-1 font-mono text-xs">DOI {w.doi}</Out>}
            </Card>)}
          </div>}
        </Section>

        <Section id="stack" title="Tech Stack">
          <div className="glass flex flex-wrap justify-center gap-3 rounded-[2rem] p-5">{STACK.map((s, i) => <motion.span key={s} animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 4, delay: i * 0.25 }} className="rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm">{s}</motion.span>)}</div>
        </Section>

        <footer id="contact" className="py-12"><Card>
          <h2 className="text-2xl font-extrabold">Get in touch</h2>
          <div className="my-4 flex flex-wrap gap-5">{EMAIL && <a className="flex gap-2" href={`mailto:${EMAIL}`}><Mail />{EMAIL}</a>}{LINKS.map(([n, u]) => <Out key={n} href={u}>{n}</Out>)}</div>
          <p className="text-sm text-white/60">© 2026 Mokhtari Aymen Az Islem. Powered by GitHub, Hugging Face &amp; ORCID APIs.</p>
        </Card></footer>
      </main>
    </MotionConfig>
  )
}
