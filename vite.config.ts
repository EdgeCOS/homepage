import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    proxy: {
      '^/api/v2/ListPlans$': {
        target: 'https://user.edgecos.com',
        changeOrigin: true,
        configure(proxy) {
          proxy.on('proxyReq', request => {
            request.removeHeader('Origin');
            request.removeHeader('Cookie');
            request.removeHeader('Authorization');
          });
        },
      },
    },
  },
  build: {
    assetsInlineLimit: 0,
  },
});
