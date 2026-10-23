// ============================================================
//  BUGS-947 / L11 · S100-2 — « en mode tables, les deux portes de correction
//  ne cherchent que dans le miroir KV » (chat/repository.js).
//
//  LE CAS. Le fil s'affiche depuis `tables.nachrichten` : les ids sont les
//  uuid de la table. La facade envoyait pourtant ces uuid a
//  `kv.nachrichtBearbeiten`, qui les cherche dans le miroir, ou les ids
//  viennent de `kv.senden` (`c-…`). Rien n'etait trouve, `darfBearbeiten`
//  rendait « nichtGefunden », et l'homme qui se corrigeait DANS sa fenetre de
//  trente minutes recevait un refus : la promesse du 04.09 (R6, « on TIENT la
//  promesse des 30 minutes ») ne tenait que dans un mode.
//
//  CE BANC MESURE TROIS CHOSES.
//    ① LE JUGE, pour de vrai : les deux decisions sont extraites, pures, et
//       les DEUX backends les appellent — une regle recopiee a deux endroits
//       se defait a l'un des deux (Q30/A1).
//    ② LA LECTURE D'UNE LIGNE, pour de vrai : `tablesZeileZuNachricht`, dont
//       depend tout le reste (l'identite de l'auteur, la fenetre, la marque
//       de retrait).
//    ③ LE CABLAGE, par lecture de la source : la maison mesure le backend
//       `tables` ainsi depuis le 02.09 (banc R16) — ni jsdom ni client
//       supabase en banc.
//
//  CE QUI RESTE, DIT PLUTOT QUE CACHE : une ligne ecrite AVANT ce correctif ne
//  porte pas `von_ma_id`. Pour celle-la, `vonId` retombe sur `autor_id` (le
//  compte), que l'ecran ne tient pas : sa correction reste refusee
//  « nichtMeins ». Rattrapable par un remplissage de `von_ma_id` depuis
//  `source_id`, hors de ce lot — signale au rapport.
// ============================================================
import { describe, it, expect } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  bearbeitenEntscheid, zuruecknehmenEntscheid, tablesZeileZuNachricht,
  istRejeuKollision,
} from "../../../modules/chat/repository.js";
import { BEARBEITEN_FENSTER_MIN } from "../../../modules/chat/logic.js";

const SRC = readFileSync(path.join(process.cwd(), "src", "modules", "chat",
  "repository.js"), "utf8");
const ohneKommentar = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[ \t]*\/\/.*$/gm, "");

const JETZT = Date.parse("2026-10-16T09:00:00.000Z");
const MEINS = "ma-117";
/** Un message a moi, envoye il y a `min` minutes. */
const mein = (min, o = {}) => ({
  id: "4f1a0c66-0000-4000-8000-000000000001", text: "Treffpunkt 05:30",
  vonId: MEINS, ts: new Date(JETZT - min * 60000).toISOString(),
  dateiId: null, dateiName: null, zurueckgezogen: false, ...o });

// ------------------------------------------------------------
//  ① LE JUGE
// ------------------------------------------------------------
describe("BUGS-947 L11 · S100-2 ① le juge de la correction, exerce", () => {
  const juge = (alt, opt) => bearbeitenEntscheid(alt, { michId: MEINS, jetzt: JETZT, ...opt });

  it("dans la fenetre, sur mon message : la correction passe", () => {
    const e = juge(mein(5), { text: "Treffpunkt 06:30" });
    expect(e.ok).toBe(true);
    expect(e.text).toBe("Treffpunkt 06:30");
    expect(e.bearbeitetAm).toBe(new Date(JETZT).toISOString());
  });

  it("les quatre verrous rendent leur MOTIF, jamais une phrase", () => {
    expect(juge(null, { text: "x" }).verboten).toBe("nichtGefunden");
    expect(juge(mein(5), { text: "x", nurLesen: true }).verboten).toBe("nurLesen");
    expect(juge(mein(5), { text: "x", archiviert: true }).verboten).toBe("archiviert");
    expect(juge(mein(5, { zurueckgezogen: true }), { text: "x" }).verboten).toBe("zurueckgezogen");
    expect(juge(mein(5, { vonId: "ma-412" }), { text: "x" }).verboten).toBe("nichtMeins");
    expect(juge(mein(5), { text: "x", michId: null }).verboten).toBe("nichtMeins");
  });

  it("la fenetre est une MESURE : trente minutes, pas une de plus", () => {
    expect(juge(mein(BEARBEITEN_FENSTER_MIN - 0.5), { text: "x" }).ok).toBe(true);
    expect(juge(mein(BEARBEITEN_FENSTER_MIN + 0.5), { text: "x" }).verboten)
      .toBe("fensterAbgelaufen");
  });

  it("une date illisible ne prouve pas que la fenetre est ouverte", () => {
    expect(juge(mein(1, { ts: "irgendwann" }), { text: "x" }).verboten).toBe("fensterAbgelaufen");
  });

  it("une correction VIDE n'est pas une correction : elle passe par le retrait", () => {
    expect(juge(mein(5), { text: "   " }).leer).toBe(true);
    // …sauf si la bulle garde une piece jointe : il reste quelque chose a voir.
    expect(juge(mein(5, { dateiName: "zufahrt.jpg" }), { text: "" }).ok).toBe(true);
  });

  it("une correction qui ne change rien se declare, elle n'ecrit pas", () => {
    expect(juge(mein(5), { text: "Treffpunkt 05:30" }).unveraendert).toBe(true);
    expect(juge(mein(5), { text: "  Treffpunkt 05:30  " }).unveraendert, "espaces nettoyes des deux cotes").toBe(true);
  });
});

describe("BUGS-947 L11 · S100-2 ① le juge du retrait, exerce", () => {
  const juge = (alt, opt) => zuruecknehmenEntscheid(alt, { michId: MEINS, jetzt: JETZT, ...opt });

  it("avec un motif, dans la fenetre, sur mon message : le retrait passe", () => {
    const e = juge(mein(5), { grund: "Falsche Uhrzeit" });
    expect(e.ok).toBe(true);
    expect(e.grund).toBe("Falsche Uhrzeit");
    expect(e.zurueckgezogenAm).toBe(new Date(JETZT).toISOString());
  });

  it("SANS motif, rien n'est retire — le texte disparait pour tout le fil", () => {
    expect(juge(mein(5), { grund: "" }).verboten).toBe("grund");
    expect(juge(mein(5), { grund: "   " }).verboten).toBe("grund");
    expect(juge(mein(5), {}).verboten).toBe("grund");
  });

  it("les verrous passent AVANT le motif : un refus de droit n'est pas un oubli de motif", () => {
    expect(juge(mein(5, { vonId: "ma-412" }), { grund: "" }).verboten).toBe("nichtMeins");
    expect(juge(mein(99), { grund: "" }).verboten).toBe("fensterAbgelaufen");
  });
});

// ------------------------------------------------------------
//  ② LA LECTURE D'UNE LIGNE
// ------------------------------------------------------------
describe("BUGS-947 L11 · S100-2 ② une ligne `nachrichten` lue comme un message", () => {
  const zeile = (o = {}) => ({
    id: "4f1a0c66-0000-4000-8000-000000000001",
    konversation_id: "kid", autor_id: "konto-9", von_ma_id: MEINS, von_rolle: null,
    text: "Treffpunkt 05:30", datei_id: null, datei_name: null, gepinnt: false,
    sende_schluessel: "env-7f3a", zurueckgezogen: false, zurueckgezogen_am: null,
    bearbeitet_am: null, created_at: "2026-10-16T08:55:00.000Z", ...o });

  it("`vonId` est le MITARBEITER, celui que l'ecran tient — pas le compte", () => {
    // Sans cela, `darfBearbeiten` comparait un uuid de compte au `michId` de la
    // session (l'id v1) : tout message etait « nichtMeins ».
    expect(tablesZeileZuNachricht(zeile()).vonId).toBe(MEINS);
    expect(tablesZeileZuNachricht(zeile()).kontoId, "le compte reste lisible").toBe("konto-9");
  });

  it("une ligne ANCIENNE, sans `von_ma_id`, retombe sur le compte (reste declare)", () => {
    expect(tablesZeileZuNachricht(zeile({ von_ma_id: null })).vonId).toBe("konto-9");
    expect(tablesZeileZuNachricht(zeile({ von_ma_id: "  " })).vonId).toBe("konto-9");
  });

  it("les trois marques des portes traversent la lecture", () => {
    const m = tablesZeileZuNachricht(zeile({
      zurueckgezogen: true, zurueckgezogen_am: "2026-10-16T09:00:00.000Z",
      bearbeitet_am: "2026-10-16T08:58:00.000Z", text: null }));
    expect(m.zurueckgezogen).toBe(true);
    expect(m.zurueckgezogenAm).toBe("2026-10-16T09:00:00.000Z");
    expect(m.bearbeitetAm).toBe("2026-10-16T08:58:00.000Z");
    expect(m.text, "une bulle retiree n'a plus de texte").toBe("");
  });

  it("…et une bulle retiree est bien refusee par le juge (la boucle est fermee)", () => {
    const m = tablesZeileZuNachricht(zeile({ zurueckgezogen: true, text: null }));
    expect(bearbeitenEntscheid(m, { text: "x", michId: MEINS, jetzt: JETZT }).verboten)
      .toBe("zurueckgezogen");
  });

  it("la fenetre se compte sur `created_at`, l'heure du SERVEUR", () => {
    const m = tablesZeileZuNachricht(zeile({ created_at: new Date(JETZT - 31 * 60000).toISOString() }));
    expect(bearbeitenEntscheid(m, { text: "x", michId: MEINS, jetzt: JETZT }).verboten)
      .toBe("fensterAbgelaufen");
  });

  it("le nom de la piece jointe vient de la ligne, avec le repli d'hier", () => {
    expect(tablesZeileZuNachricht(zeile({ datei_name: "zufahrt.jpg" })).dateiName).toBe("zufahrt.jpg");
    expect(tablesZeileZuNachricht(zeile({ datei_id: "d-1" })).dateiName).toBe("Datei");
    expect(tablesZeileZuNachricht(zeile()).dateiName).toBe(null);
  });

  it("une ligne absente rend `null`, pas un message vide", () => {
    expect(tablesZeileZuNachricht(null)).toBe(null);
  });
});

// ------------------------------------------------------------
//  ③ LE CABLAGE
// ------------------------------------------------------------
describe("BUGS-947 L11 · S100-2 ③ le cablage, lu a la source", () => {
  const FASSADE = (() => {
    const t = ohneKommentar(SRC);
    const a = t.indexOf("async nachrichtBearbeiten(konvId, nachrichtId, opt) {");
    const b = t.indexOf("async lesungZuruecknehmen(", a);
    return t.slice(a, b > a ? b : a + 2000);
  })();

  it("les deux portes de la facade passent par le backend du moment", () => {
    expect(FASSADE.length).toBeGreaterThan(100);
    expect(FASSADE, "la facade va encore TOUJOURS au KV")
      .not.toMatch(/return kv\.nachricht(Bearbeiten|Zuruecknehmen)\(/);
    expect((FASSADE.match(/backends\[chatBackend\(\)\]\.nachricht/g) || []).length).toBe(2);
  });

  it("le backend `tables` porte bien les deux portes", () => {
    const bloc = ohneKommentar(SRC.slice(SRC.indexOf("const tables = {"),
      SRC.indexOf("const backends = {")));
    expect(bloc).toContain("async nachrichtBearbeiten(");
    expect(bloc).toContain("async nachrichtZuruecknehmen(");
    expect(bloc, "le juge partage n'est pas appele").toContain("bearbeitenEntscheid(alt, opt)");
    expect(bloc, "le juge partage n'est pas appele").toContain("zuruecknehmenEntscheid(alt, opt)");
    expect(bloc, "le miroir KV n'est plus ecrit").toMatch(/kv\.nachrichtBearbeiten\(konvId, nachrichtId, opt\)\s*\n?\s*\.catch/);
    expect(bloc, "le miroir KV n'est plus ecrit").toMatch(/kv\.nachrichtZuruecknehmen\(konvId, nachrichtId, opt\)\s*\n?\s*\.catch/);
  });

  it("le backend `kv` appelle le MEME juge — une regle, pas deux copies", () => {
    const bloc = ohneKommentar(SRC.slice(SRC.indexOf("const kv = {"),
      SRC.indexOf("//  Backend TABLES")));
    expect(bloc).toContain("bearbeitenEntscheid(alt, { text, michId, jetzt, archiviert, nurLesen })");
    expect(bloc).toContain("zuruecknehmenEntscheid(alt, { michId, grund, jetzt, archiviert, nurLesen })");
    expect(bloc, "une seconde copie de la regle des 30 minutes subsiste")
      .not.toContain("darfBearbeiten(alt,");
  });

  it("la lecture du fil rapporte les colonnes dont les portes ont besoin", () => {
    for (const spalte of ["von_ma_id", "zurueckgezogen", "zurueckgezogen_am", "bearbeitet_am"]) {
      expect(SRC, `${spalte} n'est pas lue`).toContain(spalte);
    }
    const lesen = ohneKommentar(SRC.slice(SRC.indexOf("const tables = {")));
    expect(lesen.slice(0, lesen.indexOf("async senden(")))
      .toContain("tablesZeileZuNachricht(r,");
  });

  it("l'ecriture d'un envoi porte la clef et le Mitarbeiter (S099-7 + S100-2)", () => {
    const senden = (() => {
      const t = ohneKommentar(SRC.slice(SRC.indexOf("const tables = {")));
      const a = t.indexOf("async senden(");
      return t.slice(a, t.indexOf("async nachrichtBearbeiten(", a));
    })();
    expect(senden).toContain("zeile.sende_schluessel = schluessel");
    expect(senden).toContain("zeile.von_ma_id = vonMaId");
    expect(senden, "la collision d'unicite n'est pas reconnue").toContain("istRejeuKollision(error)");
  });
});

// ------------------------------------------------------------
//  S099-7 · la serrure que la base tient
// ------------------------------------------------------------
describe("BUGS-947 L11 · S099-7 — le rejeu est refuse par la base, pas par la RAM", () => {
  it("la violation de l'index d'unicite est reconnue par son CODE", () => {
    expect(istRejeuKollision({ code: "23505", message: "duplicate key" })).toBe(true);
  });

  it("…et par son nom quand le code manque", () => {
    expect(istRejeuKollision({
      message: 'duplicate key value violates unique constraint "nachrichten_sende_schluessel_unique"',
    })).toBe(true);
  });

  it("une panne ORDINAIRE n'est pas un rejeu — elle doit lever", () => {
    expect(istRejeuKollision({ code: "42501", message: "permission denied" })).toBe(false);
    expect(istRejeuKollision({ message: "Failed to fetch" })).toBe(false);
    expect(istRejeuKollision(null)).toBe(false);
    expect(istRejeuKollision({ code: "23505" }), "le code seul suffit").toBe(true);
  });

  it("une autre contrainte unique ne se fait pas passer pour un rejeu de clef", () => {
    expect(istRejeuKollision({
      message: 'duplicate key value violates unique constraint "nachrichten_source_id_unique"',
    })).toBe(false);
  });
});
