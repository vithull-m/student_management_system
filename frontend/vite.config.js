import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const proxyTarget =
    env.VITE_PROXY_TARGET || 'https://student-management-system-backend-rasq.onrender.com';

  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
          secure: true,
          configure(proxy) {
            proxy.on('proxyRes', (proxyRes) => {
              const setCookieHeader = proxyRes.headers['set-cookie'];
              if (!setCookieHeader) {
                return;
              }
              // Local Vite dev runs over HTTP, so adapt HTTPS-only cookie flags for localhost
              proxyRes.headers['set-cookie'] = setCookieHeader.map((cookie) =>
                cookie
                  .replace(/;\s*Secure/gi, '')
                  .replace(/;\s*SameSite=None/gi, '; SameSite=Lax')
              );
            });
          },
        },
      },
    },
  };
});
