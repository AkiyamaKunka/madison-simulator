import {defineConfig} from 'vite';
import {visitorAssets} from './scripts/visitor-packs.mjs';

export default defineConfig({
  base:'./',
  plugins:[visitorAssets()],
  build:{
    // A shared interior module is folded into the file:// build after
    // bundling. Let native import() resolve it without separate link
    // preloads that would still point at the hosted output directory.
    modulePreload:false,
    assetsInlineLimit:190000,
    cssCodeSplit:false,
    chunkSizeWarningLimit:1150,
    target:'es2022',
  }
});
