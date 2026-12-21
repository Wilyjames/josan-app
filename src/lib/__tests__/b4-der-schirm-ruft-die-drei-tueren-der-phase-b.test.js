// ============================================================
//  B4 · 29.09.2026 — L'ÉCRAN APPELLE LES TROIS PORTES DE LA PHASE B
//  (concept de professionnalisation, clauses 219 à 224).
//
//  CE QUI MANQUAIT. B1 a écrit l'adaptateur du classeur de Dispo
//  (`lib/dispoImport.js`), B2 les deux écrans du Zusatz et sa règle pure
//  (`modules/einsatzsteuerung/zusatz.js` + deux composants), B3 le catalogue
//  des combinaisons (`lib/funktionen.js`). Leurs bancs sont verts. Mais une
//  règle juste que RIEN n'appelle quand le fait arrive ne change rien à
//  l'application : c'est le défaut « le déclencheur manquant », et c'est
//  exactement ce que ce banc mesure — le BRANCHEMENT.
//
//  DEUX ÉTAGES, comme la maison l'exige.
//   · UNITÉ — les fonctions pures, appelées EXACTEMENT comme `App.jsx` les
//     appelle : les arguments qu'il leur passe, la date qu'il leur donne, la
//     normalisation qu'il fait à chaque frappe.
//   · CHAÎNE — le texte source de `src/legacy/App.jsx`, lu là où la maison le
//     lit (n°460 ⑤, a5-der-wochenplan-ruft-die-neuen-tueren) : ces écrans ne
//     sont pas exportés, ils vivent au milieu de seize mille lignes. Plus un
//     étage de RENDU pour le seul morceau que l'intégration ajoute et qui est
//     testable seul : le pont `roh`.
//
//  LE DÉFAUT QUE CE BANC EXISTE POUR GARDER, et c'est sa raison d'être
//  principale. `dispoLesen` (B1) nomme `wert` le texte d'une cellule ;
//  `unbekannteZellen` (B2) le cherche sous `roh`. Branchés tels quels, AUCUNE
//  cellule non reconnue n'apparaît dans l'aperçu et « Import bestätigen »
//  s'allume d'emblée : le faux succès même que l'écran existe pour empêcher
//  (« Pas de faux succès », concept update 2). App.jsx pose le pont au
//  passage ; ⑦ et ⑧ mesurent les deux versants, celui d'avant et celui
//  d'après, pour que personne ne retire le pont en croyant nettoyer.
//
//  LES FIXTURES SONT INVENTÉES. Le classeur de Dispo porte des coordonnées
//  personnelles réelles ; aucune n'entre dans le dépôt. On n'en reprend que
//  la grammaire.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { koerperAb } from "../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
// Le chargement se paie avant la montre : l'arbre des modules est importé au
// niveau du fichier, jamais dans un `it`.
import * as XLSX from "xlsx";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DISPO_TAG_SPALTEN, dispoLesen, dispoZusammenfuehren } from "../dispoImport.js";
import { zusatzZusammenfassen, zusatzLeer, istAtws, matNormalisieren, matAnzeige,
  packWeek } from "../woche.js";
import { kombiOptionen, kombiLabel, kombiLohnHinweis, KOMBINATIONEN_STANDARD,
  kombinationGrund } from "../funktionen.js";
import { unbekannteZellen, darfBestaetigen, zellenSchluessel,
  hinweisSetzen } from "../../modules/einsatzsteuerung/zusatz.js";
import ImportVorschau from "../../modules/einsatzsteuerung/components/ImportVorschau.jsx";
import { AKTION_LABEL } from "../../modules/verlauf/aktionen.js";
import { quelle } from "../../__tests__/_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const lire = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const APP = quelle();

// ------------------------------------------------------------
//  Le classeur inventé — la grammaire de la Dispo, aucun vrai nom.
// ------------------------------------------------------------
const adr = (c, r) => XLSX.utils.encode_cell({ c: c - 1, r: r - 1 });
const BLATT = "28.09.26-04.10.26";
/** Le texte mesuré par D1, au caractère près. Il ne nomme personne. */
const ACHTUNG = "ACHTUNG  MAßNAHME IST NICHT VON JOSAN ";

function klasseur() {
  const zellen = {};
  const montag = new Date(2026, 8, 28);
  const abk = ["MO", "DI", "MI", "DO", "FR", "SA", "SO"];
  DISPO_TAG_SPALTEN.forEach((b, d) => {
    zellen[adr(b, 1)] = new Date(montag.getFullYear(), montag.getMonth(), montag.getDate() + d);
    zellen[adr(b + 2, 1)] = abk[d];
    zellen[adr(b + 4, 1)] = "Gemeldet als";
    zellen[adr(b + 5, 1)] = "Abgerechnet als";
  });
  // Ligne de titre du LUNDI (groupe A) : le triplet LN / LO / RE aux offsets
  // 1, 2 et 3, la reconnaissance structurelle de D1 §2.1.
  Object.assign(zellen, {
    A9: " FSG   (Bf Musterheim)", B9: "LN", C9: "LO", D9: "RE",
    E9: "22:00 - 05:00", F9: "FWD  821904",
    // Une ligne de personnel, puis l'avertissement en « Gemeldet als ».
    A10: "SA", B10: "X", E10: "A. Beispiel", F10: "A. Beispiel",
    A11: "BAE", E11: ACHTUNG,
    // Une ligne que la grammaire de la Dispo ne sait pas classer : c'est
    // celle-là qui doit demander une décision. Mesuré au banc : B1 lui donne
    // `art:"unbekannt"` et la pose en consigne « à classifier ».
    A12: "Zickzack 4711", B12: "Sonderfall 12",
  });
  const ws = {};
  for (const [a, v] of Object.entries(zellen)) {
    ws[a] = v instanceof Date ? { v, t: "d", z: "dd.mm.yyyy" } : { v: String(v), t: "s" };
  }
  ws["!ref"] = "A1:AP14";
  return { SheetNames: [BLATT], Sheets: { [BLATT]: ws } };
}
const WB = klasseur();
const FENSTER = { von: "2026-09-28", bis: "2026-10-04" };

/** Le pont que pose App.jsx avant de rendre l'aperçu — recopié ici MOT POUR
 *  MOT depuis le JSX, pour que ⑧ mesure ce que l'écran fait et pas une
 *  seconde version du pont écrite pour le banc. ⑯ vérifie que les deux
 *  écritures restent identiques. */
const LePont = (wochen) => (wochen || []).map((w) => ({ ...w,
  zellen: (w.zellen || []).map((z) => ({ ...z,
    roh: z.roh == null ? String(z.wert == null ? "" : z.wert) : z.roh,
    unbekannt: typeof z.unbekannt === "boolean" ? z.unbekannt : z.art === "unbekannt" })) }));

describe("UNITÉ · les portes rendent ce que l'écran doit montrer et écrire", () => {
  it("① la cellule lit ses badges dans le module, jamais dans le JSX", () => {
    const z = { hinweise: [{ id: "h1", text: "Oberleitung", kritisch: true, klassifizierung: "vorgeschlagen" }],
      kontakte: [{ art: "einweisung_sas", name: "Herr Beispiel" }],
      eigentum: { massnahme: "fremd" },
      einweisung: { pflicht: true, status: "zu_tun" } };
    const r = zusatzZusammenfassen(z);
    expect(r.leer).toBe(false);
    expect(r.kritisch).toBe(true);
    expect(r.fremd).toBe(true);
    expect(r.einweisungOffen).toBe(true);
    expect(r.zuKlaeren).toBe(1);
    expect(r.kontakte).toBe(1);
    expect(r.notizen).toBe(1);
    expect(r.prioritaet).toBe("kritisch");
    // Et l'état VIDE se reconnaît, pour que la cellule dise POURQUOI elle est
    // vide au lieu d'afficher un tiret.
    expect(zusatzZusammenfassen(null).leer).toBe(true);
    expect(zusatzZusammenfassen({ hinweise: [] }).leer).toBe(true);
  });

  it("② un Zusatz vidé s'EFFACE — la cellule ne garde pas un objet que personne n'a rempli", () => {
    // C'est la règle que `setZusatz` applique, et c'est la MÊME que celle de
    // `packWeek` : sans elle, retirer la dernière consigne laisserait
    // `{hinweise:[]}` sur la cellule et la semaine gonflerait sans porter un
    // seul fait.
    expect(zusatzLeer({ hinweise: [], kontakte: [] })).toBe(true);
    expect(zusatzLeer(null)).toBe(true);
    expect(zusatzLeer({ sipla: "SiPla 12" })).toBe(false);
    // Aller-retour : une semaine SANS Zusatz garde exactement son volume.
    const ohne = { tag: "28.09-04.10.26", monday: "28.09.2026",
      blocks: [{ addr: "", rechnr: "", titles: Array(7).fill(""),
        days: Array.from({ length: 7 }, () => ({ uhrzeit: "", kunde: "", anr: "" })),
        pers: [], mat: [] }] };
    const paquet = packWeek(ohne);
    for (const j of paquet.blocks[0].d) expect(j.length).toBe(13);
  });

  it("③ le menu du Wochenplan montre « 302 SAS/BAE » sans changer la valeur de la cellule", () => {
    const sd = { doppelfunktionen: [{ erste: "300", zweite: "250" }, { erste: "150", zweite: "250" }] };
    const opts = kombiOptionen(sd, new Date(2026, 8, 28));
    const paire = opts.find((o) => o.erste === "300" && o.zweite === "250");
    expect(paire.label).toBe("302 SAS/BAE");
    expect(paire.code).toBe("302");
    // LA VALEUR NE BOUGE PAS : c'est elle que `setP` découpe en deux
    // composantes, et le code combiné n'entre JAMAIS dans une cellule.
    expect(paire.wert).toContain("300");
    expect(paire.wert).toContain("250");
    expect(paire.wert).not.toContain("302");
    // Une paire sans code garde exactement l'écriture qu'elle avait.
    const sansCode = opts.find((o) => o.erste === "150" && o.zweite === "250");
    expect(sansCode.code).toBe("");
    expect(sansCode.label).toBe(sansCode.kurz);
  });

  it("④ un code qui ne vaut pas encore ce jour-là ne nomme pas la Schicht", () => {
    const sd = { doppelfunktionen: [{ erste: "300", zweite: "250" }],
      kombinationen: [{ ...KOMBINATIONEN_STANDARD[0], gueltigAb: "2026-10-01" }] };
    expect(kombiLabel("300 SAS", "250 BAE", sd, new Date(2026, 8, 28))).not.toContain("302");
    expect(kombiLabel("300 SAS", "250 BAE", sd, new Date(2026, 9, 1))).toBe("302 SAS/BAE");
    // L'ORDRE EST UN FAIT : BAE/SAS ne trouve pas l'entrée de SAS/BAE.
    expect(kombiLabel("250 BAE", "300 SAS", sd, new Date(2026, 9, 1))).not.toContain("302");
  });

  it("⑤ la collision porte son motif, et la fonction existante n'est jamais écrasée", () => {
    const sd = { funktionen: [{ code: "302", kuerzel: "XY", name: "Maison" }] };
    const g = kombinationGrund(KOMBINATIONEN_STANDARD[0], sd);
    expect(g.ok).toBe(false);
    expect(g.grund).toBe("funktion");
    expect(g.text).toBeTruthy();
    // « Un refus exige son motif » : l'écran a de quoi le dire.
    expect(g.code).toBe("302");
  });

  it("⑥ MaterialView passe par la MÊME porte que le Wochenplan — le nom décide des Box", () => {
    // Ce que fait `setPlanMaterial` à chaque frappe, dans l'ordre exact.
    const atws = matNormalisieren({ name: "ATWS Zöllner", menge: "130", einheit: "m", boxen: "4" });
    expect(istAtws(atws)).toBe(true);
    expect(atws.boxen).toBe(4);
    expect(matAnzeige(atws, { boxWort: "Box" })).toContain("4 Box");
    // Renommer la ligne EFFACE les Box : « 4 Box » sur une Erdungsgarnitur
    // serait un fait inventé.
    const umbenannt = matNormalisieren({ ...atws, name: "Erdungsgarnitur" });
    expect(istAtws(umbenannt)).toBe(false);
    expect("boxen" in umbenannt).toBe(false);
  });

  // 29.09, après B4 : le défaut que ⑦ mesurait (« sans le pont, zéro cellule
  // montrée et la porte ouverte ») est fermé À LA SOURCE — `zusatz.js` lit le
  // contrat de l'importeur lui-même (`art` nomme l'inconnue, `wert` porte le
  // texte). Le pont d'App.jsx reste posé et inoffensif (⑯) ; il n'est plus
  // ce qui tient l'écran debout. La mesure change donc de sens : sans le
  // pont, l'aperçu doit voir la même chose qu'avec.
  it("⑦ SANS le pont, l'aperçu voit les inconnues de l'importeur — le faux succès est fermé à la source", () => {
    const brut = dispoLesen(WB, FENSTER).wochen;
    expect(brut.length).toBeGreaterThan(0);
    // B1 NOMME l'inconnue : `art:"unbekannt"`, et sa statistique la compte.
    expect(brut[0].statistik.unbekannt).toBeGreaterThan(0);
    const vus = unbekannteZellen(brut);
    expect(vus.some((z) => z.roh.includes("Zickzack")), "la vraie inconnue est vue, avec son texte").toBe(true);
    expect(vus.some((z) => ["LN", "LO", "RE", "MO", "Gemeldet als"].includes(z.roh)), "aucune étiquette n'est une décision").toBe(false);
    expect(darfBestaetigen(brut, {}), "la porte reste fermée").toBe(false);
    // Et le même verdict qu'avec le pont, cellule pour cellule.
    expect(vus.map((z) => z.schluessel)).toEqual(unbekannteZellen(LePont(brut)).map((z) => z.schluessel));
  });

  it("⑦bis SANS `art`, l'ancienne déduction (pas de destination = inconnue) se tromperait encore DEUX fois — c'est pourquoi `art` fait foi", () => {
    // La liste d'un importeur qui ne nommerait pas la nature de ses cellules :
    // B1 ne laisse jamais une cellule sans destination (l'inconnue en a une,
    // `feld`), et les étiquettes de structure n'en ont pas.
    const ohneArt = dispoLesen(WB, FENSTER).wochen.map((w) => ({ ...w,
      zellen: (w.zellen || []).map((z0) => { const z = { ...z0 }; delete z.art; return { ...z, roh: String(z.wert == null ? "" : z.wert) }; }) }));
    const vus = unbekannteZellen(ohneArt);
    // ① elle MANQUE la vraie inconnue…
    expect(vus.some((z) => z.roh.includes("Zickzack"))).toBe(false);
    // ② …et elle réclame une décision pour les étiquettes de structure.
    expect(vus.some((z) => z.roh === "LN" || z.roh === "Gemeldet als")).toBe(true);
  });

  it("⑧ AVEC le pont, les cellules inconnues se montrent et la porte reste fermée", () => {
    const wochen = LePont(dispoLesen(WB, FENSTER).wochen);
    const inconnues = unbekannteZellen(wochen);
    expect(inconnues.length).toBeGreaterThan(0);
    // Ce que la Dispo a écrit et que personne ne sait classer est là, AVEC son
    // texte d'origine — c'est cela qu'on demande de trancher.
    expect(inconnues.some((z) => z.roh.includes("Zickzack"))).toBe(true);
    // Et AUCUNE étiquette de structure n'y est : LN, LO, RE, les dates et
    // « Gemeldet als » ne sont pas des décisions à prendre.
    expect(inconnues.some((z) => ["LN", "LO", "RE", "MO", "Gemeldet als"].includes(z.roh))).toBe(false);
    // L'avertissement de propriété, lui, est RECONNU : il n'attend personne.
    expect(inconnues.some((z) => z.roh.includes("NICHT VON JOSAN"))).toBe(false);
    // Rien ne se confirme tant qu'une seule attend sa décision.
    expect(darfBestaetigen(wochen, {})).toBe(false);
    const alles = {};
    for (const z of inconnues) alles[z.schluessel] = "hinweis";
    expect(darfBestaetigen(wochen, alles)).toBe(true);
    // La clef d'une décision porte la SEMAINE : la même adresse sur deux
    // semaines ne partage pas une décision.
    expect(inconnues[0].schluessel).toBe(zellenSchluessel(inconnues[0].wocheTag, inconnues[0]));
  });

  it("⑨ la fusion n'écrase pas une correction humaine et ne touche pas ses entrées", () => {
    const lue = dispoLesen(WB, FENSTER).wochen[0];
    const gele = JSON.parse(JSON.stringify(lue.week));
    // Une note posée À LA MAIN sur la cellule de la maison.
    const bestehend = JSON.parse(JSON.stringify(lue.week));
    const t0 = bestehend.blocks[0].days[0];
    t0.z = hinweisSetzen(null, { id: "hand-1", text: "Von Hand", quelle: "hand",
      klassifizierung: "bestaetigt", autor: "Dispo", zeit: "2026-09-28T06:00:00.000Z" });
    const vorher = JSON.parse(JSON.stringify(bestehend));
    const out = dispoZusammenfuehren(bestehend, lue.week);
    expect(out).not.toBe(bestehend);
    // Les deux entrées sortent INTACTES : la fonction est pure.
    expect(bestehend).toEqual(vorher);
    expect(lue.week).toEqual(gele);
    // Et la note de la main est toujours là après la fusion.
    const textes = ((out.blocks[0].days[0].z || {}).hinweise || []).map((h) => h.text);
    expect(textes).toContain("Von Hand");
    // Réimporter une seconde fois ne multiplie rien.
    const zweimal = dispoZusammenfuehren(out, lue.week);
    const n1 = ((out.blocks[0].days[0].z || {}).hinweise || []).length;
    const n2 = ((zweimal.blocks[0].days[0].z || {}).hinweise || []).length;
    expect(n2).toBe(n1);
  });

  it("⑩ la phrase de la paie ne s'affiche que lorsqu'une combinaison est en vigueur", () => {
    expect(kombiLohnHinweis({ kombinationen: [] })).toBe("");
    expect(kombiLohnHinweis({})).toContain("erste Funktion");
    // Une semaine entière sans combinaison : aucun document ne porte une
    // règle qui ne s'applique à personne.
    expect(kombiLohnHinweis({ kombinationen: [{ ...KOMBINATIONEN_STANDARD[0], aktiv: false }] })).toBe("");
  });

  it("⑪ la fenêtre par défaut est CELLE DE LA SEMAINE SÉLECTIONNÉE — jamais tout le classeur", () => {
    // Clause 223, règle 31. Une semaine hors fenêtre est écartée, et l'écart
    // se DIT (`uebersprungen`) plutôt que de disparaître.
    const ailleurs = dispoLesen(WB, { von: "2026-11-02", bis: "2026-11-08" });
    expect(ailleurs.wochen).toEqual([]);
    expect(ailleurs.uebersprungen.length).toBe(1);
    // Et SANS fenêtre, rien n'est lu : une fenêtre absente n'est pas une
    // fenêtre large.
    const sans = dispoLesen(WB, {});
    expect(sans.fenster.fehlt).toBe(true);
    expect(sans.wochen).toEqual([]);
  });
});

describe("RENDU · l'aperçu monté avec ce que l'écran lui passe", () => {
  it("chaque cellule inconnue est montrée avec son texte brut, et le bouton reste fermé", () => {
    const html = renderToStaticMarkup(createElement(ImportVorschau, {
      ergebnis: LePont(dispoLesen(WB, FENSTER).wochen),
      von: FENSTER.von, bis: FENSTER.bis,
      onBestaetigen: () => {}, onAbbrechen: () => {},
    }));
    expect(html).toContain("Zickzack");
    // Le bouton de confirmation est DÉSACTIVÉ : rien ne s'écrit tant qu'une
    // cellule attend sa décision.
    expect(html).toMatch(/class="btn-prim iv-ok"[^>]*disabled/);
  });

  it("le même aperçu SANS le pont se comporte comme AVEC — le défaut du 29.09 est fermé à la source, montré", () => {
    const html = renderToStaticMarkup(createElement(ImportVorschau, {
      ergebnis: dispoLesen(WB, FENSTER).wochen,
      von: FENSTER.von, bis: FENSTER.bis,
      onBestaetigen: () => {}, onAbbrechen: () => {},
    }));
    expect(html).toContain("Zickzack");
    expect(html).toMatch(/class="btn-prim iv-ok"[^>]*disabled/);
  });
});

describe("CHAÎNE · le branchement écrit dans App.jsx", () => {
  it("⑫ la cellule montre les badges du module et ouvre le panneau", () => {
    // 30.09.2026 · W5 — CE QUE CE CAS VEUT DIRE, ET CE QU'IL DISAIT.
    // Il épinglait la FIN d'un import : « zusatzZusammenfassen, zusatzLeer }
    // from "../lib/woche.js" ». La clause 241 a ajouté `effektiveZelle` à ce
    // même import, et le cas est devenu rouge sans qu'aucune règle n'ait
    // bougé. Ce qu'il doit prouver, c'est que les deux noms viennent de
    // `lib/woche.js` — pas qu'ils en sont les derniers.
    const bloc = /import \{[\s\S]*?\} from "\.\.\/lib\/woche\.js";/.exec(APP);
    expect(bloc, "App.jsx importe bien de lib/woche.js").not.toBeNull();
    expect(bloc[0], "le résumé du Zusatz vient du module").toContain("zusatzZusammenfassen");
    expect(bloc[0], "…et la règle du Zusatz vide aussi").toContain("zusatzLeer");
    expect(APP).toContain("const zz=zusatzZusammenfassen(D.z);");
    expect(APP).toContain("onClick={()=>setZDetail({bi,d})}");
    expect(APP).toContain("const SchichtDetail=faul(()=>import(\"../modules/einsatzsteuerung/components/SchichtDetail.jsx\"));");   // u-app1-f : L-PERF-C2 ② — le même écran, chargé à la demande
    // L'état vide DIT POURQUOI — il n'affiche pas un tiret.
    expect(APP).toContain("Keine Zusatz-Angaben — Kontakte, Hinweise, Einweisung und Eigentum stehen noch offen.");
  });

  it("⑬ l'écriture du Zusatz passe par la porte du plan, avec sa garde et sa trace", () => {
    const i = APP.indexOf("const setZusatz=(bi,d,zNeu)=>{");
    expect(i).toBeGreaterThan(0);
    const corps = koerperAb(APP, i);
    // La garde du mois clos vient AVANT l'écriture, et la lecture seule aussi.
    expect(corps.indexOf("if(monatSperrt(d))return;")).toBeLessThan(corps.indexOf("mut(w=>"));
    expect(corps).toContain("if(nurLesen)return;");
    // L'écriture passe par `mut`, la porte du plan — jamais par updateWeek nu.
    expect(corps).toContain("mut(w=>{const z=w.blocks[bi].days[d];");
    // Un Zusatz vidé s'efface.
    expect(corps).toContain("if(zusatzLeer(zNeu))delete z.z;else z.z=zNeu;");
    // Et la ligne de Verlauf porte les COMPTES, jamais les textes : une
    // consigne peut nommer une personne et son téléphone.
    expect(corps).toContain('aktion:"schicht_zusatz_geaendert"');
    expect(corps).not.toContain("text:zNeu");
    // Le panneau reçoit `akteur` et `jetzt` : sans personne ni heure, les
    // portes de l'Einweisung REFUSENT, et c'est la règle (F2).
    expect(APP).toContain("akteur={akteurPerson(verlaufAkteur())||DROLE_LABEL[drole]||\"Einsatzplanung\"}");
    expect(APP).toContain("onAendern={(zNeu)=>setZusatz(zDetail.bi,zDetail.d,zNeu)}");
    // La copie sur d'autres jours a sa PROPRE sortie : elle touche d'autres
    // cellules que celle du panneau.
    expect(APP).toContain("onKopieren={(plan)=>zusatzKopieren(zDetail.bi,plan)}");
    expect(APP).toContain('aktion:"schicht_zusatz_kopiert"');
  });

  it("⑭ l'import reconnaît un classeur de Dispo AVANT de le lire comme un Baukasten", () => {
    const i = APP.indexOf("const loadFile=(f)=>{");
    expect(i).toBeGreaterThan(0);
    const corps = APP.slice(i, APP.indexOf("const dispoSchreiben=", i));
    const iErkennen = corps.indexOf("if(dispoErkennen(wb).length){");
    const iParse = corps.indexOf("const p=parseWorkbook(wb);");
    expect(iErkennen).toBeGreaterThan(0);
    expect(iParse).toBeGreaterThan(0);
    // L'ORDRE EST LE FAIT : reconnu d'abord, sinon « Keine Wochenblätter
    // gefunden » sur 54 semaines lisibles.
    expect(iErkennen).toBeLessThan(iParse);
    // La fenêtre par défaut est la semaine SÉLECTIONNÉE (clause 223, 31).
    expect(corps).toContain("const gewaehlt=data&&data.weeks&&data.weeks[wi];");
    // 30.09.2026 · P5 — LA LECTURE A TROIS ÉTATS, ET LE CAS LES COMPTE.
    // Il citait l'appel d'une seule ligne : `dispoLesen` est pure mais elle
    // PEUT lever, et l'aperçu ne s'ouvrait alors pas du tout — personne ne
    // savait ce qui s'était passé. L'écran s'ouvre donc AVANT la lecture
    // (`laedt`), un échec y écrit son motif (`fehler`), et la réussite pose
    // l'ergebnis. Le cas exige désormais les TROIS, dans cet ordre : il
    // mesure plus qu'avant, et il interdit qu'on revienne à l'appel nu.
    expect(corps).toContain("setDispoVorschau({ergebnis:null,laedt:true,fehler:\"\",von,bis,datei:fnameRoh});");
    expect(corps).toContain("const gelesen=dispoLesen(wb,{von,bis});");
    expect(corps).toContain("setDispoVorschau({ergebnis:gelesen,laedt:false,fehler:\"\",von,bis,datei:fnameRoh});");
    expect(corps, "un échec de lecture doit écrire son motif, jamais disparaître")
      .toMatch(/catch\(eLesen\)\{[\s\S]{0,600}fehler:klartextBreit\(String\(/);   // T44-I1 : le motif passe par klartextBreit (AUS = identité)
    const iLaedt = corps.indexOf("laedt:true");
    const iLesen = corps.indexOf("const gelesen=dispoLesen(");
    expect(iLaedt, "l'écran s'ouvre AVANT la lecture").toBeGreaterThan(0);
    expect(iLaedt).toBeLessThan(iLesen);
    // Lot H3 (iv-r1) : entre les deux, une image se peint ; sans elle « laedt » ne se voyait jamais.
    expect(corps.slice(iLaedt, iLesen)).toMatch(/await new Promise\(\(r\)=>\{ if\(typeof requestAnimationFrame==="function"\) requestAnimationFrame/);
    // Et un classeur au format de la maison suit l'ANCIEN chemin, inchangé.
    expect(corps).toContain("stammdatenZusammenfuehren(oldSd,p.stammdaten,");
  });

  it("⑮ la confirmation écrit par dispoZusammenfuehren, après sa photo, et trace l'import", () => {
    const i = APP.indexOf("const dispoSchreiben=async(auswahl)=>{");
    expect(i).toBeGreaterThan(0);
    const corps = APP.slice(i, APP.indexOf("const importSharePoint=", i));
    // LA PHOTO PART AVANT LA PREMIÈRE ÉCRITURE — c'est la voie de retour.
    expect(corps.indexOf("await sSet(EXCEL_IMPORT_BACKUP_KEY,"))
      .toBeLessThan(corps.indexOf("setData(nd);"));
    expect(corps).toContain("dispoZusammenfuehren(i>=0?neueListe[i]:null,e.week)");
    expect(corps).toContain('aktion:"excel_importiert"');
    // LE CLASSEUR NE TOUCHE JAMAIS AU PERSONNEL.
    expect(corps).toContain("stammdaten:data.stammdaten");
    // Un état d'Einweisung ne se pose pas depuis une note importée : aucune
    // des trois portes d'Einweisung n'est appelée par l'écriture d'import.
    expect(corps).not.toContain("einweisungSetzen");
    expect(corps).not.toContain("klassifizierungBestaetigen");
    // Et ce que l'import propose reste « vorgeschlagen ».
    expect(corps).toContain('klassifizierung:"vorgeschlagen"');
    // LA DÉCISION REMPLACE LA PROPOSITION DE B1 — sinon « ignorer » n'ignore
    // rien, et « c'est un contact » compte le texte deux fois.
    expect(corps).toContain('if(z.art==="unbekannt")alt=zs.hinweisEntfernen(alt,id);');
    expect(corps).toContain("if(ziel===zs.IMPORT_ZIEL.IGNORIEREN){posen(alt);continue;}");
    // Et un Zusatz devenu vide ne reste pas sur la cellule.
    expect(corps).toContain("const n=zs.zusatzNormalisieren(zz);if(n)tz.z=n;else delete tz.z;");
  });

  it("⑯ le pont est posé là où l'aperçu se monte, et le banc en porte la copie exacte", () => {
    // Les deux champs, mot pour mot. `LePont` en tête de ce fichier est la
    // recopie de ces deux lignes : si l'une bouge sans l'autre, la mesure
    // d'⑦bis et ⑧ cesserait de mesurer l'écran et mesurerait le banc.
    expect(APP).toContain("roh:z.roh==null?String(z.wert==null?\"\":z.wert):z.roh");
    expect(APP).toContain("unbekannt:typeof z.unbekannt===\"boolean\"?z.unbekannt:z.art===\"unbekannt\"");
    expect(APP).toContain("onBestaetigen={dispoSchreiben}");
  });

  it("⑰ MaterialView a reçu le champ Box et la porte unique", () => {
    const i = APP.indexOf("const setPlanMaterial=(bi,mi,f,v)=>");
    expect(i).toBeGreaterThan(0);
    const corps = koerperAb(APP, i);
    expect(corps).toContain("w.blocks[bi].mat[mi]=matNormalisieren(m);");
    // Le champ n'EXISTE que pour un ATWS — pas un « 0 » grisé ailleurs.
    const tabelle = APP.slice(i, APP.indexOf("</table>", i) + 9);
    // PERF 03.11 : le champ attend la fin de la saisie (GeduldigesFeld, envoi au blur/Entrée) ;
    // la porte reste `setPlanMaterial`, une fois par saisie au lieu d'une fois par touche.
    expect(tabelle).toContain('onCommit={v=>setPlanMaterial(bi,mi,"boxen",v)}');
    expect(tabelle).toContain("{istAtws(m)?<GeduldigesFeld");
    expect(tabelle).toContain('<th>{tt("Box")}</th><th>{tt("Status")}</th>');
  });

  it("⑱ les Stammdaten règlent les combinaisons, à côté des paires, avec leur trace", () => {
    expect(APP).toContain('t="KOMBINATIONEN — EIGENER CODE FÜR EIN PAAR"');
    expect(APP).toContain("setStammdaten({...sd,kombinationen:nr})");
    expect(APP).toContain("kombinationAngelegtEreignis(nachher.wert)");
    expect(APP).toContain("kombinationEntferntEreignis(g.wert)");
    // LE REFUS AUSSI ENTRE AU JOURNAL, avec son motif.
    expect(APP).toContain("kombinationKollisionEreignis(nachher)");
    // Et la section des PAIRES reste : deux listes, deux métiers.
    expect(APP).toContain('t="DOPPELFUNKTIONEN — PAARE FÜR DAS PLANMENÜ"');
  });

  it("⑲ le bulletin et le Nachweis disent la règle de la paie quand une paire est présente", () => {
    expect(APP).toContain("kombiLohnHinweis(sd)?\"<div class=foot>\"+kombiLohnHinweis(sd)+\"</div>\":\"\"");
    expect(APP).toContain("{kombiLohnHinweis(sd)&&<div className=\"hint\"");
    const nw = lire("src/modules/lohn/components/NachweisTab.jsx");
    expect(nw).toContain("kombiLohnHinweis");
    expect(nw).toContain("{kombiLohnHinweis(sd) && <div className=\"hint\">{tt(kombiLohnHinweis(sd))}</div>}");
  });

  it("⑳ les deux codes d'action neufs portent leur libellé", () => {
    expect(AKTION_LABEL.schicht_zusatz_geaendert).toBeTruthy();
    expect(AKTION_LABEL.schicht_zusatz_kopiert).toBeTruthy();
  });
});
