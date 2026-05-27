export const ConfigPrefix = 'li.autocomplete';

export interface ConfigurationKey<T> {
	id: string;
	fullyQualifiedId: string;
	defaultValue: T;
}

export type LogLevelSetting = 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'off';

function defineConfigurationKey<T>(id: string, defaultValue: T): ConfigurationKey<T> {
	return {
		id,
		fullyQualifiedId: `${ConfigPrefix}.${id}`,
		defaultValue
	};
}

export const configurationKeys = {
	enabled: defineConfigurationKey('enabled', true),
	languages: defineConfigurationKey<string[]>('languages', ['*']),
	inlineCompletionsEnabled: defineConfigurationKey('inlineCompletions.enabled', true),
	nextEditSuggestionsEnabled: defineConfigurationKey('nextEditSuggestions.enabled', true),
	nextEditSuggestionsFixes: defineConfigurationKey('nextEditSuggestions.fixes', true),
	backendEndpoint: defineConfigurationKey('backend.endpoint', 'http://127.0.0.1:8080/v1'),
	backendModel: defineConfigurationKey('backend.model', ''),
	backendApiKeyEnvironmentVariable: defineConfigurationKey('backend.apiKeyEnvironmentVariable', 'LI_AUTOCOMPLETE_API_KEY'),
	debounceMs: defineConfigurationKey('debounceMs', 50),
	logLevel: defineConfigurationKey<LogLevelSetting>('logLevel', 'info'),
	useProposedInlineCompletionMetadata: defineConfigurationKey('experimental.useProposedInlineCompletionMetadata', false)
} as const;

export const allConfigurationKeys = Object.values(configurationKeys);