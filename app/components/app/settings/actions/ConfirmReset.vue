<script setup lang="ts">
const emit = defineEmits<{
	(e: 'confirm' | 'cancel'): void;
}>();
</script>

<template>
	<BaseConfirmationModal
		title="¿Restablecer la configuración?"
		description="Todos los ajustes volverán a sus valores predeterminados. Esta acción es irreversible."
		confirm-text="RESTABLECER"
		confirm-icon="i-lucide-refresh-cw"
		confirm-color="error"
		@confirm="emit('confirm')"
		@cancel="emit('cancel')" />
</template>
