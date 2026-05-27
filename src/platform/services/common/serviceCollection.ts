import type { ExtensionContext } from 'vscode';
import type { IConfigurationService } from '../../configuration/common/configurationService';
import type { ILogService } from '../../log/common/logService';

export interface ExtensionServices {
	context: ExtensionContext;
	configuration: IConfigurationService;
	log: ILogService;
	commandState: ExtensionCommandState;
}

export class ExtensionCommandState {
	private _lastRequestSummary = 'No inline completion requests have been observed yet.';
	private _cacheClearCount = 0;

	get lastRequestSummary(): string {
		return this._lastRequestSummary;
	}

	get cacheClearCount(): number {
		return this._cacheClearCount;
	}

	setLastRequestSummary(summary: string): void {
		this._lastRequestSummary = summary;
	}

	markCachesCleared(): number {
		this._cacheClearCount += 1;
		return this._cacheClearCount;
	}
}