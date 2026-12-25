// ============================================================
//  R3.5.5 · EXT-52 (28.10.2026) — die reinen Teile des schlanken
//  MA-Einstiegs (src/ma/MaSchlank.jsx). KEINE Importe : nur MaSchlank.jsx
//  importiert diese Datei, sie bleibt in dessen Chunk.
// ============================================================

// App.jsx l.19915 (Reihenfolge, IDs, Wörter) ; adresse.js MA_ADRESS_TABS
// r363.8 · MA-START-HEUTE (Auftrag Inhaber 02.11.) : der Start-Reiter ohne Adresse
// (wie lib/maStartPlan.js MA_START_REITER ; keine Importe hier) — der Mitarbeiter
// öffnet seine App auf dem Empfang « heute ».
export const MA_START_REITER = "plan";   // 03.11.2026 (Inhaber) : die App öffnet auf dem Plan der aktuellen Woche (wie lib/maStartPlan.js)
export const MA_REITER = Object.freeze([["heute", "Heute"], ["plan", "Plan"], ["stunden", "Stunden"], ["chat", "Team"], ["tank", "Tank"], ["material", "Material"]]);

// K3-MA (28.10.2026) : die Schale kennt nur /, /ma und /ma/<reiter> (wie adresse.js
// maAdresseLesen) ; jede andere Route, Suche oder Anker ist ein Deep-Link → volle App.
const IDS = MA_REITER.map(([id]) => id);
export function ortFuerSchale(ort) {
  if (!ort) return true;
  if (ort.search || ort.hash) return false;
  const p = String(ort.pathname || "/");
  if (/^\/?$|^\/ma\/?$/.test(p)) return true;
  const m = /^\/ma\/([a-z]+)\/?$/.exec(p);
  return !!m && IDS.includes(m[1]);
}

/** Nimmt der Einstieg die Schale, oder gleich die volle App ? */
export function schaleFuer(account, ort = null) {
  if (!account || account.role !== "mitarbeiter") return false;
  if (!ortFuerSchale(ort)) return false;
  if (Array.isArray(account.droles) && account.droles.some((r) => r && r !== "mitarbeiter")) return false;
  return true;
}

// ============================================================
//  QCM MSK.A (30.10.2026, Entscheid des Inhabers) — DIE LESESEITE DER
//  HEUTE-KARTE. « Afficher "Aujourd'hui" et la prochaine mission ».
//
//  Diese Datei wird NUR von MaSchlank.jsx importiert und bleibt darum in
//  dessen Chunk ; sie importiert selbst NICHTS. Die Schreibseite
//  (`modules/einsatzsteuerung/maHeuteKarte.js`, nur von App.jsx importiert)
//  nennt denselben Schlüssel, und eine Bank hält die zwei Konstanten
//  aneinander — dieselbe Teilung wie oben bei `MA_REITER`.
//
//  « CORRECTIF TÉLÉPHONE PARTAGÉ », und das ist der ganze Grund dieser
//  Strenge : ein Bautelefon geht von Hand zu Hand. Gezeigt wird die Karte
//  NUR, wenn sie das Konto des angemeldeten Menschen nennt UND den heutigen
//  Tag. Jede andere Karte — die des Vorgängers, die von gestern, eine ohne
//  Konto, eine aus einer künftigen Fassung — wird verworfen, und die Schale
//  zeigt dann genau das, was sie vor MSK.A zeigte. Im Zweifel nichts: eine
//  falsche Schicht ist schlimmer als keine.
// ============================================================

/** Derselbe Schlüssel wie in `modules/einsatzsteuerung/maHeuteKarte.js`. */
export const MA_HEUTE_KEY = "josan:ma:heute";
export const MA_HEUTE_FASSUNG = 1;

const MA_TAG = /^\d{4}-\d{2}-\d{2}$/;

/** Eine Zeile der Karte, nur wenn sie etwas sagt. */
function kartenZeile(z) {
  if (!z || typeof z !== "object") return null;
  const ort = typeof z.ort === "string" ? z.ort.trim() : "";
  const zeit = typeof z.zeit === "string" ? z.zeit.trim() : "";
  if (!ort && !zeit) return null;
  const tag = typeof z.tag === "string" ? z.tag.slice(0, 10) : "";
  return { tag: MA_TAG.test(tag) ? tag : "", ort, zeit };
}

/**
 * MSK.A — die Karte für DIESEN Menschen an DIESEM Tag, oder null.
 * `konto` = die Kennung des angemeldeten Kontos, `heute` = ISO-Tag,
 * `uhr` = « HH:MM » jetzt (für die Nachtschicht von gestern).
 */
export function heuteKarteLesen({ konto = null, heute = null, uhr = "",
  speicher = (typeof localStorage !== "undefined" ? localStorage : null) } = {}) {
  const id = typeof konto === "string" ? konto.trim() : "";
  const tag = typeof heute === "string" ? heute.slice(0, 10) : "";
  if (!id || !MA_TAG.test(tag) || !speicher) return null;
  let roh;
  try { roh = speicher.getItem(MA_HEUTE_KEY); } catch { return null; }
  if (!roh) return null;
  let k;
  try { k = JSON.parse(roh); } catch { return null; }
  if (!k || typeof k !== "object" || Array.isArray(k)) return null;
  if (k.v !== MA_HEUTE_FASSUNG) return null;        // andere Fassung : nicht raten
  if (typeof k.konto !== "string" || k.konto.trim() !== id) return null;   // geteiltes Telefon
  if (typeof k.tag !== "string" || k.tag.slice(0, 10) !== tag) return null;  // nicht von gestern
  const heuteZeile = kartenZeile(k.heute && { ...k.heute, tag });
  const naechste = kartenZeile(k.naechste);
  // Z4 23.12 : après minuit, la Schicht de nuit commencée hier est celle d'« Heute » jusqu'à sa fin ; celle de ce soir est alors la suivante.
  const nacht = uhr && k.nacht && typeof k.nacht.bis === "string" && uhr < k.nacht.bis ? kartenZeile({ ...k.nacht, tag }) : null;
  if (nacht) return { heute: nacht, naechste: heuteZeile || (naechste && naechste.tag ? naechste : null) };
  if (!heuteZeile && !naechste) return null;
  return { heute: heuteZeile, naechste: naechste && naechste.tag ? naechste : null };
}

// ============================================================
//  QCM MSK.A (19.12.2026, livraison du bloc) — LA CLÉ DU BLOC « Heute / Nächste Schicht », lue par la coque AVANT toute
//  carte du serveur. La coque n'importe rien (F4) : elle lit la mémoire de l'appareil que `data/backendFlag.js`
//  (`schalterMerken`) réécrit à chaque carte lue, pour les seuls interrupteurs de `GEMERKTE_SCHALTER`. Même clé de stockage
//  que backendFlag (`GEMERKT_KEY`), tenue par le banc mska. AUS (absente, « aus », « AN », mémoire illisible) : false,
//  et la coque est celle d'hier, à l'octet.
// ============================================================
export const MA_HEUTE_BLOCK_SCHALTER = "ma:heute_block_1219";
export const SCHALTER_GEMERKT_KEY = "v2:schalter_gemerkt";
const gemerktAn = (key, speicher) => { try { return !!speicher && JSON.parse(speicher.getItem(SCHALTER_GEMERKT_KEY) || "{}")[key] === "an"; } catch { return false; } };
export function heuteBlockAn(speicher = (typeof localStorage !== "undefined" ? localStorage : null)) { return gemerktAn(MA_HEUTE_BLOCK_SCHALTER, speicher); }
/** Z4 (23.12.2026) — sans carte valable sur ce téléphone, la coque la demande au serveur (25.12. : plus rien au démarrage, le fichier est parti). AUS : « nicht gelesen », comme hier. */
export const MA_HEUTE_SOFORT_SCHALTER = "perf:ma_heute_sofort_1223";
export function heuteSofortAn(speicher = (typeof localStorage !== "undefined" ? localStorage : null)) { return gemerktAn(MA_HEUTE_SOFORT_SCHALTER, speicher); }
/** Même clé — la coque reste devant l'app tant que celle-ci n'a rien à montrer (sinon la carte lue disparaît 1 à 2 s derrière « WIRD GELADEN »).
 *  `schale` = l'élément de la coque, l'app est à côté de lui. Vrai dès que l'app a écrit : son contenu (`.macontent`), ou tout autre écran — une
 *  panne, un avis — qui n'est plus une attente. `textContent` : aucune mise en page forcée. */
export const SCHALE_HOECHSTENS_MS = 8000;
export function appHatEtwas(schale) {
  const haus = schale && schale.parentElement; if (!haus) return true;
  if ([...haus.querySelectorAll(".boot,#boot0,.skel-lade")].some((e) => !(schale.contains && schale.contains(e)))) return false;   // l'image de démarrage de la coque elle-même ne compte pas
  const m = haus.querySelector(".macontent"), laenge = (e) => (e.textContent || "").trim().length;
  return m ? laenge(m) > 150 : laenge(haus) - laenge(schale) > 60;
}
