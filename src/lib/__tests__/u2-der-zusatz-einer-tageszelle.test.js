// ============================================================
//  UPDATE 2 · 29.09.2026 — LE ZUSATZ D'UNE CELLULE DE JOUR (`z`).
//
//  Concept section 3 phase B, clause 219 : « la saisie distingue six familles,
//  et chacune a sa place dans le modèle ». Le relevé D1 a mesuré ce qui
//  manquait : 82 cellules du classeur de la Dispo n'ont AUCUN champ où aller,
//  et 22 avertissements tombent dans un `kritisch` que rien n'alimente.
//
//  DEUX ÉTAGES.
//    UNITÉ  — `zusatzNormalisieren`, `zusatzLeer`, `zusatzZusammenfassen` :
//             la porte unique et les badges de la cellule.
//    CHAÎNE — `packWeek`/`unpackWeek` (index 14), l'export et l'import Excel
//             de la maison (ligne `Z`), et les tables P1 du repository.
//
//  LES TROIS INVARIANTS QUI NE SE NÉGOCIENT PAS.
//    · Une valeur importée garde son texte d'origine dans `roh`, au caractère
//      près — D1 a mesuré « ACHTUNG  MAßNAHME … » à 38 caractères, deux
//      espaces après ACHTUNG et une espace finale comprises.
//    · Une valeur HORS CATALOGUE s'efface, elle ne retombe jamais sur un
//      défaut : un `status` inconnu rabattu sur `zu_tun` affirmerait qu'une
//      Einweisung reste à faire alors que personne ne le sait (n°450).
//    · Une semaine SANS Zusatz garde exactement le volume qu'elle avait :
//      même doctrine que `maId`, `zweitfunktion`, `sid` et `boxen`.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { packWeek, unpackWeek, emptyBlock, leererTag,
  zusatzNormalisieren, zusatzLeer, zusatzZusammenfassen } from "../woche.js";
import { parseWorkbook, exportWorkbook } from "../excel.js";
import { weekToRows, rowsToWeek } from "../../data/repositories/planung.js";

// `exportWorkbook` finit par `XLSX.writeFile` : sans ce filet, le banc
// déposerait un vrai classeur dans le dépôt à chaque course. On capture le
// classeur AVANT l'écriture ; tout le reste de `xlsx` reste le vrai.
const GEFANGEN = vi.hoisted(() => ({ wb: null }));
vi.mock("xlsx", async (echtLaden) => {
  const echt = await echtLaden();
  return { ...echt, writeFile: (wb) => { GEFANGEN.wb = wb; } };
});

const TAG = "14.09-20.09.26";
const MONTAG = new Date(2026, 8, 14).toISOString();
/** Le texte mesuré par D1, au caractère près : deux espaces après ACHTUNG,
 *  une espace finale, et le `ß` en U+00DF. C'est la pierre de touche de
 *  l'invariant `roh`, et il ne porte ni nom ni téléphone. */
const ACHTUNG = "ACHTUNG  MAßNAHME IST NICHT VON JOSAN ";

/** Un Zusatz qui remplit les six familles du concept. Les personnes et les
 *  numéros sont INVENTÉS — le classeur de la Dispo porte des coordonnées
 *  réelles, aucune n'entre dans le dépôt. */
const zVoll = () => ({
  kontakte: [
    { art: "einweisung_sas", name: "T. Muster", tel: "01512345678", ort: "Bf Beispielstadt",
      zeit: "20:30", geltung: "schicht", quelle: "import", roh: "Einweisung SAS: T. Muster: 01512345678" },
    { art: "ansprechpartner", name: "L. Beispiel", tel: "01761234567", geltung: "baustelle", quelle: "hand" },
  ],
  hinweise: [
    { id: "dispo:B34", kategorie: "organisation", kritisch: true, text: "ACHTUNG MAßNAHME IST NICHT VON JOSAN",
      geltung: "schicht", quelle: "import", roh: ACHTUNG, klassifizierung: "vorgeschlagen" },
    { id: "dispo:G9", kategorie: "dokumente", text: "Alle Unterlagen in Papierform mitnehmen",
      geltung: "schicht", quelle: "import", roh: "Alle Unterlagen in Papierform mitnehmen", klassifizierung: "vorgeschlagen" },
  ],
  bemerkungen: [{ id: "hand:1", text: "Zufahrt über Tor 3", autor: "Einsatzleitung",
    zeit: "2026-09-28T09:00:00.000Z", kategorie: "organisation", geltung: "baustelle", quelle: "hand" }],
  eigentum: { massnahme: "fremd", quelle: "import", roh: ACHTUNG },
  einweisung: { pflicht: true, status: "geplant", quelle: "hand", zeit: "2026-09-28T10:00:00.000Z" },
  artDerArbeit: "Vegetationsarbeiten",
  sipla: "SIPLA 2026-118",
  unterlagen: "Betra, SiPla, Erdungsnachweis",
});

/** Une semaine d'un Kasten, le lundi planifié, avec ou sans Zusatz. */
function woche(mitZusatz) {
  const b = emptyBlock();
  b.titles[0] = "Beispielstadt Nord";
  b.days[0] = { ...b.days[0], uhrzeit: "06:00 - 14:30", kunde: "DB InfraGO", anr: "A719293",
    tp: "Parkplatz Süd", ap: "L. Beispiel : 01761234567" };
  if (mitZusatz) b.days[0].z = zVoll();
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

// ============================================================
//  UNITÉ · la porte unique du Zusatz
// ============================================================
describe("UNITÉ · zusatzNormalisieren", () => {
  it("① un Zusatz vide, ou fait de coquilles, rend `null` — il ne reste rien à écrire", () => {
    expect(zusatzNormalisieren(null)).toBeNull();
    expect(zusatzNormalisieren({})).toBeNull();
    expect(zusatzNormalisieren({ kontakte: [], hinweise: [], bemerkungen: [] })).toBeNull();
    expect(zusatzNormalisieren("texte")).toBeNull();
    // Un contact qui ne porte que sa source ne dit rien : le garder ferait
    // croire à l'écran qu'un contact existe.
    expect(zusatzNormalisieren({ kontakte: [{ quelle: "import" }] })).toBeNull();
    expect(zusatzNormalisieren({ hinweise: [{ kategorie: "sicherheit" }] })).toBeNull();
    expect(zusatzLeer({})).toBe(true);
    expect(zusatzLeer(zVoll())).toBe(false);
  });

  it("② une valeur HORS CATALOGUE s'efface, elle ne retombe sur aucun défaut", () => {
    const z = zusatzNormalisieren({
      hinweise: [{ text: "x", kategorie: "aufenthalt", geltung: "woche", quelle: "roboter", klassifizierung: "sicher" }],
      kontakte: [{ name: "T. Muster", art: "chef" }],
      eigentum: { massnahme: "vielleicht", personal: "josan" },
      einweisung: { status: "aufenthalt", pflicht: true },
    });
    const h = z.hinweise[0];
    for (const f of ["kategorie", "geltung", "quelle", "klassifizierung"])
      expect(Object.prototype.hasOwnProperty.call(h, f), `${f} hors catalogue`).toBe(false);
    expect(h.text).toBe("x");
    expect(Object.prototype.hasOwnProperty.call(z.kontakte[0], "art")).toBe(false);
    expect(z.kontakte[0].name).toBe("T. Muster");
    // Le plus dangereux des quatre : un `status` inconnu rabattu sur « zu_tun »
    // dirait qu'une Einweisung reste à faire alors que personne ne le sait.
    expect(Object.prototype.hasOwnProperty.call(z.einweisung, "status")).toBe(false);
    expect(z.einweisung.pflicht).toBe(true);
    expect(Object.prototype.hasOwnProperty.call(z.eigentum, "massnahme")).toBe(false);
    expect(z.eigentum.personal).toBe("josan");
  });

  it("③ `roh` garde le texte d'origine au caractère près, `text` est nettoyé", () => {
    const z = zusatzNormalisieren({ hinweise: [{ text: ACHTUNG, roh: ACHTUNG }] });
    expect(z.hinweise[0].roh).toBe(ACHTUNG);
    expect(z.hinweise[0].roh).toHaveLength(38);
    expect(z.hinweise[0].text, "le texte affichable est réduit").toBe("ACHTUNG MAßNAHME IST NICHT VON JOSAN");
  });

  it("④ elle est PURE : l'entrée n'est jamais touchée", () => {
    const entree = zVoll();
    const avant = JSON.stringify(entree);
    const sortie = zusatzNormalisieren(entree);
    expect(JSON.stringify(entree)).toBe(avant);
    expect(sortie).not.toBe(entree);
    expect(sortie.hinweise).not.toBe(entree.hinweise);
  });

  it("⑤ `kritisch` n'est gardé que s'il est un VRAI booléen — « ja » n'est pas un fait", () => {
    expect(zusatzNormalisieren({ hinweise: [{ text: "a", kritisch: true }] }).hinweise[0].kritisch).toBe(true);
    expect(zusatzNormalisieren({ hinweise: [{ text: "a", kritisch: false }] }).hinweise[0].kritisch).toBe(false);
    const h = zusatzNormalisieren({ hinweise: [{ text: "a", kritisch: "ja" }] }).hinweise[0];
    expect(Object.prototype.hasOwnProperty.call(h, "kritisch"), "absent se lit « à renseigner »").toBe(false);
  });
});

describe("UNITÉ · zusatzZusammenfassen, les badges de la cellule", () => {
  it("⑥ elle compte les notes, les contacts, et rend des CODES, jamais un mot d'écran", () => {
    const s = zusatzZusammenfassen(zVoll());
    expect(s.leer).toBe(false);
    expect(s.hinweise).toBe(2);
    expect(s.bemerkungen).toBe(1);
    expect(s.notizen).toBe(3);
    expect(s.kontakte).toBe(2);
    expect(s.kontakt).toBe(true);
    expect(s.kritisch).toBe(true);
    expect(s.fremd).toBe(true);
    expect(s.alarm).toBe(true);
    expect(s.zuKlaeren, "les deux notes importées attendent leur confirmation").toBe(2);
    expect(s.einweisung).toBe("geplant");
    expect(s.einweisungOffen).toBe(true);
    expect(s.prioritaet).toBe("kritisch");
    for (const v of Object.values(s)) expect(typeof v === "string" ? /^[a-z_]*$/.test(v) : true).toBe(true);
  });

  it("⑦ une cellule vide rend un résumé vide, et rien n'y est inventé", () => {
    const s = zusatzZusammenfassen(null);
    expect(s.leer).toBe(true);
    expect(s.notizen).toBe(0);
    expect(s.kontakt).toBe(false);
    expect(s.kritisch).toBe(false);
    expect(s.einweisung).toBe("");
    expect(s.einweisungOffen).toBe(false);
    expect(s.prioritaet).toBe("normal");
  });

  it("⑧ une Einweisung dont l'obligation est INCONNUE ne déclenche aucun badge", () => {
    // `pflicht` absent ne se lit pas « pas d'obligation » : absent = inconnu,
    // et un inconnu ne se montre pas comme un fait (n°450).
    const s = zusatzZusammenfassen({ einweisung: { status: "zu_tun" } });
    expect(s.einweisungOffen).toBe(false);
    expect(s.prioritaet).toBe("normal");
    const due = zusatzZusammenfassen({ einweisung: { pflicht: true, status: "zu_tun" } });
    expect(due.einweisungOffen).toBe(true);
    expect(due.prioritaet).toBe("wichtig");
    const fait = zusatzZusammenfassen({ einweisung: { pflicht: true, status: "nachweis_erhalten" } });
    expect(fait.einweisungOffen).toBe(false);
  });
});

// ============================================================
//  CHAÎNE · le magasin compact (index 14)
// ============================================================
describe("CHAÎNE · packWeek / unpackWeek", () => {
  it("⑨ une semaine SANS Zusatz garde exactement le volume qu'elle avait", () => {
    const p = packWeek(woche(false));
    const jour = p.blocks[0].d[0];
    expect(jour, "treize champs + le sid, rien de plus").toHaveLength(14);
    const relu = unpackWeek(p);
    expect(Object.prototype.hasOwnProperty.call(relu.blocks[0].days[0], "z")).toBe(false);
  });

  it("⑩ le Zusatz voyage à l'INDEX 14, et revient entier", () => {
    const p = packWeek(woche(true));
    const jour = p.blocks[0].d[0];
    expect(jour).toHaveLength(15);
    expect(jour[14].eigentum.massnahme).toBe("fremd");
    const relu = unpackWeek(p);
    const z = relu.blocks[0].days[0].z;
    expect(z.hinweise).toHaveLength(2);
    expect(z.hinweise[0].roh, "le texte d'origine survit au magasin").toBe(ACHTUNG);
    expect(z.kontakte).toHaveLength(2);
    expect(z.einweisung).toEqual({ pflicht: true, status: "geplant", quelle: "hand", zeit: "2026-09-28T10:00:00.000Z" });
    expect(z.artDerArbeit).toBe("Vegetationsarbeiten");
    expect(z.sipla).toBe("SIPLA 2026-118");
    expect(z.unterlagen).toBe("Betra, SiPla, Erdungsnachweis");
    // L'existant ne change ni de nom ni de sens.
    expect(relu.blocks[0].days[0].tp).toBe("Parkplatz Süd");
    expect(relu.blocks[0].days[0].anr).toBe("A719293");
    expect(packWeek(relu)).toEqual(p);
  });

  it("⑪ un Zusatz VIDE ne s'écrit pas, et n'allonge pas la cellule", () => {
    const w = woche(false);
    w.blocks[0].days[0].z = { kontakte: [], hinweise: [] };
    expect(packWeek(w).blocks[0].d[0]).toHaveLength(14);
  });

  it("⑫ un Zusatz SANS sid complète l'index 13 à vide, pour que la position tienne", () => {
    const b = emptyBlock();
    b.titles[0] = "Beispielstadt Nord";
    // Une cellule bâtie à la main, hors `leererTag` : elle n'a pas de `sid`.
    b.days[0] = { uhrzeit: "06:00 - 14:30", kunde: "DB InfraGO", anr: "", ln: "", lo: "", re: "",
      status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", z: { sipla: "SIPLA 7" } };
    const jour = packWeek({ tag: TAG, monday: MONTAG, blocks: [b] }).blocks[0].d[0];
    expect(jour).toHaveLength(15);
    expect(jour[13]).toBe("");
    expect(jour[14]).toEqual({ sipla: "SIPLA 7" });
  });

  it("⑬ une semaine ANCIENNE se relit et se réécrit sans gagner d'index 14", () => {
    const alt = { tag: TAG, monday: MONTAG, blocks: [{ a: "", rn: "", t: ["Alt", "", "", "", "", "", ""],
      d: [
        // La forme d'avant F1 : treize cases, ni sid ni Zusatz.
        ["06:00 - 14:30", "DB", "A-1", "", "", "", "", "", "", "", "", "", ""],
        // La forme de F1 : quatorze cases, un sid figé.
        ["07:00 - 15:00", "SPITZKE", "A-2", "", "", "", "", "", "", "", "", "", "", "s1-fest"],
      ], p: [], m: [] }] };
    const neu = packWeek(unpackWeek(alt)).blocks[0].d;
    expect(neu[1], "la cellule qui portait déjà son sid revient octet pour octet").toEqual(alt.blocks[0].d[1]);
    for (const [i, cellule] of neu.entries())
      expect(cellule.length, `jour ${i} : aucune case d'index 14`).toBeLessThanOrEqual(14);
    const relu = unpackWeek(alt);
    for (const D of relu.blocks[0].days)
      expect(Object.prototype.hasOwnProperty.call(D, "z"), "rien n'est inventé à la relecture").toBe(false);
    expect(relu.blocks[0].days[1].sid).toBe("s1-fest");
  });

  it("⑭ `leererTag` ne porte aucun Zusatz — la cellule qui naît n'a rien à dire", () => {
    const t = leererTag("s-neu");
    expect(Object.prototype.hasOwnProperty.call(t, "z")).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(emptyBlock().days[3], "z")).toBe(false);
  });
});

// ============================================================
//  CHAÎNE · l'export et l'import Excel de la maison
// ============================================================
describe("CHAÎNE · le Baukasten Excel porte le Zusatz", () => {
  const daten = (w) => ({ weeks: [w], stammdaten: { mitarbeiter: [], verbrauch: 8, preis: 2 } });
  /** Les marqueurs de la colonne A, dans l'ordre : c'est la forme de la feuille. */
  function marker(ws) {
    const out = [];
    for (let r = 1; r <= 200; r++) { const c = ws[`A${r}`]; if (c && c.v) out.push(String(c.v)); }
    return out;
  }

  it("⑮ un Kasten SANS Zusatz produit la feuille d'avant : aucune ligne `Z`", () => {
    GEFANGEN.wb = null;
    exportWorkbook(daten(woche(false)));
    const ws = GEFANGEN.wb.Sheets[TAG];
    expect(marker(ws)).toEqual(["T", "D", "F", "A", "R", "G", "S", "■"]);
  });

  it("⑯ un Kasten AVEC Zusatz gagne une ligne `Z`, et une seule", () => {
    GEFANGEN.wb = null;
    exportWorkbook(daten(woche(true)));
    const ws = GEFANGEN.wb.Sheets[TAG];
    expect(marker(ws)).toEqual(["T", "D", "F", "A", "R", "Z", "G", "S", "■"]);
  });

  it("⑰ l'aller-retour Excel rend le Zusatz entier, `roh` au caractère près", () => {
    GEFANGEN.wb = null;
    exportWorkbook(daten(woche(true)));
    const { weeks } = parseWorkbook(GEFANGEN.wb);
    expect(weeks).toHaveLength(1);
    const z = weeks[0].blocks[0].days[0].z;
    expect(z, "le Zusatz a traversé le classeur").toBeTruthy();
    expect(z.hinweise).toHaveLength(2);
    // LE PIÈGE : `vv()` appelle `clean()`, qui réduit les espaces DANS le JSON.
    // Lue par `vv`, cette chaîne revenait avec UNE espace et sans son espace
    // finale, et cessait d'être retrouvable dans le classeur d'origine.
    expect(z.hinweise[0].roh).toBe(ACHTUNG);
    expect(z.hinweise[0].roh).toHaveLength(38);
    expect(z.eigentum).toEqual({ massnahme: "fremd", quelle: "import", roh: ACHTUNG });
    expect(z.einweisung.status).toBe("geplant");
    expect(z.kontakte.map((k) => k.art)).toEqual(["einweisung_sas", "ansprechpartner"]);
    expect(z.artDerArbeit).toBe("Vegetationsarbeiten");
    // Et l'existant est intact.
    expect(weeks[0].blocks[0].days[0].tp).toBe("Parkplatz Süd");
    expect(weeks[0].blocks[0].days[0].ap).toBe("L. Beispiel : 01761234567");
  });

  it("⑱ une cellule `Z` ILLISIBLE n'est pas jetée : son texte devient une remarque", () => {
    GEFANGEN.wb = null;
    exportWorkbook(daten(woche(true)));
    const ws = GEFANGEN.wb.Sheets[TAG];
    // La ligne `Z` est la sixième marquée ; son lundi est en colonne F.
    let zeile = 0;
    for (let r = 1; r <= 200; r++) if (ws[`A${r}`] && ws[`A${r}`].v === "Z") zeile = r;
    expect(zeile).toBeGreaterThan(0);
    ws[`F${zeile}`] = { v: "{ceci n'est pas du JSON", t: "s" };
    const { weeks } = parseWorkbook(GEFANGEN.wb);
    const z = weeks[0].blocks[0].days[0].z;
    expect(z.bemerkungen).toHaveLength(1);
    expect(z.bemerkungen[0].roh).toBe("{ceci n'est pas du JSON");
    expect(z.bemerkungen[0].quelle).toBe("import");
  });
});

// ============================================================
//  CHAÎNE · le second chemin d'enregistrement, les tables P1
// ============================================================
describe("CHAÎNE · les tables P1 portent le Zusatz", () => {
  it("⑲ le sidecar l'emporte, et une Schicht sans note écrit la même colonne qu'avant", () => {
    const sans = JSON.parse(weekToRows(woche(false)).schichten[0].notiz).v2kv;
    expect(Object.prototype.hasOwnProperty.call(sans, "z")).toBe(false);
    const avec = JSON.parse(weekToRows(woche(true)).schichten[0].notiz).v2kv;
    expect(avec.z.eigentum.massnahme).toBe("fremd");
    expect(avec.z.hinweise[0].roh).toBe(ACHTUNG);
  });

  it("⑳ l'aller-retour par les tables rend la semaine identique", () => {
    const w = unpackWeek(packWeek(woche(true)));
    const retour = rowsToWeek(w.tag, weekToRows(w).schichten);
    expect(packWeek(retour)).toEqual(packWeek(w));
    expect(retour.blocks[0].days[0].z.hinweise[0].roh).toBe(ACHTUNG);
  });

  it("㉑ un jour qui ne porte QUE des notes est OCCUPÉ — sinon il disparaissait", () => {
    // Sans cette question, un avertissement de propriété ou un contact
    // d'Einweisung posé sur un jour encore sans horaire partait en silence au
    // passage par les tables : le faux succès exact que l'update 2 interdit.
    const b = emptyBlock();
    b.days[3].z = { hinweise: [{ text: "Einweisung fehlt", roh: "Einweisung fehlt", quelle: "import", klassifizierung: "vorgeschlagen" }] };
    const w = { tag: TAG, monday: MONTAG, blocks: [b] };
    const { schichten } = weekToRows(w);
    expect(schichten, "le jeudi est enregistré bien qu'il n'ait ni horaire ni Kunde").toHaveLength(1);
    const retour = rowsToWeek(TAG, schichten);
    expect(retour.blocks[0].days[3].z.hinweise[0].text).toBe("Einweisung fehlt");
    // Et un jour vraiment vide reste vide.
    const leer = weekToRows({ tag: TAG, monday: MONTAG, blocks: [emptyBlock()] });
    expect(leer.schichten).toHaveLength(0);
  });
});
