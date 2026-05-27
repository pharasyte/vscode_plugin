import { ContributionCollection, type ContributionFactory } from '../../extension/common/contributions';
import { createTestServices } from './testServices';

describe('ContributionCollection', () => {
	it('disposes disposable contributions', () => {
		const { services } = createTestServices();
		let disposed = false;
		const factories: ContributionFactory[] = [() => ({ dispose: () => { disposed = true; } })];

		const collection = new ContributionCollection(factories, services);
		collection.dispose();

		expect(disposed).toBe(true);
	});

	it('logs factory errors and continues loading', () => {
		const { services, log } = createTestServices();
		let loaded = false;
		const factories: ContributionFactory[] = [
			() => { throw new Error('boom'); },
			() => ({ dispose: () => { loaded = true; } })
		];

		const collection = new ContributionCollection(factories, services);
		collection.dispose();

		expect(loaded).toBe(true);
		expect(log.messages.some(message => message.includes('Error while loading contribution'))).toBe(true);
	});

	it('waits for activation blockers', async () => {
		const { services } = createTestServices();
		let activationFinished = false;
		const factories: ContributionFactory[] = [() => ({
			activationBlocker: Promise.resolve().then(() => { activationFinished = true; })
		})];

		const collection = new ContributionCollection(factories, services);
		await collection.waitForActivationBlockers();

		expect(activationFinished).toBe(true);
	});
});