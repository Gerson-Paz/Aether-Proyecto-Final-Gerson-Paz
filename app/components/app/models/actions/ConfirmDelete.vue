<script setup lang="ts">
defineProps<{ modelName?: string }>();
const emit = defineEmits<{
	(e: 'confirm' | 'cancel'): void;
}>();
</script>

<template>
	<BaseConfirmationModal
		:title="`¿Eliminar ${modelName || 'modelo'}?`"
		description="Confirma que quieres eliminar este modelo de forma permanente."
		:model-name="modelName"
		confirm-text="ELIMINAR"
		confirm-icon="i-lucide-trash-2"
		confirm-color="error"
		@confirm="emit('confirm')"
		@cancel="emit('cancel')" />
</template>
