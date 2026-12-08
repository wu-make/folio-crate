import { start } from './workbench.js';
import { runMedia, mediaExample } from './media.js';
start({
  process: (slug, files, opt, _locale, t) => runMedia(slug, files, opt, t),
  exampleFiles: mediaExample,
});
