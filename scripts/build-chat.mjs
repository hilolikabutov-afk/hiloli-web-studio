import {mkdir, cp} from 'node:fs/promises';

await mkdir('dist', {recursive: true});
for (const path of ['index.html', 'style.css', 'app.js', 'assets', 'chat', '_routes.json']) {
  await cp(path, 'dist/' + path, {recursive: true});
}
