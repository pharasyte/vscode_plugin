import { commands, env, version } from 'vscode';
import type { ExtensionContribution } from '../../common/contributions';
import type { ExtensionServices } from '../../../platform/services/common/serviceCollection';

export class LoggingCommandsContribution implements ExtensionContribution {
	private readonly disposables = [
		commands.registerCommand('liAutocomplete.showOutput', () => {
			this.services.log.show();
			this.services.log.info('Output channel opened by command.');
		}),
		commands.registerCommand('liAutocomplete.showLastRequest', () => {
			this.services.log.info(`Last request: ${this.services.commandState.lastRequestSummary}`);
			this.services.log.show();
		})
	];

	constructor(private readonly services: ExtensionServices) {
		services.log.debug(`Logging commands registered for VS Code ${version} (${env.appName}).`);
	}

	dispose(): void {
		for (const disposable of this.disposables) {
			disposable.dispose();
		}
	}
}