// ============================================================
//  R3 (lot « réparation des données », 06.11.2026) — LES FICHES DE
//  state:dokumente ÉCRASÉES PAR UNE FUSION AUTOMATIQUE.
//
//  Constat : le 30.10, un règlement automatique de la file
//  (`ausstand_automatisch_zusammengefuehrt`, lib/storage.js) a écrasé deux
//  fiches. L'ancienne valeur est au journal : payload.details.ueberschrieben
//  = [{ pfad, vorher, nachher }], `pfad` à la forme de dreiWegeZusammenfuehren
//  (`[<id>]` la fiche entière, `[<id>].champ.sous[<id2>]` plus bas), `vorher`
//  et `nachher` en JSON (coupés par « … » au-delà de 20 000 signes).
//
//  LA RÈGLE. Pour chaque fiche nommée :
//   ① la v2 (la valeur d'avant) se reconstruit sur la fiche ACTUELLE du KV en
//      remettant chaque `vorher` à son chemin ; un `vorher` coupé, nul ou
//      illisible, un chemin introuvable : la fiche est MISE DE CÔTÉ ;
//   ② un chemin dont la valeur actuelle n'est plus le `nachher` a été changé
//      depuis par quelqu'un : on ne l'écrase pas, la fiche est MISE DE CÔTÉ ;
//   ③ la ligne ausgangsdokumente porte déjà la v2 : rien à reposer ;
//   ④ le KV porte déjà la v2 : rien à reposer ;
//   ⑤ sinon : reposer la v2 par dokument_setzen (CAS par fiche).
//  Fonctions PURES : le banc les joue sans base.
// ============================================================
const stabil = (v) => (Array.isArray(v) ? v.map(stabil)
  : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, stabil(v[k])])) : v);
export const gleich = (a, b) => JSON.stringify(stabil(a)) === JSON.stringify(stabil(b));
const json = (v) => { if (v == null) return null; if (typeof v === "object") return v; try { return JSON.parse(v); } catch { return null; } };

/** `[dok-1].felder.kunde` → { id: "dok-1", weg: [{ k: "felder" }, { k: "kunde" }] } */
export function pfadLesen(pfad) {
  const m = /^\[([^\]]+)\](.*)$/.exec(String(pfad || ""));
  if (!m) return null;
  const weg = [];
  const re = /\.([^.[\]]+)|\[([^\]]+)\]/g;
  let rest = m[2], x, pos = 0;
  while ((x = re.exec(rest))) {
    if (x.index !== pos) return null;
    weg.push(x[1] != null ? { k: x[1] } : { id: x[2] });
    pos = re.lastIndex;
  }
  if (pos !== rest.length) return null;
  return { id: m[1], weg };
}

const kind = (o, s) => {
  if (s.k != null) return o && typeof o === "object" && !Array.isArray(o) ? { da: Object.prototype.hasOwnProperty.call(o, s.k), wert: o[s.k] } : null;
  if (!Array.isArray(o)) return null;
  const i = o.findIndex((e) => e && typeof e === "object" && String(e.id) === s.id);
  return { da: i >= 0, wert: i >= 0 ? o[i] : undefined, i };
};
export function wertAn(fiche, weg) {
  let o = fiche;
  for (const s of weg) { const c = kind(o, s); if (!c || !c.da) return { da: false }; o = c.wert; }
  return { da: true, wert: o };
}
/** Une copie de `fiche` où le chemin vaut `wert` ; null si le chemin n'existe pas. */
export function setzeAn(fiche, weg, wert) {
  if (!weg.length) return wert;
  const kopie = Array.isArray(fiche) ? [...fiche] : { ...fiche };
  const [s, ...rest] = weg;
  const c = kind(fiche, s);
  if (!c) return null;
  if (s.k != null) {
    if (!rest.length) { kopie[s.k] = wert; return kopie; }
    if (!c.da) return null;
    const n = setzeAn(c.wert, rest, wert); if (n === null) return null;
    kopie[s.k] = n; return kopie;
  }
  if (!c.da) return null;
  const n = setzeAn(c.wert, rest, wert); if (n === null) return null;
  kopie[c.i] = n; return kopie;
}

/** Les écrasements du journal, par fiche. */
export function ueberschriebenSammeln(ereignisse) {
  const je = new Map();
  for (const e of ereignisse || []) {
    const p = json(e.payload) || {};
    const d = (p.details && typeof p.details === "object") ? p.details : p;
    for (const u of Array.isArray(d.ueberschrieben) ? d.ueberschrieben : []) {
      const w = pfadLesen(u && u.pfad);
      const id = w ? w.id : `?${u && u.pfad}`;
      if (!je.has(id)) je.set(id, []);
      je.get(id).push({ ereignis: e.id, am: e.am, pfad: u && u.pfad, weg: w ? w.weg : null, vorher: u ? u.vorher : null, nachher: u ? u.nachher : null });
    }
  }
  return je;
}

const lesbar = (s) => {
  if (s == null) return { ok: false, grund: "valeur nulle au journal (absente de ce côté) : rien à remettre sans supprimer" };
  if (typeof s !== "string") return { ok: true, wert: s };
  if (s.endsWith("…")) return { ok: false, grund: "valeur coupée au journal (« … », plus de 20 000 signes)" };
  try { return { ok: true, wert: JSON.parse(s) }; } catch { return { ok: false, grund: "valeur illisible au journal" }; }
};

//  06.11.2026 (coordinateur) — LA DÉCISION SUR FAITS. Le fichier de l'essai
//  à blanc ne porte plus ni les fiches ni les valeurs du journal : la base
//  rend, par fiche, des FAITS (booléens) — chaque chemin est-il lisible,
//  présent, déjà remis, encore à la valeur qui a écrasé ; la v2 est-elle
//  une fiche, la ligne la porte-t-elle, le KV la porte-t-il. `r3Entscheiden`
//  décide sur ces faits ; `r3Plan` les calcule depuis les VALEURS (au
//  moment d'écrire) et décide par le même cœur.

/**
 * LE CŒUR, sur faits.
 * @param {Array} fakten [{ id, aktuellDa, eintraege: [{ pfad, vor: "ok"|"null"|"coupee", da, gleichVor, gleichNach }],
 *                          v2IstFiche, zeileHatV2, kvHatV2 }] ; `id` commence par « ? » si le chemin est illisible.
 */
export function r3Entscheiden(fakten) {
  const out = [];
  for (const f of fakten || []) {
    const id = f.id;
    if (String(id).startsWith("?")) { out.push({ id, art: "beiseite", grund: `chemin illisible au journal (${String(id).slice(1)})` }); continue; }
    if (!f.aktuellDa) { out.push({ id, art: "beiseite", grund: "la fiche n'est plus dans state:dokumente : rien ne se repose sans recréer (décision de le propriétaire)" }); continue; }
    let grund = null;
    for (const e of f.eintraege || []) {
      if (e.vor !== "ok") { grund = `${e.pfad} : ${e.vor === "coupee" ? "valeur coupée au journal (« … », plus de 20 000 signes)" : "valeur nulle au journal (absente de ce côté) : rien à remettre sans supprimer"}`; break; }
      if (!e.da) { grund = `${e.pfad} : chemin absent de la fiche actuelle`; break; }
      if (e.gleichVor) continue;   // déjà remis (outil rejoué) : rien à changer à ce chemin
      if (!e.gleichNach) { grund = `${e.pfad} : changé depuis l'écrasement (la valeur actuelle n'est plus celle qui a écrasé) — on n'écrase pas une saisie`; break; }
    }
    if (grund) { out.push({ id, art: "beiseite", grund }); continue; }
    if (!f.v2IstFiche) { out.push({ id, art: "beiseite", grund: "la v2 reconstruite n'est pas une fiche de cet id" }); continue; }
    if (f.zeileHatV2) { out.push({ id, art: "rien", grund: "la ligne ausgangsdokumente porte déjà la v2" }); continue; }
    if (f.kvHatV2) { out.push({ id, art: "rien", grund: "le KV porte déjà la v2" }); continue; }
    out.push({ id, art: "reposer", grund: `v2 absente en ligne${f.zeileDa ? " (la ligne diffère)" : " (aucune ligne)"} : reposée par dokument_setzen`, pfade: (f.eintraege || []).map((e) => e.pfad) });
  }
  return out;
}

/** Deux décisions disent-elles la même chose ? */
export const entscheidungKern = (plan) => (plan || []).map((f) => ({ id: f.id, art: f.art, grund: f.grund })).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

/**
 * La décision sur les VALEURS (au moment d'écrire) ; chaque cas « reposer »
 * porte sa fiche actuelle et sa v2.
 * @param {Array}  p.ereignisse  lignes event_log { id, am, payload }
 * @param {Array}  p.fichen      les fiches ACTUELLES du KV nommées par le journal
 * @param {Array}  p.zeilen      lignes ausgangsdokumente { id, daten }
 */
export function r3Plan({ ereignisse, fichen, zeilen }) {
  const je = ueberschriebenSammeln(ereignisse);
  const F = new Map((fichen || []).filter((f) => f && f.id).map((f) => [String(f.id), json(f)]));
  const Z = new Map((zeilen || []).map((z) => [String(z.id), json(z.daten)]));
  const fakten = [], v2Von = new Map();
  for (const [id, liste] of je) {
    if (id.startsWith("?")) { fakten.push({ id }); continue; }
    const aktuell = F.get(id);
    if (!aktuell) { fakten.push({ id, aktuellDa: false }); continue; }
    //  Un même chemin écrasé deux fois : le PREMIER `vorher`, le DERNIER `nachher`.
    const zuletzt = new Map(liste.map((u) => [u.pfad, u.nachher]));
    const gesehen = new Set(), eintraege = [];
    let v2 = aktuell;
    for (const u of liste) {
      if (gesehen.has(u.pfad)) continue;
      gesehen.add(u.pfad);
      const vor = lesbar(u.vorher), nach = lesbar(zuletzt.get(u.pfad));
      const jetzt = wertAn(aktuell, u.weg);
      const e = { pfad: u.pfad, vor: vor.ok ? "ok" : (u.vorher == null ? "null" : "coupee"), da: jetzt.da,
        gleichVor: vor.ok && jetzt.da && gleich(jetzt.wert, vor.wert), gleichNach: nach.ok && jetzt.da && gleich(jetzt.wert, nach.wert) };
      eintraege.push(e);
      if (vor.ok && jetzt.da && v2 !== null) v2 = setzeAn(v2, u.weg, vor.wert);
    }
    const v2IstFiche = !!v2 && typeof v2 === "object" && !Array.isArray(v2) && String(v2.id) === id;
    fakten.push({ id, aktuellDa: true, eintraege, v2IstFiche, zeileDa: Z.has(id), zeileHatV2: Z.has(id) && gleich(Z.get(id), v2), kvHatV2: gleich(aktuell, v2) });
    v2Von.set(id, { v2, aktuell });
  }
  return r3Entscheiden(fakten).map((f) => (v2Von.has(f.id) ? { ...f, ...v2Von.get(f.id) } : f));
}
