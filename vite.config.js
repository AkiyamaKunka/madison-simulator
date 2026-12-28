import {defineConfig} from 'vite';

export default defineConfig({
  base:'./',
  build:{
    assetsInlineLimit:190000,
    cssCodeSplit:false,
    chunkSizeWarningLimit:1150,
    target:'es2022',
  }
});
