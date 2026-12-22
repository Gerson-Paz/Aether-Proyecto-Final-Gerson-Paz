import { Ollama } from "ollama/browser";
import type {
  GenerateRequest,
  GenerateResponse,
  ChatRequest,
  ChatResponse,
} from "ollama/browser";
import { useSettingsStore } from "~/stores/settings";
import type { OllamaModel, OllamaModelDetails } from "~/types/ollama";
import { OllamaError } from "~/types/ollama";
import { useState } from "#imports";
import { computed } from "vue";

// Types
interface OllamaConfig {
  host: string;
}

interface OllamaState {
  models: OllamaModel[];
  isLoading: boolean;
  error: string | null;
}

// Composable
export const useOllama = (config: Partial<OllamaConfig> = {}) => {
  const settingsStore = useSettingsStore();

  const getHost = () => config.host ?? `http://${settingsStore.ollamaHost}:${settingsStore.ollamaPort}`;

  // Initialize Ollama client
  const getClient = (signal?: AbortSignal) => new Ollama({
    host: getHost(),
    // El SDK forma POST /api/chat y decodifica el flujo JSON por líneas.
    fetch: (url, init) => globalThis.fetch(url, { ...init, signal: signal ?? init?.signal }),
  });

  // State management
  const state = useState<OllamaState>("aether-ollama-state", () => ({
    models: [],
    isLoading: false,
    error: null,
  }));

  // Computed properties
  const models = computed(() => {
    const allModels = state.value.models;
    const settingsStore = useSettingsStore();
    if (settingsStore.airplaneMode) {
      // Hide cloud models when airplane mode is ON
      return allModels.filter((model) => !("remote_host" in model));
    }
    return allModels;
  });
  const isLoading = computed(() => state.value.isLoading);
  const error = computed(() => state.value.error);
  const hasModels = computed(() => state.value.models.length > 0);
  const getModelByName = computed(
    () => (name: string) =>
      state.value.models.find((model) => model.name === name)
  );

  // Error handling utility
  const handleError = (message: string, err: unknown): never => {
    const error = new OllamaError(message, err);
    state.value.error = error.message;
    console.error(message, error);
    throw error;
  };

  // /api/show también identifica alias locales que en realidad delegan en la nube.
  const verified = new Set<string>();
  async function verifyLocalModel(model: string, signal: AbortSignal) {
    const entry = models.value.find(m => m.name === model);
    if (!entry) throw new Error("El modelo ya no está disponible.");
    const key = JSON.stringify([getHost(), model, entry.digest]);
    if (verified.has(key)) return;
    const info = await getClient(signal).show({ model });
    if (!info || "remote_host" in info || "remote_model" in info)
      throw new Error("Selecciona un modelo instalado para ejecución local.");
    verified.add(key);
  }

  // API actions
  async function fetchModels(signal?: AbortSignal): Promise<void> {
    state.value.isLoading = true;
    state.value.error = null;

    try {
      const response = await getClient(signal).list();
      if (!response?.models) {
        throw new Error("La API no devolvió modelos");
      }

      verified.clear();
      state.value.models = response.models.map(
        (model): OllamaModel => ({
          ...model,
          modified_at: model.modified_at.toLocaleString(),
        })
      );
    } catch (err) {
      handleError("No se pudieron obtener los modelos", err);
    } finally {
      state.value.isLoading = false;
    }
  }

  async function showModel(name: string): Promise<OllamaModelDetails> {
    state.value.isLoading = true;
    state.value.error = null;

    try {
      const response = await getClient().show({ model: name });
      if (!response) {
        throw new Error("La API no devolvió los detalles del modelo");
      }

      const details: OllamaModelDetails = {
        license: response.license,
        modelfile: response.modelfile,
        parameters: response.parameters,
        template: response.template,
        system: response.system,
        parent_model: response.details?.parent_model || "",
        format: response.details?.format || "",
        family: response.details?.family || "",
        families: response.details?.families || [],
        parameter_size: response.details?.parameter_size || "",
        quantization_level: response.details?.quantization_level || "",
      };

      return details;
    } catch (err) {
      return handleError(`No se pudieron obtener los detalles del modelo ${name}`, err);
    } finally {
      state.value.isLoading = false;
    }
  }

  async function copyModel(source: string, destination: string): Promise<void> {
    state.value.isLoading = true;
    state.value.error = null;

    try {
      await getClient().copy({ source, destination });
      await fetchModels();
    } catch (err) {
      handleError(`No se pudo copiar el modelo ${source} a ${destination}`, err);
    } finally {
      state.value.isLoading = false;
    }
  }

  async function deleteModel(name: string): Promise<void> {
    state.value.isLoading = true;
    state.value.error = null;

    try {
      await getClient().delete({ model: name });
      await fetchModels();
    } catch (err) {
      handleError(`No se pudo eliminar el modelo ${name}`, err);
    } finally {
      state.value.isLoading = false;
    }
  }

  async function generate(
    request: GenerateRequest & { stream?: false }
  ): Promise<GenerateResponse> {
    state.value.isLoading = true;
    state.value.error = null;

    try {
      const response = await getClient().generate(request);
      if (!response) {
        throw new Error("La API no devolvió una respuesta");
      }

      return response;
    } catch (err) {
      return handleError(
        `No se pudo generar una respuesta con el modelo ${request.model}`,
        err
      );
    } finally {
      state.value.isLoading = false;
    }
  }

  async function streamGenerate(
    request: GenerateRequest & { stream: true }
  ): Promise<AsyncIterable<GenerateResponse>> {
    state.value.isLoading = true;
    state.value.error = null;

    try {
      const stream = await getClient().generate(request);
      if (!stream) {
        throw new Error("La API no devolvió un flujo de datos");
      }

      return stream;
    } catch (err) {
      return handleError(
        `No se pudo generar una respuesta en tiempo real con el modelo ${request.model}`,
        err
      );
    } finally {
      state.value.isLoading = false;
    }
  }

  async function chat(
    request: ChatRequest & { stream?: false }
  ): Promise<ChatResponse> {
    state.value.isLoading = true;
    state.value.error = null;

    try {
      const response = await getClient().chat(request);
      if (!response) {
        throw new Error("La API no devolvió una respuesta");
      }

      return response;
    } catch (err) {
      return handleError(`No se pudo conversar con el modelo ${request.model}`, err);
    } finally {
      state.value.isLoading = false;
    }
  }

  async function streamChat(
    request: ChatRequest & { stream: true }, signal?: AbortSignal
  ): Promise<AsyncIterable<ChatResponse>> {
    state.value.isLoading = true;
    state.value.error = null;

    try {
      const stream = await getClient(signal).chat(request);
      if (!stream) {
        throw new Error("La API no devolvió un flujo de datos");
      }

      return stream;
    } catch (err) {
      return handleError(
        `No se pudo recibir la conversación en tiempo real con el modelo ${request.model}`,
        err
      );
    } finally {
      state.value.isLoading = false;
    }
  }

  return {
    // State
    models,
    isLoading,
    error,

    // Computed
    getModelByName,
    hasModels,

    // Actions
    fetchModels,
    showModel,
    copyModel,
    deleteModel,
    generate,
    streamGenerate,
    chat,
    streamChat,
    verifyLocalModel,
  };
};
