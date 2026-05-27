import * as esbuild from 'esbuild';

const isWatch = process.argv.includes('--watch');
const isDev = process.argv.includes('--dev');

const context = await esbuild.context({
	entryPoints: ['src/extension/extension/vscode-node/extension.ts'],
	bundle: true,
	platform: 'node',
	format: 'cjs',
	target: 'es2022',
	external: ['vscode'],
	outfile: 'dist/extension.js',
	sourcemap: isDev,
	sourcesContent: isDev,
	minify: !isDev,
	logLevel: 'info'
});

if (isWatch) {
	await context.watch();
	console.log('Watching LI Autocomplete extension build...');
} else {
	await context.rebuild();
	await context.dispose();
}