import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const snapApiSource = path.resolve(
  __dirname,
  'node_modules/@snap/web-lens-api/dist/snap-api.js'
);

/**
 * Serves snap-api.js during dev and copies it verbatim into dist/ on build,
 * keeping it unbundled as required by Snapchat Web Lens validation.
 */
function snapWebLensApiPlugin() {
  return {
    name: 'snap-web-lens-api-copy',
    configureServer(server) {
      server.middlewares.use('/snap-api.js', (_req, res, next) => {
        if (!fs.existsSync(snapApiSource)) {
          next();
          return;
        }
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        fs.createReadStream(snapApiSource).pipe(res);
      });
    },
    closeBundle() {
      const outFile = path.resolve(__dirname, 'dist/snap-api.js');
      if (fs.existsSync(snapApiSource) && fs.existsSync(path.dirname(outFile))) {
        fs.copyFileSync(snapApiSource, outFile);
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [snapWebLensApiPlugin()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
  },
});
