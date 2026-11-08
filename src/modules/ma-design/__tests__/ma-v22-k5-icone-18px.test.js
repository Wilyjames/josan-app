// ma-v22-k5 : .brk-ic et .mtk-ic prennent la taille d'icône du jeton de rôle --mx-ic-m (18 px), sans px brut.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const DATEIEN = {
  'brk-ic': 'src/modules/anschlaege/components/MaAnschlaege.jsx',
  'mtk-ic': 'src/modules/chat/maKanaele/MaTeamKanaele.jsx',
};
const regel = (klasse) => {
  const q = readFileSync(DATEIEN[klasse], 'utf8');
  const m = q.match(new RegExp('\\.' + klasse + '\\{([^}]*)\\}'));
  expect(m, klasse).not.toBeNull();
  return m[1];
};

describe('ma-v22-k5 · icônes à 18 px par le jeton', () => {
  it.each(Object.keys(DATEIEN))('.%s : font-size = var(--mx-ic-m)', (k) => {
    const r = regel(k);
    expect(r).toMatch(/font-size:var\(--mx-ic-m\)/);
    expect(r).not.toMatch(/font-size:\s*[\d.]+px/);
    expect(r).not.toMatch(/--fs-xl/);
  });
  it.each(Object.keys(DATEIEN))('.%s : 0 px brut (taille par l\'échelle --sp-*, 36 px exacts)', (k) => {
    const r = regel(k);
    expect(r).not.toMatch(/\d\s*px/);
    expect(r).toMatch(/width:calc\(var\(--sp-6\) \+ var\(--sp-1\)\)/);
    expect(r).toMatch(/height:calc\(var\(--sp-6\) \+ var\(--sp-1\)\)/);
  });
  it('le jeton vaut 18px dans le fichier des jetons', () => {
    expect(readFileSync('src/styles/ma-app-tokens.js', 'utf8')).toMatch(/--mx-ic-m:18px/);
  });
});
