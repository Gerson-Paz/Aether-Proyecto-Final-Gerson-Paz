<script setup lang="ts">
import { Ollama } from 'ollama/browser';
import type { OllamaModelDetails } from '~/types/ollama';
const { radiusClasses } = useUIUtils();

const props = defineProps<{
	modelName?: string;
}>();

const getClient = () => new Ollama({
	host: `http://${useSettingsStore().ollamaHost}:${useSettingsStore().ollamaPort}`,
});

const modelDetails = ref<OllamaModelDetails | null>(null);
const isLoading = ref(true);
const error = ref<string | null>(null);
const isCopied = ref(false);

const toast = useToast();

const copyToClipboard = async () => {
	if (modelDetails.value?.modelfile) {
		try {
			await navigator.clipboard.writeText(modelDetails.value.modelfile);
			isCopied.value = true;

			// Add toast notification
			toast.add({
				title: 'Copiado al portapapeles',
				description: 'Se copió el contenido del Modelfile',
				icon: 'i-lucide-clipboard-check',
				color: 'primary',
			});

			setTimeout(() => {
				isCopied.value = false;
			}, 2000);
		} catch (err) {
			console.error('Failed to copy:', err);

			// Add error toast
			toast.add({
				title: 'Error al copiar',
				description: 'No se pudo copiar el contenido del Modelfile',
				icon: 'i-lucide-triangle-alert',
				color: 'error',
			});
		}
	}
};

async function fetchModelDetails(name?: string) {
	const modelName = name || props.modelName;

	if (!modelName) {
		error.value = 'Se necesita el nombre del modelo';
		isLoading.value = false;
		return;
	}

	isLoading.value = true;
	error.value = null;

	try {
		const response = await getClient().show({ model: modelName });

		if (!response) {
			throw new Error('La API no devolvió los detalles del modelo');
		}

		modelDetails.value = {
			license: response.license,
			modelfile: response.modelfile,
			parameters: response.parameters,
			template: response.template,
			system: response.system,
			parent_model: response.details?.parent_model || '',
			format: response.details?.format || '',
			family: response.details?.family || '',
			families: response.details?.families || [],
			parameter_size: response.details?.parameter_size || '',
			quantization_level: response.details?.quantization_level || '',
		};
	} catch (err) {
		console.error('Error fetching model details:', err);
		error.value = `No se pudieron obtener los detalles del modelo ${modelName}.`;
	} finally {
		isLoading.value = false;
	}
}

// Watch for changes in modelName prop
watch(
	() => props.modelName,
	(newName) => {
		if (newName) {
			fetchModelDetails(newName);
		}
	},
	{ immediate: true }
);
</script>

<template>
	<div class="pb-2">
		<div
			v-if="isLoading"
			class="flex justify-center py-8">
			<UProgress animation="carousel" />
		</div>

		<div
			v-else-if="error"
			class="py-4">
			<UAlert
				:title="error"
				color="error"
				variant="soft"
				icon="i-lucide-triangle-alert" />
		</div>

		<div
			v-else-if="modelDetails"
			class="relative">
			<UiScrollArea
				max-height="400px"
				class="bg-[var(--ui-bg-muted)] border border-[var(--ui-border)]"
				:class="radiusClasses">
				<pre class="text-sm p-2 whitespace-pre-wrap break-words font-mono">{{ modelDetails.modelfile }}</pre>
			</UiScrollArea>
			<UButton
				size="xl"
				color="primary"
				variant="solid"
				square
				:icon="isCopied ? 'i-lucide-check' : 'i-lucide-clipboard'"
				class="absolute bottom-2 right-3 z-10 rounded-full opacity-80"
				@click="copyToClipboard" />
		</div>
	</div>
</template>
