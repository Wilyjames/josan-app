// ============================================================
//  18.12.2026 · RECETTE STAGING du panel Mitarbeiter (clé stammdaten:ma_anlage_1218) — la partie PURE
//  de scripts/recette-1218/ma-panel-staging.mjs : la garde de cible, l'analyse des écritures observées,
//  le verdict, le masquage. Aucun réseau, aucun navigateur : le banc à sec la joue telle quelle
//  (src/__tests__/recette-1218/ma-panel-staging-trocken.test.js).
//  Aucune clé n'est lue ici ; aucun champ de paie n'est lu ni écrit.
// ============================================================

export const STAGING_BASE = "https://josan-app-staging.josan-cockpit.workers.dev";
export const STAGING_REF = "sbiwnyrmfroabvnbjslj";
export const PROD_REF = "uvtruhrykxkvjutbzkup";
export const PROD_HOST = "josan-cockpit.de";
export const STAGING_SUPABASE = `https://${STAGING_REF}.supabase.co`;
export const SCHLUESSEL = "stammdaten:ma_anlage_1218";
export const TOKENHASH_SCHLUESSEL = "auth:einladung_tokenhash_1218";
export const TEST_NAME = "Test Recette 1218";
export const TEST_NAME_VORLAEUFIG = "Test Recette";
export const TEST_GEBURTSTAG = "1992-10-10";   // jour = mois : la même date quel que soit l ordre du champ (TT.MM ou MM/TT)
export const PLATZHALTER = "Neuer Mitarbeiter";
const LOKAL = new Set(["127.0.0.1", "localhost"]);

const host = (u) => { try { return new URL(String(u)).hostname.toLowerCase(); } catch { return null; } };

/** La garde : { ok, grund }. Staging : la base EST l'adresse de staging, le Supabase EST le ref staging.
 *  À sec : la base est 127.0.0.1 / localhost, et rien de réel n'est visé. La production est refusée partout. */
export function zielPruefen({ base, supabaseUrl = null, trocken = false } = {}) {
  const b = String(base || "");
  const hb = host(b);
  if (!hb) return { ok: false, grund: "base illisible" };
  if (b.includes(PROD_REF) || String(supabaseUrl || "").includes(PROD_REF)) return { ok: false, grund: "PRODUCTION visée (ref prod) — refus" };
  if (hb === PROD_HOST || hb === "www." + PROD_HOST) return { ok: false, grund: "PRODUCTION visée (josan-cockpit.de) — refus" };
  if (trocken) {
    if (!LOKAL.has(hb)) return { ok: false, grund: "à sec : la base doit être 127.0.0.1 ou localhost" };
    return { ok: true, grund: null };
  }
  if (b.replace(/\/+$/, "") !== STAGING_BASE) return { ok: false, grund: `staging seulement : la base doit être ${STAGING_BASE}` };
  if (host(supabaseUrl) !== `${STAGING_REF}.supabase.co`) return { ok: false, grund: "staging seulement : le Supabase doit être le ref staging" };
  return { ok: true, grund: null };
}

/** Un hôte que le navigateur de la recette peut joindre. Tout le reste est coupé (et noté). */
export function hostErlaubt(url, { base, trocken = false } = {}) {
  const h = host(url);
  if (!h) return true;   // data:, blob:, about:
  if (h.includes(PROD_REF) || h === PROD_HOST || h === "www." + PROD_HOST) return false;
  if (trocken) return LOKAL.has(h);
  return h === host(base) || h === `${STAGING_REF}.supabase.co` || h === "fonts.googleapis.com" || h === "fonts.gstatic.com";
}

export const testMail = (stempel) => `recette-1218-${String(stempel).toLowerCase().replace(/[^a-z0-9]/g, "")}@josan-test.invalid`;

/** Toutes les fiches Mitarbeiter d'un corps d'écriture, où qu'elles soient (blob, dok partiel, tableau). */
export function fichenAus(wert, aus = []) {
  if (Array.isArray(wert)) { for (const x of wert) fichenAus(x, aus); return aus; }
  if (wert && typeof wert === "object") {
    if (typeof wert.id === "string" && typeof wert.name === "string" && ("funktionen" in wert || "email" in wert || "start" in wert)) aus.push(wert);
    for (const v of Object.values(wert)) if ((v && typeof v === "object") || typeof v === "string") fichenAus(v, aus);
    return aus;
  }
  if (typeof wert === "string" && (wert.startsWith("{") || wert.startsWith("["))) {
    try { return fichenAus(JSON.parse(wert), aus); } catch { return aus; }
  }
  return aus;
}

/** L'analyse des écritures observées. `schnappschuesse` : [{ am (ms), fichen: [...] }] dans l'ordre ;
 *  `vorherIds` : les fiches présentes avant la recette ; `einladungAm` : l'instant de l'appel invite. */
export function schreibAnalyse(schnappschuesse, { ficheId = null, vorherIds = [], einladungAm = null, testName = TEST_NAME } = {}) {
  const vorher = new Set(vorherIds);
  const geburtstag = [];
  const leereNeue = new Set();
  let nameErstAm = null;
  for (const s of schnappschuesse || []) {
    for (const f of s.fichen || []) {
      if (!vorher.has(f.id) && (!String(f.name || "").trim() || String(f.name).trim() === PLATZHALTER)) leereNeue.add(f.id);
      if (ficheId && f.id === ficheId) {
        const g = f.geburtstag || "";
        if (g && geburtstag[geburtstag.length - 1] !== g) geburtstag.push(g);
        if (nameErstAm == null && String(f.name || "").trim() === testName) nameErstAm = s.am;
      }
    }
  }
  return {
    geburtstagWerte: geburtstag,
    leereNeue: [...leereNeue],
    nameErstAm,
    nameVorEinladung: nameErstAm != null && einladungAm != null && nameErstAm <= einladungAm,
  };
}

/** Le verdict, case par case. `b` : les constats du parcours. */
export function urteil(b) {
  const a = b.analyse || {};
  const z = [];
  const fall = (pruefung, ok, detail) => z.push({ pruefung, ok: !!ok, detail: detail || "" });
  fall("Schlüssel stammdaten:ma_anlage_1218 an", b.schluesselAn, b.schluesselAn ? "" : "clé non allumée — la recette ne mesure rien");
  fall("Fiche angelegt (Entwurf → Anlegen)", !!b.ficheId, b.ficheId ? "" : "aucune ligne « " + TEST_NAME_VORLAEUFIG + " »");
  fall("keine leere Fiche « Neuer Mitarbeiter » geschrieben", (a.leereNeue || []).length === 0, (a.leereNeue || []).join(", "));
  fall("Geburtstag EINMAL geschrieben, nie Jahr in Frappe", (a.geburtstagWerte || []).length === 1 && a.geburtstagWerte[0] === TEST_GEBURTSTAG,
    "écrits : " + JSON.stringify(a.geburtstagWerte || []));
  fall("Name vor der Einladung geschrieben (ohne blur)", a.nameVorEinladung, `nom écrit à ${a.nameErstAm ?? "—"}, invitation à ${b.einladungAm ?? "—"}`);
  fall("Einladung ausgelöst", b.einladungAm != null, b.einladungAntwort || "");
  fall("nach Neuladen : Name auf der Zeile", b.nachLadenName === TEST_NAME, String(b.nachLadenName ?? "—"));
  fall("nach Neuladen : Name im Speicher", b.speicherName === TEST_NAME, String(b.speicherName ?? "—"));
  fall("Link (token_hash) : Laden verbraucht nichts", b.linkLadenOhneVerify === true, b.linkDetail || "");
  fall("Link : « Speichern » tauscht den Token (verifyOtp) ein", b.linkVerifyOk === true, b.linkVerifyDetail || "");
  fall("Aufräumen : Fiche entfernt", b.ficheWeg === true, b.ficheWeg === true ? "" : b.ficheId ? `fiche ${b.ficheId} (« ${TEST_NAME} ») reste — à retirer à la main` : "aucune fiche créée");
  fall("Aufräumen : Testkonto gelöscht", b.kontoWeg === true, b.kontoDetail || "");
  return { gruen: z.every((x) => x.ok), faelle: z };
}

/** Ce qui sort à l'écran ou dans un fichier : jamais un jeton, une clé, un mot de passe. */
export function maskieren(text, geheim = []) {
  let s = String(text ?? "");
  for (const g of geheim) if (g && String(g).length >= 4) s = s.split(String(g)).join("‹masqué›");
  s = s.replace(/eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g, "‹jwt›");
  s = s.replace(/(sb_(?:secret|publishable)_)[A-Za-z0-9_-]+/g, "$1‹masqué›");
  s = s.replace(/(token_hash=)[^&\s"]+/g, "$1‹masqué›");
  return s;
}

/** Le tableau lisible (allemand pour les cases, comme l'écran). */
export function tabelle(u) {
  return ["| Prüfung | Ergebnis | Detail |", "|---|---|---|",
    ...u.faelle.map((f) => `| ${f.pruefung} | ${f.ok ? "grün" : "ROT"} | ${String(f.detail).replace(/\|/g, "/")} |`)].join("\n");
}
