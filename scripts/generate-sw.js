const { generateSW } = require('workbox-build');

generateSW({
  globDirectory: 'out',
  globPatterns: [
    '**/*.{html,json,js,css,woff2}'
  ],
  swDest: 'public/sw.js',
  clientsClaim: true,
  skipWaiting: true,
  runtimeCaching: [
    {
      urlPattern: /\.(?:png|jpg|jpeg|svg|webp)$/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'images',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30 Days
        },
      },
    },
    {
      urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'google-fonts',
        expiration: {
          maxEntries: 10,
          maxAgeSeconds: 365 * 24 * 60 * 60, // 1 year
        },
      },
    }
  ]
}).then(({ count, size, warnings }) => {
  if (warnings.length > 0) {
    console.warn('Warnings encountered while generating service worker:', warnings);
  }
  console.log(`Generated service worker, which will precache ${count} files, totaling ${size} bytes.`);
}).catch((err) => {
  console.error('Service worker generation failed:', err);
});
