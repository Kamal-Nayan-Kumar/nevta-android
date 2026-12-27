const fs = require('node:fs');
const esbuild = require('esbuild');
const read = path => fs.readFileSync(path, 'utf8');

const result = esbuild.buildSync({
  stdin: {
    contents: ['data.js', 'search.js', 'app.jsx'].map(read).join('\n;\n'),
    resolveDir: process.cwd(),
    loader: 'jsx',
  },
  bundle: true,
  write: false,
  minify: true,
  define: { 'process.env.NODE_ENV': '"production"' },
  target: 'chrome90',
  charset: 'utf8',
});
const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
fs.writeFileSync('Neota.html', `<!doctype html>
<html lang="hi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#1b1a2b">
<title>नेवता • परिवार की बही</title>
<style>${read('style.css')}</style>
</head>
<body><div id="app"></div><script>${js}</script></body>
</html>`);
