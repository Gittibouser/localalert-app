import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  root: '.', 
  
  plugins: [
    // --- PWA Configuration ---
    VitePWA({
      // Manifest: Defines the app's appearance
      manifest: {
        name: 'LocalAlert',
        short_name: 'LocalAlert',
        description: 'Your Hyperlocal Community and Business Network',
        theme_color: '#2563eb', // Primary color
        background_color: '#ffffff', // App background
        display: 'standalone', // Makes it behave like a native app
        scope: '/', // Scope for Service Worker
        start_url: '/',
        icons: [
          {
            src: 'logo.png', // Assuming you named your logo 'logo.png'
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'logo.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      // Service Worker Setup:
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest}'],
        // Add a simple runtime caching rule
        runtimeCaching: [
             {
                urlPattern: ({ url }) => url.origin.includes('googleapis.com'),
                handler: 'StaleWhileRevalidate',
                options: { cacheName: 'google-cache' },
             }
        ],
      },
      outDir: 'dist', 
    }),
  ],
  
  build: {
    outDir: 'dist',
  },
});