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
/** MA-TELEFON (25.12.2026, clé perf:ma_erstes_bild_1225) — l'écran de la Schicht d'abord, l'app après : `los` part quand cet écran est peint.
 *  Un onglet caché ne peint pas : 120 ms au plus. */
export const MA_BILD_ZUERST_SCHALTER = "perf:ma_erstes_bild_1225";
export function bildZuerstAn(speicher = (typeof localStorage !== "undefined" ? localStorage : null)) { return heuteBlockAn(speicher) && gemerktAn(MA_BILD_ZUERST_SCHALTER, speicher); }
export function nachDemBild(los) {
  let da = false; const geh = () => { if (!da) { da = true; clearTimeout(uhr); los(); } }, uhr = setTimeout(geh, 120);
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => setTimeout(geh, 0));
}

// ------------------------------------------------------------------------------------------------
//  Même clé — LE DESSIN DU PREMIER ÉCRAN. La tête et la barre du bas sont celles de l'app, au pixel (mesurées à 390 et 360, clair et sombre) :
//  quand l'app prend la suite, elles ne bougent pas, seul le contenu change. Les feuilles de l'app ne sont pas encore là : tout est dit ici.
//  Le thème et la taille choisis par la personne sont lus sur ce téléphone (josan:anzeige), comme l'app le fera.
// ------------------------------------------------------------------------------------------------
export const REITER_BILD = Object.freeze({
  heute: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  plan: "M5.5 4h13a2.5 2.5 0 0 1 2.5 2.5v13a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 19.5v-13A2.5 2.5 0 0 1 5.5 4zM8 2v4M16 2v4M3 10h18M8 14h2M14 14h2M8 18h2",
  stunden: "M2.5 12a9.5 9.5 0 1 0 19 0 9.5 9.5 0 1 0-19 0M12 6.5V12l3.5 2",
  chat: "M20.5 11.5a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.5-4.4a8.4 8.4 0 1 1 15.5-4.6zM8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01",
  tank: "M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M15 9h2a2 2 0 0 1 2 2v5.5a1.5 1.5 0 0 0 3 0V8l-3-3M7 7h5",
  material: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
});
export const GLOCKE_BILD = "M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0";

/** Thème et taille gardés sur ce téléphone. Rien de lu : clair, 100 %. */
export function anzeigeHier(speicher = (typeof localStorage !== "undefined" ? localStorage : null)) {
  try { const a = JSON.parse(speicher.getItem("josan:anzeige") || "{}"), f = Number(a.fsProzent) || (a.fs === "gross" ? 115 : 100); return { dunkel: a.theme === "dunkel", mal: Math.min(1.6, Math.max(0.8, f / 100)) }; } catch { return { dunkel: false, mal: 1 }; }
}

/** Son propre nom, gardé avec le dernier plan lu (modules/ma-design/letzterPlan.js), pour ce Mitarbeiter seulement ; sinon « ». */
export function namenHier(maId, speicher = (typeof localStorage !== "undefined" ? localStorage : null)) {
  try { const k = JSON.parse(speicher.getItem("josan:ma:letzter_plan") || "null"); return k && maId && k.konto === String(maId) && typeof k.wer === "string" ? k.wer : ""; } catch { return ""; }
}

/** Le salut, le prénom, le jour et les initiales, comme dans la tête de l'app (lib/hotfixEntlasten1215.js) ; à l'heure de Berlin. */
export function kopfWorte(name, jetzt = new Date()) {
  const teile = String(name || "").trim().split(/\s+/).filter(Boolean); let std = jetzt.getHours(), datum = "";
  try { std = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", hourCycle: "h23" }).format(jetzt)); datum = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" }).format(jetzt); } catch { /* vieux WebView : l'heure du téléphone, sans date */ }
  return { wort: std < 5 ? "Schöne Nacht" : std < 11 ? "Guten Morgen" : std < 18 ? "Guten Tag" : "Guten Abend", vorname: /@|^[0-9a-f-]{16,}$/i.test(teile[0] || "") || /^(master|admin|administrator|dispo|disposition|mitarbeiter)$/i.test(teile[0] || "") ? "" : teile[0] || "", datum, kurz: (/(\d+)\s*$/.exec(String(name || "")) || [])[1] || teile.slice(0, 2).map((w) => Array.from(w)[0].toUpperCase()).join("") };
}

const HELL = "--g:#FAF8F4;--k:#F6F4EE;--t:#1A2738;--t2:#1C2027;--l:#5F6672;--o:#6F5926;--og:#8A6F31;--ob:#7A5A12;--fl:#FFFFFF;--li:#EAE5DB;--n:#FFFDF8;--nl:#EEEAE1;--s:#45505F;--rh:#0C1826";
const DUNKEL = "--g:#141922;--k:#171A20;--t:#E4EAF2;--t2:#F1ECE2;--l:#9AA4B2;--o:#D4BC85;--og:#D4BC85;--ob:#E0C27A;--fl:#1B222D;--li:#28323F;--n:#1F232B;--nl:#282D37;--s:#A4AFBE;--rh:#28323F";
export const BILD_CSS = `.masb{${HELL};--m:1;min-height:100vh;min-height:100dvh;box-sizing:border-box;background:var(--g);color:var(--t);font:400 calc(15px*var(--m))/1.45 var(--jf);-webkit-font-smoothing:antialiased}
.masb.dunkel{${DUNKEL}}
.masb *{box-sizing:border-box}.masb svg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none;display:block}
.masb-k{display:flex;align-items:center;gap:12px;padding:max(16px,env(safe-area-inset-top,0px)) 16px 4px;background:var(--k)}
.masb-h{flex:1;min-width:0;position:relative;top:-1.5px}
.masb-h small{display:block;font-size:calc(13px*var(--m));font-weight:600;line-height:1.3;color:var(--t2)}.masb-h small+small{margin-top:1.6px;line-height:1.4;color:var(--l)}.masb-h i{font-style:normal;color:var(--o)}
.masb-h b{display:block;font-size:calc(20px*var(--m));font-weight:600;line-height:1.25;letter-spacing:-.01em;color:var(--t2)}
.masb-r{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--fl);box-shadow:inset 0 0 0 1px var(--li)}
.masb-a{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:#1B324E;color:#FFFFFF;font-size:calc(14px*var(--m));font-weight:600;box-shadow:0 0 0 2px var(--fl),0 0 0 3px #D4BC85}
.masb-i{padding:14px 16px 96px;animation:masb .16s ease-out}
.masb-z{display:grid;grid-template-columns:44px minmax(0,1fr);gap:10px}
.masb-d{display:flex;flex-direction:column;align-items:center;padding-top:10px;color:var(--l)}.masb-d small{font-size:calc(13px*var(--m));font-weight:600;letter-spacing:.05em;text-transform:uppercase}.masb-d b{font-size:calc(17px*var(--m));font-weight:600;line-height:1.3;font-variant-numeric:tabular-nums}
.masb-d.heute small{color:var(--og)}.masb-d.heute b{width:34px;height:34px;margin-top:2px;border-radius:50%;display:grid;place-items:center;background:#0C1826;color:#FFFFFF;font-size:calc(15px*var(--m));box-shadow:0 0 0 3px rgba(176,137,60,.55)}
.masb-c{padding:12px 16px 14px;border-radius:20px;background:var(--fl);box-shadow:inset 0 0 0 1px var(--li)}.masb-c.heute{box-shadow:inset 0 0 0 2px var(--rh)}
.masb-c b{display:block;font-size:calc(17px*var(--m));font-weight:600;letter-spacing:-.01em;font-variant-numeric:tabular-nums}.masb-c span{display:block;margin-top:3px;font-weight:500;color:var(--s);overflow-wrap:anywhere}
.masb-w{margin:24px 0 8px 54px;font-size:calc(13px*var(--m));font-weight:500;color:var(--l)}
.masb-s{margin:16px 0 0 54px;font-size:calc(13px*var(--m));color:var(--l)}
.masb-n{position:fixed;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(6,1fr);padding:4px 6px max(1px,env(safe-area-inset-bottom));background:var(--n);border-top:1px solid var(--nl)}
.masb-n button{position:relative;min-width:0;min-height:48px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 0;border:0;background:none;font:500 calc(12px*var(--m))/1.2 var(--jf);color:var(--l);cursor:pointer}
.masb-n button span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.masb-n button.on{color:var(--t2)}.masb-n button.on svg{color:var(--ob);stroke-width:2.1}.masb-n button.on:before{content:"";position:absolute;top:-4px;width:22px;height:3px;border-radius:0 0 3px 3px;background:#C29A4B}
@keyframes masb{from{opacity:0}to{opacity:1}}@media (prefers-reduced-motion:reduce){.masb-i{animation:none}}`;

