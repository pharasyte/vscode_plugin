import { EventEmitter, type ConfigurationChangeEvent, type ExtensionContext } from 'vscode';
import { ConfigPrefix, type ConfigurationKey, type LogLevelSetting } from '../../platform/configuration/common/configurationKeys';
import type { IConfigurationService } from '../../platform/configuration/common/configurationService';
import type { ILogService, ILogger } from '../../platform/log/common/logService';
import { ExtensionCommandState, type ExtensionServices } from '../../platform/services/common/serviceCollection';

export class TestConfigurationService implements IConfigurationService {
	private readonly values = new Map<string, unknown>();
	private readonly emitter = new EventEmitter<ConfigurationChangeEvent>();

	readonly onDidChangeConfiguration = this.emitter.event;

	get<T>(key: ConfigurationKey<T>): T {
		return this.values.has(key.id) ? this.values.get(key.id) as T : key.defaultValue;
	}

	inspect<T>(key: ConfigurationKey<T>) {
		return {
			key: key.fullyQualifiedId,
			globalValue: this.values.get(key.id) as T | undefined
		};
	}

	set<T>(key: ConfigurationKey<T>, value: T): Thenable<void> {
		this.setValue(key, value);
		return Promise.resolve();
	}

	affects<T>(event: ConfigurationChangeEvent, key: ConfigurationKey<T>): boolean {
		return event.affectsConfiguration(key.fullyQualifiedId) || event.affectsConfiguration(ConfigPrefix);
	}

	setValue<T>(key: ConfigurationKey<T>, value: T): void {
		this.values.set(key.id, value);
		this.emitter.fire({
			affectsConfiguration: (section: string) => section === ConfigPrefix || section === key.fullyQualifiedId
		} as ConfigurationChangeEvent);
	}

	dispose(): void {
		this.emitter.dispose();
	}
}

export class TestLogService implements ILogService {
	readonly messages: string[] = [];
	private level: LogLevelSetting = 'trace';

	setLevel(level: LogLevelSetting): void {
		this.level = level;
		this.messages.push(`level:${level}`);
	}

	trace(message: string): void {
		this.messages.push(`trace:${message}`);
	}

	debug(message: string): void {
		this.messages.push(`debug:${message}`);
	}

	info(message: string): void {
		this.messages.push(`info:${message}`);
	}

	warn(message: string): void {
		this.messages.push(`warn:${message}`);
	}

	error(error: unknown, message?: string): void {
		this.messages.push(`error:${message ?? ''}:${String(error)}`);
	}

	show(): void {
		this.messages.push('show');
	}

	createSubLogger(topic: string | readonly string[]): ILogger {
		const prefix = typeof topic === 'string' ? topic : topic.join('/');
		return {
			trace: message => this.trace(`${prefix}:${message}`),
			debug: message => this.debug(`${prefix}:${message}`),
			info: message => this.info(`${prefix}:${message}`),
			warn: message => this.warn(`${prefix}:${message}`),
			error: (error: unknown, message?: string) => this.error(error, message ? `${prefix}:${message}` : prefix),
			show: () => this.show(),
			createSubLogger: childTopic => this.createSubLogger([prefix, ...(Array.isArray(childTopic) ? childTopic : [childTopic])])
		};
	}

	dispose(): void {
		this.messages.push(`dispose:${this.level}`);
	}
}

export function createTestServices(): { services: ExtensionServices; configuration: TestConfigurationService; log: TestLogService } {
	const configuration = new TestConfigurationService();
	const log = new TestLogService();
	const services: ExtensionServices = {
		context: { subscriptions: [] } as unknown as ExtensionContext,
		configuration,
		log,
		commandState: new ExtensionCommandState()
	};

	return { services, configuration, log };
}