const fs = require('fs');

const layoutTop = `---
import MainLayout from '../layouts/MainLayout.astro';
---

<MainLayout title="Youtap POS" description="Aplikasi kasir pintar terbaik berbasis online dengan fitur terlengkap untuk semua jenis usaha.">
`;
const layoutBottom = `\n</MainLayout>`;

function fixPaths(str) {
  let s = str.replace(/(href|src)="((?!http|#|\/)[^"]+)"/g, '$1="/$2"');
  s = s.replace(/src="\/[\r\n]+https:\/\//g, 'is:inline src="https://');
  return s;
}

function migratePage(fileName, title, description) {
  const html = fs.readFileSync(`_legacy_site/${fileName}.html`, 'utf8');
  
  // Find start of content (after navbar)
  const navRegex = /(<div data-collapse="medium"[\s\S]*?class="new-navbar w-nav">[\s\S]*?<div class="spark-line-28 spark-simple-line"><\/div>\s*<\/div>\s*<\/div>\s*<\/div>)/;
  const navMatch = html.match(navRegex);
  
  // Find end of content (before footer). We match <div class="div-block-203 others-footer"> or similar because index.html doesn't have <section class="footer-dark">.
  let footerMatch = html.match(/(<section class="footer-dark">)/);
  if (!footerMatch) {
    // For index.html
    footerMatch = html.match(/(<div class="div-block-208"[\s\S]*?KATEGORI BISNIS[\s\S]*)/);
    // Actually wait, let's just match the last large div that is the footer. 
    // In index.html, the footer is everything after the section-testimony, section-faq, section-7.
    // So the footer is after section-7.
    footerMatch = html.match(/(<div id="w-node-_99583cf2-95ad-f266-b98d-37f122f533ed-03b15ea8" class="div-block-208">)/);
    if(footerMatch) {
        // Find the wrapper of this which is a div that contains div-block-208
        // Or we can just find the end of the content by using WhatsApp widget start
        const waMatch = html.match(/(<div class="div-block-1355">)/);
        // Wait, the footer is between section-7 and WhatsApp widget. But we don't want the footer at all in the page content.
    }
  }

  // A simpler way to remove the footer and navbar is to find the exact boundaries.
  let content = html;
  
  if (navMatch) {
    const startIdx = navMatch.index + navMatch[0].length;
    // We will just find the WhatsApp widget start for the endIdx, and then remove the footer manually.
    let endIdx = html.indexOf('<div class="div-block-1355">');
    if(endIdx === -1) endIdx = html.indexOf('<script src="https://d3e54v103j8qbb.cloudfront.net/js/jquery');
    if(endIdx === -1) endIdx = html.length;

    content = html.substring(startIdx, endIdx);

    // If there is <section class="footer-dark">, remove it from content
    content = content.replace(/<section class="footer-dark">[\s\S]*?<\/section>/, '');
    
    // For index.html, remove its footer part which starts at a certain div.
    // Let's just remove anything after `<section class="section-7"> ... </section>`
    const s7Match = content.match(/<section class="section-7">[\s\S]*?<\/section>/);
    if (s7Match) {
      content = content.substring(0, s7Match.index + s7Match[0].length);
    }
  }
  
  content = fixPaths(content);
  
  // Ensure all scripts in content have is:inline
  content = content.replace(/<script(?![\s\S]*?is:inline)/g, '<script is:inline');
  
  let extraScripts = '';
  const afterFooterStr = html.substring(html.indexOf('<div class="div-block-1355">'));
  const customScriptsMatch = afterFooterStr.match(/<script (?!src="https:\/\/d3e54v103j8qbb.cloudfront.net\/js\/jquery-3.5.1.min.dc5e7f18c8.js|src="js\/pos-youtap-id.js|src="\/js\/pos-youtap-id.js).*?>[\s\S]*?<\/script>/g);
  
  if (customScriptsMatch) {
    // Add is:inline to custom scripts
    extraScripts = customScriptsMatch.map(s => {
        if(s.includes('is:inline')) return s;
        return s.replace('<script', '<script is:inline');
    }).join('\n');
  }

  const layoutPath = path.relative(`src/pages/${path.dirname(fileName)}`, 'src/layouts').replace(/\\/g, '/');
  
  const fileTop = `---
import MainLayout from '${layoutPath}/MainLayout.astro';
---

<MainLayout title="${title}" description="${description}">
`;

  fs.writeFileSync(`src/pages/${fileName}.astro`, fileTop + content + '\n' + extraScripts + layoutBottom);
  console.log(`Migrated ${fileName}`);
}

const path = require('path');

function migrateAllPages(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      migrateAllPages(filePath);
    } else if (file.endsWith('.html')) {
      // e.g., "fitur/kasir-digital.html" relative to _legacy_site
      const relativePath = path.relative('_legacy_site', filePath);
      // Remove .html extension
      const routeName = relativePath.replace(/\.html$/, '');
      
      // Auto-generate a title based on filename
      const title = routeName.split(/[/-]/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') + ' | Youtap POS';
      
      migratePage(routeName, title, 'Aplikasi kasir pintar terbaik berbasis online dengan fitur terlengkap untuk semua jenis usaha.');
    }
  }
}

// Ensure the function handles directory creation
const originalMigratePage = migratePage;
migratePage = function(fileName, title, description) {
  const dirPath = path.join('src/pages', path.dirname(fileName));
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  originalMigratePage(fileName, title, description);
};

console.log("Starting bulk migration...");
migrateAllPages('_legacy_site');
console.log("Migration complete!");
