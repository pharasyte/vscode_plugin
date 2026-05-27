type Listener<T> = (event: T) => unknown;

export interface Disposable {
	dispose(): void;
}

export class EventEmitter<T> implements Disposable {
	private readonly listeners = new Set<Listener<T>>();

	readonly event = (listener: Listener<T>): Disposable => {
		this.listeners.add(listener);
		return {
			dispose: () => this.listeners.delete(listener)
		};
	};

	fire(event: T): void {
		for (const listener of this.listeners) {
			listener(event);
		}
	}

	dispose(): void {
		this.listeners.clear();
	}
}

export enum ConfigurationTarget {
	Global = 1,
	Workspace = 2,
	WorkspaceFolder = 3
}

export enum InlineCompletionTriggerKind {
	Automatic = 0,
	Explicit = 1
}

export class Position {
	constructor(public readonly line: number, public readonly character: number) { }
}

export class Range {
	constructor(
		public readonly start: Position,
		public readonly end: Position
	) { }
}

export class InlineCompletionList<T = unknown> {
	constructor(public readonly items: T[] = []) { }
}

interface ConfigurationChangeEventShape {
	affectsConfiguration(section: string): boolean;
}

const configurationValues = new Map<string, unknown>();
const configurationEmitter = new EventEmitter<ConfigurationChangeEventShape>();

function createConfigurationChangeEvent(changedKeys: readonly string[]): ConfigurationChangeEventShape {
	return {
		affectsConfiguration(section: string): boolean {
			return changedKeys.some(key => key === section || key.startsWith(`${section}.`));
		}
	};
}

function getFullConfigurationKey(section: string | undefined, key: string): string {
	return section ? `${section}.${key}` : key;
}

export const workspace = {
	getConfiguration(section?: string) {
		return {
			get<T>(key: string): T | undefined {
				return configurationValues.get(getFullConfigurationKey(section, key)) as T | undefined;
			},
			inspect<T>(key: string) {
				return {
					key: getFullConfigurationKey(section, key),
					globalValue: configurationValues.get(getFullConfigurationKey(section, key)) as T | undefined
				};
			},
			update<T>(key: string, value: T): Promise<void> {
				const fullKey = getFullConfigurationKey(section, key);
				configurationValues.set(fullKey, value);
				configurationEmitter.fire(createConfigurationChangeEvent([fullKey]));
				return Promise.resolve();
			}
		};
	},
	onDidChangeConfiguration: configurationEmitter.event,
	__setConfiguration<T>(fullKey: string, value: T): void {
		configurationValues.set(fullKey, value);
		configurationEmitter.fire(createConfigurationChangeEvent([fullKey]));
	},
	__reset(): void {
		configurationValues.clear();
	}
};

type CommandCallback = (...args: unknown[]) => unknown;

const registeredCommands = new Map<string, CommandCallback>();
const contextValues = new Map<string, unknown>();

export const commands = {
	registerCommand(command: string, callback: CommandCallback): Disposable {
		registeredCommands.set(command, callback);
		return {
			dispose: () => registeredCommands.delete(command)
		};
	},
	executeCommand(command: string, ...args: unknown[]): Thenable<unknown> {
		if (command === 'setContext') {
			contextValues.set(String(args[0]), args[1]);
			return Promise.resolve(undefined);
		}

		const callback = registeredCommands.get(command);
		return Promise.resolve(callback?.(...args));
	},
	__registeredCommands: registeredCommands,
	__contextValues: contextValues,
	__reset(): void {
		registeredCommands.clear();
		contextValues.clear();
	}
};

interface InlineCompletionRegistration {
	selector: unknown;
	provider: unknown;
	metadata: unknown;
	disposed: boolean;
}

const inlineCompletionRegistrations: InlineCompletionRegistration[] = [];

export const languages = {
	registerInlineCompletionItemProvider(selector: unknown, provider: unknown, metadata?: unknown): Disposable {
		const registration = { selector, provider, metadata, disposed: false };
		inlineCompletionRegistrations.push(registration);
		return {
			dispose: () => {
				registration.disposed = true;
				const index = inlineCompletionRegistrations.indexOf(registration);
				if (index >= 0) {
					inlineCompletionRegistrations.splice(index, 1);
				}
			}
		};
	},
	__registrations: inlineCompletionRegistrations,
	__reset(): void {
		inlineCompletionRegistrations.length = 0;
	}
};

const informationMessages: string[] = [];

export const window = {
	createOutputChannel(name: string) {
		const entries: string[] = [];
		return {
			name,
			entries,
			trace: (message: string) => entries.push(`trace:${message}`),
			debug: (message: string) => entries.push(`debug:${message}`),
			info: (message: string) => entries.push(`info:${message}`),
			warn: (message: string) => entries.push(`warn:${message}`),
			error: (message: string) => entries.push(`error:${message}`),
			appendLine: (message: string) => entries.push(message),
			show: () => undefined,
			dispose: () => undefined
		};
	},
	showInformationMessage(message: string): Thenable<undefined> {
		informationMessages.push(message);
		return Promise.resolve(undefined);
	},
	__informationMessages: informationMessages,
	__reset(): void {
		informationMessages.length = 0;
	}
};

export const env = {
	appName: 'VS Code Test'
};

export const version = '1.90.0-test';