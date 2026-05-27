import { commands, ConfigurationTarget, window, type Disposable } from 'vscode';
import type { ExtensionContribution } from '../../common/contributions';
import { configurationKeys } from '../../../platform/configuration/common/configurationKeys';
import type { ExtensionServices } from '../../../platform/services/common/serviceCollection';
import { ContextKeys, setContextKey } from '../../context/vscode-node/contextKeys';

export class FoundationCommandsContribution implements ExtensionContribution {
	private readonly disposables: Disposable[];

	constructor(private readonly services: ExtensionServices) {
		this.disposables = [
			commands.registerCommand('liAutocomplete.toggle', async () => {
			const nextValue = !this.services.configuration.get(configurationKeys.enabled);
			await this.services.configuration.set(configurationKeys.enabled, nextValue, ConfigurationTarget.Global);
			await setContextKey(ContextKeys.enabled, nextValue);
			this.services.log.info(`LI Autocomplete ${nextValue ? 'enabled' : 'disabled'} by command.`);
			void window.showInformationMessage(`LI Autocomplete ${nextValue ? 'enabled' : 'disabled'}.`);
			}),
			commands.registerCommand('liAutocomplete.clearCaches', () => {
			const count = this.services.commandState.markCachesCleared();
			this.services.log.info(`Clear caches requested (${count}). Stage 2 has no runtime caches yet.`);
			}),
			this.services.configuration.onDidChangeConfiguration(event => {
			if (this.services.configuration.affects(event, configurationKeys.enabled)) {
				void setContextKey(ContextKeys.enabled, this.services.configuration.get(configurationKeys.enabled));
			}
			})
		];

		void setContextKey(ContextKeys.enabled, services.configuration.get(configurationKeys.enabled));
		services.log.debug('Foundation commands registered.');
	}

	dispose(): void {
		for (const disposable of this.disposables) {
			disposable.dispose();
		}
	}
}