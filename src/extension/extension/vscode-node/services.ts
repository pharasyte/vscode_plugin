import type { ExtensionContext } from 'vscode';
import { ConfigurationServiceImpl } from '../../../platform/configuration/vscode/configurationServiceImpl';
import { configurationKeys } from '../../../platform/configuration/common/configurationKeys';
import { LogService } from '../../../platform/log/common/logService';
import { OutputChannelLogTarget } from '../../../platform/log/vscode/outputChannelLogTarget';
import { ExtensionCommandState, type ExtensionServices } from '../../../platform/services/common/serviceCollection';

export function registerServices(context: ExtensionContext): ExtensionServices {
	const configuration = new ConfigurationServiceImpl();
	const outputTarget = new OutputChannelLogTarget(context);
	const log = new LogService([outputTarget], configuration.get(configurationKeys.logLevel));
	const commandState = new ExtensionCommandState();

	context.subscriptions.push(configuration, outputTarget, log);
	context.subscriptions.push(configuration.onDidChangeConfiguration(event => {
		if (configuration.affects(event, configurationKeys.logLevel)) {
			log.setLevel(configuration.get(configurationKeys.logLevel));
			log.info(`Log level changed to ${configuration.get(configurationKeys.logLevel)}.`);
		}
	}));

	return {
		context,
		configuration,
		log,
		commandState
	};
}