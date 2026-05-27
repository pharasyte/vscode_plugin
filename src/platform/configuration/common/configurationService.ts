import type { ConfigurationChangeEvent, ConfigurationScope, ConfigurationTarget, Event, WorkspaceConfiguration } from 'vscode';
import type { ConfigurationKey } from './configurationKeys';

export interface IConfigurationService {
	get<T>(key: ConfigurationKey<T>, scope?: ConfigurationScope): T;
	inspect<T>(key: ConfigurationKey<T>, scope?: ConfigurationScope): ReturnType<WorkspaceConfiguration['inspect']>;
	set<T>(key: ConfigurationKey<T>, value: T, target?: ConfigurationTarget): Thenable<void>;
	affects<T>(event: ConfigurationChangeEvent, key: ConfigurationKey<T>): boolean;
	readonly onDidChangeConfiguration: Event<ConfigurationChangeEvent>;
	dispose(): void;
}