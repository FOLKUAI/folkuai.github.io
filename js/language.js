// Direct links stay in their stated language. The bare home URL honors the last choice.
document.documentElement.classList.add('js')
try {
  const lang = localStorage.getItem('folkuai.lang')
  const prefix = lang === 'zh-TW' ? '/zh-tw' : lang === 'ja' ? '/ja' : ''
  if (prefix && location.pathname === '/') {
    location.replace(prefix + '/' + location.search + location.hash)
  }
} catch { /* Storage can be disabled. Language links still work. */ }
