import type { ExtensionContext } from 'vscode';
import { baseActivate, baseDeactivate } from '../vscode/extension';
import { vscodeNodeContributions } from './contributions';
import { registerServices } from './services';

export function activate(context: ExtensionContext) {
	return baseActivate({
		context,
		registerServices,
		contributions: vscodeNodeContributions
	});
}

export function deactivate(): void {
	baseDeactivate();
}