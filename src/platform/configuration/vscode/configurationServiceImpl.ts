import { ConfigurationTarget, EventEmitter, workspace, type ConfigurationChangeEvent, type ConfigurationScope, type Disposable } from 'vscode';
import { ConfigPrefix, type ConfigurationKey } from '../common/configurationKeys';
import type { IConfigurationService } from '../common/configurationService';

export class ConfigurationServiceImpl implements IConfigurationService {
	private readonly onDidChangeConfigurationEmitter = new EventEmitter<ConfigurationChangeEvent>();
	private readonly disposables: Disposable[] = [];

	readonly onDidChangeConfiguration = this.onDidChangeConfigurationEmitter.event;

	constructor() {
		this.disposables.push(workspace.onDidChangeConfiguration(event => {
			if (event.affectsConfiguration(ConfigPrefix)) {
				this.onDidChangeConfigurationEmitter.fire(event);
			}
		}));
	}

	get<T>(key: ConfigurationKey<T>, scope?: ConfigurationScope): T {
		const configuredValue = workspace.getConfiguration(ConfigPrefix, scope).get<T>(key.id);
		return configuredValue === undefined ? key.defaultValue : configuredValue;
	}

	inspect<T>(key: ConfigurationKey<T>, scope?: ConfigurationScope): ReturnType<ReturnType<typeof workspace.getConfiguration>['inspect']> {
		return workspace.getConfiguration(ConfigPrefix, scope).inspect<T>(key.id);
	}

	set<T>(key: ConfigurationKey<T>, value: T, target: ConfigurationTarget = ConfigurationTarget.Global): Thenable<void> {
		return workspace.getConfiguration(ConfigPrefix).update(key.id, value, target);
	}

	affects<T>(event: ConfigurationChangeEvent, key: ConfigurationKey<T>): boolean {
		return event.affectsConfiguration(key.fullyQualifiedId) || event.affectsConfiguration(ConfigPrefix);
	}

	dispose(): void {
		while (this.disposables.length > 0) {
			this.disposables.pop()?.dispose();
		}
		this.onDidChangeConfigurationEmitter.dispose();
	}
}