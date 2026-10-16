// ============================================================
//  14.08 · DÉFAUT n°139 — UNE SEULE PIÈCE JOINTE PAR TANK-ANFRAGE.
//
//  Mesuré au TEST 34, en production, sur une Anfrage réelle de
//  `T4-MA-STORNO` (Ludwigshafen → Speyer, 43,6 km, 6,98 € estimés). Le
//  premier PDF s'attache :
//
//      📎 TEST34-beleg-1.pdf  ✕
//
//  …et le bouton « 📎 Dokument anhängen » DISPARAÎT. Le code disait
//  `{datei ? <span>…</span> : <button>…</button>}` : un seul état, un seul
//  fichier. Le second PDF était impossible sans supprimer le premier.
//
//  Le TEST 34 demande PDF 1 + PDF 2 + PDF 3 dans une même Anfrage, et le
//  TEST 35 confirme le besoin métier : « plusieurs tickets dans un PDF ;
//  plusieurs PDF ; PDF multipage ; Multitank ». Concrètement : un plein en
//  deux tickets, ou un ticket plus une facture, ne passaient pas.
//
//  LE MODULE SAVAIT DÉJÀ LE FAIRE — de l'autre côté. `belegEinreichen` porte
//  depuis longtemps « dateiId reste le premier (compat), dateien porte la
//  liste complète », et deux écrans lisent ce patron (`LeitstandBelege:81`,
//  `MeineAnfragen:256`). Seule l'Anfrage était restée au singulier.
//
//  DEUXIÈME DÉFAUT, TROUVÉ EN CORRIGEANT LE PREMIER : côté Disposition, la
//  garde « Vor der Entscheidung öffnen » ne surveillait que `a.dateiId`.
//  Passée à plusieurs documents, elle serait devenue décorative dès le
//  deuxième ticket — on libère un montant en n'ayant vu qu'une partie de ce
//  qui le justifie. Elle compte désormais TOUS les documents.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const ANFRAGE = readFileSync(new URL("../components/KraftstoffAnfrage.jsx", import.meta.url), "utf8");
const LEITSTAND = readFileSync(new URL("../components/LeitstandAnfragen.jsx", import.meta.url), "utf8");
const BELEGE = readFileSync(new URL("../components/LeitstandBelege.jsx", import.meta.url), "utf8");
const I18N = readFileSync(new URL("../../../i18n.auto.js", import.meta.url), "utf8");

describe("n°139 · le Mitarbeiter peut joindre plusieurs documents", () => {
  it("① l'état est une LISTE, plus un fichier unique", () => {
    expect(ANFRAGE).toMatch(/const \[dateien, setDateien\] = useState\(\[\]\)/);
    expect(ANFRAGE, "plus de state au singulier").not.toMatch(/const \[datei, setDatei\] = useState\(null\)/);
  });

  it("② le bouton NE DISPARAÎT PLUS — c'est sa disparition qui bloquait", () => {
    expect(ANFRAGE, "l'ancien ternaire fichier-ou-bouton").not.toMatch(/\{datei\s*\n?\s*\? <span className="kfs-upok">/);
    expect(ANFRAGE).toMatch(/\{dateien\.length < DATEIEN_MAX &&/);
  });

  it("③ le libellé change au deuxième — « Weiteres Dokument anhängen »", () => {
    expect(ANFRAGE).toMatch(/dateien\.length \? tt\("Weiteres Dokument anhängen"\) : tt\("Dokument anhängen \(optional\)"\)/);
  });

  it("④ l'input accepte la sélection multiple ET le cumul de choix successifs", () => {
    expect(ANFRAGE).toMatch(/<input ref=\{dateiRef\} type="file" multiple/);
    expect(ANFRAGE, "on ajoute à l'existant, on ne remplace pas")
      .toMatch(/return \[\.\.\.alt, \.\.\.neu\.slice\(0, platz\)\]/);
  });

  it("⑤ chaque document se retire individuellement, par son rang", () => {
    expect(ANFRAGE).toMatch(/setDateien\(\(alt\) => alt\.filter\(\(_, k\) => k !== i\)\)/);
  });

  it("⑥ une borne existe, et elle est dite à l'utilisateur", () => {
    expect(ANFRAGE).toMatch(/const DATEIEN_MAX = 10/);
    expect(ANFRAGE).toMatch(/Höchstens 10 Dokumente je Anfrage\./);
  });
});

describe("n°139 · le contrat de stockage est celui des Belege", () => {
  it("⑦ `dateiId` reste le PREMIER — rien de ce qui le lit ne casse", () => {
    expect(ANFRAGE).toMatch(/const dateiId = dateiIds\[0\] \|\| null/);
  });

  it("⑧ …et `dateiIds` porte la liste complète", () => {
    // BUGS-947 S145-8 (16.10.2026) — LA FORME A CHANGE, L INTENTION EST
    // RENFORCEE. Cette clause visait la boucle AU MOT :
    //   for (const d of dateien) { const id = uid(); await saveFile(id, d); … }
    // Or ce `uid()` par document etait frappe NEUF a chaque tentative, et les
    // octets partaient AVANT `einreichen` : un envoi refuse suivi d un second
    // clic laissait la premiere serie dans le magasin, sans demande qui la
    // nomme. Les ids DERIVENT maintenant de la clef du brouillon — qui vit
    // dans localStorage et ne change qu une fois la demande vraiment partie —
    // donc le second essai reecrit les MEMES octets au MEME endroit, F5
    // compris. La clause exige toujours que CHAQUE document soit depose et
    // que la liste complete voyage ; elle exige en plus, maintenant, que
    // l identifiant soit REJOUABLE.
    expect(ANFRAGE, "chaque document est depose, sous l id de sa place dans la liste")
      .toMatch(/for \(let i = 0; i < dateien\.length; i\+\+\) await saveFile\(dateiIds\[i\], dateien\[i\]\);/);
    expect(ANFRAGE, "et cet id derive de la clef du brouillon — donc il se rejoue")
      .toMatch(/const dateiIds = dateien\.map\(\(_, i\) => `file-\$\{ruf\}-\$\{i\}`\);/);
    expect(ANFRAGE, "un id neuf par document et par essai laissait des octets orphelins")
      .not.toMatch(/for \(const d of dateien\) \{ const id = uid\(\);/);
    expect(ANFRAGE).toMatch(/dateiId, dateiIds,/);
  });

  it("⑨ les noms suivent le même contrat que les identifiants", () => {
    expect(ANFRAGE).toMatch(/dateiName: \(dateien\[0\] && dateien\[0\]\.name\) \|\| null/);
    expect(ANFRAGE).toMatch(/dateiNamen: dateien\.map\(\(d\) => d\.name\)/);
  });

  it("⑩ c'est exactement le patron déjà éprouvé côté Belege", () => {
    expect(BELEGE, "la source du patron").toMatch(/b\.dateien && b\.dateien\.length \? b\.dateien : \[b\.dateiId\]\.filter\(Boolean\)/);
    expect(LEITSTAND, "l'Anfrage l'applique à son tour")
      .toMatch(/a\.dateiIds && a\.dateiIds\.length \? a\.dateiIds : \[a\.dateiId\]\.filter\(Boolean\)/);
  });
});

describe("n°139 · la garde « ouvrir avant de décider » couvre TOUS les documents", () => {
  it("⑪ elle n'est plus un booléen posé sur le premier fichier", () => {
    expect(LEITSTAND).not.toMatch(/const \[dateiGeprueft, setDateiGeprueft\] = useState\(!a\.dateiId\)/);
  });

  it("⑫ elle exige que chacun ait été ouvert", () => {
    expect(LEITSTAND).toMatch(/const dateiGeprueft = alleDateien\.every\(\(id\) => geoeffnet\.has\(id\)\)/);
  });

  it("⑬ et l'écran dit combien il en reste — « (1/3) »", () => {
    expect(LEITSTAND).toMatch(/alleDateien\.filter\(\(id\) => geoeffnet\.has\(id\)\)\.length\}\/\$\{alleDateien\.length\}/);
  });

  it("⑭ une Anfrage SANS document reste décidable — la garde ne bloque pas à vide", () => {
    // `[].every(...)` vaut true : pas de puce, pas de blocage. C'est le
    // comportement d'avant, préservé.
    expect(LEITSTAND).toMatch(/\{alleDateien\.length > 0 && !dateiGeprueft &&/);
  });

  it("⑮ chaque lien porte son propre nom, jamais celui du voisin", () => {
    expect(LEITSTAND).toMatch(/\(a\.dateiNamen && a\.dateiNamen\[i\]\) \|\| \(i === 0 \? a\.dateiName : null\)/);
  });
});

describe("n°139 · les chaînes neuves partent traduites (I6)", () => {
  // Les formes tr/pl/ro attendues ici sont nees SANS leurs signes ; le
  // LOT 4 de la relecture des signes (27.08, file v6 l.260) les leur a
  // rendus. Le banc suit la langue, pas l'etat de naissance.
  for (const t of ["Joindre un autre document", "Attach another document",
    "Başka bir belge ekle", "Dołącz kolejny dokument", "Atașează încă un document"])
    it(`⑯ « ${t} »`, () => { expect(I18N).toContain(t); });
});
