<script setup lang="ts">
const ollama = useOllama();
const props = defineProps<{ modelName?: string }>();
const emit = defineEmits<{
	(e: 'confirm', destination: string): void;
	(e: 'cancel'): void;
}>();

const validateInput = (value: string) => {
	if (!value) return 'Escribe un nombre para el nuevo modelo';
	if (value === props.modelName) return 'El nombre debe ser distinto al del modelo de origen';
	if (ollama.getModelByName.value(value)) return 'Ya existe un modelo con este nombre';
};
</script>

<template>
	<BaseConfirmationModal
		:title="`Copiar ${props.modelName || 'modelo'}`"
		description="Se creará una copia exacta de"
		:model-name="modelName"
		show-input
		:initial-value="modelName ? `${modelName}-copy` : ''"
		input-placeholder="Nombre del nuevo modelo"
		:validate-input="validateInput"
		confirm-text="COPIAR"
		confirm-icon="i-lucide-files"
		@confirm="emit('confirm', $event!)"
		@cancel="emit('cancel')" />
</template>
