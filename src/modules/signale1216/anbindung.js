// ============================================================
//  SIGNALE 16.12 — les points d'accroche du client sur la source unique (concept:signale_v2_1216, livrée AUS).
//  AUS (clé absente ou ≠ "an") : chaque fonction rend EXACTEMENT ce qu'elle reçoit (même objet) → l'app d'hier à l'octet.
//  AN :
//   · Glocke (`glockeKanalAnbringen`) : chaque cloche dont le type est dans la source reçoit `signalKanal`
//     (sofort / digest / still) ; les cloches `digest` NON LUES d'un même type et d'un même jour deviennent UNE ligne
//     (`signalGesammelt` = les autres ids, `signalAnzahl`) ; lire la ligne montrée lit tout le groupe. Rien n'est
//     supprimé : une cloche déjà lue reste à sa place. Type inconnu de la source ou paie : inchangé.
//     Le son réel est le Push du serveur : il suit la même source par la migration SIGNALE (lot serveur).
//   · Mein Zwilling (`meinZwillingSignale`) : « Meine Signale » = les signaux que la source adresse à MON profil
//     (1er palier), avec le canal et le moment ; Lohn : aucun.
//  Aucune lecture de plus : la carte read_from est celle déjà lue (schalterAn).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { SIGNALE_V2_SCHALTER, kanalFuer, signaleFuerProfil, neuVon } from "./signalPlan.js"; import { signaleFuerProfilAlle } from "./signaleAlle.js"; import { v2MeineSignale, v2GlockeMelden, v2FaktenTorSetzen } from "../v2/anschluss/signaleTor.js"; import { zustandStand } from "../zwillingZustand/zustand.js";   // V2-RACCORD LOT 5 (12.3) : clé concept:v2_signale_1218, AUS → []

v2FaktenTorSetzen(() => { const s = zustandStand(); return s && Array.isArray(s.fakten) ? s.fakten : null; });   // V2-TERRAIN L1 (18.12) : les faits déjà lus par la file du Zwilling ; lus seulement clé concept:v2_terrain_l1_1218 AN
const KARTE_AN = Object.freeze({ [SIGNALE_V2_SCHALTER]: "an" });
const KANAL_WORT = Object.freeze({ sofort: "sofort", digest: "einmal am Tag gesammelt", still: "ohne Ton" });

/** La clé, lue par la porte passée (défaut : schalterAn de la carte read_from). Toute erreur = AUS. */
export function signaleAn(an = schalterAn) {
  try { return an(SIGNALE_V2_SCHALTER) === true; } catch { return false; }
}

const tag = (n) => String((n && (n.created_at || n.erstellt_am)) || "").slice(0, 10);
const istGelesen = (n) => !!(n && (n.gelesen_am || n.gelesen === true));

/** La liste de la Glocke d'UNE personne, avec le canal de la source. AUS : la même liste (même objet). */
export function glockeMitKanal(liste, ein) {
  if (!ein || !Array.isArray(liste)) return liste;
  const gruppen = new Map();
  const out = [];
  for (const n of liste) {
    const kanal = n && kanalFuer(n.typ, KARTE_AN);
    if (!kanal) { out.push(n); continue; }
    const z = { ...n, signalKanal: kanal };
    if (kanal !== "digest" || istGelesen(n)) { out.push(z); continue; }
    const s = neuVon(`glocke:${n.typ}`);
    const k = `${s ? s.typ : n.typ}|${tag(n)}`;
    const g = gruppen.get(k);
    if (!g) { z.signalGesammelt = []; z.signalAnzahl = 1; gruppen.set(k, z); out.push(z); continue; }
    g.signalGesammelt.push(String(n.id));
    g.signalAnzahl += 1;
  }
  return out;
}

/** Les ids qu'un geste sur la ligne `id` doit aussi toucher (le groupe digest). */
export function gesammelteIds(liste, id) {
  const z = Array.isArray(liste) ? liste.find((x) => x && String(x.id) === String(id)) : null;
  return z && Array.isArray(z.signalGesammelt) ? z.signalGesammelt : [];
}

/** Monte le canal sur le dépôt de la Glocke (list + markGelesen). AUS : appel d'hier, à l'octet. Une seule fois. */
export function glockeKanalAnbringen(repo, an = schalterAn) {
  if (!repo || typeof repo !== "object" || repo.__signaleV2) return repo;
  const liste = repo.list;
  if (typeof liste !== "function") return repo;
  repo.list = async function list(who) {
    if (!signaleAn(an)) return liste.call(this, who);
    const l = await liste.call(this, who); v2GlockeMelden(l); return glockeMitKanal(l, true);   // V2-RACCORD R4 (12.2) : la V2 rattache par identifiant (clé concept:v2_signal_zustaende_1218 ; AUS : rien gardé)
  };
  const lesen = repo.markGelesen;
  if (typeof lesen === "function") {
    repo.markGelesen = async function markGelesen(who, id, ...mehr) {
      if (!signaleAn(an)) return lesen.call(this, who, id, ...mehr);
      let ids = [];
      try { ids = gesammelteIds(await repo.list.call(this, who), id); } catch (e) { console.warn("[signale-v2] Gruppe nicht gelesen", e); }
      const r = await lesen.call(this, who, id, ...mehr);
      for (const g of ids) { try { await lesen.call(this, who, g, ...mehr); } catch (e) { console.warn("[signale-v2] Gruppe", e); } }
      return r;
    };
  }
  Object.defineProperty(repo, "__signaleV2", { value: true, enumerable: false });
  return repo;
}

/** « Meine Signale » de Mein Zwilling. AUS ou réponse en erreur : la réponse reçue (même objet). */
export function meinZwillingSignale(r, profil, ein) {
  if (!ein || !r || typeof r !== "object" || r.fehler) return r;
  const meine = signaleFuerProfilAlle(profil, KARTE_AN) || [];   // SIGNALE ALLE (18.12, concept:v2_signale_alle_1218 ; AUS = signaleFuerProfil)
  return {
    ...r,
    signale: [...meine.map((s) => ({ typ: s.typ, signalName: s.name, funktion: `${KANAL_WORT[s.kanal] || s.kanal} · ${s.wann}`, kanal: s.kanal, ablauf: s.ablauf })), ...v2MeineSignale(profil)],
  };
}
