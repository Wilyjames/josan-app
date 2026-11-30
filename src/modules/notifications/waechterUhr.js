// ============================================================
//  30.10.2026 · QCM LOS-N2 · Q-143 (W1K.2) — DIE NAHT ZWISCHEN DEM WÄCHTER
//  IM BROWSER UND DER UHR AUF DEM SERVER.
//
//  DER ENTSCHEID DES INHABERS, Wortlaut: « Cloches automatiques sans
//  navigateur ouvert » → « a) Oui, tâche serveur (1–2 jours de travail) ».
//
//  DER BEFUND (RENDU 6523029536, Punkt 2). Die Glocken der Unterkunft-Prüfung
//  (Freigabe, Leerstand, Bedarf) entstehen nur, wenn ein Profil mit
//  `schreiben.unterkunft` ONLINE ist; dasselbe gilt für die Tankbeleg-Mahnung.
//  Niemand am Schirm, keine Glocke.
//
//  DIE GEFAHR BEIM UMZUG AUF DEN SERVER IST DER ZWILLING. Beide Seiten bauen
//  dieselbe Kennung (`ks-beleg-mahnung:<beleg>:<stufe>`, `uk-bedarf:<leser>:…`).
//  Laufen beide, steht dieselbe Mahnung zweimal in der Glocke — oder, schlimmer,
//  die eine Seite RÄUMT auf, was die andere gerade gelegt hat (`raeumeAuf`
//  entfernt, was nicht in ihrem `soll` steht). Eine Familie hat also GENAU
//  EINEN Besitzer, und die Uhr sagt, wer es ist: `waechter_uhr.uebernommen`
//  (Migration 20261031122000).
//
//  HEUTE FÜHRT DER SERVER KEINE FAMILIE. Die Liste ist leer, und dieses Modul
//  rendet darum überall `false`: die Wächter im Browser arbeiten Zeile für
//  Zeile wie zuvor. Was dieses Los liefert, ist die Übergabe — prüfbar, bevor
//  sie stattfindet.
//  STAND 30.11.2026 (L8, Prod gelesen, nur Aggregate) : die Uhr LÄUFT —
//  `aktiv = true` seit 20261120233000 (L3), Cron « waechter-uhr » */5 aktiv,
//  alle Läufe der letzten drei Tage « succeeded » ; sie führt Dokument-Ablauf
//  und Erinnerungen, aber `uebernommen` ist LEER. Der Server KANN zwei der
//  vier Familien führen (ks-beleg-mahnung 20261108250500, uk-bedarf
//  20261108250800 ; CHECK waechter_uhr_nur_gefuehrte) ; uk-leerstand und
//  uk-freigabe haben keinen Server-Führer. Die Übergabe bleibt ein Entscheid.
//
//  UND ES FRAGT NICHT UMSONST. Nur in der Welt, in der die Glocken in der
//  TABELLE leben, kann ein Server-Lauf überhaupt etwas hinlegen. Steht die
//  Glocke im Magazin (KV) oder in der Demo, wird der Server gar nicht erst
//  gefragt: kein Netzverkehr, kein Warten, keine neue Fehlerquelle.
// ============================================================
import { notificationsBackend } from "./repository.js";

/** Die vier Familien, bei ihrem Präfix genannt — demselben Wort, das die
 *  Kennung der Glocke trägt und das die Uhr in `uebernommen` prüft. */
export const WAECHTER_FAMILIEN = Object.freeze({
  TANKBELEG: "ks-beleg-mahnung",
  UK_BEDARF: "uk-bedarf",
  UK_LEERSTAND: "uk-leerstand",
  UK_FREIGABE: "uk-freigabe",
});

/** Der Stand, wenn niemand antwortet: der Browser führt alles, wie bisher. */
export const WAECHTER_UHR_AUS = Object.freeze({ aktiv: false, uebernommen: [] });

/** Führt der Server diese Familie? Rein, aus dem gelesenen Stand.
 *  Nur eine LAUFENDE Uhr führt etwas: eine Liste unter einem Schalter, der
 *  unten ist, legt nichts hin — und der Browser dürfte dann nicht schweigen. */
export function serverFuehrt(stand, familie) {
  if (!stand || !stand.aktiv || !familie) return false;
  const l = stand.uebernommen;
  return Array.isArray(l) && l.includes(familie);
}

// ------------------------------------------------------------
//  Die Tür, mit einem Gedächtnis. Ein Wächter fragt bei jedem Lauf; die
//  Antwort ändert sich im Takt eines Menschen, nicht eines Renderings.
// ------------------------------------------------------------
export const WAECHTER_UHR_FRISCH_MS = 5 * 60_000;
let stand = WAECHTER_UHR_AUS;
let gelesenAm = -Infinity;
let laeuft = null;

/** Für die Bank und für den Abmeldevorgang: das Gedächtnis vergessen. */
export function waechterUhrVergessen() { stand = WAECHTER_UHR_AUS; gelesenAm = -Infinity; laeuft = null; }
/** Was zuletzt gelesen wurde, ohne zu fragen — der Weg der Wächter. */
export function waechterUhrStandJetzt() { return stand; }

/** Liest den Stand der Uhr, höchstens alle `WAECHTER_UHR_FRISCH_MS`.
 *  Rendet NIE eine Ausnahme: ohne Antwort bleibt es beim letzten Stand, und
 *  ohne je eine Antwort beim Stand « der Browser führt alles ». */
export async function waechterUhrLesen({ tor = null, jetztMs = () => Date.now() } = {}) {
  if (jetztMs() - gelesenAm < WAECHTER_UHR_FRISCH_MS) return stand;
  if (laeuft) return laeuft;
  const frage = tor || echteTuer;
  laeuft = (async () => {
    try {
      const s = await frage();
      stand = s && typeof s === "object"
        ? { aktiv: !!s.aktiv, uebernommen: Array.isArray(s.uebernommen) ? s.uebernommen.map(String) : [] }
        : WAECHTER_UHR_AUS;
      gelesenAm = jetztMs();
    } catch (e) {
      console.warn("[waechter] Uhr", e);
    } finally { laeuft = null; }
    return stand;
  })();
  return laeuft;
}

/** Die echte Tür. In der Demo und im Magazin-Modus gibt es nichts zu holen:
 *  ein Server-Lauf schreibt in die TABELLE, und dort liest dann niemand.
 *
 *  `supabase.js` wird LAZY geholt, wie `notifications/repository.js` es tut
 *  (`sbLaden`, l.1056): sie setzt beim Laden `window.storage` (n°99), und ein
 *  Wächter muss sich auch ohne Fenster einlesen lassen — der Banc
 *  `audit-schirm-rendu` malt jeden Schirm im Knoten. */
let sbLaden = null;
const sb = () => {
  if (!sbLaden) sbLaden = import("../../supabase.js").then((m) => m.supabase,
    (e) => { sbLaden = null; throw e; });
  return sbLaden;
};

async function echteTuer() {
  if (notificationsBackend() !== "tables") return WAECHTER_UHR_AUS;
  const { data, error } = await (await sb()).rpc("waechter_uhr_stand");
  if (error) throw error;
  return data;
}
