import fs from 'fs';
const [file, from, to] = [process.argv[2], process.argv[3], process.argv[4]];
const t = fs.readFileSync(file, 'utf8');
const n = t.split(from).length - 1;
if (n !== 1) { console.error(`MUTANT INVALIDE: ${n} occurrences`); process.exit(9); }
fs.writeFileSync(file, t.replace(from, to));
