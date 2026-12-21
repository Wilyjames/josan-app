// ============================================================
//  WORTLAUT 270 ④ — LA QM-FREIGABE DU MODÈLE DE KONTROLLE SE DONNE DANS L'APP.
//  Proprietaire, le 30.09.2026 au soir, à la question « qui la donne, et où
//  l'enregistrer » : « teamleiter , geschaftführen , administrateur ».
//
//  LE FAIT, mesuré sur 22f33dbd : `lib/kontrolle.js` savait ce qu'une
//  libération autorise, et `freigabe` lui arrivait TOUJOURS `null` : aucun
//  écran ne la saisissait, aucun magasin ne la portait. Chaque Kontrollbogen
//  gardait le manque obligatoire « QM-Freigabe der Vorlage » ; aucun ne
//  partait dans l'app ni ne s'y signait.
//
//  CE QUE CE BANC JOUE, du droit à la feuille :
//   ① la matrice : le domaine « qm_freigabe », les trois profils nommés ;
//   ② le magasin : sauvegardé, et il survit à la sortie d'usine (réglage) ;
//   ③ la porte (le vrai storage.js en démo) : libérer, le second appui qui ne
//     réécrit rien, le profil sans droit refusé AVANT le magasin, la mauvaise
//     version et le modèle inconnu refusés, le retrait sans motif refusé, le
//     Verlauf et la cloche ;
//   ④ la feuille : préparée sous la libération, elle n'a plus le manque et
//     porte la libération ; rangée, elle se réimprime telle qu'elle a été
//     préparée ;
//   ⑤ l'écran : le bouton pour les trois, le motif pour les autres, la
//     lecture attendue avant de préparer ;
//   ⑥ l'hôte : PhaseCSchirme lit le magasin et le passe à l'écran.
//
//  DONNÉES INVENTÉES : « Beispielstrecke Ost », les « … Beispiel », 2099.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock } from "../../../lib/woche.js";
import { PHASEC_SCHIRME } from "../../../lib/phasec.js";

const Q = vi.hoisted(() => ({ antworten: new Map(), ansicht: null }));
vi.mock("@tanstack/react-query", async (orig) => ({
  ...(await orig()),
  useQuery: ({ queryKey }) => ({ data: Q.antworten.get(JSON.stringify(queryKey)), isError: false }),
  useQueryClient: () => ({ invalidateQueries: () => {} }),
}));
vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

// L'arbre des modules se paie AVANT la montre (jspdf, la phase C).
await import("../../phasec/PhaseCSchirme.jsx");

const Rq = await import("../../../lib/roles.js");
const B = await import("../../../lib/backup.js");
const G = await import("../../demo/global.js");
const K = await import("../../../lib/kontrolle.js");
const { gabaritFuerDokument } = await import("../../../lib/dokument/gabarite.js");
const { AKTION_LABEL } = await import("../../verlauf/aktionen.js");
const { _resetDemo, notificationsRepository } = await import("../../notifications/repository.js");
const QF = await import("../qmFreigabe.js");
const { DOKUMENTE_QK } = await import("../../../lib/dokument/ablage.js");
const { default: KontrolleVorbereiten } = await import("../components/KontrolleVorbereiten.jsx");
const { default: PhaseCSchirme } = await import("../../phasec/PhaseCSchirme.jsx");

const LIRE = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const KEY = "05.01-11.01.99|0";
// 01.10.2026 · Wortlaut 286, reponse 7 : « passe egalment pat lui ». Le
// Qualitatsmanagement REJOINT les trois profils de la clause 270 point 4 au
// lieu de les remplacer, parce que retirer un droit deja en ligne demanderait
// une raison et que Proprietaire n en a donne aucune. Le nom de la constante reste
// DREI pour les trois que la clause 270 avait nommes, et QM_FREIGABE porte
// l ensemble d aujourd hui : un ENSEMBLE nomme et jamais un nombre, pour
// qu un profil ajoute par megarde se voie encore.
const DREI = ["master", "chefin", "teamleiter"];
const QM_FREIGABE = [...DREI, "qm"];

function wochen() {
  const b = emptyBlock();
  b.titles[0] = "Beispielstrecke Ost";
  for (const d of [0, 1]) b.days[d] = { ...b.days[d], uhrzeit: "06:00-14:00", kunde: "Beispielkunde", sid: `s-bsp-${d}` };
  const p = () => ({ perDay: Array(7).fill(null).map(() => ({})) });
  b.pers = [p()];
  b.pers[0].perDay[0] = { gemeldet: "Anna Beispiel", funktion: "150 SA" };
  b.pers[0].perDay[1] = { gemeldet: "Anna Beispiel", funktion: "150 SA" };
  return [{ tag: "05.01-11.01.99", monday: new Date(2099, 0, 5).toISOString(), blocks: [b] }];
}
const sitzung = (name, drole) => setVerlaufAkteur({ name, rolle: Rq.DROLE_LABEL[drole], drole });
const html = (el) => renderToStaticMarkup(el).replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});
afterEach(() => { setVerlaufAkteur(null); });

// ============================================================
describe("① la matrice : Teamleiter, Geschäftsführung, Administrator", () => {
  it("le domaine existe, et ses profils sont ceux que Proprietaire a nommés", () => {
    expect(Rq.SCHREIB_BEREICHE.qm_freigabe, "le domaine « qm_freigabe »").toBeTruthy();
    expect([...Rq.SCHREIB_BEREICHE.qm_freigabe.standard].sort()).toEqual([...QM_FREIGABE].sort());
    for (const r of QM_FREIGABE) expect(Rq.darfSchreiben("qm_freigabe", r, null), r).toBe(true);
    for (const r of Rq.ALLE_PROFILE.filter((x) => !QM_FREIGABE.includes(x))) {
      expect(Rq.darfSchreiben("qm_freigabe", r, null), `${r} ne libère pas`).toBe(false);
    }
  });
  it("la Geschäftsführung peut le régler comme tout autre domaine, sans jamais retirer l'Administrator", () => {
    expect(Rq.schreibRollen("qm_freigabe", { qm_freigabe: ["chefin"] })).toEqual(["master", "chefin"]);
  });
});

// ============================================================
describe("② le magasin : sauvegardé, et il survit à la sortie d'usine", () => {
  it("state:qm_freigaben est dans la sauvegarde, hors de la portée du reset et du vidage", () => {
    expect(QF.QM_FREIGABEN_KEY).toBe("state:qm_freigaben");
    expect(B.ZUSATZ_BACKUP_KEYS).toContain(QF.QM_FREIGABEN_KEY);
    expect(B.BACKUP_KEYS).toContain(QF.QM_FREIGABEN_KEY);
    expect(B.STATE_KEYS, "un réglage ne part pas avec les tableaux").not.toContain(QF.QM_FREIGABEN_KEY);
    expect(G.KOMPLETT_LEEREN, "un réglage ne part pas à la sortie d'usine").not.toContain(QF.QM_FREIGABEN_KEY);
  });
});

// ============================================================
describe("③ la porte", () => {
  const erteilen = (o = {}) => QF.qmFreigabeRepository.freigabeErteilen({
    vorlage: K.KONTROLLE_VORLAGE_ID, version: K.KONTROLLE_INTERNE_VERSION, von: "Gerda Beispiel", ...o,
  });

  it("la Geschäftsführung libère : la version, le jour, la main et le profil sont rangés", async () => {
    sitzung("Gerda Beispiel", "chefin");
    const r = await erteilen();
    expect(r.art).toBe("erteilt");
    const roh = await sGet(QF.QM_FREIGABEN_KEY, null);
    const f = QF.freigabeVon(roh, K.KONTROLLE_VORLAGE_ID);
    expect(f).toMatchObject({ version: "2.0", von: "Gerda Beispiel", rolle: "chefin" });
    expect(Number.isNaN(Date.parse(f.am)), "le jour est une date").toBe(false);
    expect(K.versionsKonflikt(f).freigegeben, "lib/kontrolle.js la lit telle quelle").toBe(true);
    expect(K.offiziellerExportPruefen(f)).toBeNull();
  });

  it("le Teamleiter et l'Administrator libèrent aussi", async () => {
    for (const [name, drole] of [["Theo Beispiel", "teamleiter"], ["Mara Beispiel", "master"]]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      sitzung(name, drole);
      expect((await erteilen({ von: name })).art, drole).toBe("erteilt");
    }
  });

  it("le second appui ne réécrit rien, et il le dit", async () => {
    sitzung("Gerda Beispiel", "chefin");
    const a = await erteilen();
    const b = await erteilen();
    expect(b.art).toBe("unveraendert");
    expect(b.freigabe.am, "la libération d'origine, et sa date").toBe(a.freigabe.am);
  });

  it("un profil hors du domaine est refusé AVANT le magasin, et le refus dit pourquoi", async () => {
    sitzung("Egon Beispiel", "einsatzleiter");
    await expect(erteilen({ von: "Egon Beispiel" })).rejects.toThrow(/Keine Berechtigung.*QM-Freigabe der Vorlagen/);
    expect(await sGet(QF.QM_FREIGABEN_KEY, null), "rien n'est écrit").toBeNull();
  });

  it("une autre version, ou un modèle inconnu, ne se libère pas", async () => {
    sitzung("Gerda Beispiel", "chefin");
    await expect(erteilen({ version: "3.1" })).rejects.toThrow(K.KONTROLLE_REFUS.falsche_freigabe);
    await expect(erteilen({ vorlage: "JOS-QM-ERFUNDEN" })).rejects.toThrow("Unbekannte Vorlage: keine QM-Freigabe möglich");
    await expect(erteilen({ vorlage: "toString" }), "un nom hérité d'Object n'est pas un modèle")
      .rejects.toThrow("Unbekannte Vorlage");
    expect(await sGet(QF.QM_FREIGABEN_KEY, null)).toBeNull();
  });

  it("le Verlauf porte l'acte, et la cloche sonne chez l'autre profil, pas chez celui qui libère", async () => {
    sitzung("Gerda Beispiel", "chefin");
    await erteilen(); await QF._qmGlockenRuhe();
    const log = (await sGet("state:eventlog", [])).filter((e) => e.aktion === "qm_freigabe_erteilt");
    expect(log).toHaveLength(1);
    expect(log[0]).toMatchObject({ akteur: "Gerda Beispiel", ref: K.KONTROLLE_VORLAGE_ID });
    const glocken = await notificationsRepository.meldungenVomTyp(["qm_freigabe"]);
    // 01.10.2026 : la Geschaeftsfuehrung libere, donc elle ne se previent pas
    // elle meme, et la cloche part chez les DEUX autres profils qui suivent les
    // modeles, le Teamleiter et le Qualitatsmanagement, entre dans la liste par
    // la clause 286 parce que la liberation est sa premiere Aufgabe. L ensemble
    // est nomme et trie : un destinataire ajoute par megarde se verrait.
    expect(glocken.map((n) => n.an).sort()).toEqual(["dispo:qm", "dispo:teamleiter"]);
    for (const n of glocken) expect(n.titel).toBe("QM-Freigabe erteilt");
    for (const n of glocken) expect(n.ziel).toEqual({ view: "postfach" });
  });

  it("le retrait exige son motif ; avec lui, la libération part et le Verlauf garde le motif", async () => {
    sitzung("Theo Beispiel", "teamleiter");
    await erteilen({ von: "Theo Beispiel" });
    await expect(QF.qmFreigabeRepository.freigabeZurueckziehen({ vorlage: K.KONTROLLE_VORLAGE_ID, grund: "  " }))
      .rejects.toThrow("Grund ist Pflicht");
    expect(QF.freigabeVon(await sGet(QF.QM_FREIGABEN_KEY, null), K.KONTROLLE_VORLAGE_ID), "rien n'est retiré sans motif")
      .not.toBeNull();
    const r = await QF.qmFreigabeRepository.freigabeZurueckziehen({
      vorlage: K.KONTROLLE_VORLAGE_ID, grund: "Kopf und Fuß werden neu gesetzt", von: "Theo Beispiel",
    });
    expect(r.art).toBe("zurueckgezogen");
    expect(QF.freigabeVon(await sGet(QF.QM_FREIGABEN_KEY, null), K.KONTROLLE_VORLAGE_ID)).toBeNull();
    const zur = (await sGet("state:eventlog", [])).filter((e) => e.aktion === "qm_freigabe_zurueckgezogen");
    expect(zur).toHaveLength(1);
    expect(zur[0].grund).toBe("Kopf und Fuß werden neu gesetzt");
    const again = await QF.qmFreigabeRepository.freigabeZurueckziehen({ vorlage: K.KONTROLLE_VORLAGE_ID, grund: "noch einmal" });
    expect(again.art, "rien à retirer : le second appui le dit").toBe("unveraendert");
  });

  it("les deux valeurs que le Verlauf montre sont une PHRASE, jamais un objet", async () => {
    // 01.10.2026 — mesuré à l'écran du Verlauf, en démo locale : la ligne du
    // retrait affichait `{"version":"2.0","am":"2026-10-01T03:52:40.555Z",
    // "von":"Proprietaire","rolle":"master"} → —`. Le magasin était juste ; c'est
    // l'affichage qui l'était si peu qu'il se lisait comme une absence, et la
    // date ISO contredisait la règle de la maison (01.10.2026). `vorher` et
    // `nachher` sont ce que le Verlauf met côte à côte : toute la maison y
    // écrit une valeur courte. Le détail structuré reste dans `details`.
    sitzung("Gerda Beispiel", "chefin");
    await erteilen({ von: "Gerda Beispiel" });
    const erteilt = (await sGet("state:eventlog", [])).filter((e) => e.aktion === "qm_freigabe_erteilt")[0];
    expect(erteilt.nachher, "aucune accolade, aucune date ISO").not.toMatch(/[{}]|\d{4}-\d{2}-\d{2}T/);
    expect(erteilt.nachher).toMatch(/^Version 2\.0 · \d{2}\.\d{2}\.\d{4} · Gerda Beispiel$/);
    expect(erteilt.vorher, "rien avant : rien à montrer").toBeNull();
    expect(erteilt.details).toMatchObject({ vorlage: K.KONTROLLE_VORLAGE_ID, version: "2.0" });

    await QF.qmFreigabeRepository.freigabeZurueckziehen({
      vorlage: K.KONTROLLE_VORLAGE_ID, grund: "Kopf und Fuß werden neu gesetzt", von: "Gerda Beispiel",
    });
    const zurueck = (await sGet("state:eventlog", [])).filter((e) => e.aktion === "qm_freigabe_zurueckgezogen")[0];
    expect(zurueck.vorher).toMatch(/^Version 2\.0 · \d{2}\.\d{2}\.\d{4} · Gerda Beispiel$/);
    expect(zurueck.nachher, "après le retrait, il n'y a plus rien à montrer").toBeNull();
  });

  it("la phrase du Verlauf ne s'invente rien : sans jour ni nom, elle dit la version seule", () => {
    expect(QF.freigabeAlsText({ version: "2.0", am: "2026-10-01T03:52:40.555Z", von: "Theo Beispiel" }))
      .toBe("Version 2.0 · 01.10.2026 · Theo Beispiel");
    expect(QF.freigabeAlsText({ version: "2.0", am: null, von: null })).toBe("Version 2.0");
    expect(QF.freigabeAlsText(null), "pas de libération : pas de phrase").toBeNull();
    expect(QF.freigabeAlsText({ am: "2026-10-01T03:52:40.555Z" }), "sans version, il n'y a pas de libération").toBeNull();
  });

  it("les deux codes du Verlauf ont leur libellé (k1676)", () => {
    expect(AKTION_LABEL.qm_freigabe_erteilt).toBe("QM-Freigabe einer Vorlage erteilt");
    expect(AKTION_LABEL.qm_freigabe_zurueckgezogen).toBe("QM-Freigabe einer Vorlage zurückgezogen");
  });
});

// ============================================================
describe("④ la feuille", () => {
  const F = { version: "2.0", am: "2099-01-04T09:00:00.000Z", von: "Gerda Beispiel", rolle: "chefin" };
  const vorbereiten = (freigabe) => K.kontrolleVorbereiten({
    week: wochen()[0], bi: 0, tage: [1], umfang: K.UMFANG_SCHICHT, vorbereitetVon: "Beispiel Dispo", freigabe,
  });

  it("préparée sous la libération : plus de manque, et la libération est sur la feuille", () => {
    const r = vorbereiten(F);
    expect(r.entwurf.zuErgaenzen.some((m) => m.feld === "qm_freigabe")).toBe(false);
    expect(r.entwurf.felder.qm_freigabe).toEqual({
      wert: "Version 2.0 · 04.01.2099 · Gerda Beispiel", schicht: "beleg", herkunft: "QM-Freigabe der Vorlage",
    });
    expect(r.offiziell).toBeNull();
    expect(r.gabarit.kopf.map((k) => k.feld), "l'en-tête a sa ligne").toContain("qm_freigabe");
  });

  it("TÉMOIN — sans elle, le manque obligatoire reste, et rien ne part officiellement", () => {
    const r = vorbereiten(null);
    const m = r.entwurf.zuErgaenzen.find((x) => x.feld === "qm_freigabe");
    expect(m && m.pflicht).toBe(true);
    expect(r.entwurf.felder.qm_freigabe).toBeUndefined();
    expect(r.offiziell.code).toBe("keine_qm_freigabe");
  });

  it("rangée, la feuille se réimprime telle qu'elle a été préparée", () => {
    const mit = vorbereiten(F).entwurf;
    const ohne = vorbereiten(null).entwurf;
    const gMit = gabaritFuerDokument({ ...mit, id: "dok-1" });
    const gOhne = gabaritFuerDokument({ ...ohne, id: "dok-2" });
    expect(gMit.version).toBe("2.0");
    expect(gMit.abschnitte[0].text).toBe(K.KONTROLLE_HINWEISE.konflikt_freigegeben);
    expect(gOhne.version).toBe(K.KONTROLLE_VERSION_OHNE_FREIGABE);
    expect(gOhne.abschnitte[0].text).toBe(K.KONTROLLE_HINWEISE.konflikt_offen);
    // TÉMOIN : la table rendait `kontrolleGabarit(null)` pour TOUT Kontrollbogen.
    expect(K.kontrolleGabarit(null).version, "l'ancien chemin disait « offen » même libérée")
      .toBe(K.KONTROLLE_VERSION_OHNE_FREIGABE);
  });

  it("la ligne de la libération ne s'invente rien : sans nom, le profil ; sans jour, rien", () => {
    expect(K.freigabeText({ version: "2.0", rolle: "teamleiter" })).toBe("Version 2.0 · Teamleiter");
    expect(K.freigabeText(null)).toBe("");
  });
});

// ============================================================
describe("⑤ l'écran de la Kontrolle", () => {
  const rendern = (mehr = {}) => html(createElement(KontrolleVorbereiten, {
    week: wochen()[0], bi: 0, startTag: 1, akteur: "Beispiel Dispo", darfSchreiben: true,
    onVorbereiten: () => {}, ...mehr,
  }));

  it("les trois profils lisent le bouton « Vorlage freigeben », avec la version", () => {
    const h = rendern({ darfFreigeben: true, onFreigeben: () => {}, onFreigabeZurueckziehen: () => {} });
    expect(h).toMatch(/data-testid="kvb-freigeben"[^>]*>✓ Vorlage freigeben · Version 2\.0/);
    expect(h).not.toContain("kvb-freigabe-zurueckziehen");
  });

  it("libérée : le jour, la main, et le retrait à la place du bouton", () => {
    const h = rendern({
      freigabe: { version: "2.0", am: "2099-01-04T09:00:00.000Z", von: "Gerda Beispiel", rolle: "chefin" },
      darfFreigeben: true, onFreigeben: () => {}, onFreigabeZurueckziehen: () => {},
    });
    expect(h).toMatch(/data-testid="kvb-version">Vorlage 2\.0</);
    expect(h).toMatch(/data-testid="kvb-freigabe-stand">04\.01\.2099 · Gerda Beispiel</);
    expect(h).toContain('data-testid="kvb-freigabe-zurueckziehen"');
    expect(h).not.toContain('data-testid="kvb-freigeben"');
  });

  it("les autres lisent QUI peut libérer, et aucun bouton", () => {
    const h = rendern({ darfFreigeben: false, freigabeRollen: DREI });
    expect(h).toContain("Freigeben können: Administrator, Geschäftsführung, Teamleiter");
    expect(h).not.toContain("kvb-freigeben");
  });

  // Lot H3 (Wortlaut 473, arbitrage de la coordination sur kontrolle-vorbereiten-r9) :
  // « qui peut libérer » ne dépend pas de l'état. Sur un modèle DÉJÀ libéré, un profil
  // sans droit le lit aussi, et ne voit ni libérer ni retirer.
  it("modèle libéré : les autres lisent aussi QUI peut libérer, et aucun geste", () => {
    const h = rendern({
      freigabe: { version: "2.0", am: "2099-01-04T09:00:00.000Z", von: "Gerda Beispiel", rolle: "chefin" },
      darfFreigeben: false, freigabeRollen: DREI, onFreigeben: () => {}, onFreigabeZurueckziehen: () => {},
    });
    expect(h).toContain("Freigeben können: Administrator, Geschäftsführung, Teamleiter");
    expect(h).not.toContain("kvb-freigeben");
    expect(h).not.toContain("kvb-freigabe-zurueckziehen");
  });

  it("tant que la libération n'est pas lue, rien ne dit « offen », et la feuille attend", () => {
    const h = rendern({ freigabeGelesen: false, darfFreigeben: true, onFreigeben: () => {} });
    expect(h).toMatch(/data-testid="kvb-freigabe-stand">Wird gelesen …</);
    expect(h).toMatch(/disabled="" title="Die QM-Freigabe wird gelesen …" data-anker="kontrolle\.vorbereiten"/);
    expect(h, "pas de bouton de libération sur une lecture qui n'a pas eu lieu").not.toContain("kvb-freigeben");
  });
});

// ============================================================
describe("⑥ l'hôte lit le magasin et le passe à l'écran", () => {
  const lesen = (qm) => {
    Q.antworten.clear();
    Q.antworten.set(JSON.stringify(DOKUMENTE_QK), []);
    Q.antworten.set(JSON.stringify(["akten", "raw"]), null);
    Q.antworten.set(JSON.stringify(["akten", "zaehler"]), null);
    Q.antworten.set(JSON.stringify(["projekte"]), []);
    if (qm !== undefined) Q.antworten.set(JSON.stringify(QF.QM_FREIGABEN_QK), qm);
  };
  const rendern = (drole) => html(createElement(PhaseCSchirme, {
    ziel: { schirm: PHASEC_SCHIRME.KONTROLLE, baustelleKey: KEY, tag: 1 },
    data: { weeks: wochen(), stammdaten: {} }, drole, akteur: "Beispiel Dispo", schreibRechte: null, toast: () => {},
  }));

  it("libérée au magasin : l'écran le lit, et la Geschäftsführung peut retirer", () => {
    lesen({ [K.KONTROLLE_VORLAGE_ID]: { version: "2.0", am: "2099-01-04T09:00:00.000Z", von: "Gerda Beispiel", rolle: "chefin" } });
    const h = rendern("chefin");
    expect(h).toMatch(/data-testid="kvb-version">Vorlage 2\.0</);
    expect(h).toContain('data-testid="kvb-freigabe-zurueckziehen"');
  });

  it("pas libérée : le Teamleiter libère, l'Einsatzleitung lit qui peut le faire", () => {
    lesen({});
    expect(rendern("teamleiter")).toContain('data-testid="kvb-freigeben"');
    const el = rendern("einsatzleiter");
    expect(el).not.toContain('data-testid="kvb-freigeben"');
    expect(el).toContain("Freigeben können: Administrator, Geschäftsführung, Teamleiter");
  });

  it("magasin pas encore lu : « Wird gelesen … », jamais « offen »", () => {
    lesen(undefined);
    expect(rendern("chefin")).toMatch(/data-testid="kvb-freigabe-stand">Wird gelesen …</);
  });

  it("la source : le droit vient de la matrice, et la porte est celle du magasin", () => {
    const src = LIRE("src/modules/phasec/PhaseCSchirme.jsx");
    expect(src).toContain('const kannFreigeben = darfSchreiben("qm_freigabe", drole, schreibRechte);');
    expect(src).toContain("queryKey: QM_FREIGABEN_QK, queryFn: () => qmFreigabeRepository.liste()");
    expect(src).toContain("freigabe={kontrollFreigabe} freigabeGelesen={freigabeGelesen}");
  });
});

