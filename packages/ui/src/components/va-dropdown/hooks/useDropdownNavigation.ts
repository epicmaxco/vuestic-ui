import { Ref, computed, onScopeDispose } from 'vue'
import { useDebounceFn, useEvent, useNumericProp } from '../../../composables'

const isTyping = (e: Event) => {
  const target = e.target as HTMLElement
  if (!(target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) { return false }
  if (target.attributes.getNamedItem('readonly')) { return false }
  return true
}

const isReadonlyArray = (arr: any): arr is readonly any[] => {
  return Array.isArray(arr)
}

export type Trigger = 'click' | 'hover' | 'right-click' | 'dblclick' | 'space' | 'enter' | 'arrow-down' | 'arrow-up' | 'typing' | 'none'

export const useNavigation = (
  isOpen: Ref<boolean>,
  anchorRef: Ref<HTMLElement | undefined>,
  contentRef: Ref<HTMLElement | undefined>,
  props: {
    trigger: Trigger | readonly Trigger[],
    disabled: boolean,
    closeOnAnchorClick: boolean,
    closeOnContentClick: boolean,
    isContentHoverable: boolean,
    cursor: any,
    hoverOverTimeout: number | string,
    hoverOutTimeout: number | string,
  },
) => {
  const normalizeTriggerName = (t: string) => {
    t = t.replace(/-/g, '').toLowerCase()

    if (t === 'space') { return ' ' }
    if (t === 'rightclick') { return 'contextmenu' }

    return t
  }

  const normalizedTriggers = computed(() => {
    if (isReadonlyArray(props.trigger)) {
      return props.trigger.map((t) => normalizeTriggerName(t))
    }

    // TODO: Include keyboard navigation for mouse events
    return [normalizeTriggerName(props.trigger)]
  })

  // Reopen at the new cursor position unless the menu was dismissed in the meantime.
  const reopen = useDebounceFn(() => {
    if (!props.disabled) { isOpen.value = true }
  }, 16)
  onScopeDispose(reopen.cancel)

  // Keyboard
  const onEscape = (e: KeyboardEvent) => {
    if (props.disabled || e.key !== 'Escape') { return }
    reopen.cancel()
    if (isOpen.value) {
      isOpen.value = false
      e.preventDefault()
    }
  }

  useEvent('keydown', (e) => {
    if (props.disabled) { return }

    onEscape(e)
    if (isTyping(e)) { return }

    if (normalizedTriggers.value.includes(normalizeTriggerName(e.key))) {
      isOpen.value = !isOpen.value
      e.preventDefault()
    }
  }, anchorRef)

  useEvent('keydown', onEscape, contentRef)

  // Click
  useEvent(['click', 'contextmenu', 'dblclick'], (e) => {
    if (props.disabled) { return }

    const triggers = normalizedTriggers.value
    if (!triggers.includes('typing') && isTyping(e)) { return }

    // A primary click can dismiss a context menu without being an opening trigger.
    if (e.type === 'click' && triggers.includes('contextmenu') && !triggers.includes('click') && props.closeOnAnchorClick) {
      reopen.cancel()
      if (isOpen.value) { isOpen.value = false }
      return
    }

    if (triggers.includes(normalizeTriggerName(e.type))) {
      e.preventDefault()

      if (isOpen.value && props.closeOnAnchorClick) {
        isOpen.value = false

        if (props.cursor) { reopen() }
      } else {
        isOpen.value = true
      }
    }
  }, anchorRef)

  useEvent(['click', 'contextmenu', 'dblclick'], (e) => {
    if (props.closeOnContentClick) {
      reopen.cancel()
      isOpen.value = false
    }
  }, contentRef)

  // Hover
  const debounceHover = useDebounceFn(() => { isOpen.value = true }, useNumericProp('hoverOverTimeout'))
  const debounceUnHover = useDebounceFn(() => { isOpen.value = false }, useNumericProp('hoverOutTimeout'))

  const onMouseHover = (e: Event) => {
    if (props.disabled) { return }

    if (!normalizedTriggers.value.includes('hover')) { return }

    if (e.type === 'mouseleave') {
      debounceHover.cancel()

      if (!props.isContentHoverable) {
        isOpen.value = false
        return
      }

      debounceUnHover()
    } else {
      debounceUnHover.cancel()
      debounceHover()
    }
  }

  useEvent(['mouseleave', 'mouseenter'], onMouseHover, anchorRef)
  useEvent(['mouseleave', 'mouseenter'], onMouseHover, contentRef)
}
