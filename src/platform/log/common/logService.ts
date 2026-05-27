import type { Disposable } from 'vscode';
import type { LogLevelSetting } from '../../configuration/common/configurationKeys';

type EmittedLogLevel = Exclude<LogLevelSetting, 'off'>;

export interface ILogTarget {
	logIt(level: EmittedLogLevel, message: string): void;
	show?(preserveFocus?: boolean): void;
	dispose?(): void;
}

export interface ILogger {
	trace(message: string): void;
	debug(message: string): void;
	info(message: string): void;
	warn(message: string): void;
	error(error: unknown, message?: string): void;
	show(preserveFocus?: boolean): void;
	createSubLogger(topic: string | readonly string[]): ILogger;
}

export interface ILogService extends ILogger, Disposable {
	setLevel(level: LogLevelSetting): void;
}

const logLevelRank: Record<LogLevelSetting, number> = {
	trace: 0,
	debug: 1,
	info: 2,
	warn: 3,
	error: 4,
	off: 5
};

interface LogLevelRef {
	current: LogLevelSetting;
}

class Logger implements ILogger {
	constructor(
		protected readonly targets: ILogTarget[],
		protected readonly minLevelRef: LogLevelRef,
		private readonly topics: string[]
	) { }

	trace(message: string): void {
		this.log('trace', message);
	}

	debug(message: string): void {
		this.log('debug', message);
	}

	info(message: string): void {
		this.log('info', message);
	}

	warn(message: string): void {
		this.log('warn', message);
	}

	error(error: unknown, message?: string): void {
		const errorMessage = error instanceof Error ? error.message : String(error);
		this.log('error', message ? `${message}: ${errorMessage}` : errorMessage);
	}

	show(preserveFocus?: boolean): void {
		for (const target of this.targets) {
			target.show?.(preserveFocus);
		}
	}

	createSubLogger(topic: string | readonly string[]): ILogger {
		const nextTopics = Array.isArray(topic) ? topic : [topic];
		return new Logger(this.targets, this.minLevelRef, [...this.topics, ...nextTopics]);
	}

	private log(level: EmittedLogLevel, message: string): void {
		if (!shouldLog(level, this.minLevelRef.current)) {
			return;
		}

		const topicPrefix = this.topics.map(topic => `[${topic}]`).join('');
		const formattedMessage = `${new Date().toISOString()} ${topicPrefix}${topicPrefix ? ' ' : ''}${message}`;
		for (const target of this.targets) {
			target.logIt(level, formattedMessage);
		}
	}
}

export class LogService extends Logger implements ILogService {
	constructor(targets: ILogTarget[], minLevel: LogLevelSetting) {
		super(targets, { current: normalizeLogLevel(minLevel) }, []);
	}

	setLevel(level: LogLevelSetting): void {
		this.minLevelRef.current = normalizeLogLevel(level);
	}

	dispose(): void {
		for (const target of this.targets) {
			target.dispose?.();
		}
	}
}

function shouldLog(level: EmittedLogLevel, minLevel: LogLevelSetting): boolean {
	return logLevelRank[level] >= logLevelRank[minLevel];
}

function normalizeLogLevel(level: LogLevelSetting): LogLevelSetting {
	return level in logLevelRank ? level : 'info';
}