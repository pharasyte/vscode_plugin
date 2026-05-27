import { commands } from 'vscode';

export const ContextKeys = {
	enabled: 'liAutocomplete.enabled',
	inlineProviderRegistered: 'liAutocomplete.inlineProviderRegistered'
} as const;

export function setContextKey(key: string, value: unknown): Thenable<unknown> {
	return commands.executeCommand('setContext', key, value);
}