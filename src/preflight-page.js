import { start } from './workbench.js';
import { inspectFigures } from './core/preflight.js';
import { exampleImage } from './sample-image.js';
import { renderFigureReport } from './figure-report.js';
import map from '../examples/transect-map.png';
import preview from '../public/transect-profile.webp';

start({
  process: (_slug, files, options, _locale, t) => inspectFigures(files, options, t),
  renderReport: renderFigureReport,
  exampleFiles: () => [exampleImage(map, 'transect-map.png'), exampleImage(preview, 'profile-preview.webp')],
});
