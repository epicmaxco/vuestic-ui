import { describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, shallowRef } from 'vue'
import { useEvent } from './useEvent'

describe('useEvent', () => {
  it('removes all captured window listeners when the scope stops', () => {
    const scope = effectScope()
    const listener = vi.fn()
    scope.run(() => useEvent(['mouseup', 'mouseleave'], listener, true))

    window.dispatchEvent(new Event('mouseup'))
    window.dispatchEvent(new Event('mouseleave'))
    expect(listener).toHaveBeenCalledTimes(2)

    scope.stop()
    window.dispatchEvent(new Event('mouseup'))
    window.dispatchEvent(new Event('mouseleave'))
    expect(listener).toHaveBeenCalledTimes(2)
  })

  it('cleans up the previous target and the final target', async () => {
    const first = document.createElement('button')
    const second = document.createElement('button')
    const target = shallowRef(first)
    const listener = vi.fn()
    const scope = effectScope()
    scope.run(() => useEvent('click', listener, target, { capture: true }))

    first.click()
    target.value = second
    await nextTick()
    first.click()
    second.click()
    expect(listener).toHaveBeenCalledTimes(2)

    scope.stop()
    second.click()
    expect(listener).toHaveBeenCalledTimes(2)
  })
})
