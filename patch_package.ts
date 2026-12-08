import fs from 'fs';

let content = fs.readFileSync('package.json', 'utf-8');
content = content.replace(
  '"start": "node server.js"',
  '"start": "node server.ts"'
);
fs.writeFileSync('package.json', content);
