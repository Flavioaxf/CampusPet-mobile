import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: {
        enabled: true // Permite testar o PWA mesmo rodando no localhost (npm run dev)
      },
      manifest: {
        name: 'CampusPet Voluntário',
        short_name: 'CampusPet',
        description: 'Aplicativo de campo para voluntários e cuidadores do CampusPet.',
        theme_color: '#020617', // A cor de fundo principal do nosso app
        background_color: '#020617',
        display: 'standalone', // Faz com que abra em tela cheia, sem a barra do navegador
        orientation: 'portrait', // Trava em pé no celular
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ]
})