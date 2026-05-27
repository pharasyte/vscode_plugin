import type { Disposable } from 'vscode';
import type { ExtensionServices } from '../../platform/services/common/serviceCollection';

export interface ExtensionContribution {
	id?: string;
	dispose?(): void;
	activationBlocker?: Promise<void>;
}

export type ContributionFactory = (services: ExtensionServices) => ExtensionContribution | Disposable | void;

export function asContributionFactory<T extends ExtensionContribution>(ctor: new (services: ExtensionServices) => T): ContributionFactory {
	return services => new ctor(services);
}

export class ContributionCollection implements Disposable {
	private readonly disposables: Disposable[] = [];
	private readonly activationBlockers: Promise<void>[] = [];

	constructor(factories: ContributionFactory[], private readonly services: ExtensionServices) {
		for (const factory of factories) {
			try {
				const contribution = factory(services);
				if (isDisposable(contribution)) {
					this.disposables.push(contribution);
				}

				if (hasActivationBlocker(contribution)) {
					const id = contribution.id ?? 'anonymous contribution';
					this.activationBlockers.push(contribution.activationBlocker.finally(() => {
						services.log.debug(`Activation blocker finished for ${id}.`);
					}));
				}
			} catch (error) {
				services.log.error(error, 'Error while loading contribution');
			}
		}
	}

	async waitForActivationBlockers(): Promise<void> {
		await Promise.allSettled(this.activationBlockers);
	}

	dispose(): void {
		while (this.disposables.length > 0) {
			const disposable = this.disposables.pop();
			try {
				disposable?.dispose();
			} catch (error) {
				this.services.log.error(error, 'Error while disposing contribution');
			}
		}
	}
}

function isDisposable(value: unknown): value is Disposable {
	return typeof value === 'object'
		&& value !== null
		&& 'dispose' in value
		&& typeof (value as { dispose?: unknown }).dispose === 'function';
}

function hasActivationBlocker(value: unknown): value is ExtensionContribution & { activationBlocker: Promise<void> } {
	return typeof value === 'object'
		&& value !== null
		&& 'activationBlocker' in value
		&& value.activationBlocker instanceof Promise;
}