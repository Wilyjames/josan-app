// ============================================================
//  BUGS-947 / L11 · LES SIX MEDIUM DES CLOCHES.
//
//  Ils disent tous la meme chose : UN GESTE QUI NE S'ECRIT PAS LE DIT
//  (doctrine n°158, « une ecriture qui ne laisse rien derriere elle n'a pas
//  eu lieu », prise par son autre bout).
//    S181-5 — « alles gelesen » ecrivait DEUX lots sous la meme reference ; le
//      retour ne defaisait que le plus recent, laissant lus les ids de l'autre.
//    S181-6 — `erinnern` et `_korrigieren` ignoraient les lignes rendues par
//      `_setzen` : zero ligne touchee ecrivait quand meme sa ligne de Verlauf
//      et rendait `{ ok: true }`. L'ecran annonce un report, la Frist n'a pas
//      bouge.
//    S181-7 — chez l'Administrator, un fait eventaille se lit UNE fois mais le
//      clic ne marquait qu'une copie : la copie suivante reprenait sa place et
//      le badge ne descendait qu'a la dixieme.
//    S181-8 — un refus APRES un accuse n'ecrivait rien, en silence, et
//      resolvait : l'ecran affichait un succes.
//    S182-1 — `kvSendeKette` restait REJETEE apres un echec d'ecriture, et les
//      maillons suivants chainaient en `then(travail, () => {})` : leur
//      travail etait saute, mais ils tracaient et rendaient quand meme.
//    S182-2 — la ligne de Verlauf du retrait en lot nommait le paquet DEMANDE,
//      pas ce qui est parti.
//
//  COMMENT C'EST MESURE : ce qui vit dans le backend KV ou dans la logique
//  pure est JOUE sur un magasin en memoire ; ce qui vit dans le backend
//  `tables` est lu A LA SOURCE, comme la maison le fait depuis le 02.09 (ni
//  client supabase ni jsdom en banc).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import {
  notificationsRepository, _kvBackend, _resetDemo,
  faecherGeschwister, faecherZusammenfassen,
} from "../../../modules/notifications/repository.js";
import { SIEHT_ALLE_DISPO } from "../../../modules/notifications/logic.js";

const SRC = readFileSync(path.join(process.cwd(), "src", "modules", "notifications",
  "repository.js"), "utf8");
const ohneKommentar = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[ \t]*\/\/.*$/gm, "");
/** Le corps d'une methode du backend `tables`, commentaires retires. */
const tablesMethode = (name) => {
  const bloc = ohneKommentar(SRC.slice(SRC.indexOf("const tables = {")));
  const a = bloc.indexOf("async " + name + "(");
  if (a < 0) return "";
  const b = bloc.indexOf("\n  async ", a + 1);
  return bloc.slice(a, b > a ? b : a + 3000);
};

// `setDemo(false)` : en demonstration la facade route vers le backend `demo`,
// qui a son propre magasin en memoire — les avis poses par `_kvBackend` y
// seraient invisibles. Le banc R17 de la maison fait de meme.
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  if (_resetDemo) _resetDemo();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); });

// ------------------------------------------------------------
//  S181-7 — le fait replie se lit en UNE fois
// ------------------------------------------------------------
describe("BUGS-947 L11 · S181-7 — marquer la copie visible, c'est marquer le fait", () => {
  // Un avis eventaille : le MEME fait, dit a plusieurs services. Son id porte
  // le service en suffixe (`<base>:<service>`), et `an` vaut `dispo:<service>`.
  const kopie = (service, o = {}) => ({
    id: "ln-fehlt-b12:" + service, an: "dispo:" + service,
    typ: "ln_fehlt", titel: "LN fehlt", text: "Bf Bruchsal, KW42",
    prioritaet: "wichtig", gelesen_am: null, bestaetigt_am: null, ...o });
  const DREI = ["lnb", "einsatzleiter", "lohn"].map((s) => kopie(s));

  it("les trois copies d'un meme fait se reconnaissent entre elles", () => {
    expect(faecherGeschwister(DREI, "ln-fehlt-b12:lohn").sort())
      .toEqual(DREI.map((n) => n.id).sort());
  });

  it("un avis qui n'est PAS eventaille rend son seul id", () => {
    const seul = { id: "frei-1", an: "ma:ma-117", typ: "x", titel: "T", text: "t" };
    expect(faecherGeschwister([seul, ...DREI], "frei-1")).toEqual(["frei-1"]);
  });

  it("deux faits DIFFERENTS du meme service ne se melangent pas", () => {
    const autre = { ...kopie("lnb"), id: "rechnung-offen:lnb", typ: "rechnung", titel: "Rechnung" };
    expect(faecherGeschwister([...DREI, autre], "rechnung-offen:lnb")).toEqual(["rechnung-offen:lnb"]);
  });

  it("un id inconnu de la liste ne fait pas tomber la lecture", () => {
    expect(faecherGeschwister(DREI, "gibt-es-nicht")).toEqual(["gibt-es-nicht"]);
    expect(faecherGeschwister(null, "x")).toEqual(["x"]);
    expect(faecherGeschwister(DREI, "")).toEqual([]);
  });

  it("l'ecran replie bien les trois copies en une (le repli que le clic doit suivre)", () => {
    expect(faecherZusammenfassen(DREI)).toHaveLength(1);
  });

  it("le clic de l'Administrator marque LES TROIS copies", async () => {
    for (const n of DREI) await _kvBackend.sende(n);
    const who = { art: "dispo", drole: SIEHT_ALLE_DISPO };
    await notificationsRepository.markGelesen(who, "ln-fehlt-b12:einsatzleiter");
    const liste = await _kvBackend.list(who);
    const meine = liste.filter((n) => String(n.id).startsWith("ln-fehlt-b12:"));
    expect(meine, "les trois copies ont disparu de la liste").toHaveLength(3);
    for (const n of meine) {
      expect(n.gelesen_am, `${n.id} est restee non-lue`).toBeTruthy();
    }
  });

  it("…et le lecteur qui NE replie PAS ne marque que la sienne", async () => {
    // Le repli n'existe que chez l'Administrator : marquer le groupe pour un
    // service marquerait a sa place le courrier des neuf autres. Le sidecar de
    // statut est tenu PAR LECTEUR (`nsVon(who)`), on relit donc chez lui.
    for (const n of DREI) await _kvBackend.sende(n);
    const lnb = { art: "dispo", drole: "lnb" };
    await notificationsRepository.markGelesen(lnb, "ln-fehlt-b12:lnb");
    const chezLui = (await _kvBackend.list(lnb))
      .filter((n) => String(n.id).startsWith("ln-fehlt-b12:"));
    const gelesen = chezLui.filter((n) => n.gelesen_am);
    expect(gelesen, "le lecteur d'un service a marque le courrier des autres").toHaveLength(1);
    expect(gelesen[0].id).toBe("ln-fehlt-b12:lnb");
  });
});

// ------------------------------------------------------------
//  S182-2 — la trace nomme ce qui est parti
// ------------------------------------------------------------
describe("BUGS-947 L11 · S182-2 — le journal du retrait en lot nomme ce qui est PARTI", () => {
  const avis = (id) => ({ id, an: "dispo:lnb", typ: "ln_fehlt", titel: "T",
    text: "t", prioritaet: "info" });

  it("une demande de trois retraits dont un seul existe n'accuse que celui-la", async () => {
    await _kvBackend.sende(avis("da-1"));
    const vor = (await verlaufListe()).length;
    const r = await notificationsRepository.zurueckziehenAlle(["da-1", "nie-1", "nie-2"]);
    expect(r.entfernt).toBe(1);
    const neu = (await verlaufListe()).slice(0, (await verlaufListe()).length - vor);
    const zeile = neu.find((e) => e && e.aktion === "notifications_zurueckgezogen");
    expect(zeile, "le retrait en lot n'a pas trace").toBeTruthy();
    expect(zeile.ref, "`ref` designe un id qui n'a jamais ete retire").toBe("da-1");
    expect(zeile.details.ids, "le journal nomme le paquet demande").toEqual(["da-1"]);
    expect(zeile.details.entfernt).toBe(1);
  });

  it("une demande dont RIEN n'existe n'ecrit pas de ligne du tout", async () => {
    const vor = (await verlaufListe()).length;
    const r = await notificationsRepository.zurueckziehenAlle(["nie-1", "nie-2"]);
    expect(r.entfernt).toBe(0);
    expect((await verlaufListe()).length, "une ligne pour un retrait qui n'a pas eu lieu").toBe(vor);
  });

  it("le compte et la liste des ids restent d'accord sur un lot complet", async () => {
    for (const id of ["db-1", "db-2", "db-3"]) await _kvBackend.sende(avis(id));
    const vor = (await verlaufListe()).length;
    await notificationsRepository.zurueckziehenAlle(["db-1", "db-2", "db-3", "nie-9"]);
    const neu = (await verlaufListe()).slice(0, (await verlaufListe()).length - vor);
    const zeile = neu.find((e) => e && e.aktion === "notifications_zurueckgezogen");
    expect(zeile.details.ids.sort()).toEqual(["db-1", "db-2", "db-3"]);
    expect(zeile.details.entfernt).toBe(3);
    expect(zeile.details.ids, "autant d'ids que d'avis partis")
      .toHaveLength(zeile.details.entfernt);
  });
});

// ------------------------------------------------------------
//  S181-5, S181-6, S181-8, S182-1 — lus a la source
// ------------------------------------------------------------
describe("BUGS-947 L11 · S181-6 — zero ligne touchee n'est pas un succes", () => {
  it("`tables.erinnern` lit ce que `_setzen` a vraiment ecrit AVANT de tracer", () => {
    const corps = tablesMethode("erinnern");
    expect(corps.length).toBeGreaterThan(100);
    const setzen = corps.indexOf("const geschrieben = await tables._setzen(");
    const garde = corps.indexOf("if (!geschrieben.length) throw");
    const spur = corps.indexOf("await spure(");
    expect(setzen, "le retour de `_setzen` n'est pas recueilli").toBeGreaterThan(-1);
    expect(garde, "zero ligne touchee passe encore pour un succes").toBeGreaterThan(setzen);
    expect(garde, "le journal est ecrit avant la garde").toBeLessThan(spur);
  });

  it("`tables._korrigieren` tient la MEME regle", () => {
    const corps = tablesMethode("_korrigieren");
    expect(corps.length).toBeGreaterThan(50);
    const garde = corps.indexOf(".length) throw");
    const spur = corps.indexOf("await spure(");
    expect(garde, "une correction qui ne touche aucune ligne rend encore ok").toBeGreaterThan(-1);
    if (spur > -1) expect(garde).toBeLessThan(spur);
  });

  it("…comme ses deux voisines de famille, qui la tenaient deja", () => {
    expect(tablesMethode("bestaetigen")).toContain("if (neu.length)");
  });
});

describe("BUGS-947 L11 · S181-8 — un refus apres un accuse ne resout plus en silence", () => {
  it("`tables.ablehnen` LEVE quand aucune ligne n'a ete ecrite", () => {
    const corps = tablesMethode("ablehnen");
    expect(corps).toContain('if (!neu.length) throw new Error("Bereits bestätigt")');
  });

  it("…et il leve AVANT de tracer ou de rendre", () => {
    const corps = tablesMethode("ablehnen");
    const wurf = corps.indexOf("if (!neu.length) throw");
    const spur = corps.indexOf("await spure(");
    expect(wurf).toBeGreaterThan(-1);
    if (spur > -1) expect(wurf, "la ligne de Verlauf passe avant le refus").toBeLessThan(spur);
  });
});

describe("BUGS-947 L11 · S181-5 — « alles gelesen » se defait en UN lot", () => {
  it("`kv.markAlleGelesen` rend les ids qu'il a marques", () => {
    const kvBloc = ohneKommentar(SRC.slice(SRC.indexOf("const kv = {"),
      SRC.indexOf("const tables = {")));
    const a = kvBloc.indexOf("async markAlleGelesen(who");
    const corps = kvBloc.slice(a, kvBloc.indexOf("\n  async ", a + 1));
    expect(corps, "l'appelant ne peut pas savoir ce qui a ete marque").toContain("ids:");
    expect(corps, "le second lot n'est plus evitable").toContain("spur");
  });

  it("`tables.markAlleGelesen` fond les deux mondes en UNE SEULE ligne de lot", () => {
    const corps = tablesMethode("markAlleGelesen");
    expect(corps.length).toBeGreaterThan(100);
    expect(corps, "les ids de la table et ceux des hinweis ne sont pas reunis")
      .toMatch(/\[\s*\.\.\.ids\s*,\s*\.\.\.hinweisIds\s*\]/);
    expect((corps.match(/notifications_alle_gelesen/g) || []).length,
      "deux lots sont encore ecrits sous la meme reference").toBeLessThanOrEqual(1);
  });

  it("le retour remet les DEUX mondes a non-lu, pas seulement la table", () => {
    // C'est la version `tables` du retour qui doit departager : les ids de la
    // table se remettent par `quelle_id`, ceux des hinweis par le sidecar KV.
    // Sans ce partage, les hinweis du lot restaient lus pour toujours.
    const corps = tablesMethode("letzteLesemarkierungZuruecknehmen");
    expect(corps.length).toBeGreaterThan(100);
    expect(corps, "le statut KV des hinweis n'est jamais remis a non-lu")
      .toContain("istHinweis");
    const tab = corps.indexOf("tabellenIds");
    const hin = corps.indexOf("hinweisIds");
    expect(tab, "les ids de la table ne sont pas distingues").toBeGreaterThan(-1);
    expect(hin, "les ids des hinweis ne sont pas distingues").toBeGreaterThan(-1);
  });
});

describe("BUGS-947 L11 · S182-1 — un maillon rejete ne fait plus travailler les suivants a vide", () => {
  it("les deux portes chainent leur travail DES DEUX COTES (`then(w, w)`)", () => {
    // `sende` le faisait deja : `kvSendeKette.then(schreiben, schreiben)` —
    // « un echec precedent ne bloque jamais la file ». `erinnern` et
    // `zurueckziehen` chainaient en `then(travail, () => {})` : apres un
    // maillon rejete, leur travail etait SAUTE et elles tracaient quand meme.
    const bloc = ohneKommentar(SRC);
    const doppelt = bloc.match(/kvSendeKette\s*=\s*kvSendeKette\.then\(\s*([A-Za-z_$][\w$]*)\s*,\s*\1\s*\)/g) || [];
    expect(doppelt.length, "une porte chaine encore son travail d'un seul cote")
      .toBeGreaterThanOrEqual(4);
    expect(bloc, "un maillon saute encore son travail en cas d'echec precedent")
      .not.toMatch(/kvSendeKette\.then\([A-Za-z_$][\w$]*,\s*\(\)\s*=>\s*\{?\s*\}?\s*\)/);
  });

  it("le travail est NOMME, pas ecrit en ligne (sans quoi les deux cotes divergent)", () => {
    const bloc = ohneKommentar(SRC);
    for (const m of bloc.match(/kvSendeKette\s*=\s*kvSendeKette\.then\([^)]*\)/g) || []) {
      expect(m, `les deux cotes de la chaine diffèrent : ${m}`)
        .toMatch(/then\(\s*([A-Za-z_$][\w$]*)\s*,\s*\1\s*\)/);
    }
  });
});
