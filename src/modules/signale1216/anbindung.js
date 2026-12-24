// ============================================================
//  SIGNALE 16.12 — les points d'accroche du client sur la source unique (concept:signale_v2_1216, livrée AUS).
//  AUS (clé absente ou ≠ "an") : chaque fonction rend EXACTEMENT ce qu'elle reçoit (même objet) → l'app d'hier à l'octet.
//  AN :
//   · Glocke (`glockeKanalAnbringen`) : chaque cloche dont le type est dans la source reçoit `signalKanal`
//     (sofort / digest / still) ; les cloches `digest` NON LUES d'un même type et d'un même jour portent la même
//     `signalGruppe`. Le PANNEAU en fait une ligne qui s'ouvre (tagesBuendel1213.js) ; la liste reste entière.
//     A4 23.12.2026 : avant, la liste ne gardait que la première arrivée, sans le dire ; une alerte kritisch
//     disparaissait, et lire la ligne marquait lues celles que personne n'avait vues. Désormais : kritisch n'entre
//     dans aucun groupe, et une lecture ne marque que la cloche lue. Type inconnu de la source ou paie : inchangé.
//     Le son réel est le Push du serveur : il suit la même source par la migration SIGNALE (lot serveur).
//   · Mein Zwilling (`meinZwillingSignale`) : « Meine Signale » = les signaux que la source adresse à MON profil
//     (1er palier), avec le canal et le moment ; Lohn : aucun.
//  Aucune lecture de plus : la carte read_from est celle déjà lue (schalterAn).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js"; import { prioNorm } from "../notifications/logic.js";
import { SIGNALE_V2_SCHALTER, kanalFuer, signaleFuerProfil, neuVon } from "./signalPlan.js"; import { signaleFuerProfilAlle } from "./signaleAlle.js"; import { v2MeineSignale, v2GlockeMelden, v2FaktenTorSetzen } from "../v2/anschluss/signaleTor.js"; import { zustandStand } from "../zwillingZustand/zustand.js";   // V2-RACCORD LOT 5 (12.3) : clé concept:v2_signale_1218, AUS → []

v2FaktenTorSetzen(() => { const s = zustandStand(); return s && Array.isArray(s.fakten) ? s.fakten : null; });   // V2-TERRAIN L1 (18.12) : les faits déjà lus par la file du Zwilling ; lus seulement clé concept:v2_terrain_l1_1218 AN
const KARTE_AN = Object.freeze({ [SIGNALE_V2_SCHALTER]: "an" });
const KANAL_WORT = Object.freeze({ sofort: "sofort", digest: "einmal am Tag gesammelt", still: "ohne Ton" });

/** La clé, lue par la porte passée (défaut : schalterAn de la carte read_from). Toute erreur = AUS. */
export function signaleAn(an = schalterAn) {
  try { return an(SIGNALE_V2_SCHALTER) === true; } catch { return false; }
}

const istGelesen = (n) => !!(n && (n.gelesen_am || n.gelesen === true));

/** La liste de la Glocke d'UNE personne, avec le canal de la source. AUS : la même liste (même objet). */
export function glockeMitKanal(liste, ein) {
  if (!ein || !Array.isArray(liste)) return liste;
  return liste.map((n) => {
    const kanal = n && kanalFuer(n.typ, KARTE_AN);
    if (!kanal) return n;
    const z = { ...n, signalKanal: kanal };
    if (kanal !== "digest" || istGelesen(n) || prioNorm(n.prioritaet) === "kritisch") return z;
    const s = neuVon(`glocke:${n.typ}`);
    z.signalGruppe = s ? s.typ : n.typ;
    return z;
  });
}

/** Monte le canal sur le dépôt de la Glocke (list). AUS : appel d'hier, à l'octet. Une seule fois. */
export function glockeKanalAnbringen(repo, an = schalterAn) {
  if (!repo || typeof repo !== "object" || repo.__signaleV2) return repo;
  const liste = repo.list;
  if (typeof liste !== "function") return repo;
  repo.list = async function list(who) {
    if (!signaleAn(an)) return liste.call(this, who);
    const l = await liste.call(this, who); v2GlockeMelden(l); return glockeMitKanal(l, true);   // V2-RACCORD R4 (12.2) : la V2 rattache par identifiant (clé concept:v2_signal_zustaende_1218 ; AUS : rien gardé)
  };
  Object.defineProperty(repo, "__signaleV2", { value: true, enumerable: false });
  return repo;
}

/** JUMEAU-2 24.12 — avant de dire « Schon getan », les marques du profil sont LUES (une fois ; au plus 4 s ; clé des états AUS : rien n'est lu).
 *  Hier personne ne les chargeait sur cet écran : la ligne disait « Schon getan: nicht gelesen » pour toujours. */
const LAEUFT = new Set();
export async function signalMarkenBereit(profil, { warte = 4000 } = {}) {
  try {
    if (!profil || profil === "mitarbeiter") return;   // v2_signal_marken : droit « plan » au serveur, un Mitarbeiter n'y lit rien — l'écran du bureau n'est pas chargé pour lui
    const { markenLage, markenLaden } = await import("../v2/anschluss/marken.js");
    if (markenLage(profil) === "gelesen" || LAEUFT.has(profil)) return;
    LAEUFT.add(profil);
    const lies = import("../v2/anschluss/SignalMarken.jsx").then((m) => m.torLaden()).then((ok) => (ok ? markenLaden(profil) : false));
    await Promise.race([lies, new Promise((ok) => setTimeout(ok, warte))]);
  } catch { /* la ligne dira ce qui manque */ } finally { LAEUFT.delete(profil); }
}

/** « Meine Signale » de Mein Zwilling. AUS ou réponse en erreur : la réponse reçue (même objet). */
export function meinZwillingSignale(r, profil, ein) {
  if (!ein || !r || typeof r !== "object" || r.fehler) return r;
  signalMarkenBereit(profil);   // JUMEAU-2 24.12 : lance la lecture des marques si elle manque (sans attendre : MeinZwilling.jsx est épinglé) ; d'ici là la ligne ne dit rien de « Schon getan », à la lecture suivante elle dit le vrai
  const meine = signaleFuerProfilAlle(profil, KARTE_AN) || [];   // SIGNALE ALLE (18.12, concept:v2_signale_alle_1218 ; AUS = signaleFuerProfil)
  return {
    ...r,
    signale: [...meine.map((s) => ({ typ: s.typ, signalName: s.name, funktion: `${KANAL_WORT[s.kanal] || s.kanal} · ${s.wann}`, kanal: s.kanal, ablauf: s.ablauf })), ...v2MeineSignale(profil)],
  };
}
