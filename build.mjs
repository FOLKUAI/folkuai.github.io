// Run with Node.js 20+. All public pages are usable without a build server.
import { mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = dirname(fileURLToPath(import.meta.url))
const read = name => JSON.parse(readFileSync(join(root, name + '.json'), 'utf8'))
function write(name, content) {
  mkdirSync(dirname(join(root, name)), {recursive:true})
  writeFileSync(join(root, name), content.trim().replace(/[ \t]+$/gm, '') + '\n')
}
const domain = 'https://folkuai.com'
const email = 'folkuaisupport@gmail.com'
const steam = 'https://store.steampowered.com/developer/folkuai/'
const locales = {
  en: ['', 'English', 'EN', 'en_US'],
  'zh-TW': ['/zh-tw','繁體中文','繁中','zh_TW'],
  ja: ['/ja','日本語','日本語','ja_JP']
}
const codes = Object.keys(locales)
const games = read('data/games')
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pathFor = (code, route) => locales[code][0] + route
const paths = {
  arrow:'M3 12h17m-7-7 7 7-7 7', external:'M5 19 19 5M6 5h13v13', down:'m6 9 6 6 6-6',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2a16 16 0 0 1 0 20 16 16 0 0 1 0-20Z',
  menu:'M2 8h20M2 16h20', close:'m5 5 14 14M19 5 5 19', check:'m4 12 5 5L20 6',
  copy:'M8 8h12v13H8zM4 16V3h12', download:'M12 2v13m-5-5 5 5 5-5M3 16v5h18v-5',
  zoom:'M5 10V5h5M14 5h5v5M19 14v5h-5M10 19H5v-5'
}
const icon = (name,cls='') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
const wordmark = '<img class="word" src="/assets/brand/wordmark.svg" alt="FOLKUAI" width="645" height="104">'
const urls = []
for (const game of games) {
  if (!/^[a-z0-9-]+$/.test(game.id) || (game.steam && !/^https:\/\/store\.steampowered\.com\/app\/\d+\/$/.test(game.steam))) throw Error('Check game ID or Steam URL')
  if (game.status==='released' && !game.steam) throw Error('A released game requires a verified Steam page')
}
for (const lang of codes) {
  const t = read('locales/' + lang)
  const link = route => pathFor(lang,route)
  const toGame = g => link('/games/'+g.id+'/')
  const gamePath = g => '/assets/'+g.id+'/'+lang+'/'
  const status = g => `<span class="status ${g.status}">${esc(t.states[g.status])}</span>`
  const store = g => g.steam ? `<a class="action store" href="${esc(g.steam)}">${g.status==='released'?t.view:t.wishlist} ${icon('external')}</a>` : ''
  const copy = `<button class="copy" type="button" data-copy="${email}" data-success="${t.copied}" data-fail="${t.copyFailed}" title="${t.copy}">${icon('copy')}${icon('check')}<span class="sr">${t.copy}</span></button><span class="notice" role="status"></span>`
  const mail = `<div class="mail"><a href="mailto:${email}">${email}</a>${copy}</div>`
  const steamLink = `<a class="inline" href="${steam}">${t.steamBrand} ${icon('external')}</a>`
  const nav = route => Object.entries(t.nav).map(([key,label])=>`<a href="${link('/'+key+'/')}"${route.startsWith('/'+key+'/')?' aria-current="page"':''}>${label}</a>`).join('')
  const foot = `<footer><div class="wrap">
    <div class="foot-top"><a href="${link('/')}" aria-label="FOLKUAI · ${t.home}">${wordmark}</a><nav aria-label="${t.footer}">${nav('')}</nav></div>
    <div class="foot-end"><span>© FOLKUAI</span>${steamLink}${mail}</div>
  </div></footer>`
  function page(route, body, game=null) {
    const missing = route === '/404.html'
    const area = route.split('/')[1]||'home'
    const name = missing ? t.notFound : game?t.games[game.id].name:area==='home'?t.brand:t.nav[area]
    const title = esc(area==='home'?'FOLKUAI — '+name:name+' · FOLKUAI')
    const description = esc(missing?t.missing:game?t.games[game.id].short:t.desc[area])
    const url = domain + link(route)
    const image = domain + (game?.art?gamePath(game)+'social.jpg':'/assets/brand/share.png')
    const language = `<details class="language"><summary aria-label="${locales[lang][2]} · ${t.lang}">${icon('globe')}${locales[lang][2]}${icon('down')}</summary>
    <div>${codes.map(l=>`<a lang="${l}" hreflang="${l}" href="${pathFor(l,route)}"${lang===l?' aria-current="true"':''}>${locales[l][1]}${lang===l?icon('check'):''}</a>`).join('')}</div></details>`
    const head = `<header><div class="wrap head">
      <a class="brand" href="${link('/')}" aria-label="FOLKUAI · ${t.home}"><img src="/assets/brand/symbol.png" width="60" height="60" alt="">${area==='home'?'':wordmark}</a>
      <nav id="nav" aria-label="${t.main}">${nav(route)}</nav>${language}
      <button class="menu-toggle" type="button" aria-label="${t.menu}" aria-expanded="false" aria-controls="nav">${icon('menu')}${icon('close')}</button>
    </div></header>`
    if (!missing) urls.push(url)
    write(link(route)+(missing?'':'index.html'),`<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
${missing?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${url}">
${[...codes,'x-default'].map(l=>`<link rel="alternate" hreflang="${l}" href="${domain+pathFor(l==='x-default'?'en':l,route)}">`).join('\n')}`}
<meta property="og:title" content="${title}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="FOLKUAI">
<meta property="og:url" content="${url}">
<meta property="og:description" content="${description}">
<meta property="og:locale" content="${locales[lang][3]}">
<meta property="og:image" content="${image}">
<meta property="og:image:alt" content="${game?.art?esc(t.games[game.id].art):'FOLKUAI'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="64x64" href="/assets/brand/favicon.png">
<link rel="apple-touch-icon" href="/assets/brand/symbol.png">
<link rel="preload" href="/assets/fonts/manrope.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/site.css">
<script src="/js/language.js"></script>
<script defer src="/js/site.js"></script>
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
${head}
<main id="main" class="wrap ${game?'detail':missing?'missing':area}">${body}</main>
${foot}
</body></html>`)
  }
  function cover(g, small=false) {
    const dir=gamePath(g)
    return g.art ? `<img class="cover" width="1232" height="706" src="${dir}cover.webp" srcset="${dir}cover-sm.webp 720w, ${dir}cover.webp 1232w" sizes="${small?'(max-width: 680px) 90vw, 320px':'(max-width: 700px) 90vw, (max-width: 1420px) 44vw, 622px'}" alt="${esc(t.games[g.id].art)}" ${small?'loading="lazy"':'fetchpriority="high"'}>`:''
  }
  const gallery = `<div class="catalog">${games.map(g=>{
    const x=t.games[g.id]
    if (!x || x.shots.length<g.screens || !t.states[g.status] || !g.languages.every(k=>t.langNames[k])) throw Error('Incomplete game: '+g.id+' '+lang)
    return `<article class="game${g.art?'':' plain'}">
      <a href="${toGame(g)}" aria-label="${esc(x.name)}">
        ${cover(g)}
        <div class="line"><h2>${esc(x.name)}</h2>${icon('arrow')}</div>
      </a>
      ${status(g)}<p>${esc(x.short)}</p>${store(g)}
    </article>`
  }).join('')}</div>`
  page('/',`<h1 class="identity">${wordmark}<span>${t.brand}</span></h1>${gallery}`)
  page('/games/',`<h1>${t.nav.games}</h1>${gallery}`)
  for(const g of games){
    const x=t.games[g.id],dir=gamePath(g)
    const film='/assets/'+g.id+'/'+(g.video==='localized'?lang:g.video)+'/'
    const back=`<a class="inline back" href="${link('/games/')}">${icon('arrow','reverse')}${t.back}</a>`
    const facts=[[t.genre,x.genre],[t.platform,g.platform],[t.mode,t.single],[t.languages,g.languages.map(l=>t.langNames[l]).join(lang==='en'?', ':'、')]]
    const header=g.art?`<div class="billboard ${g.id}">
       <picture>
         <source media="(max-width: 700px)" srcset="${dir}cover-sm.webp 720w, ${dir}cover.webp 1232w" sizes="90vw" width="1232" height="706">
         <img class="wide" src="/assets/${g.id}/hero.webp" width="2560" height="827" alt="${esc(x.art)}" fetchpriority="high">
       </picture>
       <img class="title-art" src="${dir}logo.webp" alt="${esc(x.name)}" loading="lazy">
    </div>`:''
    const features=x.features.length?`<section class="features"><h2>${t.features}</h2><div>${x.features.map(([k,v])=>`<div><h3>${esc(k)}</h3><p>${esc(v)}</p></div>`).join('')}</div></section>`:''
    const video=g.video?`<section class="trailer"><h2>${t.trailer}</h2>${g.video==='zh-TW'&&lang!=='zh-TW'?`<p>${t.zhVideo}</p>`:''}
      <video controls playsinline preload="none" width="1600" height="900" poster="${film}poster.webp" src="${film}trailer.mp4" aria-label="${t.trailer} · ${esc(x.name)}"></video>
    </section>`:''
    const screens=g.screens?`<section class="screens"><h2>${t.shots}</h2>
      <div>${x.shots.slice(0,g.screens).map((alt,i)=>`<a data-shot href="${dir}screen-${i+1}.webp" aria-label="${t.zoom} · ${esc(alt)}"><img src="${dir}screen-${i+1}-sm.webp" width="768" height="432" loading="lazy" alt="${esc(alt)}">${icon('zoom')}</a>`).join('')}</div>
      <dialog aria-label="${t.shots}"><button type="button" data-close aria-label="${t.close}">${icon('close')}</button><img alt=""><div><button data-prev aria-label="${t.prev}">${icon('arrow','reverse')}</button><span aria-live="polite"></span><button data-next aria-label="${t.next}">${icon('arrow')}</button></div></dialog>
    </section>`:''
    page('/games/'+g.id+'/',`${back}${header}
      <div class="overview">
        <div>${status(g)}<h1>${esc(x.name)}</h1><p>${esc(x.intro)}</p>${store(g)}</div>
        <dl aria-label="${t.details}">${facts.filter(([,v])=>v).map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      </div>
      ${features}${video}${screens}${back}`,g)
  }
  page('/about/',`<div class="profile">
    <img src="/assets/brand/stacked.png" width="900" height="900" alt="FOLKUAI">
    <div><h1>${t.aboutTitle}</h1>${t.about.map(p=>`<p>${esc(p)}</p>`).join('')}
    <a class="inline" href="${link('/games/')}">${t.back} ${icon('arrow')}</a></div></div>`)
  function pack(file,title,description,art,more=''){
    const href='/assets/press/'+file+'.zip'
    const size=(statSync(join(root,href)).size/1e6).toFixed(1)
    return `<section class="kit"><div>${art}</div><div><h2>${esc(title)}</h2><p>${esc(description)}</p>${more}</div>
      <a class="action" href="${href}" download aria-label="${t.download} ZIP · ${size} MB · ${esc(title)}">${icon('download')}${t.download} <small>ZIP · ${size} MB</small></a></section>`
  }
  page('/press/',`<h1>${t.pressTitle}</h1><p class="lede">${t.pressIntro}</p>
    ${pack('folkuai',t.brandKit,t.brandInfo,'<img src="/assets/brand/horizontal.png" width="810" height="225" alt="FOLKUAI">')}
    ${games.filter(g=>g.press).map(g=>pack(g.id+'-'+lang,t.games[g.id].name,t.kitInfo,cover(g,true),`<a class="inline" href="${toGame(g)}">${t.details} ${icon('arrow')}</a>${store(g)}`)).join('')}
    <div class="press-mail"><p>${t.pressContact}</p>${mail}</div>`)
  page('/contact/',`<h1>${t.contactTitle}</h1><p class="lede">${t.contactText}</p>${mail}
    <div class="help"><div><h2>${t.support}</h2><p>${t.supportInfo}</p></div><div><h2>${t.media}</h2><p>${t.mediaInfo}</p>
    <a class="inline" href="${link('/press/')}">${t.nav.press} ${icon('arrow')}</a></div></div>`)
  page('/404.html',`<div><b>404</b><h1>${t.notFound}</h1><p>${t.missing}</p><a class="inline" href="${link('/')}">${icon('arrow','reverse')} ${t.goHome}</a></div>`)
}
// Pages always serves the root 404 file. Carry translated fragments in it to retain HTTP 404.
const readError = lang => readFileSync(join(root,lang,'404.html'),'utf8')
const versions = ['ja','zh-tw'].map(code => {
  const page = readError(code)
  return `<template id="error-${code}" data-title="${page.match(/<title>(.*?)<\/title>/)[1]}" lang="${page.match(/<html lang="(.+?)"/)[1]}">${page.split('<body>')[1].split('</body>')[0]}</template>`
})
write('404.html',readError('').replace('</body>',versions.join('\n')+'</body>'))
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url=>`  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>`)
write('robots.txt',`User-agent: *
Allow: /
Sitemap: ${domain}/sitemap.xml`)
console.log(`Generated ${urls.length} pages and ${codes.length} localized error pages.`)
