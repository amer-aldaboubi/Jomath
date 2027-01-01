// يبني move/ من هذا المجلد. التشغيل: npm i ثم npm run build
import { build } from 'esbuild'; import path from 'node:path';
const d = import.meta.dirname, out = path.join(d, '../../move');
await build({ entryPoints: [path.join(d, 'main.jsx')], outfile: undefined, outdir: out, entryNames: 'move', chunkNames: 'move-[name]-[hash]', bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2020', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, alias: { katex: path.join(d, 'nokatex.js') }, legalComments: 'linked', logLevel: 'info' });
await build({ entryPoints: [path.join(d, 'ans.js')], outfile: path.join(out, 'ans.js'), bundle: true, format: 'esm', minify: true, target: 'es2020', charset: 'utf8', logLevel: 'info' });
