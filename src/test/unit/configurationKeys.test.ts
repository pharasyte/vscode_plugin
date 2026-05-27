import packageJson from '../../../package.json';
import { allConfigurationKeys } from '../../platform/configuration/common/configurationKeys';

describe('configuration keys', () => {
	it('are all declared in package.json', () => {
		const properties = packageJson.contributes.configuration.properties as Record<string, unknown>;

		for (const key of allConfigurationKeys) {
			expect(properties).toHaveProperty(key.fullyQualifiedId);
		}
	});

	it('keeps the default manifest on stable APIs', () => {
		expect(packageJson).not.toHaveProperty('enabledApiProposals');
	});
});