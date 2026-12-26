// ============================================================
//  S5-LAGE · 23.12.2026 — LA PREMIÈRE LECTURE DE LA LAGE : schirmLesen("lage") de Z5 (20261223212000), une fois par compte et par ouverture.
//  Trois parts, chacune prise par celui qui la lisait seul jusqu'ici :
//   fakten → la file du serveur, seulement si la lecture habituelle n'a pas encore répondu (elle part toujours, et c'est elle qui marque « vu ») ;
//   konto  → kontoEinmal.js, à la place de josan_konto_lesen ;
//   direkt → les derniers cas calculés de ce compte, montrés avec LEUR heure, avant le chargement du moteur.
//  Avec elle s'ouvre oeffnungsFenster.js : pendant 20 s, ce qui vient d'être lu n'est pas redemandé.
//  Migration absente, clé éteinte, refus, part vide, autre compte, plus d'une minute : null, et chacun lit comme hier. Jamais un faux 0.
// ============================================================
import { buendelHolen, oeffnungsFenster } from "../zwillingNeu/kern/oeffnungsFenster.js";
import { vorabUnterwegs } from "../../lib/oeffnungVorab.js";
import { schirmLesen } from "../zwillingNeu/server/schirm.js";
import { ZWILLING_NEU_SCHALTER } from "../zwillingNeu/kern/schalter.js";
import { zwillingEinsAn } from "../planspielFassung/josan/schalter.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { zwillingBuero } from "../zwillingRegler/freigabe1216.js";
import { BUERO_PROFILE } from "../zwillingRegler/stand.js";
import { gemerktesProfil } from "../../lib/profil-laden.js";
import { PROFIL_OFFLINE_KEY } from "../../lib/geraete-schluessel.js";
import { letzteRolleLesen } from "../../lib/letzteRolle.js";
import { aufAkteur } from "../../lib/verlauf.js";
import { zustandAn, zustandSetzen, zustandStand } from "../zwillingZustand/zustand.js";

export const ERSTE_MS = 60000;
const FILE = { an: zustandAn, stand: zustandStand, setzen: zustandSetzen };

export function lageErste({ lesen, konto, an, datei = FILE, uhr = Date.now }) {
  let lauf = null;   // { id, t, p, konto: bool, profil } : la seule lecture de ce compte
  async function hol(id) {
    if (!id || an(id) !== true) return null;
    if (!lauf || lauf.id !== id) {
      const l = { id, t: uhr(), konto: false, profil: null };
      l.p = Promise.resolve().then(lesen).then(async (r) => {
        if (!r || r.fehler || !r.teile || (await konto()) !== id) return null;
        const f = r.teile.fakten;
        if (f && Array.isArray(f.fakten) && datei.an() && !datei.stand()) datei.setzen({ fakten: f.fakten, ich: f.ich, gelesenAm: f.gelesen_am || null });
        return r.teile;
      }).catch(() => null);
      lauf = l;
    }
    const l = lauf; if (uhr() - l.t > ERSTE_MS) return null;
    const teile = await l.p; return teile && lauf === l ? { l, teile } : null;
  }
  return {
    /** Faire partir la lecture dès que le compte est connu : elle court pendant que l'app se monte. Rien n'est rendu. */
    async frueh() { try { await hol(await konto()); } catch { /* le chemin d'avant */ } },
    /** La réponse de josan_konto_lesen, une seule fois : une relecture doit repartir au serveur. */
    async konto(id) { const h = await hol(id); if (!h || h.l.konto || !h.teile.konto) return null; h.l.konto = true; return h.teile.konto; },
    /** → { wert: { FAELLE, DRAN, gelesen } | null } ; null = pas lu, l'appelant lit lui-même. Pour le premier profil qui demande, pas pour un autre. */
    async direkt(profil) {
      const h = await hol(await konto()); if (!h || !h.teile.direkt) return null;
      if (h.l.profil && h.l.profil !== profil) return null; h.l.profil = profil;
      const { inhalt, gelesen } = h.teile.direkt, am = Date.parse(gelesen);
      return { wert: inhalt && inhalt.FAELLE && inhalt.DRAN && Number.isFinite(am) ? { FAELLE: inhalt.FAELLE, DRAN: inhalt.DRAN, gelesen: am } : null };
    },
  };
}

async function sitzung() { const { supabase } = await import("../../supabase.js"); const { data } = await supabase.auth.getSession(); return (data && data.session && data.session.user && data.session.user.id) || null; }
const keys = () => { try { return zwillingEinsAn() && schalterAn(ZWILLING_NEU_SCHALTER) === true; } catch { return false; } };
/** Un compte du bureau, selon ce que l'appareil sait déjà (AuthGate le range à chaque connexion réussie). Seulement pour savoir si demander a un sens : le serveur juge. */
export function bueroLautGeraet(id, lies = () => localStorage.getItem(PROFIL_OFFLINE_KEY)) {
  try { const p = gemerktesProfil(JSON.parse(lies()), id); return !!p && p.role !== "mitarbeiter" && p.role !== "ma" && [p.drole, ...(Array.isArray(p.droles) ? p.droles : [])].some((d) => BUERO_PROFILE.includes(d)); } catch { return false; }
}
/** Celle de l'app. Les deux clés allumées et un compte du bureau, sinon rien ne part. */
// Das Fenster geht vor der ersten Lesung auf, noch bevor das Konto feststeht (Rechte, Stammdaten) ; gehört das Gerät niemandem aus dem Büro, geht es wieder zu.
let FENSTER = null;
const fensterAuf = () => { if (!FENSTER) FENSTER = import("../../supabase.js").then(({ supabase }) => Object.assign(oeffnungsFenster(supabase), { buendel: () => buendelHolen(supabase) })).catch((e) => { console.warn("[lage] Öffnen ohne Lesefenster", e); return null; }); return FENSTER; };
// SRV2 : die eine Anfrage, sobald feststeht, dass es ein Büro-Konto ist (oder das Tor sie schon losgeschickt hat ; nie für ein Mitarbeiter-Konto)
const buendel = () => fensterAuf().then((f) => { if (f) f.buendel(); });
export const LAGE_ERSTE = lageErste({ lesen: () => { buendel(); return schirmLesen("lage"); }, konto: sitzung, an: (id) => { if (!keys()) return false; const b = zwillingBuero(), buero = b == null ? bueroLautGeraet(id) : b; if (!buero && FENSTER) FENSTER.then((f) => { if (f) f.zu(); }); return buero; } });
// Partir tôt : à l'arrivée du code de l'app, sinon quand l'app pose l'acteur. La Lage se dessine une à deux secondes plus tard (mesuré, processeur ×4) : la réponse est déjà là.
const los = () => { if (!keys()) return; if (vorabUnterwegs()) buendel(); else fensterAuf(); LAGE_ERSTE.frueh(); };
aufAkteur(los);
if (typeof window !== "undefined") los();
// 25.12 (FONCTIONS-1) : das Vorab-Lesen der Kette hing an der Startliste, die der Chef im Zug 45 weggenommen hat ; seitdem rief es niemand mehr. Es prüft selbst, ob diese Öffnung auf die Lage führt.
// 25.12 (K7) : nicht auf dem Telefon eines Mitarbeiters ; dieses Lesen lebt im Paket des Büros und holte dort 0,4 Mo, bevor « Heute » stand.
if (typeof window !== "undefined" && keys() && letzteRolleLesen() !== "mitarbeiter") import("../zwillingRegler/leitstand/vorab1224.js").catch(() => null);
