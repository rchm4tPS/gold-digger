import { defineConfig } from "vite";
import { resolve } from 'path'

export default defineConfig({
    // Tell vite where our front-end code resides
    root: 'client',
    server: {
        proxy: {
            '/api': {
                target: 'http://localhost:8000',
                changeOrigin: true
            }
        }
    },
    build: {
        outDir: "../dist",
        emptyOutDir: true,
        rollupOptions: {
            input: {
                index: resolve(__dirname, 'client/index.html'),
                history: resolve(__dirname, 'client/history.html'),
                404: resolve(__dirname, 'client/404.html'),
                // Add any other pages here
                // history: resolve(__dirname, 'client/history.html'),
            },
        },
    }
})