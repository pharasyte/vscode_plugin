import { InlineCompletionTriggerKind, type CancellationToken, type InlineCompletionContext, type InlineCompletionItem, type InlineCompletionItemProvider, type Position, type ProviderResult, type TextDocument } from 'vscode';
import type { ILogger } from '../../../platform/log/common/logService';
import type { ExtensionServices } from '../../../platform/services/common/serviceCollection';

export class PlaceholderInlineCompletionProvider implements InlineCompletionItemProvider {
	private readonly logger: ILogger;

	constructor(private readonly services: ExtensionServices) {
		this.logger = services.log.createSubLogger(['Inline', 'PlaceholderProvider']);
	}

	provideInlineCompletionItems(
		document: TextDocument,
		position: Position,
		context: InlineCompletionContext,
		token: CancellationToken
	): ProviderResult<InlineCompletionItem[]> {
		const triggerName = context.triggerKind === InlineCompletionTriggerKind.Automatic ? 'automatic' : 'explicit';
		const summary = [
			`${triggerName} inline completion request`,
			`language=${document.languageId}`,
			`scheme=${document.uri.scheme}`,
			`version=${document.version}`,
			`line=${position.line + 1}`,
			`character=${position.character + 1}`,
			`cancelled=${token.isCancellationRequested}`
		].join(', ');

		this.services.commandState.setLastRequestSummary(summary);
		this.logger.debug(summary);

		return [];
	}
}