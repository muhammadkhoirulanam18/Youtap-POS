const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.resolve(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory() && !file.includes('node_modules') && !file.includes('.git') && !file.includes('_legacy_site')) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.astro')) {
      results.push(file);
    }
  });
  return results;
}

const files = walk('d:/Workspace/Web/Youtap/New folder/pos-youtap-id/src');
files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let replaced = content.replace(/href=["']\/?(?:\.\.\/)*harga-drop\.html["']/g, 'href="/harga"');
  if (replaced !== content) {
    fs.writeFileSync(file, replaced, 'utf8');
    console.log('Fixed links in: ' + file);
  }
});
