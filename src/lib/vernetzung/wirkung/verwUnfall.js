// ============================================================
//  VERNETZUNG V6.verw.1c (17.12.2026, B5) — DOMAINE verw : L'ARBEITSUNFALL (Unfallmeldung du Mitarbeiter, Verbandbuch).
//  Même clé que les Abweichungen (vernetzung:wirkung_verw_1217) ; enregistré par verw.js, même morceau wirkung.
//  Données de santé (Art. 9 DSGVO) : AUCUN brouillon ne porte un nom, un Hergang, un Körperteil ni le mot AU — seulement
//  l'id de la déclaration et un jour. Les lectures passent par les RPC du module (arbeitsunfaelle_eigene, verbandbuch_lesen),
//  qui refusent à qui n'a pas le droit : un refus → aucun fait.
//  Ablauf → pas → geste (plafonds d'après D4.json « stufen ») :
//    D4.arbeitsunfall.melden
//      1 arbeitsunfall.unfallMelden          → unfall.melden          ≤ 1 : déclaration légale personnelle ; et la Krankmeldung
//                                                                       n'écrit aucune marque « Arbeitsunfall » (le lien vit au
//                                                                       Verbandbuch) : aucun fait à reconnaître
//      2 arbeitsunfall.krankVerknuepfen      → unfall.krankVerknuepfen ≤ 2 : le lien naît à l'envoi de la Krankmeldung (son id
//                                                                       n'existe pas avant) ; signalé : une seule déclaration
//                                                                       des 3 derniers jours, sans Krankmeldung liée
//    D4.arbeitsunfall.verbandbuch
//      1 arbeitsunfall.verbandbuchBearbeiten → unfall.verbandbuch     ≤ 3 : « bearbeitet » posé après Ja (la BG-Anzeige est un
//                                                                       acte légal hors app : jamais seul) ; ≤ 2 si déjà bearbeitet
//      2 arbeitsunfall.nkErfassen            → unfall.nkErfassen      ≤ 3 : pas de retour (« dossier NK à clore »)
// ============================================================
import { arbeitsunfallRepository as unfaelle } from "../../../modules/arbeitsunfall/repository.js";
import { nkAusUnfall, nkNachBearbeitung } from "../../../modules/arbeitsunfall/nkAuto.js";
import { nichtkonformitaetenRepository as register } from "../../audit/nichtkonformitaeten.js";
import { berlinTag } from "../../dates.js";
import { nkRueckweg } from "../../../modules/audit/rueckweg1224.js"; import { wer } from "../wer.js"; import { geschrieben } from "../../rueckweg.js";   // A1 24.12 : le retour

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
function einmal(cache, k, f) { if (!cache.has(k)) cache.set(k, f().catch(() => null)); return cache.get(k); }
const tagPlus = (tag, n) => { const d = new Date(`${tag}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const tagVon = (iso) => { const d = new Date(iso); return isNaN(d) ? null : berlinTag(d); };
/** La BG-Frist : trois jours après l'accident (20261213200200_n3_bg_frist.sql). */
const BG_TAGE = 3;
/** Le lien Krankmeldung : une déclaration des trois derniers jours (D4). */
const LINK_TAGE = 3;
const nkRef = (id) => `arbeitsunfall:${txt(id)}`;
const hatNk = (nks, id) => liste(nks).some((n) => n && n.herkunft && txt(n.herkunft.ref) === nkRef(id));

export const VERW_UNFALL_GESTEN = Object.freeze([
  { id: "unfall.melden", ablauf: "D4.arbeitsunfall.melden", schritt: "arbeitsunfall.unfallMelden", text: "An die Unfallmeldung erinnern",
    entwurf: () => ({}), deckel: 1, deckelGrund: "Die Unfallmeldung ist eine persönliche, gesetzliche Erklärung" },
  { id: "unfall.krankVerknuepfen", ablauf: "D4.arbeitsunfall.melden", schritt: "arbeitsunfall.krankVerknuepfen", text: "Unfallmeldung mit der Krankmeldung verknüpfen",
    entwurf: (c) => ({ id: c.id, tag: c.tag || null }), deckel: 2, deckelGrund: "Die Verknüpfung entsteht beim Senden der Krankmeldung" },
  { id: "unfall.verbandbuch", ablauf: "D4.arbeitsunfall.verbandbuch", schritt: "arbeitsunfall.verbandbuchBearbeiten", text: "Unfallmeldung im Verbandbuch als bearbeitet markieren (BG-Frist)",
    entwurf: (c) => ({ id: c.id, frist: c.frist, bearbeitet: !!c.bearbeitet }),
    deckel: 3, deckelGrund: "Die BG-Unfallanzeige ist ein gesetzlicher Akt außerhalb der App",
    deckelFuer: (c) => (c.bearbeitet ? 2 : 3),
    ausfuehren: async (e) => {
      const neu = await unfaelle.bearbeiten(e.id, null, null);
      await nkNachBearbeitung(neu || { id: e.id });   // la suite du module, sous SA clé (arbeitsunfall:nk_auto_1130)
      return { id: e.id };
    } },
  { id: "unfall.nkErfassen", ablauf: "D4.arbeitsunfall.verbandbuch", schritt: "arbeitsunfall.nkErfassen", text: "Abweichung zum Arbeitsunfall eröffnen (Ursache klären)",
    entwurf: (c) => ({ id: c.id }),
    ausfuehren: async (e) => {
      const z = liste(await unfaelle.verbandbuch()).find((x) => x && txt(x.id) === txt(e.id));
      const satz = nkAusUnfall(z);
      if (!satz) throw new Error("unfall_weg");
      const r = await register.erfassen(satz);
      if (r && r.refus && r.refus.code !== "schon_erfasst") throw new Error(r.refus.code || "refus");
      const neu = (r && r.nichtkonformitaet) || null;   // « schon_erfasst » : le dossier était là, rien n'est à nous
      return { nk: (neu && neu.id) || (r && r.refus && r.refus.id) || null, am: (neu && neu.erfasstAm) || null };
    },
    rueckgaengig: async (e, ctx, erg) => { await nkRueckweg.erfassungZuruecknehmen({ id: geschrieben(erg, "nk"), am: geschrieben(erg, "am"), akteur: wer(ctx), grund: "Rückgängig: vom Zwilling eröffnete Abweichung zurückgenommen" }); } },
]);

export const VERW_UNFALL_AUSLOESER = Object.freeze([
  { id: "unfall.krankVerknuepfen", geste: "unfall.krankVerknuepfen", async finden(cache, jetzt = new Date()) {
    const l = await einmal(cache, "unfall:eigene", () => unfaelle.eigene());
    if (!Array.isArray(l)) return [];
    const ab = tagPlus(berlinTag(jetzt), -LINK_TAGE);
    const neu = l.filter((u) => u && txt(u.id) && !u.archiviert_am && (tagVon(u.unfall_am) || "") >= ab);
    if (neu.length !== 1 || txt(neu[0].krank_antrag_id)) return [];
    const u = neu[0];
    return [{ schluessel: `unfall.krankVerknuepfen:${u.id}`, ctx: { id: u.id, tag: tagVon(u.unfall_am) } }];
  } },
  { id: "unfall.verbandbuch", geste: "unfall.verbandbuch", async finden(cache, jetzt = new Date()) {
    const l = await einmal(cache, "unfall:verbandbuch", () => unfaelle.verbandbuch());
    if (!Array.isArray(l)) return [];
    const heute = berlinTag(jetzt);
    return l.filter((z) => z && txt(z.id) && !z.archiviert_am && z.arbeitsunfaehig === true && z.bg_anzeige == null)
      .map((z) => ({ z, frist: tagVon(z.unfall_am) ? tagPlus(tagVon(z.unfall_am), BG_TAGE) : null }))
      .filter(({ frist }) => frist && frist <= heute)
      .map(({ z, frist }) => ({ schluessel: `unfall.verbandbuch:${z.id}:${z.bearbeitet_am ? "b" : "o"}`, ctx: { id: z.id, frist, bearbeitet: !!z.bearbeitet_am } }));
  } },
  { id: "unfall.nkErfassen", geste: "unfall.nkErfassen", async finden(cache) {
    const l = await einmal(cache, "unfall:verbandbuch", () => unfaelle.verbandbuch());
    const nks = await einmal(cache, "nk", async () => { const x = await register.liste(); return Array.isArray(x) ? x : null; });
    if (!Array.isArray(l) || !Array.isArray(nks)) return [];
    return l.filter((z) => z && z.bearbeitet_am && !z.archiviert_am && nkAusUnfall(z) && !hatNk(nks, z.id))
      .map((z) => ({ schluessel: `unfall.nkErfassen:${z.id}`, ctx: { id: z.id } }));
  } },
]);
