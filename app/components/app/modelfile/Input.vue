<script setup lang="ts">
interface ModelfileInstruction {
	name: string;
	description: string;
}

interface Parameter {
	name: string;
	description: string;
	type: 'int' | 'float' | 'string';
	default?: string | number;
	example: string;
}

const props = defineProps<{
	isFirstLine?: boolean;
}>();

const parameters: Parameter[] = [
	{
		name: 'mirostat',
		description: 'Activa el muestreo Mirostat para controlar la perplejidad (0 = desactivado, 1 = Mirostat, 2 = Mirostat 2.0)',
		type: 'int',
		default: 0,
		example: 'mirostat 0',
	},
	{
		name: 'mirostat_eta',
		description:
			'Controla la rapidez con que el algoritmo se ajusta al texto generado. Un valor menor produce ajustes más lentos.',
		type: 'float',
		default: 0.1,
		example: 'mirostat_eta 0.1',
	},
	{
		name: 'mirostat_tau',
		description: 'Equilibra la coherencia y la diversidad del texto. Un valor menor genera respuestas más centradas.',
		type: 'float',
		default: 5.0,
		example: 'mirostat_tau 5.0',
	},
	{
		name: 'num_ctx',
		description: 'Define el tamaño de la ventana de contexto para generar el siguiente token.',
		type: 'int',
		default: 2048,
		example: 'num_ctx 4096',
	},
	{
		name: 'repeat_last_n',
		description: 'Indica cuántos tokens anteriores se revisan para evitar repeticiones (0 = desactivado, -1 = num_ctx).',
		type: 'int',
		default: 64,
		example: 'repeat_last_n 64',
	},
	{
		name: 'repeat_penalty',
		description: 'Controla cuánto se penalizan las repeticiones. Un valor mayor aumenta la penalización.',
		type: 'float',
		default: 1.1,
		example: 'repeat_penalty 1.1',
	},
	{
		name: 'temperature',
		description: 'Controla la temperatura del modelo. Un valor mayor genera respuestas más creativas.',
		type: 'float',
		default: 0.8,
		example: 'temperature 0.7',
	},
	{
		name: 'seed',
		description: 'Define la semilla aleatoria que se usa para generar texto.',
		type: 'int',
		default: 0,
		example: 'seed 42',
	},
	{
		name: 'stop',
		description: 'Define las secuencias que detienen la generación. Puedes indicar varias.',
		type: 'string',
		example: 'stop "Asistente de IA:"',
	},
	{
		name: 'tfs_z',
		description: 'Aplica el muestreo de cola libre. Un valor mayor reduce más la influencia de los tokens menos probables.',
		type: 'float',
		default: 1,
		example: 'tfs_z 1',
	},
	{
		name: 'num_predict',
		description: 'Número máximo de tokens que se pueden generar (-1 = sin límite).',
		type: 'int',
		default: -1,
		example: 'num_predict 42',
	},
	{
		name: 'top_k',
		description: 'Reduce la probabilidad de generar texto sin sentido. Un valor mayor aporta más variedad.',
		type: 'int',
		default: 40,
		example: 'top_k 40',
	},
	{
		name: 'top_p',
		description: 'Funciona junto con top_k. Un valor mayor genera texto más variado.',
		type: 'float',
		default: 0.9,
		example: 'top_p 0.9',
	},
	{
		name: 'min_p',
		description: 'Alternativa a top_p para equilibrar calidad y variedad.',
		type: 'float',
		default: 0.0,
		example: 'min_p 0.05',
	},
];

const baseInstructions: ModelfileInstruction[] = [
	{
		name: 'FROM',
		description: 'Modelo base que se utilizará',
	},
	{
		name: 'PARAMETER',
		description: 'Configura un parámetro del modelo',
	},
	{
		name: 'SYSTEM',
		description: 'Establece el mensaje de sistema del modelo',
	},
	{
		name: 'TEMPLATE',
		description: 'Define el formato de la plantilla de entrada',
	},
	{
		name: 'ADAPTER',
		description: 'Usa los pesos del adaptador LoRA',
	},
	{
		name: 'LICENSE',
		description: 'Especifica la licencia del modelo',
	},
	{
		name: 'MESSAGE',
		description: 'Define un mensaje para el modelo',
	},
];

const messageRoles = [
	{ name: 'user', description: 'Ejemplo de una pregunta del usuario' },
	{ name: 'assistant', description: 'Ejemplo de cómo debería responder el modelo' },
];

const multilineInstructions = ['SYSTEM', 'TEMPLATE', 'LICENSE', 'MESSAGE'];

const tripleQuoteInstructions = ['SYSTEM', 'TEMPLATE', 'LICENSE'];

const modelfileInstructions = computed(
	() =>
		props.isFirstLine
			? [baseInstructions[0]] // Only FROM for first line
			: baseInstructions.slice(1) // Exclude FROM for other lines
);

const selectedInstruction = ref(props.isFirstLine ? 'FROM' : '');
const selectedRole = ref('');
const selectedParameter = ref('');
const instructionValue = ref('');

const isMultiline = computed(() => multilineInstructions.includes(selectedInstruction.value));
const isMessage = computed(() => selectedInstruction.value === 'MESSAGE');
const isParameter = computed(() => selectedInstruction.value === 'PARAMETER');

const selectedParameterDetails = computed(() => parameters.find((p) => p.name === selectedParameter.value));

const emit = defineEmits(['add', 'remove', 'update:instruction', 'update:value']);

watch([selectedInstruction, selectedRole, selectedParameter, instructionValue], () => {
	if (isMessage.value) {
		emit('update:instruction', selectedInstruction.value);
		emit('update:value', `${selectedRole.value} """${instructionValue.value}"""`);
	} else if (isParameter.value && selectedParameter.value) {
		emit('update:instruction', selectedInstruction.value);
		emit('update:value', `${selectedParameter.value} ${instructionValue.value}`);
	} else if (tripleQuoteInstructions.includes(selectedInstruction.value)) {
		emit('update:instruction', selectedInstruction.value);
		emit('update:value', `"""${instructionValue.value}"""`);
	} else {
		emit('update:instruction', selectedInstruction.value);
		emit('update:value', instructionValue.value);
	}
});

// Reset values when instruction changes
watch(selectedInstruction, (newVal) => {
	if (newVal === 'MESSAGE') {
		selectedRole.value = messageRoles[0].name;
		instructionValue.value = '';
	} else if (newVal === 'PARAMETER') {
		selectedParameter.value = '';
		instructionValue.value = '';
	} else {
		selectedRole.value = '';
		selectedParameter.value = '';
	}
});

// Set default value when parameter changes
watch(selectedParameter, (newVal) => {
	const param = parameters.find((p) => p.name === newVal);
	if (param?.default !== undefined) {
		instructionValue.value = param.default.toString();
	} else {
		instructionValue.value = '';
	}
});
</script>

<template>
	<div class="flex gap-1 items-end">
		<USelectMenu
			v-model="selectedInstruction"
			:items="modelfileInstructions"
			value-key="name"
			label-key="name"
			class="w-[120px]"
			placeholder="Selecciona una instrucción"
			color="primary"
			:disabled="isFirstLine"
			size="lg">
			<template #item="{ item }">
				<div class="flex flex-col gap-0.5">
					<span class="font-medium">{{ item.name }}</span>
					<!-- <span class="text-xs text-[var(--ui-text-muted)]">{{ item.description }}</span> -->
				</div>
			</template>
		</USelectMenu>

		<USelectMenu
			v-if="isMessage"
			v-model="selectedRole"
			:items="messageRoles"
			value-key="name"
			label-key="name"
			class="w-[120px]"
			placeholder="Rol"
			color="primary"
			size="lg">
			<template #item="{ item }">
				<div class="flex flex-col gap-0.5">
					<span class="font-medium">{{ item.name }}</span>
					<!-- <span class="text-xs text-[var(--ui-text-muted)]">{{ item.description }}</span> -->
				</div>
			</template>
		</USelectMenu>

		<USelectMenu
			v-if="isParameter"
			v-model="selectedParameter"
			:items="parameters"
			value-key="name"
			label-key="name"
			class="w-[120px]"
			placeholder="Selecciona un parámetro"
			color="primary"
			size="lg">
			<template #item="{ item }">
				<div class="flex flex-col gap-0.5">
					<span class="font-medium">{{ item.name }}</span>
					<span class="text-xs text-[var(--ui-text-muted)]">{{ item.description }}</span>
				</div>
			</template>
		</USelectMenu>

		<UTextarea
			v-if="isMultiline"
			v-model="instructionValue"
			class="flex-1 [&_textarea]:resize-none"
			size="lg"
			color="primary"
			:rows="1"
			:maxrows="12"
			autoresize
			:placeholder="
				selectedInstruction
					? isMessage
						? `Escribe el mensaje de ${selectedRole} (sin comillas)…`
						: tripleQuoteInstructions.includes(selectedInstruction)
							? `Escribe el valor de ${selectedInstruction.toLowerCase()} (sin comillas)…`
							: `Escribe el valor de ${selectedInstruction.toLowerCase()}…`
					: 'Primero selecciona una instrucción'
			"
			:disabled="!selectedInstruction || (isMessage && !selectedRole)" />

		<UInput
			v-else
			v-model="instructionValue"
			class="flex-1"
			size="lg"
			color="primary"
			:type="
				isParameter && selectedParameterDetails
					? selectedParameterDetails.type === 'int'
						? 'number'
						: selectedParameterDetails.type === 'float'
							? 'number'
							: 'text'
					: 'text'
			"
			:step="isParameter && selectedParameterDetails?.type === 'float' ? '0.1' : '1'"
			:placeholder="
				selectedInstruction
					? isParameter
						? selectedParameter
							? `Escribe un valor (predeterminado: ${selectedParameterDetails?.default ?? 'ninguno'})`
							: 'Primero selecciona un parámetro'
						: `Escribe el valor de ${selectedInstruction.toLowerCase()}…`
					: 'Primero selecciona una instrucción'
			"
			:disabled="!selectedInstruction || (isParameter && !selectedParameter)" />

		<div class="flex gap-1">
			<UButton
				color="primary"
				size="lg"
				icon="i-lucide-plus"
				@click="$emit('add')" />
			<UButton
				color="primary"
				size="lg"
				icon="i-lucide-minus"
				:disabled="isFirstLine"
				@click="$emit('remove')" />
		</div>
	</div>
</template>
