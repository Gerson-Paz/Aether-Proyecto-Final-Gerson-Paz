<script setup lang="ts">
const props = defineProps<{ isLoading: boolean; ready: boolean }>();
const emit = defineEmits<{ submit: [message: string]; stop: [] }>();
const message = ref("");
const form = ref<HTMLFormElement>();

defineExpose({
  setDraft(text: string) {
    message.value = text;
    form.value?.querySelector("textarea")?.focus();
  },
});
const valid = computed(() => props.ready && !props.isLoading && !!message.value.trim());

function submit() {
  if (!valid.value) return;
  emit("submit", message.value.trim());
  message.value = "";
}
</script>

<template>
  <form ref="form" class="composer" @submit.prevent="submit">
    <UTextarea
      v-model="message"
      aria-label="Mensaje para Aether AI"
      aria-describedby="aether-chat-input-hint"
      aria-keyshortcuts="Enter"
      placeholder="Escribe a Aether AI…"
      :maxlength="600"
      autoresize
      :rows="1"
      :maxrows="4"
      variant="none"
      class="min-w-0 flex-1"
      @keydown.enter.exact="(event) => {
        if (!event.isComposing) {
          event.preventDefault();
          submit();
        }
      }"
    />
    <UButton v-if="isLoading" type="button" icon="i-lucide-square" variant="soft"
      aria-label="Detener generación" @click="emit('stop')" />
    <UButton v-else class="chat-action" type="submit" icon="i-lucide-arrow-up"
      aria-label="Enviar mensaje" :disabled="!valid" />
    <span id="aether-chat-input-hint" class="sr-only">
      Presiona Enter para enviar y Shift+Enter para una nueva línea.
    </span>
  </form>
</template>
