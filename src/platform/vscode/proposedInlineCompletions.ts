import { languages, type Disposable, type DocumentSelector, type InlineCompletionItemProvider } from 'vscode';

export interface InlineCompletionProviderMetadata {
	displayName?: string;
	debounceDelayMs?: number;
	groupId?: string;
	excludes?: string[];
	yieldTo?: string[];
}

interface ProposedInlineCompletionLanguages {
	registerInlineCompletionItemProvider(
		selector: DocumentSelector,
		provider: InlineCompletionItemProvider,
		metadata: InlineCompletionProviderMetadata
	): Disposable;
}

export function registerInlineCompletionProvider(
	selector: DocumentSelector,
	provider: InlineCompletionItemProvider,
	metadata: InlineCompletionProviderMetadata,
	useProposedMetadata: boolean,
	onProposedMetadataFallback?: (error: unknown) => void
): Disposable {
	if (!useProposedMetadata) {
		return languages.registerInlineCompletionItemProvider(selector, provider);
	}

	try {
		return (languages as unknown as ProposedInlineCompletionLanguages).registerInlineCompletionItemProvider(selector, provider, metadata);
	} catch (error) {
		onProposedMetadataFallback?.(error);
		return languages.registerInlineCompletionItemProvider(selector, provider);
	}
}