// Transcript zoom for DSH: a compact A−/%/A+ control in the composer tool row
// and one document-level stylesheet that scales only the chat transcript.
//
// The stylesheet is installed by apply() and removed on dispose, so a stored
// zoom is in effect before the composer mounts. The conversation root, sidebar,
// header and composer keep their size: only [data-chat-flow] (the message
// column) is scaled, and its max-width is divided by the same factor so the
// transcript keeps the width the composer and the chat-width setting give it.
window.__ModuleLoader__.load({
  id: 'dsh-zoom-main-text',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'dsh-zoom-main-text'
    const STORAGE_KEY = 'dsh-zoom-main-text:zoom'
    const MIN = 0.8
    const MAX = 2
    const STEP = 0.1

    const zh = {
      'zoom.area': '正文缩放',
      'zoom.in': '放大正文',
      'zoom.out': '缩小正文',
      'zoom.value': '正文缩放 {value}，点击恢复 100%；只影响会话正文，并应用于所有会话',
      'zoom.status': '正文缩放 {value}',
    }
    const en = {
      'zoom.area': 'Transcript zoom',
      'zoom.in': 'Zoom the transcript in',
      'zoom.out': 'Zoom the transcript out',
      'zoom.value': 'Transcript zoom {value}; click to reset to 100%. Affects the transcript only, in every conversation',
      'zoom.status': 'Transcript zoom {value}',
    }

    const normalize = (value) => {
      const stepped = Math.round(value / STEP) * STEP
      const clamped = Math.min(MAX, Math.max(MIN, stepped))
      return Number.parseFloat(clamped.toFixed(2))
    }

    const read = () => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY)
        if (stored === null) return 1
        const parsed = Number.parseFloat(stored)
        return Number.isFinite(parsed) ? normalize(parsed) : 1
      } catch (reason) {
        return 1
      }
    }

    let zoom = read()
    const listeners = new Set()

    const publish = () => {
      for (const listener of listeners) listener()
    }
    const setZoom = (value) => {
      const next = normalize(value)
      if (next === zoom) return
      zoom = next
      try {
        window.localStorage.setItem(STORAGE_KEY, String(zoom))
      } catch (reason) {
        // A browser that refuses storage still zooms for this page session.
      }
      publish()
    }
    const subscribe = (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    }
    const getZoom = () => zoom

    const controlCss = [
      '.dsh-zmt{display:inline-flex;align-items:center;box-sizing:border-box;height:28px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm);color:var(--dsw-alias-label-secondary);font-family:var(--dsw-font-family);overflow:hidden}',
      '.dsh-zmt__button{appearance:none;margin:0;border:0;padding:0 7px;height:100%;min-width:26px;display:inline-flex;align-items:center;justify-content:center;background:transparent;color:inherit;font:inherit;font-size:13px;font-weight:500;line-height:20px;cursor:pointer}',
      '.dsh-zmt__button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}',
      '.dsh-zmt__button:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}',
      '.dsh-zmt__button:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}',
      '.dsh-zmt__value{min-width:46px;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}',
      '.dsh-zmt__live{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}',
      '@media (max-width:520px){.dsh-zmt__button{padding:0 5px;min-width:24px}.dsh-zmt__value{min-width:42px}}',
    ].join('')

    const transcriptCss = (factor) => {
      if (factor === 1) return ''
      const column = '[data-conversation-content] [data-chat-flow]:not([data-chat-flow] *)'
      return column + '{zoom:' + factor + ';max-width:calc(var(--dsh-chat-content-width, 748px) / ' + factor + ')}'
    }

    const renderStyles = (style) => {
      style.textContent = controlCss + transcriptCss(getZoom())
    }

    function ZoomControl(props) {
      const t = typeof props.t === 'function' ? props.t : (key) => key
      const current = React.useSyncExternalStore(subscribe, getZoom, getZoom)
      const percent = Math.round(current * 100) + '%'
      const step = (delta) => setZoom(getZoom() + delta)
      // Keep the caret in the composer draft, as the host's own composer buttons do.
      const keepFocus = (event) => event.preventDefault()
      return h(
        'span',
        { className: 'dsh-zmt', role: 'group', 'aria-label': t('zoom.area') },
        h('button', {
          type: 'button',
          className: 'dsh-zmt__button',
          title: t('zoom.out'),
          'aria-label': t('zoom.out'),
          disabled: current <= MIN,
          onMouseDown: keepFocus,
          onClick: () => step(-STEP),
        }, 'A−'),
        h('button', {
          type: 'button',
          className: 'dsh-zmt__button dsh-zmt__value',
          title: t('zoom.value', { value: percent }),
          'aria-label': t('zoom.value', { value: percent }),
          onMouseDown: keepFocus,
          onClick: () => setZoom(1),
        }, percent),
        h('button', {
          type: 'button',
          className: 'dsh-zmt__button',
          title: t('zoom.in'),
          'aria-label': t('zoom.in'),
          disabled: current >= MAX,
          onMouseDown: keepFocus,
          onClick: () => step(STEP),
        }, 'A+'),
        h('span', { className: 'dsh-zmt__live', role: 'status', 'aria-live': 'polite' },
          t('zoom.status', { value: percent })),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(
          () => ctx.locale.register(NS, { zh, en }),
          'dsh-zoom-main-text: dictionaries',
        )
        ctx.effect(() => {
          const style = document.createElement('style')
          style.setAttribute('data-plugin', NS)
          document.head.appendChild(style)
          renderStyles(style)
          const stop = subscribe(() => renderStyles(style))
          return () => {
            stop()
            style.remove()
          }
        }, 'dsh-zoom-main-text: zoom stylesheet')
        ctx.effect(() => {
          const onStorage = (event) => {
            if (event.key !== STORAGE_KEY && event.key !== null) return
            zoom = read()
            publish()
          }
          window.addEventListener('storage', onStorage)
          return () => window.removeEventListener('storage', onStorage)
        }, 'dsh-zoom-main-text: cross-window sync')
        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left',
          id: NS,
          order: 20,
          locale: NS,
        }, ZoomControl))
      },
    }
  },
})
