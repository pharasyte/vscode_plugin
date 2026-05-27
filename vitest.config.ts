import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

const rootDir = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
	test: {
		globals: true,
		include: ['src/test/**/*.test.ts']
	},
	resolve: {
		alias: {
			vscode: resolve(rootDir, 'src/test/mocks/vscode.ts')
		}
	}
});