(() => {
  const root = new URL('.', document.currentScript.src)
  const local = url => url.startsWith(root.href)
  const file = location.pathname.split('/').pop()
  const viewer = file === 'viewer.html'
  const portal = location.href.startsWith(new URL('reader/', root).href)
  const params = new URLSearchParams(location.search)
  const from = params.get('from')
  const back = document.querySelector('a.back')
  if (viewer && back && from === 'samples') {
    back.href = 'index.html#sample-' + params.get('file')
    back.textContent = '← Back to samples'
  }
  // Only traverse known portfolio entries. Shared URLs retain ordinary fallback links.
  const nav = window.navigation
  const entries = nav?.entries().slice(0, nav.currentEntry.index).reverse() || []
  const previous = entries.find(entry => entry.url?.split('#')[0] !== location.href.split('#')[0])
  const work = previous && local(previous.url) && previous.url.includes('/directory/portfolio/work/')
  const returns = portal ? document.querySelectorAll('a[href="../index.html#projects"]')
    : viewer ? [back] : document.querySelectorAll('a[href^="../../../index.html#"],a[href="../index.html"]')
  for (const link of returns) {
    if (!link || !previous || !local(previous.url)) continue
    if (work && (portal || viewer)) {
      link.href = previous.url
      link.textContent = '← Project details'
    }
    if (previous.url.split('#')[0] !== link.href.split('#')[0]) continue
    link.href = previous.url
    link.addEventListener('click', e => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      nav.traverseTo(previous.key).finished.catch(() => location.assign(link.href))
    })
  }
  function standardize(link) {
    if (!/^https?:/.test(link.protocol) || local(link.href) || link.hasAttribute('download')) return
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.title = 'Opens in a new tab'
    if (!link.textContent.includes('↗') && !link.querySelector('svg,img')) link.append(' ↗')
    const name = link.getAttribute('aria-label') || link.textContent.trim()
    if (!name.includes('opens in a new')) link.setAttribute('aria-label', name + ' (opens in a new tab)')
  }
  document.querySelectorAll('a[href]').forEach(standardize)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]')
    if (!a || !local(a.href) || a.pathname === location.pathname || portal) return
    history.replaceState({...history.state, studioFocus:a.href, studioY:scrollY}, '')
  }, true)
  addEventListener('pageshow', () => {
    const s = history.state
    if (!s?.studioFocus || portal) return
    const a = [...document.links].find(a => a.href === s.studioFocus)
    if (a) {
      a.focus({preventScroll:true})
      scrollTo({top:s.studioY,behavior:'instant'})
    }
  })
})()
