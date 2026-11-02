// ============================================================
//  LAUF 4 · LA FORME DU MONDE DU SOIR, ET SES LECTEURS (lot M7).
//
//  Le moteur des invariants reçoit UN MONDE — l'état du banc à la fin d'une
//  journée simulée — et n'en fait rien d'autre que le lire. Ce fichier dit ce
//  qu'il attend et donne les lecteurs communs, pour que chaque invariant lise
//  la même chose de la même façon.
//
//  LA FORME (ce que le lot K2 lui donne) :
//    {
//      tag: "2026-11-26",                 le jour qui se termine
//      uhr: "2026-11-26T20:00:00+01:00",  l'heure posée du soir
//      kv:  { "state:ist": {…}, "plan:week:48-26": {…}, "app:stammdaten": {…} },
//      tabellen?: { schichten: [...], … },   le chemin des tables (lot 532)
//      messungen?: [ { fakt, wert, quelle: { modul, leser, datei, zeile } } ]
//    }
//
//  LES CLEFS SE NOMMENT COMME `sGet` LES LIT — `state:ist`, pas `kv:state:ist`.
//  Le registre des liens du lot K1 les écrit avec le préfixe `kv:` ; `kvLesen`
//  accepte les deux, pour qu'un monde construit depuis ce registre se lise
//  sans conversion.
//
//  CE QU'IL NE FAIT PAS : il n'ouvre aucune base, il n'écrit aucun fichier, il
//  ne demande pas l'heure à la machine (toute date vient de `welt.uhr`), et il
//  ne modifie pas le monde qu'on lui donne. Les trois sont mesurés par le banc
//  `invarianten-motor.test.js`.
//
//  UNE ABSENCE N'EST PAS UN ZÉRO. Quand le monde ne porte pas la matière d'un
//  invariant, le verdict est `ohne_gegenstand` — jamais vert. C'est la règle
//  que `diagnose()` tient déjà sous le nom `nicht geprüft`.
// ============================================================

/** Les trois verdicts, et aucun autre. */
export const URTEILE = Object.freeze(["gruen", "rot", "ohne_gegenstand"]);

export const gruen = (geprueft = 0, notiz = "") => ({ urteil: "gruen", geprueft, notiz });
export const ohne = (grund) => ({ urteil: "ohne_gegenstand", geprueft: 0, grund });
/** Un rouge PORTE toujours ses paires : la valeur d'ici contre la valeur de
 *  là-bas. Un rouge sans paire ne dirait pas ce qui se contredit. */
export const rot = (paare, geprueft = 0) => ({
  urteil: "rot", geprueft, paare: Array.isArray(paare) ? paare : [paare],
});

/** Une paire qui se contredit : le même fait, deux porteurs, deux valeurs. */
export const paar = (was, aQuelle, aWert, bQuelle, bWert, zusatz = null) => ({
  was,
  a: { quelle: aQuelle, wert: aWert },
  b: { quelle: bQuelle, wert: bWert },
  ...(zusatz ? { zusatz } : {}),
});

const istObjekt = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** Ce qui manque à un monde pour être lisible — une liste, jamais une
 *  exception : le moteur doit pouvoir dire ce qui manque et continuer. */
export function weltFehler(welt) {
  const out = [];
  if (!istObjekt(welt)) return ["die Welt ist kein Objekt"];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(welt.tag || ""))) out.push("`tag` fehlt oder ist kein Tag (YYYY-MM-DD)");
  if (!welt.uhr || isNaN(new Date(welt.uhr).getTime())) out.push("`uhr` fehlt oder ist keine lesbare Zeit");
  if (!istObjekt(welt.kv)) out.push("`kv` fehlt (Schlüssel -> Wert, wie `sGet` sie liest)");
  if (welt.tabellen != null && !istObjekt(welt.tabellen)) out.push("`tabellen` ist kein Objekt");
  if (welt.messungen != null && !Array.isArray(welt.messungen)) out.push("`messungen` ist keine Liste");
  return out;
}

/** La clef, lue sous les deux graphies (`state:ist` et `kv:state:ist`). */
export function kvLesen(welt, key, repli = null) {
  const kv = (welt && welt.kv) || {};
  if (Object.prototype.hasOwnProperty.call(kv, key)) return kv[key];
  const mitPraefix = "kv:" + key;
  if (Object.prototype.hasOwnProperty.call(kv, mitPraefix)) return kv[mitPraefix];
  return repli;
}

/** Le monde porte-t-il cette clef ? (`null` écrit EST une réponse : la clef
 *  existe et elle est vide — ce n'est pas la même chose qu'une clef absente.) */
export function kvDa(welt, key) {
  const kv = (welt && welt.kv) || {};
  return Object.prototype.hasOwnProperty.call(kv, key)
    || Object.prototype.hasOwnProperty.call(kv, "kv:" + key);
}

/** Toutes les semaines du monde : `[{ tag, week }]`, triées par tag.
 *  `plan:index` sert s'il est là ; sinon les clefs `plan:week:*` suffisent —
 *  un index absent ne doit pas faire croire à un plan vide. */
export function wochen(welt) {
  const kv = (welt && welt.kv) || {};
  const out = [];
  const gesehen = new Set();
  for (const k of Object.keys(kv)) {
    const m = /^(?:kv:)?plan:week:(.+)$/.exec(k);
    if (!m) continue;
    const w = kv[k];
    if (!istObjekt(w) || gesehen.has(m[1])) continue;
    gesehen.add(m[1]);
    out.push({ tag: m[1], week: w });
  }
  out.sort((a, b) => String(a.tag).localeCompare(String(b.tag)));
  return out;
}

/** La clef d'une case d'Einsatz — `zeitbefund/adapter.js` l. 45, et c'est
 *  aussi l'`id` que `weekEinsaetze` pose (lib/woche.js l. 795). */
export const eKey = (weekTag, bi, d, pi) => `${weekTag}_${bi}_${d}_${pi}`;

/** `YYYY-MM` d'un jour, sans jamais passer par `new Date` : un jour nu lu en
 *  UTC change de mois à l'ouest de Greenwich. */
export const monatVon = (iso) => String(iso || "").slice(0, 7);
export const tagVon = (iso) => String(iso || "").slice(0, 10);

/** Les Stammdaten du monde (`app:stammdaten`), ou `null` si la clef manque. */
export function stammdaten(welt) {
  const sd = kvLesen(welt, "app:stammdaten", null);
  return istObjekt(sd) ? sd : null;
}

/** Le journal, fenêtre vive ET tranches d'archive réunies, trié par `ts`.
 *  La fenêtre vive ne garde que 500 entrées (lib/verlauf.js l. 89) : un
 *  invariant qui ne lirait qu'elle croirait un acte muet dès le onzième jour. */
export function verlaufEintraege(welt) {
  const kv = (welt && welt.kv) || {};
  const out = [];
  for (const k of Object.keys(kv)) {
    if (!/^(?:kv:)?state:eventlog(_archiv(_tag_.+)?)?$/.test(k)) continue;
    const v = kv[k];
    if (Array.isArray(v)) out.push(...v.filter(istObjekt));
  }
  out.sort((a, b) => String(a.ts || "").localeCompare(String(b.ts || "")));
  return out;
}

/** Les cloches posées. Deux porteurs, et c'est voulu : le sidecar
 *  `state:notifv2` quand le monde vient du KV, et `welt.meldungen` quand il
 *  vient de l'instantané du banc — là, le joueur garde la file des cloches à
 *  côté du MEM (`zustand.meldungen`, mesuré le 12.10 sur
 *  SCHNAPPSCHUSS-BANC-2026-11-26.json : 75 cloches, et aucune dans le KV). */
export function glocken(welt) {
  const v = kvLesen(welt, "state:notifv2", null);
  const ausKv = Array.isArray(v) ? v.filter(istObjekt) : [];
  const ausWelt = welt && Array.isArray(welt.meldungen) ? welt.meldungen.filter(istObjekt) : [];
  return [...ausKv, ...ausWelt];
}

/** LA FILE DES CLOCHES EXISTE-T-ELLE DANS CE MONDE ? La question porte sur la
 *  MATIÈRE, pas sur un porteur nommé : mesuré le 12.10, le monde du banc tient
 *  ses 75 cloches hors du KV, et une garde qui n'interrogeait que
 *  `state:notifv2` se taisait devant elles — une garde qui surveille un nom se
 *  contourne. Si la file manque, on ne peut pas conclure qu'une cloche
 *  précise est absente ; si elle est là, une cloche qui manque manque. */
export function glockenDateiDa(welt) {
  return kvDa(welt, "state:notifv2") || (welt && Array.isArray(welt.meldungen));
}

/** Le monde, tiré de l'instantané que le joueur du banc écrit (lot K2).
 *
 *  Mesuré le 12.10 sur `SCHNAPPSCHUSS-BANC-2026-11-26.json` : `zustand.mem`
 *  EST déjà la table clef -> valeur que ce moteur attend, avec les clefs
 *  nommées comme `sGet` les lit. Il n'y a donc rien à convertir — seulement à
 *  dire où sont les trois choses :
 *   · `zustand.mem`        -> `kv`
 *   · `zustand.meldungen`  -> `meldungen` (la file des cloches, hors du KV)
 *   · `erzeugt`            -> `uhr` (l'heure POSÉE du soir, pas celle de la machine)
 *
 *  `messungen` ne vient pas de l'instantané : le joueur les relève chez les
 *  lecteurs et les passe à part. */
export function weltAusSchnappschuss(snap, { messungen = null, tabellen = null } = {}) {
  if (!istObjekt(snap)) return null;
  const z = istObjekt(snap.zustand) ? snap.zustand : {};
  return {
    tag: tagVon(snap.tag),
    uhr: snap.erzeugt || snap.uhr || "",
    kv: istObjekt(z.mem) ? z.mem : {},
    ...(Array.isArray(z.meldungen) ? { meldungen: z.meldungen } : {}),
    ...(messungen ? { messungen } : {}),
    ...(tabellen ? { tabellen } : {}),
  };
}

/** Les intervalles PENDANT lesquels un mois était fermé, reconstruits depuis
 *  l'historique que la clôture écrit elle-même (`verlauf: [{aktion, ts}]`,
 *  abschluss/repository.js l. 234 et 358). Un intervalle encore ouvert va
 *  jusqu'à l'heure du soir : c'est maintenant qu'on juge, pas plus tard.
 *
 *  Pourquoi l'historique et non le seul `status` : un mois rouvert pour
 *  corriger un Abzug, puis refermé, a été ouvert pour de bon entre les deux —
 *  une écriture datée de ce moment-là est LÉGITIME, et la compter rouge
 *  accuserait quelqu'un à tort. */
export function schliessIntervalle(welt) {
  const S = kvLesen(welt, "state:monatsabschluss", null);
  if (!istObjekt(S)) return null; // la clef manque : la question ne se pose pas
  const bis = String((welt && welt.uhr) || "");
  const out = {};
  for (const [monat, rec] of Object.entries(S)) {
    if (!istObjekt(rec)) continue;
    const spuren = Array.isArray(rec.verlauf) ? [...rec.verlauf] : [];
    spuren.sort((a, b) => String((a && a.ts) || "").localeCompare(String((b && b.ts) || "")));
    const iv = [];
    let offen = null;
    for (const s of spuren) {
      if (!istObjekt(s) || !s.ts) continue;
      if (s.aktion === "geschlossen" && !offen) offen = { von: String(s.ts), bis: null };
      else if (s.aktion === "geoeffnet" && offen) { offen.bis = String(s.ts); iv.push(offen); offen = null; }
    }
    if (offen) { offen.bis = null; iv.push(offen); }
    // Un enregistrement sans historique mais fermé : on tient la fermeture
    // depuis `geschlossenAm` — l'ancien format n'est pas une absence de fait.
    if (!iv.length && rec.status === "geschlossen" && rec.geschlossenAm)
      iv.push({ von: String(rec.geschlossenAm), bis: null });
    if (iv.length) out[monat] = iv.map((x) => ({ von: x.von, bis: x.bis || bis }));
  }
  return out;
}

/** Un horodatage tombe-t-il dans l'un de ces intervalles ? */
export function imIntervall(ts, intervalle) {
  const t = String(ts || "");
  if (!t || !Array.isArray(intervalle)) return null;
  for (const iv of intervalle) if (t >= iv.von && t <= iv.bis) return iv;
  return null;
}

/** Le dernier horodatage utile d'un enregistrement, sous les graphies que la
 *  maison emploie (`lib/herkunft.js` lit les mêmes alias). */
export function zeitpunktVon(rec) {
  if (!istObjekt(rec)) return "";
  for (const f of ["ts", "updatedAt", "geaendertAm", "zugeordnetAm", "erstelltAm", "createdAt", "am", "von"]) {
    const v = rec[f];
    if (v != null && String(v).trim() !== "") return String(v);
  }
  return "";
}

/** Deux périodes de jours se touchent-elles ? La règle de la maison, écrite
 *  chez son auteur : `zeitraumUeberlappt` (unterkunft/logic.js l. 935). Elle
 *  est recopiée ici — et seulement elle — parce que son module tire
 *  `lib/geo.js`, donc `storage.js` : un moteur de lecture n'ouvre pas la
 *  porte du stockage pour quatre bornes de date. */
export function zeitraumBeruehrt(aVon, aBis, bVon, bBis) {
  const av = tagVon(aVon), ab = tagVon(aBis), bv = tagVon(bVon), bb = tagVon(bBis);
  if (!av || !bv) return false;
  return (!ab || ab >= bv) && (!bb || bb >= av);
}

/** Les mesures du monde regroupées par fait : `Map<fakt, [messung]>`. */
export function messungenNachFakt(welt) {
  const out = new Map();
  for (const m of (welt && Array.isArray(welt.messungen) ? welt.messungen : [])) {
    if (!istObjekt(m) || !m.fakt) continue;
    const k = String(m.fakt);
    if (!out.has(k)) out.set(k, []);
    out.get(k).push(m);
  }
  return out;
}

export { istObjekt };
