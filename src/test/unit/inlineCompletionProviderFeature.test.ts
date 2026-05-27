import { commands, languages } from 'vscode';
import { InlineCompletionProviderFeature, createDocumentSelector } from '../../extension/completions/vscode-node/inlineCompletionProviderFeature';
import { ContextKeys } from '../../extension/context/vscode-node/contextKeys';
import { configurationKeys } from '../../platform/configuration/common/configurationKeys';
import { createTestServices } from './testServices';

interface LanguageMock {
	__registrations: unknown[];
	__reset(): void;
}

interface CommandsMock {
	__contextValues: Map<string, unknown>;
	__reset(): void;
}

describe('InlineCompletionProviderFeature', () => {
	const languageMock = languages as unknown as LanguageMock;
	const commandsMock = commands as unknown as CommandsMock;

	beforeEach(() => {
		languageMock.__reset();
		commandsMock.__reset();
	});

	it('registers a provider when enabled', () => {
		const { services } = createTestServices();
		const feature = new InlineCompletionProviderFeature(services);

		expect(languageMock.__registrations).toHaveLength(1);
		expect(commandsMock.__contextValues.get(ContextKeys.inlineProviderRegistered)).toBe(true);

		feature.dispose();
		expect(languageMock.__registrations).toHaveLength(0);
	});

	it('disposes and re-registers when enablement changes', () => {
		const { services, configuration } = createTestServices();
		const feature = new InlineCompletionProviderFeature(services);

		configuration.setValue(configurationKeys.inlineCompletionsEnabled, false);
		expect(languageMock.__registrations).toHaveLength(0);
		expect(commandsMock.__contextValues.get(ContextKeys.inlineProviderRegistered)).toBe(false);

		configuration.setValue(configurationKeys.inlineCompletionsEnabled, true);
		expect(languageMock.__registrations).toHaveLength(1);

		feature.dispose();
	});

	it('creates a broad selector by default', () => {
		expect(createDocumentSelector(['*'])).toBe('*');
		expect(createDocumentSelector([])).toBe('*');
		expect(createDocumentSelector(['typescript'])).toEqual([{ scheme: 'file', language: 'typescript' }]);
	});
});