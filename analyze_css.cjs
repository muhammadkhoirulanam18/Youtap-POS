const fs = require('fs');
const path = require('path');

const cssPath = 'public/css/pos-youtap-id.css';
const htmlDir = '_legacy_site';

if (!fs.existsSync(cssPath)) {
  console.error("CSS file not found.");
  process.exit(1);
}

const cssContent = fs.readFileSync(cssPath, 'utf8');

// 1. Extract all class selectors from CSS
// This regex tries to find things like .class-name { or .class-name,
const classRegex = /\.([a-zA-Z0-9_-]+)/g;
const cssClasses = new Set();
let match;
while ((match = classRegex.exec(cssContent)) !== null) {
  cssClasses.add(match[1]);
}

console.log(`Found ${cssClasses.size} unique classes in CSS.`);

// 2. Read all HTML files and extract used classes
const usedClasses = new Set();

function walk(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      walk(filePath);
    } else if (file.endsWith('.html')) {
      const htmlContent = fs.readFileSync(filePath, 'utf8');
      const classAttrRegex = /class="([^"]+)"/g;
      let htmlMatch;
      while ((htmlMatch = classAttrRegex.exec(htmlContent)) !== null) {
        const classNames = htmlMatch[1].split(/\s+/);
        for (const className of classNames) {
          if (className) usedClasses.add(className);
        }
      }
    }
  }
}

walk(htmlDir);

console.log(`Found ${usedClasses.size} unique classes used in HTML files.`);

// 3. Compare and categorize
const unusedClasses = [];
const componentClasses = [];
const globalClasses = [];

// Global tags (body, h1, p, etc.) without classes are inherently global, 
// but we're tracking class usage here. We can assume utility classes (w-*, uui-*) are components.

for (const cssClass of cssClasses) {
  if (!usedClasses.has(cssClass)) {
    unusedClasses.push(cssClass);
  } else {
    // Basic heuristic for components vs globals
    if (cssClass.startsWith('w-') || cssClass.startsWith('brix---') || cssClass.startsWith('uui-') || cssClass.includes('section-') || cssClass.includes('card') || cssClass.includes('btn') || cssClass.includes('button')) {
      componentClasses.push(cssClass);
    } else {
      globalClasses.push(cssClass);
    }
  }
}

// 4. Generate Markdown Report
let report = `# CSS Analysis Report\n\n`;
report += `Analyzed \`pos-youtap-id.css\` against all HTML files in \`_legacy_site/\`.\n\n`;

report += `## Summary\n`;
report += `- **Total Classes in CSS:** ${cssClasses.size}\n`;
report += `- **Classes Used in HTML:** ${usedClasses.size}\n`;
report += `- **Unused Classes:** ${unusedClasses.length}\n`;
report += `- **Component Styles (Heuristic):** ${componentClasses.length}\n`;
report += `- **Global/General Styles:** ${globalClasses.length}\n\n`;

report += `## 1. Unused Styles (${unusedClasses.length})\n`;
report += `*These classes exist in the CSS but were not found in any legacy HTML file.* \n\n`;
report += `\`\`\`text\n${unusedClasses.slice(0, 50).join(', ')}${unusedClasses.length > 50 ? ' ...' : ''}\n\`\`\`\n\n`;

report += `## 2. Component Styles (${componentClasses.length})\n`;
report += `*Classes prefixed with \`w-\`, \`brix---\`, \`uui-\`, or containing \`section\`, \`card\`, \`btn\`.* \n\n`;
report += `\`\`\`text\n${componentClasses.slice(0, 50).join(', ')}${componentClasses.length > 50 ? ' ...' : ''}\n\`\`\`\n\n`;

report += `## 3. Global / General Styles (${globalClasses.length})\n`;
report += `*Standard classes used across the site for text, layout, and utility.* \n\n`;
report += `\`\`\`text\n${globalClasses.slice(0, 50).join(', ')}${globalClasses.length > 50 ? ' ...' : ''}\n\`\`\`\n\n`;

const reportPath = path.join(process.env.APPDATA || (process.platform == 'darwin' ? process.env.HOME + '/Library/Preferences' : process.env.HOME + '/.local/share'), '../.gemini/antigravity-ide/brain/ad99779a-7925-4874-b06f-7a7349243be0/css_analysis.md');

// Fallback to local if APPDATA trick doesn't work perfectly
try {
  fs.writeFileSync('css_analysis.md', report);
  console.log('Report saved locally as css_analysis.md');
} catch (e) {
  console.error(e);
}
