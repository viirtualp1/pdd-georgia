import topics from './app/assets/content/topics.json';

const baseURL = process.env.NUXT_APP_BASE_URL ?? '/';
const asset = (path: string) => `${baseURL}${path}`;

// Every page gets its own file, so a direct link works on any static hosting.
const routes = [
  '/', '/tickets', '/signs', '/exam', '/exam/run', '/exam/result', '/run', '/about',
  '/trainers/junction', '/trainers/officer', '/trainers/braking',
  ...topics.map(topic => `/topics/${topic.id}`)
];

const LIGHT_BACKGROUND = '#ffffff';
const DARK_BACKGROUND = '#0a0a0a';

export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/ui', '@pinia/nuxt', '@vueuse/nuxt', '@vite-pwa/nuxt'],
  ssr: false,

  app: {
    baseURL,
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'ПДД Грузии',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'description', content: 'Уроки, официальные билеты категории B и пробный экзамен по правилам Грузии.' },
        // A personal app: it needs a public address to be installed, not visitors from search.
        { name: 'robots', content: 'noindex' },
        { name: 'theme-color', content: LIGHT_BACKGROUND, media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: DARK_BACKGROUND, media: '(prefers-color-scheme: dark)' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
        { name: 'apple-mobile-web-app-title', content: 'ПДД' }
      ],
      link: [
        { rel: 'manifest', href: asset('manifest.webmanifest') },
        { rel: 'icon', href: asset('icon.svg'), type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: asset('apple-touch-icon-180x180.png') }
      ]
    }
  },
  css: ['~/assets/css/main.css'],

  // The app must open without a network, so fonts come from npm and icons from the bundle.
  ui: {
    fonts: false,
    eslint: { rules: { 'no-palette-colors': 'error', 'no-conflicting-classes': 'error' } }
  },

  experimental: { viewTransition: true },
  compatibilityDate: '2026-12-01',

  nitro: {
    prerender: { routes, crawlLinks: false }
  },

  typescript: { strict: true },

  eslint: {
    config: {
      stylistic: { semi: true, quotes: 'single', indent: 2, commaDangle: 'never', braceStyle: '1tbs' }
    }
  },
  icon: {
    provider: 'none',
    clientBundle: { scan: true, icons: ['ph:x', 'ph:check', 'ph:caret-right'] }
  },

  pwa: {
    registerType: 'prompt',
    client: { installPrompt: true },
    manifest: {
      id: baseURL,
      name: 'ПДД Грузии',
      short_name: 'ПДД',
      description: 'Уроки, официальные билеты категории B и пробный экзамен.',
      lang: 'ru',
      start_url: baseURL,
      scope: baseURL,
      display: 'standalone',
      orientation: 'portrait',
      background_color: LIGHT_BACKGROUND,
      theme_color: LIGHT_BACKGROUND,
      categories: ['education'],
      icons: [
        { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
      ]
    },
    generateSW: {
      globPatterns: ['index.html', '**/*.{js,css,json,svg,png,woff2}'],
      navigateFallback: baseURL,
      cleanupOutdatedCaches: true,
      runtimeCaching: [
        {
          urlPattern: ({ url }) => url.pathname.includes('/photos/'),
          handler: 'CacheFirst',
          options: { cacheName: 'photos', cacheableResponse: { statuses: [200] } }
        }
      ]
    }
  }
});
