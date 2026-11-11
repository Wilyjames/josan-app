// ============================================================
//  AUDIT DU DOMAINE « ketten » (11.11.2026) — L'HÔTE, MESURÉ PAR SES GESTES.
//
//  Pas de DOM de banc dans la maison : l'hôte est appelé comme une fonction,
//  les quatre hooks de React sont remplacés par un petit registre (états,
//  effets avec leurs dépendances), et chaque geste est le VRAI gestionnaire lu
//  dans l'arbre rendu. La porte est la vraie (`kettenRepository`, magasin de
//  démonstration). Après chaque geste on re-rend et on regarde ce qui est peint.
//
//  CE QUE CE BANC TIENT :
//   ① le remplaçant choisi porte son identifiant : l'étape 2 (la cloche de
//     confirmation) aboutit, et la cellule du plan garde l'identité ;
//   ② un échec de porte se DIT (retour refusé, étape en échec) ;
//   ③ la réponse tardive d'un AUTRE dossier ne s'affiche pas et ne pilote rien ;
//   ④ une chaîne interrompue n'offre plus de geste sans effet.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const H = { st: [], i: 0, eff: [], ei: 0, faellig: [], schmutzig: false };
vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (init) => {
    const k = H.i++;
    if (!(k in H.st)) H.st[k] = typeof init === "function" ? init() : init;
    return [H.st[k], (v) => {
      const neu = typeof v === "function" ? v(H.st[k]) : v;
      if (!Object.is(neu, H.st[k])) { H.st[k] = neu; H.schmutzig = true; }
    }];
  };
  const useEffect = (fn, deps) => {
    const k = H.ei++;
    const alt = H.eff[k];
    const gleich = alt && deps && alt.deps && deps.length === alt.deps.length
      && deps.every((d, j) => Object.is(d, alt.deps[j]));
    if (!gleich) H.faellig.push({ k, fn, deps });
  };
  const useCallback = (fn) => fn;
  const useMemo = (fn) => fn();
  return { ...R, useState, useEffect, useCallback, useMemo, default: { ...R.default, useState, useEffect, useCallback, useMemo } };
});

const { default: ErsatzKetteHost } = await import("../components/ErsatzKetteHost.jsx");
const { default: ErsatzVorbereiten } = await import("../components/ErsatzVorbereiten.jsx");
const { KetteAbbrechen } = await import("../components/KetteSteuerung.jsx");
const { kettenRepository: K, ketteId } = await import("../../../lib/ketten/repository.js");
const { KETTE_ABWESENHEIT } = await import("../../../lib/ketten/abwesenheit.js");
const { KETTE_AUDIT_PROBE } = await import("../../../lib/ketten/auditProbe.js");
const { MEM, setDemo, sSet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { _resetDemo } = await import("../../notifications/repository.js");
const { planungRepository } = await import("../../../data/repositories/planung.js");
const { effektiveZelle } = await import("../../../lib/woche.js");
const { renderToStaticMarkup } = await import("react-dom/server");
const { createElement } = await import("react");

const TAG = "KW40-26";
const VON = "Gerda Muster";
const DROLE = "einsatzleiter";
const welt = () => ({ tag: TAG, monday: "2026-09-28",
  blocks: [{ titles: ["", "", "", "", "Musterstadt", "", ""],
    days: [{}, {}, {}, {}, { uhrzeit: "22:00-06:00", kunde: "Musterbahn Beispiel", anr: "A-9001" }, {}, {}],
    pers: [{ perDay: [{}, {}, {}, {}, { gemeldet: "Karim Muster", maId: "ma-karim", funktion: "150 SA" }, {}, {}] }] }] });

/** Un rendu comme React le fait : l'oubli posé AU RENDU relance le rendu, puis
 *  les effets dont les dépendances ont changé partent (nettoyage d'abord). */
function rendre(props) {
  let t, n = 0;
  do { H.schmutzig = false; H.i = 0; H.ei = 0; H.faellig = []; t = ErsatzKetteHost(props); } while (H.schmutzig && ++n < 10);
  for (const e of H.faellig) {
    const alt = H.eff[e.k];
    if (alt && typeof alt.ab === "function") alt.ab();
    H.eff[e.k] = { deps: e.deps, ab: e.fn() };
  }
  return t;
}
const kinder = (n) => (n && n.props ? [].concat(n.props.children ?? []) : []);
function trouve(n, vrai) {
  if (!n || typeof n !== "object") return null;
  if (Array.isArray(n)) { for (const x of n) { const t = trouve(x, vrai); if (t) return t; } return null; }
  if (vrai(n)) return n;
  return trouve(kinder(n), vrai);
}
const schirm = (t) => trouve(t, (n) => n.type === ErsatzVorbereiten).props;
const abbruch = (t) => trouve(t, (n) => n.type === KetteAbbrechen).props;
const refusZeile = (t) => trouve(t, (n) => n.props && n.props["data-anker"] === "kette.host-refus");
const text = (n) => (n == null || n === false ? "" : typeof n === "object"
  ? (Array.isArray(n) ? n.map(text).join("") : text(kinder(n))) : String(n));
const schritt = (kette, code) => kette.schritte.find((s) => s.code === code);
const ruhe = async () => { for (let i = 0; i < 25; i++) await new Promise((r) => setTimeout(r, 0)); };

/** Le contexte TEL QUE le Wochenplan le bâtit (App.jsx) : la personne
 *  effective de la cellule, sans remplaçant et sans identifiant. */
function vomPlan(woche) {
  const pd = woche.blocks[0].pers[0].perDay[4];
  return { weekTag: TAG, block: 0, tag: 4, pi: 0, abwesender: effektiveZelle(pd).name,
    baustelle: "Musterstadt", datum: "2026-10-02", funktion: "150 SA" };
}

let toasts = [];
/** L'hôte tel que le Wochenplan le monte, avec sa semaine qui revient par `onWoche`. */
async function plan() {
  const lage = { woche: await planungRepository.readWeek(TAG) };
  const props = () => ({ kontext: vomPlan(lage.woche), woche: lage.woche,
    befund: { kandidaten: ["Adel Muster", "Lena Beispiel"], gesperrt: null, nachgereiht: null },
    drole: DROLE, von: VON, darfEingeplant: () => true, toast: (t, art) => toasts.push([t, art]),
    onWoche: (w) => { lage.woche = w; } });
  const geste = async (name, ...a) => {
    const r = await schirm(rendre(props()))[name](...a);
    await ruhe();
    return r;
  };
  rendre(props());
  await ruhe();
  return { lage, props, geste, jetzt: () => rendre(props()) };
}

beforeEach(async () => {
  H.st = []; H.eff = []; toasts = [];
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  await planungRepository.writeWeek(TAG, welt());
  await sSet("state:antraege", [{ id: "antrag-muster-1", typ: "Urlaub", name: "Karim Muster", von: "2026-10-02", bis: "2026-10-02", status: "genehmigt" }]);
  await sSet("app:stammdaten", { mitarbeiter: [
    { id: "ma-karim", name: "Karim Muster" }, { id: "ma-adel", name: "Adel Muster" }, { id: "ma-lena", name: "Lena Beispiel" }] });
  setVerlaufAkteur({ name: VON, drole: DROLE });
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

describe("mod-ketten ① le remplaçant choisi à l'écran porte son identifiant", () => {
  it("le dossier ouvert par le choix d'un candidat connaît l'identifiant des Stammdaten", async () => {
    const p = await plan();
    expect(await p.geste("onErsatzWaehlen", "Adel Muster")).toBe(true);
    const k = schirm(p.jetzt()).kette;
    expect(k.kontext.ersatz).toBe("Adel Muster");
    expect(k.kontext.ersatzMaId, "sans lui, la cloche de confirmation n'a pas de destinataire").toBe("ma-adel");
  });

  it("de bout en bout par les gestes de l'écran : le plan garde l'identité, la confirmation part", async () => {
    const p = await plan();
    await p.geste("onErsatzWaehlen", "Adel Muster");
    await p.geste("onJa", "plan_ersetzen");
    await p.geste("onJa", "bestaetigung_anfordern");
    await p.geste("onSchrittAusfuehren", "plan_ersetzen");
    const zelle = p.lage.woche.blocks[0].pers[0].perDay[4];
    expect(zelle.abgerechnet).toBe("Adel Muster");
    expect(zelle.abMaId, "le remplaçant au plan n'est pas qu'un nom").toBe("ma-adel");
    await p.geste("onSchrittAusfuehren", "bestaetigung_anfordern");
    const k = schirm(p.jetzt()).kette;
    expect(schritt(k, "plan_ersetzen").stand).toBe("erledigt");
    expect(schritt(k, "bestaetigung_anfordern").stand, "l'étape 2 échouait toujours : ersatz_ohne_kennung").toBe("erledigt");
    expect(schritt(k, "bestaetigung_anfordern").ergebnis.an).toBe("ma:ma-adel");
  });

  it("l'appelant qui nomme lui-même l'identifiant (maIdVon) est cru, le magasin n'est pas relu", async () => {
    const p = await plan();
    const props = () => ({ ...p.props(), maIdVon: (n) => (n === "Adel Muster" ? "ma-vom-plan" : null) });
    await schirm(rendre(props())).onErsatzWaehlen("Adel Muster");
    expect(schirm(rendre(props())).kette.kontext.ersatzMaId).toBe("ma-vom-plan");
  });

  it("un nom inconnu des Stammdaten ouvre le dossier quand même, sans identifiant inventé", async () => {
    const p = await plan();
    expect(await p.geste("onErsatzWaehlen", "Udo Probe")).toBe(true);
    const k = schirm(p.jetzt()).kette;
    expect(k.kontext.ersatz).toBe("Udo Probe");
    expect(k.kontext.ersatzMaId || "").toBe("");
  });
});

describe("mod-ketten ⓪ ouverte depuis le Wochenplan, la chaîne pose son remplaçant", () => {
  it("le contexte du Wochenplan (sans sid) reçoit le sid de SA Schicht, lu au plan", async () => {
    const p = await plan();
    const sid = p.lage.woche.blocks[0].days[4].sid;
    expect(sid, "la porte du plan donne une identité à chaque Schicht").toBeTruthy();
    expect(vomPlan(p.lage.woche).sid, "le Wochenplan ne la nomme pas").toBeUndefined();
    await p.geste("onErsatzWaehlen", "Adel Muster");
    const k = schirm(p.jetzt()).kette;
    expect(k.kontext.sid).toBe(sid);
    expect(k.basis.sid, "la base du oui et le plan relu parlent de la même Schicht").toBe(sid);
  });

  it("l'étape 1 n'est plus refusée « Die Lage hat sich geändert » alors que rien n'a bougé", async () => {
    const p = await plan();
    await p.geste("onErsatzWaehlen", "Adel Muster");
    await p.geste("onJa", "plan_ersetzen");
    toasts = [];
    expect(await p.geste("onSchrittAusfuehren", "plan_ersetzen")).toBe(true);
    const s1 = schritt(schirm(p.jetzt()).kette, "plan_ersetzen");
    expect(s1.refus, JSON.stringify(s1.refus)).toBe(null);
    expect(s1.stand).toBe("erledigt");
    expect(toasts).toEqual([]);
  });

  it("un contexte qui porte déjà son sid n'est pas réécrit, et sans semaine lue rien n'est deviné", async () => {
    const p = await plan();
    const mit = { ...p.props(), kontext: { ...vomPlan(p.lage.woche), sid: "sid-vom-aufrufer" } };
    await schirm(rendre(mit)).onErsatzWaehlen("Adel Muster");
    expect(schirm(rendre(mit)).kette.kontext.sid).toBe("sid-vom-aufrufer");
    H.st = []; H.eff = [];
    const ohne = { ...p.props(), woche: null, kontext: { ...vomPlan(p.lage.woche), pi: 0, tag: 4, abwesender: "Karim Muster" } };
    await schirm(rendre(ohne)).onErsatzWaehlen("Lena Beispiel");
    expect(schirm(rendre(ohne)).kette.kontext.sid).toBeUndefined();
  });
});

describe("mod-ketten ⑤ les mots", () => {
  it("le profil qui a donné le oui se lit par son nom, pas par son code", async () => {
    const p = await plan();
    await p.geste("onErsatzWaehlen", "Adel Muster");
    await p.geste("onJa", "plan_ersetzen");
    const s = schirm(p.jetzt());
    const html = renderToStaticMarkup(createElement(ErsatzVorbereiten, { kette: s.kette, vorschau: s.vorschau }));
    expect(html).toContain("Gerda Muster · Einsatzleitung");
    expect(html).not.toContain("· einsatzleiter");
  });

  it("le bouton d'un candidat dit son geste (« Als Ersatz wählen »), pas le titre de la liste", async () => {
    const { SCHIRM_WORT } = await import("../wortlaut.js");
    const { kandidatLage } = await import("../../../lib/ketten/abwesenheit.js");
    const html = renderToStaticMarkup(createElement(ErsatzVorbereiten, { onErsatzWaehlen: () => {},
      kandidaten: { kandidaten: [kandidatLage({ name: "Adel Muster", gelesen: true, meldung: "plus", rang: 1 })], gelesen: true, gesperrt: null, nachgereiht: null } }));
    expect(html).toMatch(/<button[^>]*>Als Ersatz wählen<\/button>/);
    expect(html.split(SCHIRM_WORT.kandidaten).length - 1, "le titre de la liste, une seule fois").toBe(1);
  });

  it("chaque échec d'exécution sans texte a sa phrase, sans chiffre ; un texte de porte reste le sien", async () => {
    const { FEHLER_WORT, fehlerText } = await import("../wortlaut.js");
    for (const c of ["ersatz_ohne_kennung", "woche_nicht_gelesen", "plan_nicht_gespeichert", "meldung_nicht_zurueck", "aufgabe_nicht_zurueck"]) {
      expect(fehlerText({ code: c }), c).toBe(FEHLER_WORT[c]);
      expect(/[0-9]/.test(FEHLER_WORT[c]), c).toBe(false);
    }
    expect(fehlerText({ code: "basis_veraendert", text: "Die Lage hat sich geändert." })).toBe("Die Lage hat sich geändert.");
    expect(fehlerText({ code: "nie_gesehen" })).toBe("nie_gesehen");
    expect(fehlerText(null)).toBe("");
    expect(fehlerText({})).toBe("");
  });

  it("« Schritt wiederholen » : l'étape en échec dit son motif, même quand la porte n'a rendu qu'un code", async () => {
    const { FehlgeschlageneSchritte } = await import("../components/KetteSteuerung.jsx");
    const { FEHLER_WORT } = await import("../wortlaut.js");
    const kette = { id: "abwesenheit:x:karim muster", kette: KETTE_ABWESENHEIT, schritte: [
      { code: "plan_ersetzen", stand: "erledigt", freigabe: { von: VON, rang: 1 } },
      { code: "bestaetigung_anfordern", stand: "fehlgeschlagen", freigabe: { von: VON, rang: 2 }, refus: { code: "ersatz_ohne_kennung" } }] };
    const html = renderToStaticMarkup(createElement(FehlgeschlageneSchritte, { kette, drole: DROLE, onWiederholen: () => {} }));
    expect(html).toContain(FEHLER_WORT.ersatz_ohne_kennung);
  });
});

describe("mod-ketten ② un échec de porte se dit", () => {
  it("« Zurückziehen » refusé (un collègue a écrit entre-temps) : l'écran le dit, il ne se tait pas", async () => {
    const p = await plan();
    await p.geste("onErsatzWaehlen", "Adel Muster");
    await p.geste("onJa", "plan_ersetzen");
    await p.geste("onSchrittAusfuehren", "plan_ersetzen");
    // Un collègue remet quelqu'un d'autre dans la cellule.
    const w = JSON.parse(JSON.stringify(p.lage.woche));
    w.blocks[0].pers[0].perDay[4].abgerechnet = "Lena Beispiel";
    p.lage.woche = w;
    toasts = [];
    // Revue 11.11 (D-2) : le retour porte désormais le motif SAISI (obligatoire).
    const ok = await p.geste("onSchrittZurueckziehen", "plan_ersetzen", "Fehlbuchung im Plan");
    expect(ok, "le geste n'est pas passé").toBe(false);
    const t = p.jetzt();
    expect(refusZeile(t), "aucune ligne de refus : le bouton semblait sans effet").toBeTruthy();
    expect(text(refusZeile(t)).length).toBeGreaterThan(10);
    expect(toasts.length).toBe(1);
    expect(schritt(schirm(t).kette, "plan_ersetzen").stand, "rien n'a été défait").toBe("erledigt");
  });

  it("une étape qui échoue à sa porte : le motif est dit en allemand, à l'écran et sur l'étape", async () => {
    await sSet("app:stammdaten", { mitarbeiter: [] });   // personne à reconnaître : pas d'identifiant
    const p = await plan();
    await p.geste("onErsatzWaehlen", "Adel Muster");
    await p.geste("onJa", "plan_ersetzen");
    await p.geste("onJa", "bestaetigung_anfordern");
    await p.geste("onSchrittAusfuehren", "plan_ersetzen");
    toasts = [];
    const ok = await p.geste("onSchrittAusfuehren", "bestaetigung_anfordern");
    expect(ok).toBe(false);
    const t = p.jetzt();
    const k = schirm(t).kette;
    expect(schritt(k, "bestaetigung_anfordern").stand).toBe("fehlgeschlagen");
    expect(text(refusZeile(t)), "une phrase, pas un code nu").toMatch(/ /);
    expect(text(refusZeile(t))).not.toContain("ersatz_ohne_kennung");
    expect(toasts.length).toBe(1);
    // …et le motif reste lisible SUR l'étape (après fermeture et réouverture).
    const html = renderToStaticMarkup(createElement(ErsatzVorbereiten, { kette: k, vorschau: schirm(t).vorschau }));
    expect(html).toContain(text(refusZeile(t)));
  });
});

describe("mod-ketten ③ la réponse tardive d'un autre dossier", () => {
  const AKTE = (n) => ({ akte: n, baustelle: "Musterstadt " + n });
  const base = (n) => ({ ketteCode: KETTE_AUDIT_PROBE, kontext: AKTE(n), drole: DROLE, von: VON });

  it("un geste parti pour l'Akte A ne pose pas son dossier sous l'Akte B", async () => {
    await K.vorbereiten({ kette: KETTE_AUDIT_PROBE, kontext: AKTE("A-1"), von: VON, drole: DROLE });
    rendre(base("A-1")); await ruhe();
    const a = schirm(rendre(base("A-1")));
    expect(a.kette.id).toBe(ketteId(KETTE_AUDIT_PROBE, AKTE("A-1")));
    const lauf = a.onJa("probe_ziehen");          // le geste part…
    const b0 = schirm(rendre(base("A-2")));        // …et l'hôte change d'Akte avant la réponse
    expect(b0.kette).toBe(null);
    await lauf; await ruhe();
    const b = schirm(rendre(base("A-2")));
    expect(b.kette, "le dossier de A s'affichait sous B, et son id pilotait les gestes de B").toBe(null);
    expect(b.onJa, "aucun geste de B ne vise le dossier de A").toBe(null);
    expect(b.dossier).toBe(null);
  });
});

describe("mod-ketten ④ une chaîne interrompue n'offre plus de geste", () => {
  it("après « Kette abbrechen », ni oui, ni exécution, ni choix de remplaçant : la mention seule", async () => {
    const p = await plan();
    await p.geste("onErsatzWaehlen", "Adel Muster");
    await p.geste("onJa", "plan_ersetzen");
    expect(await abbruch(p.jetzt()).onAbbrechen("Absage des Auftraggebers")).toBe(true);
    await ruhe();
    const t = p.jetzt();
    const s = schirm(t);
    expect(s.kette.abgebrochen.grund).toBe("Absage des Auftraggebers");
    for (const g of ["onJa", "onStart", "onSchrittAusfuehren", "onSchrittZurueckziehen", "onErsatzWaehlen"])
      expect(s[g], g + " : un bouton que la porte refuse à coup sûr").toBe(null);
    expect(abbruch(t).kette.abgebrochen).toBeTruthy();
  });
});
