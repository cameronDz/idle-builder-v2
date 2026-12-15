// Node module hooks so scripts can import src/ TypeScript directly with
// Node 24's built-in type stripping (no tsx/ts-node dependency):
//  - resolve extensionless relative imports to `.ts` (Vite allows them, Node doesn't)
//  - load asset imports (.svg/.png/.css) as an empty default export
import { registerHooks } from 'node:module';

const ASSET_RE = /\.(svg|png|jpe?g|gif|webp|css)$/;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (ASSET_RE.test(specifier)) {
      return { url: new URL(specifier, context.parentURL).href, shortCircuit: true };
    }
    try {
      return nextResolve(specifier, context);
    } catch (err) {
      if (specifier.startsWith('.') && !/\.[cm]?[jt]sx?$/.test(specifier)) {
        return nextResolve(`${specifier}.ts`, context);
      }
      throw err;
    }
  },
  load(url, context, nextLoad) {
    if (ASSET_RE.test(url)) {
      return { format: 'module', source: 'export default "";', shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});
