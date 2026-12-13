import fs from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');

function resolveTsTarget(candidate) {
  const attempts = [
    candidate,
    `${candidate}.ts`,
    `${candidate}.tsx`,
    path.join(candidate, 'index.ts'),
    path.join(candidate, 'index.tsx'),
  ];
  for (const file of attempts) {
    if (fs.existsSync(file) && fs.statSync(file).isFile()) {
      return pathToFileURL(file).href;
    }
  }
  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) {
      const target = path.join(ROOT, specifier.slice(2));
      const url = resolveTsTarget(target);
      if (url) return { shortCircuit: true, url };
    }
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      context.parentURL?.startsWith('file://')
    ) {
      const parentDir = path.dirname(new URL(context.parentURL).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
      const target = path.resolve(parentDir, specifier);
      const url = resolveTsTarget(target);
      if (url) return { shortCircuit: true, url };
    }
    return nextResolve(specifier, context);
  },
});
