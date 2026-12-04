// Transcript text zoom for DSH: one chip in the composer tool row shows the
// current factor and edits it — mouse: left click enlarges, right click shrinks,
// middle click resets, hover shows a hint; touch: swipe up enlarges, swipe down
// shrinks, tap shows a hint, long press resets. A document-level stylesheet
// scales only the text inside the chat transcript.
//
// The stylesheet is installed by apply() and removed on dispose, so a stored
// zoom is in effect before the composer mounts. Inside [data-chat-flow] it
// re-declares the content font size and rebuilds the markdown token ladder from
// it; images, borders, spacing, the composer, sidebar and app chrome keep their
// own size, and code keeps the separate code-font setting.
window.__ModuleLoader__.load({
  id: 'dsh-transcript-zoom',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'dsh-transcript-zoom'
    const STORAGE_KEY = 'dsh-transcript-zoom:zoom'
    const MIN = 0.5
    const MAX = 2.5
    const STEP = 0.1
    const SWIPE = 16
    const MOVE = 6
    const LONG_PRESS_MS = 550
    const HINT_MS = 2200

    const zh = {
      'zoom.area': '正文文字缩放',
      'zoom.value': '正文文字缩放 {value}；鼠标左击放大、右击缩小、中击恢复 1；触摸屏上滑放大、下滑缩小、长按恢复 1',
      'zoom.hint': '单击(坚滑)放缩 · 中击(长按)归1',
      'zoom.status': '正文文字缩放 {value}',
    }
    const en = {
      'zoom.area': 'Transcript text zoom',
      'zoom.value': 'Transcript text zoom {value}; mouse: left click enlarges, right click shrinks, middle click resets 1; touch: swipe up enlarges, swipe down shrinks, long press resets 1',
      'zoom.hint': 'Click/swipe up enlarge · right-click/swipe down shrink · middle click/long press reset 1',
      'zoom.status': 'Transcript text zoom {value}',
    }

    const normalize = (value) => {
      const stepped = Math.round(value / STEP) * STEP
      const clamped = Math.min(MAX, Math.max(MIN, stepped))
      return Number.parseFloat(clamped.toFixed(2))
    }

    const format = (value) => String(Number.parseFloat(value.toFixed(1)))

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
      '.dsh-zmt{position:relative;display:inline-flex;align-items:center}',
      '.dsh-zmt__button{appearance:none;box-sizing:border-box;margin:0;padding:0 8px;height:28px;min-width:34px;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-primary);font-family:var(--dsw-font-family);font-size:13px;font-weight:500;line-height:20px;font-variant-numeric:tabular-nums;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none}',
      '.dsh-zmt__button:hover{background:var(--dsw-alias-interactive-bg-hover)}',
      '.dsh-zmt__button:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}',
      '.dsh-zmt__hint{position:absolute;left:50%;bottom:calc(100% + 6px);transform:translateX(-50%);z-index:30;padding:4px 8px;border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-tooltip-bg,var(--dsw-specific-menu));color:var(--dsw-alias-tooltip-label,var(--dsw-alias-label-on-color));font-family:var(--dsw-font-family);font-size:12px;line-height:16px;white-space:nowrap;pointer-events:none}',
      '.dsh-zmt__live{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}',
      '@media (max-width:520px){.dsh-zmt__button{min-width:30px;padding:0 6px}}',
    ].join('')

    // Multiply the content size inside the transcript and rebuild the markdown
    // ladder from it. The theme resolves that ladder on body, so it has to be
    // re-declared in the transcript scope to follow the factor.
    const transcriptCss = "[data-conversation-content]{--dsh-zmt-base:var(--dsh-content-font-size, 14px)}[data-conversation-content] [data-chat-flow]:not([data-chat-flow] *){--dsh-content-font-size:calc(var(--dsh-zmt-base) * var(--dsh-zmt-factor, 1));--dsh-content-font-delta:calc(var(--dsh-content-font-size) - 14px);--dsh-content-font-size-secondary:min(calc(var(--dsh-content-font-size) - 1px), max(13px, calc(var(--dsh-content-font-size) - 2px)));--dsh-content-font-delta-secondary:calc(var(--dsh-content-font-size-secondary) - 13px);--dsw-font-markdown-h1:700 calc(21px + var(--dsh-content-font-delta)) / calc(30px + var(--dsh-content-font-delta)) var(--dsw-font-family);--dsw-font-markdown-h1-font-size:calc(21px + var(--dsh-content-font-delta));--dsw-font-markdown-h1-line-height:calc(30px + var(--dsh-content-font-delta));--dsw-font-markdown-h2:700 calc(19px + var(--dsh-content-font-delta)) / calc(28px + var(--dsh-content-font-delta)) var(--dsw-font-family);--dsw-font-markdown-h2-font-size:calc(19px + var(--dsh-content-font-delta));--dsw-font-markdown-h2-line-height:calc(28px + var(--dsh-content-font-delta));--dsw-font-markdown-h3:700 calc(18px + var(--dsh-content-font-delta)) / calc(26px + var(--dsh-content-font-delta)) var(--dsw-font-family);--dsw-font-markdown-h3-font-size:calc(18px + var(--dsh-content-font-delta));--dsw-font-markdown-h3-line-height:calc(26px + var(--dsh-content-font-delta));--dsw-font-markdown-h4:600 var(--dsh-content-font-size) / calc(24px + var(--dsh-content-font-delta)) var(--dsw-font-family);--dsw-font-markdown-h4-font-size:var(--dsh-content-font-size);--dsw-font-markdown-h4-line-height:calc(24px + var(--dsh-content-font-delta));--dsw-font-markdown-base:var(--dsh-content-font-size) / calc(24px + var(--dsh-content-font-delta)) var(--dsw-font-family);--dsw-font-markdown-base-font-size:var(--dsh-content-font-size);--dsw-font-markdown-base-line-height:calc(24px + var(--dsh-content-font-delta));--dsw-font-markdown-base-strong:600 var(--dsh-content-font-size) / calc(24px + var(--dsh-content-font-delta)) var(--dsw-font-family);--dsw-font-markdown-base-strong-font-size:var(--dsh-content-font-size);--dsw-font-markdown-base-strong-line-height:calc(24px + var(--dsh-content-font-delta));--dsw-font-markdown-base-italic:italic var(--dsh-content-font-size) / calc(24px + var(--dsh-content-font-delta)) var(--dsw-font-family);--dsw-font-markdown-base-italic-font-size:var(--dsh-content-font-size);--dsw-font-markdown-base-italic-line-height:calc(24px + var(--dsh-content-font-delta));--dsw-font-markdown-base-strong-italic:italic 600 var(--dsh-content-font-size) / calc(24px + var(--dsh-content-font-delta)) var(--dsw-font-family);--dsw-font-markdown-base-strong-italic-font-size:var(--dsh-content-font-size);--dsw-font-markdown-base-strong-italic-line-height:calc(24px + var(--dsh-content-font-delta));--dsw-font-markdown-table:var(--dsh-content-font-size-secondary) / calc(22px + var(--dsh-content-font-delta-secondary, 0px)) var(--dsw-font-family);--dsw-font-markdown-table-font-size:var(--dsh-content-font-size-secondary);--dsw-font-markdown-table-line-height:calc(22px + var(--dsh-content-font-delta-secondary, 0px));--dsw-font-markdown-table-head:500 var(--dsh-content-font-size-secondary) / calc(22px + var(--dsh-content-font-delta-secondary, 0px)) var(--dsw-font-family);--dsw-font-markdown-table-head-font-size:var(--dsh-content-font-size-secondary);--dsw-font-markdown-table-head-line-height:calc(22px + var(--dsh-content-font-delta-secondary, 0px));}"

    const setFactor = (factor) => {
      document.documentElement.style.setProperty('--dsh-zmt-factor', String(factor))
    }

    function ZoomControl(props) {
      const t = typeof props.t === 'function' ? props.t : (key) => key
      const current = React.useSyncExternalStore(subscribe, getZoom, getZoom)
      const display = format(current)
      const [hintOpen, setHintOpen] = React.useState(false)
      const hintTimer = React.useRef(0)
      const hoverTimer = React.useRef(0)
      const longPressTimer = React.useRef(0)
      const gesture = React.useRef(null)
      const suppressClick = React.useRef(false)
      const lastPointer = React.useRef('mouse')

      React.useEffect(() => () => {
        window.clearTimeout(hintTimer.current)
        window.clearTimeout(hoverTimer.current)
        window.clearTimeout(longPressTimer.current)
      }, [])

      const showHint = (autoHide) => {
        window.clearTimeout(hintTimer.current)
        setHintOpen(true)
        if (autoHide !== false) hintTimer.current = window.setTimeout(() => setHintOpen(false), HINT_MS)
      }
      const hideHint = () => {
        window.clearTimeout(hintTimer.current)
        window.clearTimeout(hoverTimer.current)
        setHintOpen(false)
      }
      const step = (delta) => setZoom(getZoom() + delta)
      // Keep the caret in the composer draft, as the host's own composer buttons do.
      const keepFocus = (event) => event.preventDefault()
      const reset = () => {
        setZoom(1)
        showHint()
      }

      const onPointerDown = (event) => {
        lastPointer.current = event.pointerType
        if (event.pointerType === 'mouse') {
          if (event.button === 1) {
            event.preventDefault()
            suppressClick.current = true
            reset()
            return
          }
          if (event.button !== 0) return
          suppressClick.current = false
          gesture.current = { y: event.clientY, moved: false, touch: false }
        } else {
          suppressClick.current = false
          gesture.current = { y: event.clientY, moved: false, touch: true }
          window.clearTimeout(longPressTimer.current)
          longPressTimer.current = window.setTimeout(() => {
            gesture.current = null
            suppressClick.current = true
            reset()
          }, LONG_PRESS_MS)
        }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch (reason) {}
      }
      const onPointerMove = (event) => {
        const active = gesture.current
        if (active === null) return
        if (Math.abs(event.clientY - active.y) > MOVE) {
          active.moved = true
          if (active.touch) window.clearTimeout(longPressTimer.current)
        }
      }
      const onPointerUp = (event) => {
        window.clearTimeout(longPressTimer.current)
        const active = gesture.current
        gesture.current = null
        if (active === null) return
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch (reason) {}
        if (!active.touch) return
        const dy = event.clientY - active.y
        suppressClick.current = true
        if (active.moved && dy <= -SWIPE) {
          step(STEP)
        } else if (active.moved && dy >= SWIPE) {
          step(-STEP)
        }
        showHint()
      }
      const onPointerCancel = () => {
        window.clearTimeout(longPressTimer.current)
        gesture.current = null
      }
      const onClick = (event) => {
        if (suppressClick.current) {
          suppressClick.current = false
          event.preventDefault()
          return
        }
        if (event.detail === 0) {
          step(STEP)
          showHint()
          return
        }
        if (lastPointer.current === 'touch') return
        step(STEP)
      }
      const onContextMenu = (event) => {
        event.preventDefault()
        if (lastPointer.current === 'touch') return
        step(-STEP)
      }
      const onPointerEnter = (event) => {
        if (event.pointerType !== 'mouse') return
        window.clearTimeout(hoverTimer.current)
        hoverTimer.current = window.setTimeout(() => showHint(false), 350)
      }
      const onPointerLeave = (event) => {
        window.clearTimeout(hoverTimer.current)
        if (event.pointerType === 'mouse' && gesture.current === null) hideHint()
      }
      const onKeyDown = (event) => {
        const key = event.key
        if (key === 'ArrowUp' || key === '+' || key === '=') {
          event.preventDefault()
          step(STEP)
        } else if (key === 'ArrowDown' || key === '-' || key === '_') {
          event.preventDefault()
          step(-STEP)
        } else if (key === 'Home' || key === '0') {
          event.preventDefault()
          setZoom(1)
        } else {
          return
        }
        showHint()
      }
      return h(
        'span',
        { className: 'dsh-zmt' },
        h('button', {
          type: 'button',
          className: 'dsh-zmt__button',
          'aria-label': t('zoom.value', { value: display }),
          'aria-keyshortcuts': 'ArrowUp ArrowDown Home',
          onMouseDown: keepFocus,
          onPointerDown: onPointerDown,
          onPointerMove: onPointerMove,
          onPointerUp: onPointerUp,
          onPointerCancel: onPointerCancel,
          onPointerEnter: onPointerEnter,
          onPointerLeave: onPointerLeave,
          onFocus: () => showHint(false),
          onBlur: hideHint,
          onClick: onClick,
          onContextMenu: onContextMenu,
          onKeyDown: onKeyDown,
        }, display),
        hintOpen
          ? h('span', { className: 'dsh-zmt__hint', 'aria-hidden': 'true' }, t('zoom.hint'))
          : null,
        h('span', { className: 'dsh-zmt__live', role: 'status', 'aria-live': 'polite' },
          t('zoom.status', { value: display })),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(
          () => ctx.locale.register(NS, { zh, en }),
          'dsh-transcript-zoom: dictionaries',
        )
        ctx.effect(() => {
          const root = document.documentElement
          const style = document.createElement('style')
          style.setAttribute('data-plugin', NS)
          style.textContent = controlCss + transcriptCss
          document.head.appendChild(style)
          setFactor(getZoom())
          const stop = subscribe(() => setFactor(getZoom()))
          return () => {
            stop()
            style.remove()
            root.style.removeProperty('--dsh-zmt-factor')
          }
        }, 'dsh-transcript-zoom: zoom stylesheet')
        ctx.effect(() => {
          const onStorage = (event) => {
            if (event.key !== STORAGE_KEY && event.key !== null) return
            zoom = read()
            publish()
          }
          window.addEventListener('storage', onStorage)
          return () => window.removeEventListener('storage', onStorage)
        }, 'dsh-transcript-zoom: cross-window sync')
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
