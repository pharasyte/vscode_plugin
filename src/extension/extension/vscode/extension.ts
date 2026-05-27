import type { ExtensionContext } from 'vscode';
import { ContributionCollection, type ContributionFactory } from '../../common/contributions';
import type { ExtensionServices } from '../../../platform/services/common/serviceCollection';

export interface ExtensionActivationConfiguration {
	context: ExtensionContext;
	registerServices: (context: ExtensionContext) => ExtensionServices;
	contributions: ContributionFactory[];
}

let activeContributionCollection: ContributionCollection | undefined;

export async function baseActivate(configuration: ExtensionActivationConfiguration) {
	const services = configuration.registerServices(configuration.context);
	services.log.info('Activating LI Autocomplete.');

	activeContributionCollection = new ContributionCollection(configuration.contributions, services);
	configuration.context.subscriptions.push(activeContributionCollection);
	await activeContributionCollection.waitForActivationBlockers();

	services.log.info('LI Autocomplete activated.');

	return {
		showOutput: () => services.log.show()
	};
}

export function baseDeactivate(): void {
	activeContributionCollection?.dispose();
	activeContributionCollection = undefined;
}