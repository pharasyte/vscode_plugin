import { FoundationCommandsContribution } from '../../commands/vscode-node/foundationCommands';
import { asContributionFactory, type ContributionFactory } from '../../common/contributions';
import { InlineCompletionProviderFeature } from '../../completions/vscode-node/inlineCompletionProviderFeature';
import { LoggingCommandsContribution } from '../../log/vscode-node/loggingCommands';

export const vscodeNodeContributions: ContributionFactory[] = [
	asContributionFactory(LoggingCommandsContribution),
	asContributionFactory(FoundationCommandsContribution),
	asContributionFactory(InlineCompletionProviderFeature)
];