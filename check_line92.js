const fs = require('fs');
const content = fs.readFileSync('server.js', 'utf8');
const lines = content.split('\n');
console.log('Line 92 content:', JSON.stringify(lines[91]));
console.log('Line 92 length:', lines[91].length);
console.log('Char codes:', [...lines[91]].map(c => c.charCodeAt(0)));