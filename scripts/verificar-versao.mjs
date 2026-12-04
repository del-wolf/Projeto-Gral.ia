import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const manifest = JSON.parse(read('package.json'));
const lock = JSON.parse(read('package-lock.json'));
const latest = read('CHANGELOG.md').match(/^## (\S+)/m)?.[1];
const version = manifest.version;

// O projeto usa X.Y.Z para entregas e X.Y.Z-dev.N para marcos de desenvolvimento.
const number = '(?:0|[1-9][0-9]*)';
const format = new RegExp('^' + number + '\\.' + number + '\\.' + number + '(?:-dev\\.' + number + ')?$');
if (!format.test(version)) throw new Error('Use X.Y.Z ou X.Y.Z-dev.N em package.json.');
if (lock.version !== version || lock.packages?.['']?.version !== version) {
  throw new Error('O lockfile deve registrar a mesma versão do pacote nas duas entradas.');
}
if (latest !== version) throw new Error('A primeira entrada do CHANGELOG.md deve identificar a versão do pacote.');
console.log(version);
