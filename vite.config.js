import { defineConfig } from 'vite';
import { nodePolyfills } from 'vite-plugin-node-polyfills';

export default defineConfig({
    plugins: [
        nodePolyfills()
    ],
    define: {
        'globalThis.Buffer': 'undefined',
    },
    build: {
        rollupOptions: {
            input: {
                main: 'index.html',
                contribute: 'index.html',
            },
        },
    },
});