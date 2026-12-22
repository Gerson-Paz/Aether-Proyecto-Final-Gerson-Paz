<script setup lang="ts">
const emit = defineEmits<{ select: [] }>();
const chat = useChatStore();
const entries = computed(() => chat.conversations
  .filter((entry) => entry.messages.length)
  .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)));

function select(id: string) {
  chat.select(id);
  emit("select");
}
</script>

<template>
  <section class="aether-chat-history" aria-label="Historial de conversaciones">
    <p v-if="!entries.length" class="text-sm text-muted">Aún no hay conversaciones.</p>
    <button v-for="entry in entries" :key="entry.id" type="button"
      :aria-label="`Abrir conversación: ${entry.title}`"
      :aria-current="chat.active.id === entry.id ? 'true' : undefined" @click="select(entry.id)">
      {{ entry.title }}
    </button>
  </section>
</template>
