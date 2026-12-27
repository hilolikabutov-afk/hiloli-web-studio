import {mkdir, cp} from 'node:fs/promises';
import {buildServices} from './build-services.mjs';

await mkdir('dist', {recursive: true});
for (const path of ['404.html', 'robots.txt', 'style.css', 'app.js', 'home-content.mjs', 'assets', 'chat', '_routes.json']) {
  await cp(path, 'dist/' + path, {recursive: true});
}
await buildServices('dist');
