// FIX-TANK · point 5 — inventaire n°13, 14, 25, 35, 42 (coord/uebergabe, FINITIONS-PREMIUM.md).
// n°13 : pastilles de section du Profil en icônes au trait (plus d'emoji système ni de glyphe texte).
// n°14 : « Rückgabe / Protokoll », « Panne melden », « Push aufs Handy », « Problem in der Unterkunft melden » sans emoji.
// n°25 : placeholder de « Fahrzeug anfragen » entier dans son champ (304 px pour 282 à 390).
// n°35 : « Datum wählen » droit dans le Profil, comme les autres placeholders.
// n°42 : « ✗ Ablehnen » (Übergabe, Material) rouge pâle : la classe « no » n'existait pas dans la palette (.mx-no).
// Mesure navigateur (390, palette) : Ablehnen inerte = encre rgb(162,51,47) sur rgb(247,233,231), opacité .45 ; sombre idem en jetons.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const lies = (p) => readFileSync(fileURLToPath(new URL("../../" + p, import.meta.url)), "utf8");
const PROFIL = lies("modules/ma-profil/ProfilMaquette.jsx"), STIL = lies("modules/ma-profil/profilStil.js");
const MAT = lies("modules/maB3/MaterialMa.jsx"), B3CSS = lies("modules/maB3/ma-b3.css");
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}☰≡✱]/u;

const koepfe = (q) => [...q.matchAll(/<Kopf n="([^"]*)"/g)].map((m) => m[1]);
const n13 = (q) => { const k = koepfe(q); const ic = /const PFS_IC = \{([\s\S]*?)\n\};/.exec(q); return k.length === 15 && !!ic && k.every((n) => /^[a-z]+$/.test(n) && new RegExp("\\n  " + n + ": \"M").test(ic[1])) && /<span className="mx-pfs-n">\{PFS_IC\[n\] \? <PfIc d=\{PFS_IC\[n\]\} \/> : null\}<\/span>/.test(q); };
const LABELS = ["Rückgabe / Protokoll", "Panne melden", "Push ist aktiv", "Push aufs Handy", "Problem in der Unterkunft melden"];
const zeileVon = (q, l) => q.split("\n").filter((z) => z.includes(l) && !z.trim().startsWith("//") && !/titel:/.test(z));
const n14 = (q) => LABELS.every((l) => { const z = zeileVon(q, l); return z.length > 0 && z.every((x) => !EMOJI.test(x.slice(Math.max(0, x.indexOf(l) - 12), x.indexOf(l)))); });
const n25 = (q) => /<input id="faG" placeholder="z\. B\. Nachtschicht BS-040" /.test(q);
const n35 = (q) => /\.maapp \.mx-prof-page \.datum-feld\.leer \.datum-anzeige\{font-style:normal;/.test(q);
const n42 = (m, c) => /<button className="mx-btn line mx-no" data-a="mtUeb" data-v=\{b\.id \+ "\|ab"\}/.test(m) && !/className="mx-btn line no"/.test(m)
  && /\.maapp \.mx-mtu-a \.mx-btn\.mx-no\{color:var\(--st-gefahr\);background:var\(--st-gefahr-fl\);/.test(c);

describe("Inventaire · Profil et Material", () => {
  it("n°13 : 15 pastilles (T41 P57-B : + pf-dok, ma:meine_dokumente), chacune une icône au trait connue", () => { expect(n13(PROFIL)).toBe(true); });
  it("n°14 : aucun emoji devant les quatre libellés", () => { expect(n14(PROFIL)).toBe(true); });
  it("n°25 : placeholder entier", () => { expect(n25(PROFIL)).toBe(true); });
  it("n°35 : « Datum wählen » droit dans le Profil", () => { expect(n35(STIL)).toBe(true); });
  it("n°42 : Ablehnen porte .mx-no, rouge pâle", () => { expect(n42(MAT, B3CSS)).toBe(true); });
  it("Mutants : chaque correction défaite → ROUGE", () => {
    expect(n13(PROFIL.replace('<Kopf n="schutz"', '<Kopf n="🛡"'))).toBe(false);
    expect(n14(PROFIL.replace("<PfIc d={WARN} />{tt(\"Panne melden\")}", "⚠ {tt(\"Panne melden\")}"))).toBe(false);
    expect(n14(PROFIL.replace('"Push aufs Handy"}', '"🔕 Push aufs Handy"}'))).toBe(false);
    expect(n25(PROFIL.replace('placeholder="z. B. Nachtschicht BS-040"', 'placeholder="z. B. Nachtschicht BS-040, kein Mitfahrer"'))).toBe(false);
    expect(n35(STIL.replace(".datum-anzeige{font-style:normal;", ".datum-anzeige{font-style:italic;"))).toBe(false);
    expect(n42(MAT.replace('className="mx-btn line mx-no"', 'className="mx-btn line no"'), B3CSS)).toBe(false);
  });
});
