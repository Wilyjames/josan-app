// ============================================================
//  REVUE bestaetigung · 11.11.2026 · D3 — LES CLÉS DE POSITION SUIVENT
//  AUSSI LES RETOURS ET LES CAS.
//
//  Un Kasten inséré (`bloeckeVerschieben`) ou une rangée effacée
//  (`zeileEntfernt`) renumérotait `state:conf2` — et seulement lui. Deux
//  autres magasins du module nomment pourtant des Schichten par la même clé
//  positionnelle `b<bi>:t<d>[:p<pi>]` :
//   · `state:warueck` (retours WhatsApp/téléphone) : `schichtKey`,
//     `angewendet[]`, `uebersprungen[]` et `vorher{}` (l'état d'avant,
//     c'est lui que « Rückgängig » remet) ;
//   · `state:planungsfaelle` : `schichtKey`.
//  Laissés à l'ancienne clé, « Rückgängig » cherchait l'entrée à une place
//  où elle n'était plus et répondait « übersprungen » ; un cas d'absence
//  nommait la Schicht du voisin.
//
//  La règle de position reste celle des appelants (passée en `abbild`) :
//  `abbild(sk)` rend la nouvelle clé, la même clé, ou `null` quand la rangée
//  n'existe plus. Rien n'est SUPPRIMÉ : une référence dont la rangée est
//  partie quitte la liste active et se garde à côté (`entfallen`,
//  `schichtKey_entfallen`) — le dossier dit ce qui a été décidé, et
//  « Rückgängig » ne touche pas la Schicht qui a pris la place.
// ============================================================

const POS = /^b(\d+):t(\d+)(:p\d+)?$/;

/** La règle de `bloeckeVerschieben` : tout bloc >= `ab` monte d'un cran. */
export const abbildNachEinfuegen = (ab) => (sk) => {
  const m = /^b(\d+)(:.*)$/.exec(String(sk || ""));
  return !m || Number(m[1]) < ab ? sk : `b${Number(m[1]) + 1}${m[2]}`;
};

/** La règle de `zeileEntfernt`, PRISE à `nachZeilenLoeschungReindexieren`
 *  (lib/schichtSpeicher.js) — une seule règle pour tous les magasins : on lui
 *  fait renuméroter une semaine fictive dont chaque valeur porte sa clé
 *  d'origine. */
export function abbildNachLoeschung(reindex, tag, bi, pi, schluessel) {
  const wk = `${tag}_\u0000abbild`;
  const schichten = {};
  for (const sk of new Set((schluessel || []).filter((k) => POS.test(String(k || ""))))) schichten[sk] = { __von: sk };
  const r = reindex({ weekTag: tag, speicher: { "state:conf2": { [wk]: { schichten } } } }, bi, pi);
  const neu = ((r && r.speicher && r.speicher["state:conf2"] && r.speicher["state:conf2"][wk]) || {}).schichten || {};
  const karte = new Map(Object.keys(schichten).map((sk) => [sk, null]));
  for (const [k, v] of Object.entries(neu)) if (v && v.__von) karte.set(v.__von, k);
  return (sk) => (karte.has(sk) ? karte.get(sk) : sk);
}

/** Toutes les clés positionnelles que portent les retours et les cas d'une semaine. */
export function positionsSchluessel(rueck, faelle, tag) {
  const s = [];
  for (const r of rueck || []) if (r && r.tag === tag) {
    if (r.schichtKey) s.push(r.schichtKey);
    s.push(...(r.angewendet || []), ...(r.uebersprungen || []), ...Object.keys(r.vorher || {}));
  }
  for (const f of faelle || []) if (f && f.tag === tag && f.schichtKey) s.push(f.schichtKey);
  return s;
}

/** `state:warueck` renuméroté. Rend `{ liste, geaendert }` (liste intacte si rien ne bouge). */
export function rueckPositionenNachziehen(liste, tag, abbild) {
  if (!Array.isArray(liste)) return { liste, geaendert: 0 };
  let geaendert = 0;
  const neu = liste.map((r) => {
    if (!r || r.tag !== tag) return r;
    let anders = false;
    const n = { ...r };
    const entfallen = [...(r.entfallen || [])];
    if (r.schichtKey) {
      const k = abbild(r.schichtKey);
      if (k !== r.schichtKey) { anders = true; if (k) n.schichtKey = k; else { n.schichtKey_entfallen = r.schichtKey; } }
    }
    if (Array.isArray(r.angewendet)) {
      const a = [];
      for (const sk of r.angewendet) {
        const k = abbild(sk);
        if (k !== sk) anders = true;
        if (k) a.push(k);
        else entfallen.push({ schichtKey: sk, vorher: (r.vorher && r.vorher[sk]) ?? null });
      }
      n.angewendet = a;
    }
    if (Array.isArray(r.uebersprungen)) {
      const u = [];
      for (const sk of r.uebersprungen) { const k = abbild(sk); if (k !== sk) anders = true; if (k) u.push(k); else entfallen.push({ schichtKey: sk, uebersprungen: true }); }
      n.uebersprungen = u;
    }
    if (r.vorher && typeof r.vorher === "object") {
      const v = {};
      for (const [sk, w] of Object.entries(r.vorher)) { const k = abbild(sk); if (k !== sk) anders = true; if (k) v[k] = w; }
      n.vorher = v;
    }
    if (!anders) return r;
    if (entfallen.length) n.entfallen = entfallen;
    geaendert++;
    return n;
  });
  return { liste: geaendert ? neu : liste, geaendert };
}

/** `state:planungsfaelle` renuméroté (même forme de retour). */
export function faellePositionenNachziehen(liste, tag, abbild) {
  if (!Array.isArray(liste)) return { liste, geaendert: 0 };
  let geaendert = 0;
  const neu = liste.map((f) => {
    if (!f || f.tag !== tag || !f.schichtKey) return f;
    const k = abbild(f.schichtKey);
    if (k === f.schichtKey) return f;
    geaendert++;
    return k ? { ...f, schichtKey: k } : { ...f, schichtKey: null, schichtKey_entfallen: f.schichtKey };
  });
  return { liste: geaendert ? neu : liste, geaendert };
}
