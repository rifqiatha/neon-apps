import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  baseUrl: '@ops_freellmapi_base_url',
  apiKey: '@ops_freellmapi_api_key',
  model: '@ops_freellmapi_model',
};

export const DEFAULT_FREELMAPI_CONFIG = {
  baseUrl: 'http://10.0.2.2:3000/v1',
  apiKey: '',
  model: 'auto',
};

export type FreeLlmConfig = {
  baseUrl: string;
  apiKey: string;
  model: string;
};

export type ChatMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

export async function getFreeLlmConfig(): Promise<FreeLlmConfig> {
  try {
    const [baseUrl, apiKey, model] = await Promise.all([
      AsyncStorage.getItem(STORAGE_KEYS.baseUrl),
      AsyncStorage.getItem(STORAGE_KEYS.apiKey),
      AsyncStorage.getItem(STORAGE_KEYS.model),
    ]);
    return {
      baseUrl: baseUrl?.trim() || DEFAULT_FREELMAPI_CONFIG.baseUrl,
      apiKey: apiKey?.trim() || DEFAULT_FREELMAPI_CONFIG.apiKey,
      model: model?.trim() || DEFAULT_FREELMAPI_CONFIG.model,
    };
  } catch {
    return DEFAULT_FREELMAPI_CONFIG;
  }
}

export async function saveFreeLlmConfig(config: Partial<FreeLlmConfig>): Promise<void> {
  const tasks: Promise<void>[] = [];
  if (config.baseUrl !== undefined) {
    tasks.push(AsyncStorage.setItem(STORAGE_KEYS.baseUrl, config.baseUrl.trim()));
  }
  if (config.apiKey !== undefined) {
    tasks.push(AsyncStorage.setItem(STORAGE_KEYS.apiKey, config.apiKey.trim()));
  }
  if (config.model !== undefined) {
    tasks.push(AsyncStorage.setItem(STORAGE_KEYS.model, config.model.trim()));
  }
  await Promise.all(tasks);
}

export async function fetchFreeLlmModels(config?: FreeLlmConfig): Promise<string[]> {
  const cfg = config ?? (await getFreeLlmConfig());
  const url = `${cfg.baseUrl.replace(/\/+$/, '')}/models`;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`;

  const response = await fetch(url, { method: 'GET', headers });
  if (!response.ok) {
    throw new Error(`FreeLLMAPI HTTP ${response.status}`);
  }
  const json = (await response.json()) as { data?: Array<{ id?: string }> };
  return (json.data ?? []).map((m) => m.id).filter((id): id is string => Boolean(id));
}

export async function askFreeLlm(
  messages: ChatMessage[],
  config?: FreeLlmConfig,
): Promise<string> {
  const cfg = config ?? (await getFreeLlmConfig());
  const url = `${cfg.baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: cfg.model || 'auto',
      messages,
      temperature: 0.4,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`FreeLLMAPI HTTP ${response.status}${errText ? `: ${errText}` : ''}`);
  }

  const json = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const reply = json.choices?.[0]?.message?.content?.trim();
  if (!reply) throw new Error('FreeLLMAPI mengembalikan respons kosong.');
  return reply;
}
