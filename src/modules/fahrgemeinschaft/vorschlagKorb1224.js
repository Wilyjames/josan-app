// ============================================================
//  JUMEAU-3 (24.12.2026) · fahrgemeinschaft:vorschlag_korb_1224 — UN VORSCHLAG RETIRÉ REVIENT.
//  Personne ne retire un Vorschlag à la main : il part quand on le confirme ou le refuse (ces deux décisions ont leur propre
//  retour), ou quand le Zwilling le retire. Ce troisième cas était sans retour. Il passe désormais par la corbeille du module
//  (state:fahrgemeinschaft_papierkorb), marqué `art: "vorschlag"` ; la liste des Fahrten supprimées ne le montre pas.
//  D'abord la corbeille, ensuite le retrait : une coupure entre les deux laisse le Vorschlag, jamais un trou.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { torWache } from "../../lib/torwache.js";
import { darfSchreiben } from "../../lib/roles.js";
import { clean } from "../../lib/format.js";
import { logEreignis } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { FAHRG_PAPIERKORB_KEY, FAHRG_VORSCHLAG_KEY, FAHRGN_KEY, fgVorschlagRepository, monatSperrePruefen, vorschlagBereich, vorschlagWert } from "./repository.js";

export const VORSCHLAG_KORB_KEY = "fahrgemeinschaft:vorschlag_korb_1224";
export const vorschlagKorbAn = () => schalterAn(VORSCHLAG_KORB_KEY);
const arr = (x) => (Array.isArray(x) ? x : []);
const istV = (x) => !!x && x.art === "vorschlag" && !!x.eintrag;

// La file de la corbeille : les Fahrten l'écrivent depuis la leur, on ne range donc qu'une copie relue à l'instant.
const korbTuer = seriellesRepository(FAHRG_PAPIERKORB_KEY, {
  async rein(satz) { await sSet(FAHRG_PAPIERKORB_KEY, [...arr(await sGet(FAHRG_PAPIERKORB_KEY, [])).filter((x) => x && x.id !== satz.id), satz]); },
  async raus(id) { await sSet(FAHRG_PAPIERKORB_KEY, arr(await sGet(FAHRG_PAPIERKORB_KEY, [])).filter((x) => x && !(istV(x) && x.id === id))); },
});
const zurueckTuer = seriellesRepository(FAHRG_VORSCHLAG_KEY, {
  async legen(v) {
    const roh = await fgVorschlagRepository.roh(), alt = arr(roh.vorschlaege);
    if (alt.some((x) => x && x.id === v.id)) throw new Error("Dieser Vorschlag ist schon wieder da (neu berechnet).");
    await sSet(FAHRG_VORSCHLAG_KEY, vorschlagWert(roh, [...alt, v], vorschlagBereich(v.datum, v.baustelle)));
  },
}, { wache: torWache("fahrgemeinschaft") });

export const vorschlagKorb = {
  async liste() {
    return arr(await sGet(FAHRG_PAPIERKORB_KEY, [])).filter(istV).sort((a, b) => String(b.deletedAt || "").localeCompare(String(a.deletedAt || "")));
  },
  /** Range, puis retire par la porte existante (mêmes gardes, même Verlauf, même cloche). Rend l'instant du rangement, ou null. */
  async entfernen(id, akteur, grund) {
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const v = (await fgVorschlagRepository.liste()).find((x) => x && x.id === id);
    if (!v) return null;
    const satz = { id, art: "vorschlag", eintrag: v, datum: v.datum, geloescht: true, deletedAt: new Date().toISOString(), geloeschtVon: akteur || null, geloeschtGrund: clean(grund) };
    await korbTuer.rein(satz);
    try { await fgVorschlagRepository.entfernen(id, akteur, grund); } catch (e) { await korbTuer.raus(id); throw e; }
    return satz.deletedAt;
  },
  /** `geloeschtAm` (Rückgängig du Zwilling) : seulement ce que CE pas a rangé. */
  async wiederherstellen({ id, geloeschtAm = null, grund, akteur = "", rolle = null, schreibRechte = null } = {}) {
    if (!vorschlagKorbAn()) throw new Error("Der Papierkorb der Vorschläge ist noch nicht eingeschaltet");
    if (clean(rolle) && !darfSchreiben("fahrgemeinschaft", clean(rolle), schreibRechte)) throw new Error("Kein Schreibrecht „Fahrgemeinschaft“ — die Freigabe wurde entzogen");
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const weg = (await vorschlagKorb.liste()).find((x) => x.id === id && (!geloeschtAm || x.deletedAt === geloeschtAm));
    if (!weg) throw new Error("Dieser Vorschlag ist nicht im Papierkorb.");
    const v = weg.eintrag, fgs = arr(((await sGet(FAHRGN_KEY, {})) || {}).fahrgemeinschaften);
    if (fgs.some((f) => f && f.quelleVorschlagId === id)) throw new Error("Über diesen Vorschlag ist schon entschieden.");
    await monatSperrePruefen(v.datum, "Vorschlag wiederherstellen");
    await zurueckTuer.legen(v);
    await korbTuer.raus(id);
    await logEreignis({ domaene: "fahrgemeinschaft", aktion: "vorschlag_wiederhergestellt", akteur: akteur || null, ref: id, grund: clean(grund),
      vorher: "gelöscht", nachher: "Vorschlag", details: { datum: v.datum, baustelle: v.baustelle, geloeschtVon: weg.geloeschtVon || null, geloeschtAm: weg.deletedAt } });
    try { queryClient.invalidateQueries({ queryKey: ["fahrgemeinschaft"] }); } catch { /* hors React */ }
    return v;
  },
};
