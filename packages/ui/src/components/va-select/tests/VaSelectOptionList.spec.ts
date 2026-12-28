import { describe, it, expect } from 'vitest'
import { mountWithGlobalConfig } from '../../../utils/unit-test-utils'
import { VaSelectOptionList } from '../components/VaSelectOptionList'

describe('VaSelectOptionList', () => {
  it.each([
    { scrollTop: 300, reached: true },
    // A zoomed browser reports fractional scroll positions
    { scrollTop: 299.5, reached: true },
    { scrollTop: 290, reached: false },
  ])('scrolled to $scrollTop of 300, emits scroll-bottom: $reached', async ({ scrollTop, reached }) => {
    const wrapper = mountWithGlobalConfig(VaSelectOptionList, {
      props: { options: ['Apple', 'Orange'], getSelectedState: () => false, virtualScroller: false },
    })
    Object.defineProperties(wrapper.element, {
      scrollTop: { value: scrollTop },
      clientHeight: { value: 200 },
      scrollHeight: { value: 500 },
    })

    await wrapper.trigger('scroll')

    expect(Boolean(wrapper.emitted('scroll-bottom'))).toBe(reached)
  })
})
