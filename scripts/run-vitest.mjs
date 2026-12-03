// Runs `vitest run` from a cwd with an uppercase drive letter.
// Windows: VS Code often opens the folder as "d:\...", which makes Vitest load itself twice
// ("Vitest failed to find the current suite"). On Linux/macOS this is a plain passthrough.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const require = createRequire(join(cwd, 'package.json'));
const vitestBin = join(dirname(require.resolve('vitest/package.json')), 'vitest.mjs');

const result = spawnSync(process.execPath, [vitestBin, 'run', ...process.argv.slice(2)], {
  cwd,
  stdio: 'inherit',
});
process.exit(result.status ?? 1);
