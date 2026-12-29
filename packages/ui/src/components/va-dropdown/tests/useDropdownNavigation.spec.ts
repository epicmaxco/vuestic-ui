import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, ref } from 'vue'
import { useNavigation } from '../hooks/useDropdownNavigation'

describe('context menu anchor', () => {
  const mountMenu = (closeOnAnchorClick = true) => {
    const isOpen = ref(false)
    const wrapper = mount(defineComponent({
      template: '<button ref="anchor">Menu</button>',
      setup () {
        const anchor = ref<HTMLElement>()
        useNavigation(isOpen, anchor, ref<HTMLElement>(), {
          trigger: 'right-click',
          disabled: false,
          closeOnAnchorClick,
          closeOnContentClick: true,
          isContentHoverable: true,
          cursor: true,
          hoverOverTimeout: 0,
          hoverOutTimeout: 0,
        })
        return { anchor }
      },
    }))

    return { wrapper, isOpen }
  }

  it.each([true, false])('respects closeOnAnchorClick=%s on a primary click', async (closeOnAnchorClick) => {
    const { wrapper, isOpen } = mountMenu(closeOnAnchorClick)

    try {
      await wrapper.trigger('click')
      expect(isOpen.value).toBe(false)
      await wrapper.trigger('contextmenu')
      expect(isOpen.value).toBe(true)
      await wrapper.trigger('click')
      expect(isOpen.value).toBe(!closeOnAnchorClick)
    } finally {
      wrapper.unmount()
    }
  })

  it('cancels a pending reposition when the anchor is clicked', async () => {
    vi.useFakeTimers()
    const { wrapper, isOpen } = mountMenu()

    try {
      await wrapper.trigger('contextmenu')
      await wrapper.trigger('contextmenu')
      vi.runAllTimers()
      expect(isOpen.value).toBe(true)

      await wrapper.trigger('contextmenu')
      await wrapper.trigger('click')
      vi.runAllTimers()
      expect(isOpen.value).toBe(false)
    } finally {
      wrapper.unmount()
      vi.useRealTimers()
    }
  })
})
