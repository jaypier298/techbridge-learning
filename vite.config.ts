import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

// Plugin to resolve figma:asset/ imports
function figmaAssetPlugin() {
  return {
    name: 'figma-asset',
    resolveId(source: string) {
      if (source.startsWith('figma:asset/')) {
        const assetName = source.replace('figma:asset/', '')
        return path.resolve(__dirname, './src/assets', assetName)
      }
      return null
    }
  }
}

export default defineConfig({
  plugins: [
    figmaAssetPlugin(),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  assetsInclude: ['**/*.svg', '**/*.csv'],
})
