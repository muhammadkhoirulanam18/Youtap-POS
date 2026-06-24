const fs = require('fs');

const html = fs.readFileSync('_legacy_site/hubungi-kami.html', 'utf8');

// Extract Navbar
const navMatch = html.match(/<div data-collapse="medium"[^>]*class="new-navbar w-nav">([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/); // It's complicated to regex match nested divs perfectly. 

// Actually, I can use a simple regex since I know the exact boundaries.
const navRegex = /(<div data-collapse="medium"[\s\S]*?class="new-navbar w-nav">[\s\S]*?<!-- End Navbar? no, just match until section -->)\s*<section/i;
let navHtml = '';
if (navRegex.test(html)) {
  const match = html.match(/(<div data-collapse="medium"[\s\S]*?class="new-navbar w-nav">[\s\S]*?<div class="spark-line-28 spark-simple-line"><\/div>\s*<\/div>\s*<\/div>\s*<\/div>)/);
  if (match) navHtml = match[1];
}

const footerRegex = /(<section class="footer-dark">[\s\S]*?<\/section>)/;
let footerHtml = '';
const footerMatch = html.match(footerRegex);
if (footerMatch) footerHtml = footerMatch[1];

const waRegex = /(<div class="div-block-1355">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>)/;
let waHtml = '';
const waMatch = html.match(waRegex);
if (waMatch) waHtml = waMatch[1];

// Fix paths in components
function fixPaths(str) {
  return str.replace(/(href|src)="((?!http|#|\/)[^"]+)"/g, '$1="/$2"');
}

fs.writeFileSync('src/components/Navbar.astro', '---\n---\n' + fixPaths(navHtml));
fs.writeFileSync('src/components/Footer.astro', '---\n---\n' + fixPaths(footerHtml));
fs.writeFileSync('src/components/WhatsAppWidget.astro', '---\n---\n' + fixPaths(waHtml));

console.log('Components extracted.');
