import { describe, it, expect } from 'vitest'
import { nextTick } from 'vue'
import { mountWithGlobalConfig } from '../../../utils/unit-test-utils'

import VaFileUpload from '../VaFileUpload.vue'
import { VaForm } from '../../va-form'

const file = { name: 'a.png', url: '/a.png' }

describe('VaFileUpload', () => {
  it('should render without an error', () => {
    const wrapper = mountWithGlobalConfig(VaFileUpload)
    expect(wrapper.exists()).toBeTruthy()
  })

  it('should show messages from props', () => {
    const wrapper = mountWithGlobalConfig(VaFileUpload, {
      props: { error: true, errorMessages: ['Something is wrong'], immediateValidation: true },
    })
    expect(wrapper.find('.va-message-list').text()).toContain('Something is wrong')
  })

  it('should be validated by the form', async () => {
    const wrapper = mountWithGlobalConfig({
      components: { VaForm, VaFileUpload },
      data: () => ({
        files: [] as any[],
        rules: [(v: any[]) => v.length > 0 || 'File is required'],
      }),
      template: `
        <VaForm ref="form">
          <VaFileUpload v-model="files" :rules="rules" />
        </VaForm>
      `,
    } as any)
    const form = (wrapper.vm.$refs as any).form

    await nextTick()
    expect(wrapper.find('.va-message-list').exists()).toBe(false)

    expect(form.validate()).toBe(false)
    await nextTick()
    expect(wrapper.find('.va-message-list').text()).toContain('File is required')

    await wrapper.setData({ files: [file] })
    await nextTick()
    expect(form.validate()).toBe(true)
    await nextTick()
    expect(wrapper.find('.va-message-list').exists()).toBe(false)

    form.reset()
    await nextTick()
    expect((wrapper.vm as any).files).toEqual([])
  })

  it('should pass a file to the rules when type is single', async () => {
    const values: any[] = []
    mountWithGlobalConfig(VaFileUpload, {
      props: { type: 'single', modelValue: file, rules: [(v: any) => { values.push(v); return true }] },
    })
    expect(values[0]).toEqual(file)
  })
})
