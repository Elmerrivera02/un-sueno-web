import vinext from 'vinext';
import { defineConfig } from 'vite';

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === 'seatbelt';

const localBindingConfig = {
  main: 'vinext/server/app-router-entry',
  compatibility_flags: ['nodejs_compat'],
  d1_databases: [],
  r2_buckets: [],
};

export default defineConfig(async () => {
  // Keep Wrangler and Miniflare state project-local. These are non-secret tool
  // settings; application environment belongs in ignored `.env*` files.
  process.env.WRANGLER_WRITE_LOGS ??= 'false';
  process.env.WRANGLER_LOG_PATH ??= '.wrangler/logs';
  process.env.MINIFLARE_REGISTRY_PATH ??= '.wrangler/registry';

  const isVercelBuild = Boolean(process.env.VERCEL) || process.env.NITRO_PRESET === 'vercel';

  // Vercel needs Nitro output. Local development keeps the existing
  // Cloudflare-backed vinext environment used by the project previews.
  const deploymentPlugin = isVercelBuild
    ? (await import('nitro/vite')).nitro()
    : (await import('@cloudflare/vite-plugin')).cloudflare({
        viteEnvironment: { name: 'rsc', childEnvironments: ['ssr'] },
        config: localBindingConfig,
      });

  return {
    server: {
      // Bind beyond localhost so VS Code Port Forwarding can reach the app.
      host: '0.0.0.0',
      allowedHosts: ['.devtunnels.ms'],
      ...(isCodexSeatbeltSandbox
        ? { watch: { useFsEvents: false, usePolling: true } }
        : {}),
    },
    plugins: [
      vinext(),
      deploymentPlugin,
    ],
  };
});
