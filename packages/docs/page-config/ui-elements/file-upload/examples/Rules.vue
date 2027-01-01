<template>
  <VaForm
    ref="form"
    class="flex flex-col items-start gap-4"
  >
    <VaFileUpload
      v-model="files"
      dropzone
      :rules="[(v) => v.length > 0 || 'Please add at least one file']"
    />
    <VaButton @click="$refs.form.validate()">
      Validate
    </VaButton>
  </VaForm>
</template>

<script>
export default {
  data() {
    return {
      files: [],
    };
  },
};
</script>
