// ============================================================
//  MA-TELEFON · 25.12.2026 — LA SCHICHT DU JOUR SUR L'IMAGE DE DÉMARRAGE (clé perf:ma_start_karte_1225, AUS par défaut).
//  Mesuré (390, processeur ×4, 150 ms, 1,5 Mo/s) : à la réouverture, le Mitarbeiter regardait le logo 3 s avant de lire son heure, alors que
//  l'app avait déjà posé cette heure sur son téléphone (« Heute », MSK.A). La coque légère (MaSchlank) la montre à froid seulement : quand le
//  code est déjà là, l'app passe tout de suite et se dessine derrière le logo.
//  Ici, dès que la session est connue : la même carte, la même porte de lecture, posée sur l'image de démarrage, et retirée quand l'app écrit.
//   · la carte de CE compte pour AUJOURD'HUI (téléphone partagé : heuteKarteLesen) ; sinon la part du serveur (heuteSofort.js) ; sinon RIEN ;
//   · seulement pour un compte « mitarbeiter » sans autre rôle, d'après le profil déjà lu sur ce téléphone pour ce même compte ;
//   · visible seulement là où attend l'image de démarrage : connexion, panne et avis n'ont pas cette image, donc pas la carte.
//  Aucun bouton, aucune écriture. Hors de React : l'image change trois fois de parent pendant le démarrage, la carte reste.
// ============================================================
import { tt } from "../i18n.js";
import { heuteKarteLesen, heuteBlockAn, heuteSofortAn, SCHALTER_GEMERKT_KEY } from "./maSchale.js";

export const START_KARTE_SCHALTER = "perf:ma_start_karte_1225", HOECHSTENS_MS = 15000;
export const startKarteAn = (speicher = typeof localStorage !== "undefined" ? localStorage : null) => { try { return heuteBlockAn(speicher) && JSON.parse(speicher.getItem(SCHALTER_GEMERKT_KEY) || "{}")[START_KARTE_SCHALTER] === "an"; } catch { return false; } };

const p2 = (n) => String(n).padStart(2, "0"), WT = ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."];
const iso = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, uhr = (d) => `${p2(d.getHours())}:${p2(d.getMinutes())}`;
const zeitWort = (z) => String(z || "").trim().replace(/^(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})$/, "$1 – $2");
const tagWort = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t || ""); return m ? `${WT[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)).getUTCDay()]}, ${m[3]}.${m[2]}.` : ""; };

/** Pur : la carte → { titel, zeit, ort, danach } ou null. Sans Schicht aujourd'hui, la prochaine, nommée par son jour ; jamais « kein Einsatz » ici. */
export function startKarteWorte(karte) {
  const h = karte && karte.heute, n = karte && karte.naechste && karte.naechste.tag ? karte.naechste : null; const z = h || n; if (!z || (!z.ort && !z.zeit)) return null;
  return { titel: h ? "Heute" : `${tt("Nächste Schicht")} · ${tagWort(n.tag)}`, zeit: zeitWort(z.zeit), ort: z.ort || "", danach: h && n ? [tagWort(n.tag), zeitWort(n.zeit), n.ort].filter(Boolean).join(" · ") : "" };
}

/** Ce compte est-il un Mitarbeiter et rien d'autre, d'après le profil gardé sur ce téléphone ? */
export const nurMitarbeiter = (p) => !!p && p.role === "mitarbeiter" && p.aktiv !== false && !(Array.isArray(p.droles) && p.droles.some((r) => r && r !== "mitarbeiter"));

const CSS = `.startkarte{position:fixed;left:50%;bottom:calc(28px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(358px,calc(100vw - 32px));box-sizing:border-box;z-index:8950;pointer-events:none;
 padding:16px 18px;border-radius:14px;background:#14233A;border:1px solid rgba(194,154,75,.34);color:#EFE6CE;font-family:var(--jf);text-align:left;animation:startkarte .22s ease-out}
.startkarte[hidden]{display:none}
.startkarte small{display:block;color:#D0AE67;font-size:var(--fs-md);line-height:18px;font-weight:600}
.startkarte b{display:block;font-size:var(--fs-4xl);line-height:32px;font-weight:700;font-variant-numeric:tabular-nums}
.startkarte span{display:block;font-size:var(--fs-xl);line-height:22px;overflow-wrap:anywhere}
.startkarte em{display:block;margin-top:10px;padding-top:10px;border-top:1px solid rgba(239,230,206,.14);font-style:normal;font-size:var(--fs-md);line-height:18px;color:#B4BFCC;overflow-wrap:anywhere}
.startkarte i{display:block;margin-top:6px;font-style:normal;font-size:var(--fs-md);line-height:18px;color:#93A1B2}
html[data-startkarte] [data-anker="start.letzter-plan"]{display:none}
@keyframes startkarte{from{opacity:0}to{opacity:1}}@media (prefers-reduced-motion:reduce){.startkarte{animation:none}}`;

/** La même Schicht ne se lit pas deux fois : tant que la carte est là, la phrase « Zuletzt gelesen … » (components/StartLetzterPlan.jsx) se tait, et son heure passe dans la carte. */
const gelesenUm = (maId, jetzt) => { try { const k = JSON.parse(localStorage.getItem("josan:ma:letzter_plan") || "null"), am = k && String(k.konto) === String(maId) ? new Date(k.am) : null; return am && !isNaN(am) ? (iso(am) === iso(jetzt) ? uhr(am) : `${p2(am.getDate())}.${p2(am.getMonth() + 1)}., ${uhr(am)}`) : ""; } catch { return ""; } };

function bauen(w, doc, stand = "") {
  const e = doc.createElement("section"); e.className = "startkarte"; e.setAttribute("aria-label", tt("Deine Schichten")); e.setAttribute("data-anker", "ma-start-karte");
  const st = doc.createElement("style"); st.textContent = CSS; e.appendChild(st);
  for (const [art, text] of [["small", tt(w.titel)], ["b", w.zeit], ["span", w.ort], ["em", w.danach ? `${tt("Danach")} ${w.danach}` : ""], ["i", stand ? `${tt("Zuletzt gelesen")} ${stand}` : ""]]) if (text) { const k = doc.createElement(art); k.textContent = text; e.appendChild(k); }
  return e;
}

let laeuft = false;
/** Montre la carte tant que l'image de démarrage attend ; ne lève jamais. → true si elle a été posée. */
export async function startKarteZeigen({ konto, profil, jetzt = new Date(), doc = document, warten = (ms) => new Promise((f) => setTimeout(f, ms)), lesenServer = null } = {}) {
  if (laeuft || !konto || !nurMitarbeiter(profil) || !startKarteAn()) return false; laeuft = true; let e = null, stand = "";
  const bild = () => !!doc.querySelector(".boot,#boot0") && !doc.querySelector(".ma-schlank,.macontent");   // l'image attend, et personne d'autre ne montre la Schicht
  try {
    const bis = Date.now() + HOECHSTENS_MS; let karte = heuteKarteLesen({ konto, heute: iso(jetzt), uhr: uhr(jetzt) });
    if (!(karte && karte.heute) && heuteSofortAn() && profil.mitarbeiter_id) karte = await (lesenServer || (async (x) => (await import("./heuteSofort.js")).heuteSofortLesen(x)))({ konto, maId: profil.mitarbeiter_id, jetzt }).catch(() => null);   // la carte du téléphone oublie la Schicht du jour 6 h après son début : sans elle, on demande
    else if (!(karte && karte.heute)) karte = null; else stand = gelesenUm(profil.mitarbeiter_id, jetzt);
    const w = startKarteWorte(karte); if (!w || !bild()) return false;
    e = bauen(w, doc, stand); doc.body.appendChild(e); const wurzel = doc.documentElement, melden = (da) => { if (wurzel && wurzel.toggleAttribute) wurzel.toggleAttribute("data-startkarte", da); }; melden(true);
    let fort = 0; while (Date.now() < bis && fort < 3) { await warten(60); const da = bild(); if (e.hidden === da) { e.hidden = !da; melden(da); } fort = da ? 0 : fort + 1; }   // l'image change de parent : un instant sans elle ne retire pas la carte
    return true;
  } catch { return false; } finally { if (e) { e.remove(); if (doc.documentElement && doc.documentElement.removeAttribute) doc.documentElement.removeAttribute("data-startkarte"); } laeuft = false; }
}
