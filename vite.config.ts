import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
const stub = (name: string) => fileURLToPath(new URL(`./stubs/${name}.js`, import.meta.url));
export default defineConfig({ plugins: [react(), {
    // Built app only: the dev server needs inline scripts. Nothing may connect outside the app (NFR-4).
    name: 'csp', apply: 'build', transformIndexHtml: () => [{ tag: 'meta', injectTo: 'head-prepend', attrs: {
      'http-equiv': 'Content-Security-Policy', content: [
        "default-src 'self'", "script-src 'self' 'wasm-unsafe-eval' blob:", "style-src 'self' 'unsafe-inline'",
        "img-src 'self' blob: data:", "media-src 'self' blob:", "connect-src 'self' blob: data:",
        "worker-src 'self' blob:", "object-src 'none'", "base-uri 'none'", "form-action 'none'"].join('; ') } }],
  }],
  preview: { allowedHosts: ['.devtunnels.ms'] },
  optimizeDeps: { exclude: ['onnxruntime-web'], include: ['pixi.js', '@tensorflow/tfjs-core', '@tensorflow/tfjs-backend-webgl', '@tensorflow-models/pose-detection'] },
  resolve: { alias: { '@mediapipe/pose': stub('mediapipe'), '@tensorflow/tfjs-backend-webgpu': stub('webgpu') } },
  server: { allowedHosts: ['.devtunnels.ms'] } });
