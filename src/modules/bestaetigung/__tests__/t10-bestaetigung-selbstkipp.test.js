// ============================================================
//  T10 · 24.10.2026 — « Quand je confirme le Schicht ça prend, après ça
//  remet Non confirmé » (plainte MA du 24.10, via Thierry).
//
//  Mesuré dans docs/RENDUS/plainte-ma-24-10.md : l'effet A2 de
//  `src/legacy/App.jsx` (l.7653) portait `best.statusMap` dans ses
//  dépendances, et ce Map est NEUF à chaque refetch de la query
//  ["bestaetigung", tag] — y compris le refetch que la confirmation du MA
//  déclenche elle-même (`hooks.js:89`, `refresh()` en fin d'`antworten()`).
//  L'effet repartait donc DANS LE MÊME CYCLE DE RENDU et rappelait
//  `abwesenheitAbgleichen`, qui rebascule en « pendeln » une Zuweisung verte
//  dont le MA est absent ce jour-là : le ✓ s'affichait un instant, puis ⏳.
//
//  CE QUE CE BANC PÈSE, ET OÙ IL REGARDE. Le magasin, lui, a raison :
//  appelé avec un conflit réel, il DOIT basculer — trois bancs R09/A10
//  l'épinglent, et le dernier `it` de ce fichier le redit. Le défaut est
//  entièrement dans la DÉCISION DE RAPPELER l'effet. Le banc rejoue donc la
//  chaîne de rendu telle qu'elle tourne, en lisant la liste des dépendances
//  DANS LA SOURCE de App.jsx : un rendu relit la query (statusMap neuf),
//  l'effet repart si et seulement si cette liste a bougé.
//    · sur 71d168f34 (`best.statusMap` en dépendance) → il repart, et la
//      confirmation du MA est renversée : ROUGE.
//    · la dépendance retirée → il ne repart pas : la confirmation TIENT.
//  Et la détection de conflit garde toute sa sémantique : un changement RÉEL
//  de disponibilité, posé APRÈS la confirmation, rebascule bien en
//  « pendeln » avec son motif — vert avant comme après.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { bestaetigungRepository, rueckRepository, CONF2_KEY, FAELLE_KEY } from "../repository.js";
import { sKey, schnappschuss, wochenStatus } from "../logic.js";
import { n3Wirkung } from "../absenz.js";   /* QCM N3 (30.10.2026) : an einem KUENFTIGEN Tag heisst der Kipp jetzt « abgelehnt », an heute und frueher weiter « pendeln ». Dieses Banc fragt die Regel, statt eine Beschriftung festzuschreiben — so bleibt es richtig, wenn seine feste Woche (02.11-08.11.26) eines Tages in der Vergangenheit liegt. */
import { dayDate, isoDay } from "../../../lib/dates.js";
import { _resetDemo } from "../../notifications/repository.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

// ------------------------------------------------------------
//  L'effet A2 de App.jsx, lu dans la source : sa liste de dépendances est
//  le contrat que ce banc pèse. On le lit plutôt que de le recopier — un
//  banc qui réciterait sa propre idée des dépendances ne mesurerait rien.
// ------------------------------------------------------------
const A2_RUF = "rueckRepository.abwesenheitAbgleichen({week,istAbwesend,maId})";

function a2Dependencies() {
  const i = APP.indexOf(A2_RUF);
  expect(i, "l'effet A2 doit rester reconnaissable dans App.jsx").toBeGreaterThan(0);
  const m = /\},\[([^\]]*)\]\);/.exec(APP.slice(i));
  expect(m, "la liste des dépendances de l'effet A2 doit se lire").toBeTruthy();
  return m[1].split(",").map((s) => s.trim()).filter(Boolean);
}

/** La valeur que l'effet verrait pour CETTE dépendance, dans CE rendu. */
function wertVon(token, u) {
  switch (token) {
    case "week&&week.tag": return u.week && u.week.tag;
    case "best.statusMap": return u.best.statusMap;
    case "best.laedt": return u.best.laedt;
    case "abs": return u.abs;
    case "verf": return u.verf;
    case "nurLesen": return u.nurLesen;
    // Une dépendance de plus doit ARRÊTER ce banc, pas être devinée.
    default: throw new Error(`T10 : dépendance inconnue dans l'effet A2 — ${token}`);
  }
}

const signatur = (u) => a2Dependencies().map((t) => wertVon(t, u));
const hatGeaendert = (alt, neu) =>
  !alt || alt.length !== neu.length || neu.some((v, i) => !Object.is(v, alt[i]));

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Une semaine à venir, un seul homme, une seule Schicht qui compte. */
function mkWeek() {
  const b = emptyBlock();
  b.titles[0] = "Kaiserslautern Hbf";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-19:00", kunde: "InfraGo" };
  const row = mkPers();
  row.perDay[0] = { funktion: "100 SI", gemeldet: "Dorian Hellmann", abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
}

const MA = "Dorian Hellmann";
const MA_ID = "dorian-hellmann";
const maId = (name) => (name === MA ? MA_ID : null);

/** Le MÊME `istAbwesend` que l'effet A2 (App.jsx:7656-7662) : une Abwesenheit
 *  genehmigt (carte `abs`) OU `verf[id][isoTag] === "nein"`. */
const istAbwesendVon = (abs, verf) => (name, id, isoTag) => {
  if (!isoTag) return null;
  const a = abs.get(`${name}|${isoTag}`);
  if (a) return a;
  const v = id && verf && verf[id] && verf[id][isoTag];
  return v === "nein" ? "nicht verfügbar" : null;
};

/** Le refetch de la query ["bestaetigung", tag] : il rend un statusMap NEUF
 *  (hooks.js:69-73) et, par `kv.list`, réarme la porte de confirmation
 *  (`setBestaetigungsTor`) dont dépend `wirk.zaehlt`. */
const refetch = async (w) => {
  const { conf, conf2 } = await bestaetigungRepository.list(w.tag);
  return wochenStatus(w, conf, conf2);
};

/** Le corps de l'effet A2 (App.jsx:7654-7663), garde comprise. */
const a2Effekt = (u) => {
  if (u.nurLesen || !u.week || !u.week.tag || u.best.laedt) return Promise.resolve(null);
  return rueckRepository.abwesenheitAbgleichen({ week: u.week, maId,
    istAbwesend: istAbwesendVon(u.abs, u.verf) });
};

/** UN rendu : l'écran relit la query, puis l'effet repart si — et seulement
 *  si — la liste de dépendances de App.jsx a changé de valeur. */
const rendern = async (u) => {
  u.best = { ...u.best, statusMap: await refetch(u.week) };
  const sig = signatur(u);
  if (!hatGeaendert(u.sig, sig)) return { gelaufen: false, r: null };
  u.sig = sig;
  return { gelaufen: true, r: await a2Effekt(u) };
};

const bestaetige = async (w, e) => {
  const snap = schnappschuss(e, w.monday);
  await bestaetigungRepository.antwort({ tag: w.tag, name: e.name, schichtKey: sKey(e),
    status: "bestaetigt", snap, alleSchichten: [{ schichtKey: sKey(e), snap }] });
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

describe("T10 · la confirmation du MA ne se renverse plus elle-même", () => {
  it("conf2 vide + verf 'nein' déjà posé : la Schicht confirmée ne se REDEMANDE pas au refetch qu'elle déclenche", async () => {
    const w = mkWeek();
    const e = weekEinsaetze(w).find((x) => x.name === MA);
    expect(e.wirk.zaehlt, "la Schicht du banc doit compter").toBe(true);
    const isoTag = isoDay(dayDate(w.monday, e.tag));
    // L'incohérence de production : la Zuweisung est planifiée alors qu'une
    // indisponibilité est DÉJÀ enregistrée pour ce jour-là.
    const u = { week: w, abs: new Map(), verf: { [MA_ID]: { [isoTag]: "nein" } },
      nurLesen: false, best: { statusMap: null, laedt: false }, sig: null };
    expect(MEM[CONF2_KEY], "conf2 part vide").toBeUndefined();

    // Chargement de la semaine : l'effet A2 tourne — et ne trouve rien, car
    // personne n'a encore confirmé.
    const start = await rendern(u);
    expect(start.gelaufen, "l'abgleich tourne bien au chargement").toBe(true);
    expect(start.r.faelle, "rien de vert, donc rien à basculer").toHaveLength(0);

    // Le MA confirme : la réponse invalide sa propre query (hooks.js:89), et
    // le rendu qui suit porte un statusMap NEUF.
    await bestaetige(w, e);
    expect((await refetch(w)).get(e.id).st, "le ✓ est écrit").toBe("bestaetigt");
    const nach = await rendern(u);

    // Les mots de Wilfrid, 24.10 : « les Baustellen déjà bestätigt redemandent
    // une neue Bestätigung ». bestaetigt → pendeln, c'est l'écran qui repose la
    // question — et le carburant avec lui (voir
    // kraftstoff/__tests__/t10-tankanfrage-fragt-nicht-neu.test.js).
    expect((await refetch(w)).get(e.id).st,
      "une confirmation donnée ne se redemande pas — pas de retour immédiat à « Non confirmé »")
      .toBe("bestaetigt");
    expect(nach.gelaufen,
      "et la raison : le refetch de sa propre confirmation ne redéclenche plus l'abgleich")
      .toBe(false);
    expect(MEM[FAELLE_KEY] || [],
      "aucun planungs_fall ne s'ouvre non plus sur le dos de sa propre confirmation")
      .toHaveLength(0);
  });

  it("la détection A2 reste entière : un 'nein' posé APRÈS la confirmation rebascule en pendeln, avec son motif", async () => {
    const w = mkWeek();
    const e = weekEinsaetze(w).find((x) => x.name === MA);
    const isoTag = isoDay(dayDate(w.monday, e.tag));
    const u = { week: w, abs: new Map(), verf: {}, nurLesen: false,
      best: { statusMap: null, laedt: false }, sig: null };
    await rendern(u);

    // Le MA confirme une Schicht sans aucun conflit.
    await bestaetige(w, e);
    await rendern(u);
    expect((await refetch(w)).get(e.id).st).toBe("bestaetigt");

    // PUIS la Disposition saisit l'indisponibilité : `verf` est un état, donc
    // un OBJET NEUF — un vrai changement, qui redéclenche l'effet.
    u.verf = { [MA_ID]: { [isoTag]: "nein" } };
    const nach = await rendern(u);
    expect(nach.gelaufen, "un vrai changement de disponibilité relance l'abgleich").toBe(true);

    const map = await refetch(w);
    expect(map.get(e.id).st, "le vert devenu faux rebascule — QCM N3 : « abgelehnt » si le jour est à venir").toBe(n3Wirkung({ tagIso: isoTag }));
    expect(map.get(e.id).grund).toMatch(/Abwesenheit \(nicht verfügbar\)/);
    expect(await lesFaelle(), "le conflit est documenté, une fois").toHaveLength(1);
  });

  it("une Abwesenheit genehmigt saisie après coup bascule aussi — le chemin `abs` n'est pas désarmé", async () => {
    const w = mkWeek();
    const e = weekEinsaetze(w).find((x) => x.name === MA);
    const isoTag = isoDay(dayDate(w.monday, e.tag));
    const u = { week: w, abs: new Map(), verf: {}, nurLesen: false,
      best: { statusMap: null, laedt: false }, sig: null };
    await rendern(u);
    await bestaetige(w, e);
    await rendern(u);

    // `abs` est un useMemo sur [antraege] : une Abwesenheit genehmigt de plus
    // en fait une carte neuve.
    u.abs = new Map([[`${MA}|${isoTag}`, "Urlaub"]]);
    const nach = await rendern(u);
    expect(nach.gelaufen).toBe(true);
    const map = await refetch(w);
    expect(map.get(e.id).st).toBe(n3Wirkung({ tagIso: isoTag }));   /* QCM N3 */
    expect(map.get(e.id).grund).toMatch(/Abwesenheit \(Urlaub\)/);
  });

  it("la correction est bien dans la DÉPENDANCE : App.jsx ne réagit plus à la référence du statusMap", () => {
    const deps = a2Dependencies();
    expect(deps,
      "`best.statusMap` est un Map neuf à chaque refetch — y compris celui de la confirmation")
      .not.toContain("best.statusMap");
    expect(deps,
      "mais l'abgleich doit toujours partir quand la semaine finit de charger")
      .toContain("best.laedt");
    // Ce que l'effet doit continuer de surveiller : la semaine, les absences,
    // les disponibilités, le profil lecture seule.
    for (const t of ["week&&week.tag", "abs", "verf", "nurLesen"])
      expect(deps, `l'effet A2 doit rester sensible à ${t}`).toContain(t);
  });

  it("le MAGASIN, lui, n'a pas changé d'avis : appelé sur un conflit réel, il bascule tout de suite", async () => {
    const w = mkWeek();
    const e = weekEinsaetze(w).find((x) => x.name === MA);
    const isoTag = isoDay(dayDate(w.monday, e.tag));
    await refetch(w);
    await bestaetige(w, e);
    await refetch(w);
    // Pas de garde ajoutée côté magasin : `abwesenheitAbgleichen` reste ce que
    // les bancs R09/A10 et absenz.test.js épinglent — un conflit vrai bascule,
    // documente son fall et sonne l'Einsatzleitung. C'est QUAND on l'appelle
    // qui a changé, pas ce qu'il fait.
    // QCM N3 (30.10.2026) : ce que le magasin ÉCRIT a changé une fois — un
    // jour À VENIR passe « abgelehnt », heute et plus tôt restent « pendeln ».
    // Qu'il bascule, documente et sonne, cela n'a pas changé.
    const r = await rueckRepository.abwesenheitAbgleichen({ week: w, maId,
      istAbwesend: istAbwesendVon(new Map(), { [MA_ID]: { [isoTag]: "nein" } }) });
    expect(r.faelle).toHaveLength(1);
    expect((await refetch(w)).get(e.id).st).toBe(n3Wirkung({ tagIso: isoTag }));
  });
});

async function lesFaelle() { return MEM[FAELLE_KEY] || []; }
