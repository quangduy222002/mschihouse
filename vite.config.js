import {defineConfig} from 'vite';

// base './' keeps asset URLs relative, so the build works under the GitHub Pages project path (/mschihouse/)
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    // three.js in its own chunk: it changes rarely, so browsers keep it cached across model updates
    rollupOptions: {output: {manualChunks: {three: ['three']}}},
  },
});
