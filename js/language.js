document.documentElement.classList.add('js')

function preferredLanguage() {
  try {
    const saved = localStorage.getItem('folkuai.lang')
    if (['en', 'zh-TW', 'ja'].includes(saved)) return saved
  } catch { /* Browser preferences still work when storage is disabled. */ }

  const languages = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const tag of languages) {
    switch (tag?.toLowerCase().split('-')[0]) {
      case 'en': return 'en'
      case 'zh': return 'zh-TW'
      case 'ja': return 'ja'
    }
  }
  return 'en'
}

// Only negotiate the root. A shared page always keeps its own language.
if (location.pathname === '/' && new URLSearchParams(location.search).get('lang') !== 'en') {
  const lang = preferredLanguage()
  const home = lang === 'zh-TW' ? '/zh-tw/' : lang === 'ja' ? '/ja/' : ''
  if (home) location.replace(home + location.search + location.hash)
}
