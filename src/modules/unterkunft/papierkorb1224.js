// ============================================================
//  LE PAPIERKORB DE L'UNTERKUNFT (24.12.2026, JUMEAU-3), même forme que ceux du Fuhrpark et du Material.
//  Supprimer une maison partait sans retour : la fiche, ses Belegungen et ses Zuordnungen (contrats et paiements restent).
//  Magasin à lui (state:unterkunft_papierkorb) : les portes de state:unterkunft réécrivent la seule liste des maisons.
//  D'abord la corbeille, ensuite la cascade : une coupure laisse la maison, jamais un trou ; un second essai complète la même ligne.
//  Clé : read_from["unterkunft:papierkorb_1224"] = "an". Sans la clé rien n'est rangé et la porte refuse ; ce qui y est reste.
//  Lecture : comme state:unterkunft_* (bureau, jamais le MA). Écriture : migration 20261224013250.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { darfSchreiben } from "../../lib/roles.js";
import { clean } from "../../lib/format.js";
import { akteurPerson, logEreignis, verlaufAkteur } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { hausKonflikte } from "./logic.js";

export const UNTERKUNFT_PAPIERKORB_KEY = "state:unterkunft_papierkorb";
export const UK_KORB_SCHALTER = "unterkunft:papierkorb_1224";
export const papierkorbAn = () => schalterAn(UK_KORB_SCHALTER);
export const KORB_SATZ = "Danach liegt die Unterkunft im Papierkorb und kann wiederhergestellt werden.";

const HAUS = "state:unterkunft", ZUORDNUNG = "state:unterkunft_zuordnungen", ENTSCHEIDUNG = "state:unterkunft_entscheidungen";   // = repository.js
const arr = (x) => (Array.isArray(x) ? x : []);
const dazu = (alt, neu) => { const da = new Set(arr(alt).map((x) => x && x.id)); return [...arr(alt), ...arr(neu).filter((x) => x && !(x.id && da.has(x.id)))]; };
const korbLesen = async () => arr(await sGet(UNTERKUNFT_PAPIERKORB_KEY, []));
const haeuser = async () => arr(((await sGet(HAUS, {})) || {}).unterkuenfte);

const korbTuer = seriellesRepository(UNTERKUNFT_PAPIERKORB_KEY, {
  async rein(satz) {
    const alt = await korbLesen(), schon = alt.find((x) => x && x.id === satz.id);
    await sSet(UNTERKUNFT_PAPIERKORB_KEY, [...alt.filter((x) => x !== schon), schon ? { ...satz, zuordnungen: dazu(satz.zuordnungen, schon.zuordnungen) } : satz]);
  },
  async raus(id) { await sSet(UNTERKUNFT_PAPIERKORB_KEY, (await korbLesen()).filter((x) => x && x.id !== id)); },
});
const zuordnungTuer = seriellesRepository(ZUORDNUNG, { async zurueck(liste) {
  const s = (await sGet(ZUORDNUNG, {})) || {}; await sSet(ZUORDNUNG, { ...s, zuordnungen: dazu(s.zuordnungen, liste) }); } });
const entscheidungTuer = seriellesRepository(ENTSCHEIDUNG, { async zurueck(id) {
  const s = (await sGet(ENTSCHEIDUNG, {})) || {}; if (!arr(s.entscheidungen).some((e) => e && e.unterkunftId === id && e.unterkunftEntfernt)) return;
  await sSet(ENTSCHEIDUNG, { ...s, entscheidungen: s.entscheidungen.map((e) => { if (!e || e.unterkunftId !== id || !e.unterkunftEntfernt) return e;
    const { unterkunftEntfernt: _a, unterkunftEntferntAm: _b, ...rest } = e; return rest; }) }); } });

/** Appelé par `loeschen`, avant sa cascade. Clé éteinte : rien. */
export async function hausInDenKorb(haus, zuordnungen, akteur, grund) {
  if (!papierkorbAn() || !haus) return;
  await korbTuer.rein({ id: haus.id, eintrag: haus, zuordnungen: arr(zuordnungen), geloeschtAm: new Date().toISOString(),
    geloeschtVon: clean(akteur) || akteurPerson(verlaufAkteur()) || null, geloeschtGrund: clean(grund) || null });
}

const hausTuer = seriellesRepository(HAUS, { async zurueck(haus) {
  const s = (await sGet(HAUS, {})) || {}, alt = arr(s.unterkuenfte);
  if (alt.some((u) => u && u.id === haus.id)) throw new Error("Diese Unterkunft ist schon wieder da.");
  if (alt.some((u) => u && clean(u.name) === clean(haus.name) && clean(u.adresse) === clean(haus.adresse))) throw new Error("Eine Unterkunft mit diesem Namen und dieser Adresse gibt es schon.");
  await sSet(HAUS, { ...s, unterkuenfte: [...alt, haus] });
  return arr(haus.belegungen).filter((b) => hausKonflikte(alt, b, { ausserHaus: haus.id, ausser: b.id }).length).length;
} }, { wache: torWache("unterkunft") });

export const unterkunftPapierkorb = {
  /** Une maison qui est encore (ou de nouveau) au parc n'est pas « supprimée ». La plus récente d'abord. */
  async liste() {
    const da = new Set((await haeuser()).map((u) => u && u.id));
    return (await korbLesen()).filter((x) => x && x.eintrag && !da.has(x.id)).sort((a, b) => String(b.geloeschtAm || "").localeCompare(String(a.geloeschtAm || "")));
  },
  /** `geloeschtAm` (Rückgängig du Zwilling) : seulement ce que CE pas a rangé. Rend { id, doppelt } : les personnes logées ailleurs entre-temps. */
  async wiederherstellen({ id, geloeschtAm = null, grund, akteur = "", rolle = null, schreibRechte = null } = {}) {
    if (!papierkorbAn()) throw new Error("Der Papierkorb der Unterkunft ist noch nicht eingeschaltet");
    if (clean(rolle) && !darfSchreiben("unterkunft", clean(rolle), schreibRechte)) throw new Error("Kein Schreibrecht „Unterkunft“ — die Freigabe wurde entzogen");
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const weg = (await unterkunftPapierkorb.liste()).find((x) => x.id === id && (!geloeschtAm || x.geloeschtAm === geloeschtAm));
    if (!weg) throw new Error("Diese Unterkunft ist nicht im Papierkorb.");
    await wiederMonate(weg.eintrag);
    const doppelt = await hausTuer.zurueck(weg.eintrag);
    if (weg.zuordnungen.length) await zuordnungTuer.zurueck(weg.zuordnungen);
    await entscheidungTuer.zurueck(id);
    await korbTuer.raus(id);
    await logEreignis({ domaene: "unterkunft", aktion: "unterkunft_wiederhergestellt", akteur: clean(akteur) || null, ref: id, grund: clean(grund), vorher: "gelöscht", nachher: weg.eintrag.name || id,
      details: { belegungen: arr(weg.eintrag.belegungen).length, zuordnungen: weg.zuordnungen.length, geloeschtVon: weg.geloeschtVon || null, geloeschtAm: weg.geloeschtAm } });
    try { queryClient.invalidateQueries({ queryKey: ["unterkunft"] }); } catch { /* hors React */ }
    return { id, doppelt };
  },
};

/** Les mêmes mois qu'à la suppression : un mois clos ne reçoit pas de nuits en retour. */
async function wiederMonate(haus) {
  const [{ loeschenMonate }, { abschlussRepository }, { unterkunftVertragRepository, unterkunftZahlungRepository }] = await Promise.all([import("./monatsTore.js"), import("../abschluss/repository.js"), import("./repository.js")]);
  let bekannt; try { bekannt = (await abschlussRepository.list()) || {}; } catch { bekannt = {}; }
  for (const m of loeschenMonate({ belegungen: haus.belegungen, haus, vertraege: await unterkunftVertragRepository.liste(), zahlungen: await unterkunftZahlungRepository.liste(), monate: Object.keys(bekannt) }))
    if (await abschlussRepository.istGeschlossen(m)) throw new Error(`Monat ${m} ist geschlossen — Wiederherstellen nicht mehr möglich. Erst den Monatsabschluss öffnen.`);
}
