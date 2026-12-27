import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

// Turns on the privacy check that git runs before each commit.
try {
  execFileSync('git', ['config', 'core.hooksPath', '.githooks'], { stdio: 'ignore' });
  fs.chmodSync('.githooks/pre-commit', 0o755);
} catch {
  console.warn('The pre-commit privacy check is off. Run "npm run check" before you commit.');
}
