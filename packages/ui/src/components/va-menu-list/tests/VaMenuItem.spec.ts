import { describe, it, expect } from 'vitest'
import { mountWithGlobalConfig } from '../../../utils/unit-test-utils'
import VaMenuItem from '../components/VaMenuItem.vue'

describe('VaMenuItem', () => {
  it('emits selected on click', async () => {
    const wrapper = mountWithGlobalConfig(VaMenuItem)
    await wrapper.trigger('click')
    expect(wrapper.emitted('selected')).toHaveLength(1)
  })

  it('does not emit selected when disabled', async () => {
    const wrapper = mountWithGlobalConfig(VaMenuItem, { props: { disabled: true } })
    await wrapper.trigger('click')
    await wrapper.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('selected')).toBeUndefined()
  })
})
