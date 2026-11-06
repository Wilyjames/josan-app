// ============================================================
//  R1 (lot « réparation des données », 06.11.2026) — LES CLOCHES RESTÉES
//  DANS LE KV.
//
//  Constat du contrôle de la prod (lecture seule) : des avis
//  « unterkunft_freigegeben » du 02.11 n'existent que dans state:notifv2, que
//  plus personne ne lit (notifications:kv = aus ; la cloche lit la table
//  notifications). On les RÉINJECTE dans la table par la porte de l'app
//  (glocke_senden), avec la règle de dédoublonnage de l'app : même avis =
//  même `quelle_id` (l'id de l'avis), ou même typ + ref + destinataire +
//  ziel. Un avis déjà présent en table N'EST PAS renvoyé : l'outil refuse
//  alors d'écrire et le nomme (la preuve « aucun en table » précède
//  l'écriture).
//  Fonctions PURES : le banc les joue sans base.
// ============================================================
export const R1_TYP = "unterkunft_freigegeben";

const stabil = (v) => (Array.isArray(v) ? v.map(stabil)
  : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, stabil(v[k])])) : v);
const json = (v) => { if (v == null) return null; if (typeof v === "object") return v; try { return JSON.parse(v); } catch { return v; } };
export const gleichJson = (a, b) => JSON.stringify(stabil(json(a) ?? null)) === JSON.stringify(stabil(json(b) ?? null));

/** Une ligne de la table est-elle CET avis ? */
export function istDasselbe(n, z) {
  if (!n || !z) return false;
  if (z.quelle_id != null && String(z.quelle_id) === String(n.id)) return true;
  return z.typ === n.typ && String(z.ref ?? "") === String(n.ref ?? "") && z.an === n.an && gleichJson(z.ziel, n.ziel);
}

/** Le lot tel que l'app l'enverrait : l'avis du KV sans son horodatage
 *  (glocke_senden ne le prend pas : la table date la ligne elle-même). */
export function alsSendung(n) {
  const rest = { ...n }; delete rest.created_at;
  return rest;
}

/**
 * @param {object} p
 * @param {Array} p.notifv2   la valeur de state:notifv2
 * @param {Array} p.tabelle   les lignes de notifications du même typ
 * @param {string} [p.am]     un préfixe de created_at (« 2026-11-02 »)
 * @returns {{ kandidaten, vorhanden, lot, doppelt }}
 */
export function r1Plan({ notifv2, tabelle, typ = R1_TYP, am = "" }) {
  const liste = Array.isArray(notifv2) ? notifv2 : [];
  const kandidaten = liste.filter((n) => n && typeof n === "object" && n.typ === typ && n.id && n.an
    && (!am || String(n.created_at || "").startsWith(am)));
  const ids = new Map();
  for (const n of kandidaten) ids.set(n.id, (ids.get(n.id) || 0) + 1);
  const doppelt = [...ids].filter(([, c]) => c > 1).map(([id]) => id);
  const zeilen = Array.isArray(tabelle) ? tabelle : [];
  const vorhanden = [], lot = [];
  for (const n of kandidaten) {
    const z = zeilen.filter((x) => istDasselbe(n, x));
    if (z.length) vorhanden.push({ id: n.id, an: n.an, zeilen: z.map((x) => x.id) });
    else lot.push(alsSendung(n));
  }
  return { kandidaten, vorhanden, lot, doppelt };
}

/** --pruefen : chaque avis du lot a sa ligne, non retirée, au même contenu. */
export function r1Pruefen(lot, zeilen) {
  const ecarts = [];
  for (const n of lot || []) {
    const z = (zeilen || []).filter((x) => String(x.quelle_id) === String(n.id));
    if (!z.length) { ecarts.push(`${n.id} : aucune ligne en table`); continue; }
    for (const x of z) {
      for (const f of ["typ", "titel", "text"]) if ((x[f] ?? null) !== (n[f] ?? null)) ecarts.push(`${n.id} (ligne ${x.id}) ${f} : attendu ${JSON.stringify(n[f] ?? null)}, lu ${JSON.stringify(x[f] ?? null)}`);
      if (!gleichJson(x.ziel, n.ziel)) ecarts.push(`${n.id} (ligne ${x.id}) ziel diffère`);
      if (String(x.ref ?? "") !== String(n.ref ?? "")) ecarts.push(`${n.id} (ligne ${x.id}) ref : attendu ${n.ref}, lu ${x.ref}`);
      if (x.zurueckgezogen_am) ecarts.push(`${n.id} (ligne ${x.id}) retirée le ${x.zurueckgezogen_am}`);
    }
  }
  return ecarts;
}
