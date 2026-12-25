// ============================================================
//  MA-TELEFON · 24.12.2026 — CHAQUE CHOSE QUI ATTEND LE MITARBEITER PORTE SON BOUTON (ordre du Chef, 23:08 ; clé commune zwilling:loest_alles_1224).
//  Compté avant, à 390 : « Heute » montrait quatre choses, aucune avec un bouton. Ici : le sujet d'une ligne → le mot du bouton et son geste.
//   · tun    : un appui suffit, par la porte que l'écran et Wily utilisent déjà (knopfTun1224.js) ;
//   · sprung : une photo ou une signature est nécessaire → exactement l'endroit, l'élément touché pour la personne ;
//   · sinon  : la porte de la ligne (`tuer`).
//  Rien n'est écrit ici. AUS : aucun bouton, l'écran d'hier.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { themaAufgabe } from "../zwillingMa/beiDir1222.js";

export const KNOEPFE_SCHALTER = "zwilling:loest_alles_1224";
export const maKnoepfeAn = () => { try { return schalterAn(KNOEPFE_SCHALTER) === true; } catch { return false; } };

/** Les portes de l'app ouverte : { welt, tueren, psaq, setPsaq, name, tab }. App.jsx les renouvelle à chaque rendu, sur tous les onglets. */
let host = null;
export const knopfHostSetzen = (h) => { host = h; };
export const knopfHost = () => host;

const TANK = { tab: "tank", tippe: ['.maapp [data-a="tf"][data-v="tank"].warn', '[data-a="belegFoto"]'] };
export const NACHWEIS_ZIEL = { tab: "profil", anker: "#pf-nachw" };
const UNTERSCHRIFT = { tab: "heute", tippe: ['.mx-zu-i.unterschreiben [data-anker="sakra-mappe-zu-oeffnen"]'] };
/* Le jour que la ligne nomme : sa fiche ouverte, ou sa carte (une Schicht passée sans Zusage n'a pas cette partie dans la fiche). Jamais la première carte de la page : la photo du mercredi allait au lundi.
   Sans jour connu (cloche), on ouvre le formulaire, la personne voit le jour avant de choisir le fichier. */
const LN_KNOPF = '[data-anker="mitarbeiter-ln"]', LN_BLATT = `.mx-sd-r[data-testid="mc-ln-nachweis"] ${LN_KNOPF}`;
const LN = { tippe: [LN_BLATT, '[data-a="lnDatei"]'], glocke: { tippe: [`[data-testid="mc-ln-nachweis"] ${LN_KNOPF}`] } };
const lnSprung = (bezug) => (bezug && bezug.ln ? { tippe: [`${LN_BLATT}, [data-ln="${String(bezug.ln).replace(/["\\]/g, "")}"] ${LN_KNOPF}`, '[data-a="lnDatei"]'] } : LN);

/** Sujet → { wort, viele?, tun?, sprung? }. */
export const KNOEPFE = Object.freeze({
  bestaetigen: { wort: "Schicht bestätigen", viele: "Alle Schichten bestätigen", tun: "bestaetigen" },
  praesenz: { wort: "Team als anwesend melden", tun: "team" },
  psa: { wort: "Vollständige PSA bestätigen", tun: "psa" },
  fg: { wort: "Fahrt bestätigen", tun: "fahrt" },
  ist: { wort: "Geplante Zeiten bestätigen", tun: "ist" },
  uebergabe: { wort: "Material annehmen", tun: "uebergabe" },
  bescheinigung: { wort: "Krankenschein hochladen", tun: "schein", foto: true },
  tankbeleg: { wort: "Tankbeleg fotografieren", sprung: TANK },
  unterschreiben: { wort: "Dokument unterschreiben", sprung: UNTERSCHRIFT },
  ln: { wort: "Leistungsnachweis hochladen", sprung: LN, nachTuer: true },
  nachweise: { wort: "Dokument hochladen", sprung: NACHWEIS_ZIEL },
  unterweisung: { wort: "Unterweisung öffnen" }, "team-unterweisung": { wort: "Unterweisung öffnen" },
  verfuegbarkeit: { wort: "Verfügbarkeit eintragen" }, einweisung: { wort: "Einweisung ansehen" }, ersatz: { wort: "Anfrage beantworten" }, rueckfrage: { wort: "Rückfrage beantworten" }, rueckzahlung: { wort: "Rückzahlung ansehen" },
});

/** « ist-<Schicht> », « faden-<sujet>-ein », « glied-… » : le sujet nu. */
export function themaVon(id) {
  const t = String(themaAufgabe(id) || "").replace(/-ein$/, "").replace(/^(?:faden|weg)-/, ""); const m = /^(ist)-/.exec(t); return m ? m[1] : t;
}
/** L'identifiant de la Schicht que la ligne nomme (« psa-<id> », « ist-<id> », « praesenz-<id> »). */
export const schichtVon = (id) => { const m = /^(?:psa|ist|praesenz)-(.+?)(?:-ein)?$/.exec(String(id || "")); return m ? m[1] : null; };

/** Ce qui attend le réseau : la ligne revient (autre onglet, retour) avec sa phrase, pas avec un bouton à presser une deuxième fois. Le réseau revenu, la relecture décide seule ; on lui laisse 20 s. */
const wartend = new Map(); const wartSchluessel = (k) => [k.thema, k.schicht, k.bezug && (k.bezug.fgId || k.bezug.ln)].filter(Boolean).join("|"); let hoert = false;
export function wartetMerken(k, text) {
  if (!k || !k.thema || !text) return; wartend.set(wartSchluessel(k), text);
  if (!hoert && typeof window !== "undefined" && window.addEventListener) { hoert = true; window.addEventListener("online", () => setTimeout(() => wartend.clear(), 20000)); }
}
export const wartetText = (k) => (k && k.thema && wartend.get(wartSchluessel(k))) || null;

/** Le choix de la photo, ouvert dans l'appui même (après une attente, le téléphone le refuse) ; [] si la personne ferme sans choisir. */
export function fotoWaehlen() {
  return new Promise((fertig) => { const el = document.createElement("input"); el.type = "file"; el.accept = "image/*,application/pdf"; el.style.display = "none"; const ende = (l) => { el.remove(); fertig(l); };
    el.addEventListener("change", () => ende([...(el.files || [])]), { once: true }); el.addEventListener("cancel", () => ende([]), { once: true }); document.body.appendChild(el); el.click(); });
}

/** Le bouton d'une ligne de Heute, ou null (rien à toucher, vue empruntée, clé éteinte). */
export function knopfFuer(z, { nurLesen = false, an = maKnoepfeAn() } = {}) {
  if (!an || nurLesen || !z || !z.id) return null; const thema = themaVon(z.id), k = KNOEPFE[thema];
  if (!k) return z.tuer ? { thema, wort: z.knopf || "Aufgabe öffnen", tuer: z.tuer } : null;
  if (thema === "ist" && /neu erfassen/.test(z.verb || "")) return z.tuer ? { thema, wort: "Zeiten neu eintragen", tuer: z.tuer } : null;   // refusée par le bureau : « wie geplant » serait refusé encore
  if (!k.tun && !k.sprung && !z.tuer) return null;
  return { thema, wort: k.viele && /^Schichten\b/.test(z.verb || "") ? (z.anzahl > 1 ? k.viele.replace("Alle", `Alle ${z.anzahl}`) : k.viele) : k.wort, tun: k.tun || null, ...(k.foto ? { foto: true } : {}), sprung: thema === "ln" ? lnSprung(z.bezug) : k.sprung || null, nachTuer: !!k.nachTuer, tuer: z.tuer || null, zahl: Number(z.anzahl || z.zahl) || 0, schicht: schichtVon(z.id), bezug: z.bezug || null };
}

/** La demande du bureau (Anforderung) et sa cloche → le même sujet que la ligne de Heute. */
const TYP = { schicht_bestaetigen: "bestaetigen", schicht_bestaetigung: "bestaetigen", schicht_unbestaetigt: "bestaetigen", ln_anfordern: "ln", tankbeleg_anfordern: "tankbeleg", tankbeleg_mahnung: "tankbeleg", dokument_anfordern: "nachweise", dokument_angefordert: "nachweise",
  nachweis_ablauf: "nachweise", fz_fuehrerschein: "nachweise", dokument_unterschreiben: "unterschreiben", dokument_unterschrift: "unterschreiben", verfuegbarkeit_abfragen: "verfuegbarkeit" };
export const themaVonTyp = (typ) => TYP[String(typ || "")] || null;
export function knopfFuerTyp(typ, { tuer = null, nurLesen = false, an = maKnoepfeAn() } = {}) {
  const thema = themaVonTyp(typ); if (!an || nurLesen) return null; if (!thema) return tuer ? { thema: null, wort: "Aufgabe öffnen", tuer } : null; const k = KNOEPFE[thema];
  return k.tun || k.sprung || tuer ? { thema, wort: k.wort, tun: k.tun || null, sprung: (k.sprung && k.sprung.glocke) || k.sprung || null, nachTuer: !!k.nachTuer, tuer, schicht: null, bezug: null } : null;
}

/** L'endroit exact : l'onglet, puis chaque élément touché dès qu'il paraît. Rien de trouvé : on reste sur l'écran ouvert. Un geste de la personne arrête tout. */
export function springen(sprung, { doc = typeof document !== "undefined" ? document : null, tab = host && host.tab, frist = 4000, takt = 80 } = {}) {
  if (!sprung || !doc) return Promise.resolve(false); if (sprung.tab && tab) tab(sprung.tab);
  const ziele = [...(sprung.anker ? [{ q: sprung.anker, zeigen: true }] : []), ...(sprung.tippe || []).map((q) => ({ q }))];
  return new Promise((fertig) => {
    let i = 0, seit = Date.now(), weg = false; const halt = (e) => { if (e.isTrusted) weg = true; }; doc.addEventListener("pointerdown", halt, true);
    const ende = (r) => { doc.removeEventListener("pointerdown", halt, true); fertig(r); };
    const schritt = () => {
      if (weg) return ende(false); if (i >= ziele.length) return ende(true); const { q, zeigen } = ziele[i], el = doc.querySelector(q);
      if (el && !el.disabled) { if (zeigen) el.scrollIntoView({ behavior: "smooth", block: "start" }); else el.click(); i += 1; seit = Date.now(); }
      else if (Date.now() - seit > frist) return ende(false);
      setTimeout(schritt, takt);
    };
    setTimeout(schritt, 0);
  });
}
/** Le rappel du bureau touché dans la cloche : le même endroit que le bouton. AUS ou sans sujet : rien (la cloche d'hier). */
export function glockeSpringen(n) { if (!maKnoepfeAn()) return; const t = n && themaVonTyp(n.typ), k = t && KNOEPFE[t]; if (k && k.sprung) springen(k.sprung.glocke || k.sprung); }
