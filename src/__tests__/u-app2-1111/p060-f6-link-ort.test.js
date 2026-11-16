// A.u-app2 · P060-F6 (M1.r16c, TRANCHÉ PROTOCOLE §5) — « 🔗 Link kopieren » donnait un lien qui ouvre toujours l'accueil
// (règle du 05.11, lib/startAnsicht.js : tout démarrage ramène le CHEMIN à l'accueil ; la query est gardée).
// Le lien porte le lieu en query : origin + "/?ort=" + encodeURIComponent(ortPfad) ; au montage de la coque
// (là où l'adresse du chargement est relue une fois) `?ort=` est lu UNE fois, puis retiré par replaceState :
// un second rechargement mène à l'accueil. Seul un chemin interne (« /x », jamais « //hôte ») est accepté.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
describe("A.u-app2 · P060-F6 — le lien copié rouvre le lieu", () => {
  it("le lien copié porte ?ort=", () => {
    expect(APP).toContain('const linkKopieren=()=>{const url=window.location.origin+"/?ort="+encodeURIComponent(ortPfad);');
  });
  it("au montage : ?ort= lu une fois, chemin interne seulement, retiré de l'adresse", () => {
    const i = APP.indexOf("// la fin de session) est relue une fois.");
    const bloc = APP.slice(i, APP.indexOf("},[]);", i) + 6);
    expect(bloc).toMatch(/new URLSearchParams\(window\.location\.search\)\.get\("ort"\)/);
    expect(bloc).toMatch(/\/\^\\\/\(\?!\\\/\)\/\.test\(q\)/);
    expect(bloc).toMatch(/searchParams\.delete\("ort"\)/);
    expect(bloc).toMatch(/window\.history\.replaceState\(/);
    expect(bloc).toMatch(/ortAnwendenRef\.current\(adresseLesen\(ort\|\|window\.location\.pathname\)\)/);
  });
});
