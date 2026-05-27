import { window, type ExtensionContext, type LogOutputChannel } from 'vscode';
import type { ILogTarget } from '../common/logService';

export const OutputChannelName = 'LI Autocomplete';

export class OutputChannelLogTarget implements ILogTarget {
	private readonly outputChannel: LogOutputChannel;

	constructor(extensionContext: ExtensionContext) {
		this.outputChannel = window.createOutputChannel(OutputChannelName, { log: true });
		extensionContext.subscriptions.push(this.outputChannel);
	}

	logIt(level: 'trace' | 'debug' | 'info' | 'warn' | 'error', message: string): void {
		try {
			this.outputChannel[level](message);
		} catch {
			// VS Code can close output channels during extension host shutdown.
		}
	}

	show(preserveFocus?: boolean): void {
		this.outputChannel.show(preserveFocus);
	}

	dispose(): void {
		this.outputChannel.dispose();
	}
}