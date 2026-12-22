<script setup lang="ts">
const ollama = useOllama();
const props = defineProps<{ modelName?: string }>();
const emit = defineEmits<{
	(e: 'confirm', newName: string): void;
	(e: 'cancel'): void;
}>();

const validateInput = (value: string) => {
	if (!value) return 'Escribe un nuevo nombre para el modelo';
	if (value === props.modelName) return 'El nombre debe ser distinto al actual';
	if (ollama.getModelByName.value(value)) return 'Ya existe un modelo con este nombre';
};
</script>

<template>
	<BaseConfirmationModal
		:title="`Cambiar el nombre de ${props.modelName || 'modelo'}`"
		description="Escribe un nuevo nombre para"
		:model-name="modelName"
		show-input
		:initial-value="modelName"
		input-placeholder="Nombre del nuevo modelo"
		:validate-input="validateInput"
		confirm-text="CAMBIAR NOMBRE"
		confirm-icon="i-lucide-square-pen"
		@confirm="emit('confirm', $event!)"
		@cancel="emit('cancel')" />
</template>
