// ============================================================
//  W4 · 27.10.2026 — LA PART DU MITARBEITER DES CLÉS PARTAGÉES.
//
//  Depuis 20261027040300, quatre clés ne se lisent plus en entier que par les
//  profils Dispo (*.daten_lesen, 20261027040150). Le Mitarbeiter, lui, reçoit SA part par la RPC
//  `app_state_eigen_lesen` et écrit sur elle par `app_state_eigen_schreiben`,
//  que le serveur fond dans la valeur complète (supabase/migrations/
//  20261027040100_app_state_eigen.sql, docs/W4-RLS-LESEN.md).
//
//  OÙ ÇA SE BRANCHE : dans la porte du magasin (supabase.js) et NULLE PART
//  AILLEURS. Une ligne que la RLS cache revient « absente » ; pour ces clés-là
//  seulement, la porte demande alors la part. Un profil Dispo lit la ligne et
//  ne passe jamais ici — son chemin ne change pas d'un octet. Les écrans du
//  Mitarbeiter lisent et écrivent comme avant : `sGet`, `sSet`, la version et
//  le compare-and-swap restent ceux de la ligne.
//
//  LA MÉMOIRE est PAR COMPTE : une clé lue « en part » s'écrit « en part » —
//  pour ce compte-là seulement (un téléphone de chantier change de main).
// ============================================================

/** Les clés dont le Mitarbeiter ne lit que sa part — MIROIR de
 *  public.app_state_eigen_spec (20261027040100) ; le banc kv-eigen.test.js
 *  exige l'égalité. */
export const EIGEN_SCHLUESSEL = Object.freeze(["state:fuelreq", "state:notation", "state:fuhrpark", "state:verwaltung",
  // 27.10.2026 — sans montants par personne pour qui n'a pas lohn.betraege_lesen (20261027040400)
  "state:monatsabschluss", "state:zeitbefunde",
  // 27.10.2026 — sans PIN ni part personnelle des autres fiches (20261027040750)
  "app:stammdaten",
  // 27.10.2026 — Anträge (MA : les siens, l'absence des autres), dispoprofiles (20261027040770)
  "state:antraege", "state:sonstige_antraege", "state:dispoprofiles",
  // 27.10.2026 — Personalakte pour personal.akte_lesen : sans santé ni € (20261027040820)
  "state:personalakte",
  // r35 27.10.2026 — le Mitarbeiter ne lit que ses lignes ; « * » : toute la famille (20261029180600)
  "state:msgs", "state:material", "state:anwesen", "state:ln", "state:psaq", "state:fahrgemeinschaften", "plan:week:*",
  // r35 Nachzug — die drei Schwesterschlüssel der Fahrgemeinschaft (20261029180700)
  "state:fahrgemeinschaft", "state:fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaft_probleme"]);

const grund = (key) => String(key || "").replace(/^demo:/, "");
export const eigenSchluessel = (key) => { const g = grund(key);
  return EIGEN_SCHLUESSEL.some((k) => (k.endsWith("*") ? g.startsWith(k.slice(0, -1)) : g === k)); };

const OHNE_RPC = (error, status) => !!error && (error.code === "PGRST202" || error.code === "42883" || status === 404);

/** La mémoire « lu en part » d'un magasin : `merken`, `hat`, `vergessen`. */
export function eigenGedaechtnis() {
  const gelesen = new Set();
  const k = (konto, key) => String(konto || "") + "|" + key;
  return {
    merken: (konto, key) => { gelesen.add(k(konto, key)); },
    hat: (konto, key) => gelesen.has(k(konto, key)),
    vergessen: (konto, key) => { gelesen.delete(k(konto, key)); },
  };
}

/** Lit la part. Rend `{ value, version, da: true }` ou `null` (clé sans part,
 *  absente, RPC pas encore posée). Une erreur réelle remonte telle quelle. */
export async function eigenLesen(client, key, { abbruch = (q) => q, mitStatus = (e) => e } = {}) {
  if (!eigenSchluessel(key) || !client || typeof client.rpc !== "function") return null;
  const { data, error, status } = await abbruch(client.rpc("app_state_eigen_lesen", { p_key: key }));
  if (error) { if (OHNE_RPC(error, status)) return null; throw mitStatus(error, status); }
  if (!data || data.value == null) return null;
  if (data.quelle_fehlt) quelleFehltMelden(key); else quelleWiederDa(key);
  return { value: data.value, version: data.version == null ? null : Number(data.version), da: true };
}

/** Écrit sur la part. `json` = la valeur sérialisée que l'écran a construite.
 *  Version périmée (PT409) → l'erreur porte `kollision` (la file relit et rejoue) ;
 *  toucher ce qui n'est pas à soi → 42501, avec son statut. */
export async function eigenSchreiben(client, key, json, erwartung, { mitStatus = (e) => e } = {}) {
  const v = erwartung && erwartung.v != null ? erwartung.v : null;
  const { data, error, status } = await client.rpc("app_state_eigen_schreiben", { p_key: key, p_wert: json, p_version: v });
  if (error) {
    if (error.code === "PT409" || error.status === 409 || status === 409) { const f = new Error("Kollision: " + key); f.kollision = true; throw f; }
    throw mitStatus(error, status);
  }
  return { version: data && data.version != null ? Number(data.version) : null };
}

// ============================================================
//  r35 (27.10.2026) — « QUELLE FEHLT » STATT STILLER LEERE.
//
//  Ein Dispo-Profil ohne das Menü eines Schlüssels liest seine benannte
//  Projektion (app_state_eigen_spec.dispo, 20261029180500). Kommt sie LEER
//  zurück, obwohl der Schlüssel Daten trägt, setzt der Server `quelle_fehlt` :
//  das Band (OfflineLeiste) sagt es, statt dass ein Schirm « nichts da » zeigt.
// ============================================================
const QUELLE_FEHLT = new Set();
const QUELLE_HOERER = new Set();
const quelleMelden = () => { for (const f of QUELLE_HOERER) { try { f([...QUELLE_FEHLT]); } catch { /* ein Hörer bricht nichts */ } } };
export function quelleFehltMelden(key) {
  const k = grund(key);
  if (QUELLE_FEHLT.has(k)) return;
  QUELLE_FEHLT.add(k);
  console.warn("[kv] Quelle fehlt : die Projektion von " + k + " ist leer, der Schlüssel trägt Daten");
  quelleMelden();
}
export function quelleWiederDa(key) { if (QUELLE_FEHLT.delete(grund(key))) quelleMelden(); }
export const quelleFehltListe = () => [...QUELLE_FEHLT];
/** Hört auf « Quelle fehlt » ; rend la fonction qui se désabonne. */
export function aufQuelleFehlt(f) { QUELLE_HOERER.add(f); return () => QUELLE_HOERER.delete(f); }
