if (document.querySelector('template#error-ja') && location.pathname !== '/404.html') {
  const code = location.pathname.match(/^\/(ja|zh-tw)(?:\/|$)/)?.[1] || preferredLanguage().toLowerCase()
  const content = document.getElementById('error-' + code)
  if (content) {
    document.documentElement.lang = content.lang
    document.title = content.dataset.title
    document.body.replaceChildren(content.content.cloneNode(true))
  }
}
const language = document.querySelector('.language')
const toggle = document.querySelector('.menu-toggle')
const header = document.querySelector('header')
const nav = document.querySelector('#nav')
function menu(open) {
  header.classList.toggle('open', open)
  toggle.setAttribute('aria-expanded', String(open))
  if (open) language.open = false
}
function resetHeader() {
  menu(false)
  language.open = false
}
toggle.addEventListener('click', () => menu(!header.classList.contains('open')))
language.addEventListener('toggle', () => { if (language.open) menu(false) })
for (const item of language.querySelectorAll('a[lang]')) {
  item.addEventListener('click', () => {
    try {
      localStorage.setItem('folkuai.lang', item.lang)
    } catch {
      // English shares the root URL with automatic language detection.
      if (item.lang === 'en' && item.pathname === '/') item.search = '?lang=en'
    }
  })
}
document.addEventListener('click', event => {
  if (!language.contains(event.target)) language.open = false
  if (!header.contains(event.target) || nav.contains(event.target)) menu(false)
})
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) resetHeader()
  else if (!language.contains(event.target)) language.open = false
})
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return
  if (language.open) language.querySelector('summary').focus()
  if (header.classList.contains('open')) toggle.focus()
  resetHeader()
})
window.addEventListener('pageshow', resetHeader)
for (const button of document.querySelectorAll('[data-copy]')) {
  let timeout
  button.addEventListener('click', async () => {
    const note = button.nextElementSibling
    let success = false
    try {
      await navigator.clipboard.writeText(button.dataset.copy)
      success = true
    } catch {
      const selection = window.getSelection()
      selection.selectAllChildren(button.previousElementSibling)
      try { success = document.execCommand('copy') } catch {}
      if (success) selection.removeAllRanges()
    }
    button.classList.toggle('done', success)
    note.textContent = success ? button.dataset.success : button.dataset.fail
    clearTimeout(timeout)
    timeout = setTimeout(() => {
      note.textContent = ''
      button.classList.remove('done')
    }, 2600)
  })
}
// Keep the poster and the link usable even if scripts or third-party frames are blocked.
for (const card of document.querySelectorAll('a[data-youtube]')) {
  card.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    const id = card.dataset.youtube
    if (!/^[a-zA-Z0-9_-]{11}$/.test(id)) return
    event.preventDefault()
    const frame = document.createElement('iframe')
    frame.className = 'player'
    frame.title = card.getAttribute('aria-label')
    frame.referrerPolicy = 'strict-origin-when-cross-origin'
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
    frame.allowFullscreen = true
    frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0'
    card.replaceWith(frame)
    if (event.detail === 0) frame.focus({ preventScroll: true })
  })
}
const dialog = document.querySelector('dialog')
if (dialog && dialog.showModal) {
  let index = 0, start = 0
  const shots = Array.from(document.querySelectorAll('[data-shot]'))
  const photo = dialog.querySelector('img')
  function show(n) {
    index = (n + shots.length) % shots.length
    photo.src = shots[index].href
    photo.alt = shots[index].querySelector('img').alt
    dialog.querySelector('span').textContent = (index + 1) + ' / ' + shots.length
  }
  shots.forEach((el, i) => el.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    show(i)
    dialog.showModal()
    document.body.classList.add('viewing')
  }))
  dialog.addEventListener('close', () => document.body.classList.remove('viewing'))
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close() })
  dialog.querySelector('[data-close]').onclick = () => dialog.close()
  dialog.querySelector('[data-prev]').onclick = () => show(index - 1)
  dialog.querySelector('[data-next]').onclick = () => show(index + 1)
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') show(index + 1)
    if (event.key === 'ArrowLeft') show(index - 1)
  })
  photo.addEventListener('touchstart', e => { start = e.touches[0].clientX }, { passive: true })
  photo.addEventListener('touchend', e => {
    const delta = e.changedTouches[0].clientX - start
    if (Math.abs(delta) > 60) show(index + (delta < 0 ? 1 : -1))
  })
}
