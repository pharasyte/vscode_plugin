import type { ConfigurationChangeEvent, Disposable, DocumentSelector } from 'vscode';
import type { ExtensionContribution } from '../../common/contributions';
import { configurationKeys } from '../../../platform/configuration/common/configurationKeys';
import type { ILogger } from '../../../platform/log/common/logService';
import type { ExtensionServices } from '../../../platform/services/common/serviceCollection';
import { registerInlineCompletionProvider } from '../../../platform/vscode/proposedInlineCompletions';
import { ContextKeys, setContextKey } from '../../context/vscode-node/contextKeys';
import { PlaceholderInlineCompletionProvider } from './placeholderInlineCompletionProvider';

export class InlineCompletionProviderFeature implements ExtensionContribution {
	id = 'liAutocomplete.inlineCompletionProviderFeature';

	private providerRegistration: Disposable | undefined;
	private readonly disposables: Disposable[] = [];
	private readonly logger: ILogger;

	constructor(private readonly services: ExtensionServices) {
		this.logger = services.log.createSubLogger(['Inline', 'Registration']);

		this.disposables.push(services.configuration.onDidChangeConfiguration(event => {
			if (this.shouldRefreshForConfigurationEvent(event)) {
				this.refreshRegistration();
			}
		}));

		this.refreshRegistration();
	}

	dispose(): void {
		this.disposeProviderRegistration();
		for (const disposable of this.disposables) {
			disposable.dispose();
		}
	}

	private refreshRegistration(): void {
		this.disposeProviderRegistration();

		if (!this.services.configuration.get(configurationKeys.enabled) || !this.services.configuration.get(configurationKeys.inlineCompletionsEnabled)) {
			void setContextKey(ContextKeys.inlineProviderRegistered, false);
			this.logger.info('Inline completion provider is disabled.');
			return;
		}

		const selector = createDocumentSelector(this.services.configuration.get(configurationKeys.languages));
		const provider = new PlaceholderInlineCompletionProvider(this.services);
		const useProposedMetadata = this.services.configuration.get(configurationKeys.useProposedInlineCompletionMetadata);

		this.providerRegistration = registerInlineCompletionProvider(
			selector,
			provider,
			{
				displayName: 'LI Autocomplete',
				debounceDelayMs: this.services.configuration.get(configurationKeys.debounceMs),
				groupId: 'li-autocomplete',
				excludes: []
			},
			useProposedMetadata,
			error => this.logger.warn(`Proposed inline completion metadata was unavailable; registered with the stable API instead. ${error instanceof Error ? error.message : String(error)}`)
		);

		void setContextKey(ContextKeys.inlineProviderRegistered, true);
		this.logger.info(`Inline completion provider registered for selector ${JSON.stringify(selector)}.`);
	}

	private disposeProviderRegistration(): void {
		if (!this.providerRegistration) {
			return;
		}

		this.providerRegistration.dispose();
		this.providerRegistration = undefined;
		void setContextKey(ContextKeys.inlineProviderRegistered, false);
		this.logger.debug('Inline completion provider disposed.');
	}

	private shouldRefreshForConfigurationEvent(event: ConfigurationChangeEvent): boolean {
		return this.services.configuration.affects(event, configurationKeys.enabled)
			|| this.services.configuration.affects(event, configurationKeys.inlineCompletionsEnabled)
			|| this.services.configuration.affects(event, configurationKeys.languages)
			|| this.services.configuration.affects(event, configurationKeys.debounceMs)
			|| this.services.configuration.affects(event, configurationKeys.useProposedInlineCompletionMetadata);
	}
}

export function createDocumentSelector(languageIds: readonly string[]): DocumentSelector {
	if (languageIds.length === 0 || languageIds.includes('*')) {
		return '*';
	}

	return languageIds.map(language => ({ scheme: 'file', language }));
}