// ============================================================
//  K4-MA-SPINNER · NOTFALL-HOTFIX Nr. 15 (30.10.2026) — DAS NETZ UNTER JEDEM SPINNER.
//
//  Inhaber: „Die Mitarbeiter-App dreht und funktioniert nicht; die Anmeldung
//  funktioniert nicht.“ Kein Lade- oder Anmelde-Spinner darf länger als
//  ≈ 10 s drehen: danach sagt die App auf Deutsch, WARUM (soweit sie es weiß),
//  und bietet „Neu laden“. Reine Regeln hier — ohne DOM, ohne Supabase —,
//  damit eine Bank sie liest (src/__tests__/k4-ma-spinner-netz.test.js).
// ============================================================

/** Wie lange ein Spinner drehen darf, bevor er spricht. */
export const LADE_WACHE_MS = 10_000;

/** Der Grund eines Anmelde-/Ladefehlers, aus dem, was der Server (nicht) gesagt hat.
 *  "sitzung" (401/JWT), "berechtigung" (403/42501), "ratenlimit" (429),
 *  "server" (5xx, kein Status, Netzfehler), sonst null (kein Fehler). */
export function ladeGrund(fehler, status) {
  if (!fehler && !(Number(status) >= 400)) return null;
  const e = fehler && typeof fehler === "object" ? fehler : {};
  const st = Number(e.status != null ? e.status : status);
  const code = String(e.code || "");
  const msg = String(e.message || (typeof fehler === "string" ? fehler : ""));
  if (st === 429 || /rate.?limit/i.test(msg)) return "ratenlimit";
  if (st === 403 || code === "42501" || /permission denied|keine berechtigung/i.test(msg)) return "berechtigung";
  if (st === 401 || /^PGRST30\d$/.test(code) || /\bJWT\b/i.test(msg)) return "sitzung";
  return "server";
}

const TEXTE = {
  berechtigung: "Anmeldung nicht möglich: keine Berechtigung",
  sitzung: "Anmeldung nicht möglich: Sitzung abgelaufen",
  ratenlimit: "Anmeldung nicht möglich: zu viele Anfragen — bitte kurz warten",
  server: "Server nicht erreichbar",
  teil: "Ein Teil der App ließ sich nicht laden",
  zeit: "Das Laden dauert zu lange",
};

/** Die deutsche Überschrift zum Grund (unbekannter Grund → Zeitüberschreitung). */
export function ladeWacheText(grund) {
  return TEXTE[grund] || TEXTE.zeit;
}

/** Die Adresse des Teils, dessen dynamischer Import scheiterte — aus der Meldung des Browsers.
 *  Chrome: „Failed to fetch dynamically imported module: <url>“, Firefox: „error loading
 *  dynamically imported module: <url>“. Safari nennt keine Adresse → null. */
export function chunkAdresse(fehler) {
  const t = String((fehler && fehler.message) || fehler || "");
  if (!/dynamically imported module|module script failed/i.test(t)) return null;
  const m = /(https?:\/\/[^\s'"?#]+\.m?js)/i.exec(t);
  return m ? m[1] : null;
}

/** Dieselbe Adresse mit Cache-Bust (umgeht HTTP-Cache und Service-Worker-Kopie). */
export function mitCacheBust(adresse, jetzt = Date.now()) {
  return adresse + (adresse.includes("?") ? "&" : "?") + "nachladen=" + jetzt;
}

/** Lädt einen faulen Teil; scheitert er mit bekannter Adresse, EINMAL mit Cache-Bust nach.
 *  Scheitert auch das, kommt der ERSTE Fehler zurück (die Grenze zeigt dann den Fehlertext). */
export function ladeMitNachladen(lade, { importieren, jetzt = () => Date.now() } = {}) {
  return Promise.resolve().then(lade).catch((fehler) => {
    const adresse = chunkAdresse(fehler);
    // iOS Safari : « Importing a module script failed. » ohne Adresse → EIN zweiter Versuch mit
    // demselben Import (kein Cache-Bust möglich) ; scheitert er, greift die Grenze (ein Seiten-Neuladen, dann Text).
    if (!adresse && /module script failed/i.test(String((fehler && fehler.message) || fehler || ""))) return Promise.resolve().then(lade).catch(() => { throw fehler; });
    if (!adresse || typeof importieren !== "function") throw fehler;
    return Promise.resolve().then(() => importieren(mitCacheBust(adresse, jetzt()))).catch(() => { throw fehler; });
  });
}

/** Ein Versprechen mit Frist: kommt bis `ms` nichts, wird es mit `{ zeitueberschritten: true }` abgelehnt. */
export function mitFrist(versprechen, ms = LADE_WACHE_MS, uhr = globalThis) {
  let wecker = null;
  const frist = new Promise((_, nein) => {
    wecker = uhr.setTimeout(() => { const e = new Error("Zeitüberschreitung"); e.zeitueberschritten = true; nein(e); }, ms);
  });
  return Promise.race([Promise.resolve(versprechen), frist]).finally(() => uhr.clearTimeout(wecker));
}

/** URSACHE (AuthGate, Profil-Lesung): Was der Veilleur tut, wenn seine Frist abläuft.
 *  Vorher löschte der Zweig „Sitzung tot“ (401/JWT auf `profiles`) den Veilleur SOFORT und
 *  verließ sich darauf, dass `sitzungTotMelden()` die Sitzung beendet. Tut es das nicht —
 *  schon gemeldet (`gemeldet` bleibt bis zur nächsten gelungenen Lesung stehen), Refresh
 *  „gelungen“ und der nächste Versuch wieder 401, Refresh vorübergehend gescheitert (5xx,
 *  Netz, Lock) —, drehte „Profil wird geladen …“ OHNE ENDE. Jetzt bleibt der Veilleur
 *  scharf: läuft die Frist ab, ohne dass eine neue Sitzung kam, heißt es „sitzung“
 *  (Fehlerschirm mit Grund, „Erneut versuchen“ und „Abmelden“), nie der Offline-Tunnel —
 *  eine tote Sitzung darf nicht mit dem gemerkten Profil weiterlaufen.
 *  @returns {"sitzung"|"offline_weiter"|"netz"} */
export function profilWacheAusgang({ sitzungTot = false, gemerkt = null } = {}) {
  if (sitzungTot) return "sitzung";
  return gemerkt && String(gemerkt.role || "").trim() ? "offline_weiter" : "netz";
}
