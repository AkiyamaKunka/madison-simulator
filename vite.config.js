import {defineConfig} from 'vite';
import {visitorAssets} from './scripts/visitor-packs.mjs';

export default defineConfig({
  base:'./',
  plugins:[visitorAssets()],
  build:{
    assetsInlineLimit:190000,
    cssCodeSplit:false,
    chunkSizeWarningLimit:1150,
    target:'es2022',
  }
});
