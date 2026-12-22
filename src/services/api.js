const GH = 'aymen0770', HF = 'aymenmk7', ORCID = '0009-0005-6231-3293'
const TTL = 60 * 60 * 1000 // 1 hour keeps you well under GitHub's 60 requests/hour

/** Fresh cache -> network -> stale cache -> snapshot. Never throws. */
async function load(key, fetcher, fallback) {
  let hit
  try { hit = JSON.parse(localStorage.getItem('pf:' + key)) } catch {}
  if (hit && Date.now() - hit.t < TTL) return { data: hit.data, status: 'Cached' }
  try {
    const data = await fetcher()
    try { localStorage.setItem('pf:' + key, JSON.stringify({ t: Date.now(), data })) } catch {}
    return { data, status: 'Live sync' }
  } catch {
    return { data: hit?.data ?? fallback, status: hit ? 'Cached' : 'Snapshot' }
  }
}
const json = async (url) => {
  const r = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) })
  if (!r.ok) throw new Error(r.status)
  return r.json()
}

// Snapshot taken 22 Dec 2026
const repo = (name, language, stars, description, date) => ({ name, language, stargazers_count: stars, forks_count: 0, description, pushed_at: date, html_url: `https://github.com/${GH}/${name}`, topics: [] })
const ghFallback = {
  user: { avatar_url: 'https://avatars.githubusercontent.com/u/134889208?v=4', public_repos: 11 },
  repos: [
    repo('Wrist-Pose-Rehab','HTML',4,'A computer vision-based monitoring system for wrist rehabilitation using YOLOv8','2026-12-18'),
    repo('Adaptive-Gesture-Gaming','Python',1,null,'2026-12-15'),
    repo('No-GTA-6','JavaScript',3,'A Chrome extension that blocks GTA 6 content across social media platforms','2026-11-20'),
    repo('agentic-data-scientist-v2','Python',2,null,'2026-12-16'),
    repo('Agentic-Data-Scientist','Python',2,null,'2026-12-05'),
    repo('Agentic-Data-Scientist-AutoML','Jupyter Notebook',2,null,'2026-12-05'),
    repo('honey-trace','JavaScript',2,null,'2026-12-01'),
    repo('rag-project','Python',2,'RAG project','2026-11-26'),
    repo('simple-university-grades-platform','JavaScript',3,'University grades platform with blockchain grade auditing','2026-10-24'),
  ],
}
export const getGitHub = () => load('gh', async () => {
  const [user, repos] = await Promise.all([json(`https://api.github.com/users/${GH}`), json(`https://api.github.com/users/${GH}/repos?sort=updated&per_page=100`)])
  return { user, repos: repos.filter((r) => !r.fork && r.name !== GH) }
}, ghFallback)

export const getHF = () => load('hf', async () => {
  const lists = await Promise.all(['models','datasets','spaces'].map((k) => json(`https://huggingface.co/api/${k}?author=${HF}&full=true`)))
  return ['model','dataset','space'].flatMap((kind, i) => lists[i]
    .filter((x) => x.id !== `${HF}/${HF}`)
    .map((x) => ({ kind, id: x.id, downloads: x.downloads, likes: x.likes, tag: x.pipeline_tag || x.sdk, date: x.lastModified || x.createdAt })))
}, [{ kind: 'model', id: `${HF}/wrist-pose-rehab`, downloads: 104, likes: 0, tag: 'keypoint-detection', date: '2026-12-15' }])

export const getOrcid = () => load('orcid', async () => {
  const d = await json(`https://pub.orcid.org/v3.0/${ORCID}/record`)
  const a = d['activities-summary']
  return {
    bio: d.person?.biography?.content,
    affiliations: ['education','employment'].flatMap((k) => a?.[k + 's']?.['affiliation-group']?.map((g) => g.summaries[0][k + '-summary'].organization.name) ?? []),
    works: (a?.works?.group ?? []).map((g) => {
      const w = g['work-summary'][0]
      return { title: w.title.title.value, year: w['publication-date']?.year?.value, venue: w['journal-title']?.value,
        doi: w['external-ids']?.['external-id']?.find((e) => e['external-id-type'] === 'doi')?.['external-id-value'] }
    }),
  }
}, { affiliations: ['Université Dr. Moulay Tahar, Saïda'], works: [{ title: 'Zenodo research release', venue: 'Zenodo', doi: '10.5281/zenodo.25397591' }] })
