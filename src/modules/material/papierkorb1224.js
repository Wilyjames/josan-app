// ============================================================
//  LE PAPIERKORB DU MATERIAL (24.12.2026, JUMEAU-3), même forme que celui du Fuhrpark.
//  Deux suppressions partaient sans retour : un article d'inventaire (avec ses mouvements et ses Rückgaben), et la remise à zéro
//  du journal (« Material-Dashboard zurücksetzen »). Elles vont dans `papierkorb`, DANS state:material : la même écriture
//  retire et range, rien ne peut tomber entre les deux.
//  Clé : read_from["material:papierkorb_1224"] = "an". Sans la clé rien n'est rangé et la porte refuse ; ce qui y est reste.
//  Module à part : material/repository.js est cité par numéro de ligne. La part du Mitarbeiter ne le voit pas (migration 20261224013200).
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { zuFehler } from "../../lib/monatUngelesen1224.js";
import { darfSchreiben } from "../../lib/roles.js";
import { clean, uid } from "../../lib/format.js";
import { berlinDatum } from "../../lib/dates.js";
import { akteurPerson, logEreignis, verlaufAkteur } from "../../lib/verlauf.js";
import { abschlussRepository } from "../abschluss/repository.js";

export const MATERIAL_PAPIERKORB_KEY = "material:papierkorb_1224";
export const papierkorbAn = () => schalterAn(MATERIAL_PAPIERKORB_KEY);
export const KORB_SATZ = "Danach liegt alles im Papierkorb und kann wiederhergestellt werden.";

const KV = "state:material";   // = repository.js#MATERIAL_KEY
const arr = (x) => (Array.isArray(x) ? x : []);
const zahl = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const rund = (x) => Math.round(x * 100) / 100;

/** Le champ `papierkorb` de la même écriture. Clé éteinte : rien (l'écriture d'hier, ce qui y est reste). */
function rein(S, satz, wer, grund) {
  if (!papierkorbAn()) return {};
  return { papierkorb: [...arr(S && S.papierkorb), { ...satz, geloeschtAm: new Date().toISOString(),
    geloeschtVon: clean(wer) || akteurPerson(verlaufAkteur()) || null, geloeschtGrund: clean(grund) || null }] };
}
/** Un article et ce qu'il emporte ; `stammdatum` : la suppression pose une pierre tombale, le retour l'enlève. */
export const korbArtikel = (S, id, artikel, stammdatum, wer, grund) => rein(S, { id, art: "artikel", eintrag: artikel ? { ...artikel } : null, stammdatum,
  bewegungen: arr(S.bewegungen).filter((b) => b && b.artikelId === id), rueckgaben: arr(S.rueckgaben).filter((r) => r && r.artikelId === id) }, wer, grund);
/** Le journal entier ; `bestand` : ce que la remise à zéro a retiré de chaque fiche (les consommables consommés). */
export const korbJournal = (S, inventarNeu, wer, grund) => rein(S, { id: uid(), art: "journal", bewegungen: arr(S.bewegungen), rueckgaben: arr(S.rueckgaben),
  verbrauch: arr(S.verbrauch), vorschlagEntscheidungen: S.vorschlagEntscheidungen || {},
  bestand: Object.fromEntries(arr(S.inventar).map((a, i) => [a.id, rund(zahl(a.bestand) - zahl((inventarNeu[i] || {}).bestand))]).filter(([, d]) => d > 0)) }, wer, grund);

export const korbListe = (korb, art = null) => arr(korb).filter((x) => x && x.id && (!art || x.art === art))
  .sort((a, b) => String(b.geloeschtAm || "").localeCompare(String(a.geloeschtAm || "")));
export const korbAnzahl = (w) => ({ bewegungen: arr(w && w.bewegungen).length, rueckgaben: arr(w && w.rueckgaben).length });

/** Le mois clos vaut dans les deux sens : ce qui ne s'y efface pas n'y revient pas non plus. */
async function monatsWache(weg) {
  const tage = [...arr(weg.bewegungen).map((b) => b && b.ts), ...arr(weg.rueckgaben).flatMap((r) => (r ? [r.ts, r.createdAt] : []))].filter(Boolean);
  for (const m of [...new Set(tage.map((t) => String(monat(t))))].filter((x) => /^\d{4}-\d{2}$/.test(x)).sort())
    if (await abschlussRepository.istGeschlossen(m)) throw zuFehler(`Monat ${m} ist geschlossen — Wiederherstellen nicht mehr möglich. Erst den Monatsabschluss öffnen.`);
}
const monat = (t) => { const [, mm, jj] = String(berlinDatum(t)).split("."); return `${jj}-${mm}`; };
/** Les anciennes lignes devant, jamais deux fois la même. */
const davor = (weg, jetzt) => { const da = new Set(arr(jetzt).map((x) => x && x.id)); return [...arr(weg).filter((x) => x && !(x.id && da.has(x.id))), ...arr(jetzt)]; };

export const materialPapierkorb = seriellesRepository(KV, {
  async papierkorb() { return korbListe(((await sGet(KV, null)) || {}).papierkorb); },

  /** `geloeschtAm` (Rückgängig du Zwilling) : seulement ce que CE pas a rangé. */
  async wiederherstellen({ id, geloeschtAm = null, grund, akteur = "", rolle = null, schreibRechte = null } = {}) {
    if (!papierkorbAn()) throw new Error("Der Papierkorb des Materials ist noch nicht eingeschaltet");
    if (clean(rolle) && !darfSchreiben("material", clean(rolle), schreibRechte)) throw new Error("Kein Schreibrecht „Material“ — die Freigabe wurde entzogen");
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S = (await sGet(KV, null)) || {}, korb = korbListe(S.papierkorb);
    const weg = korb.find((x) => x.id === id && (!geloeschtAm || x.geloeschtAm === geloeschtAm));
    if (!weg) throw new Error("Dieser Eintrag ist nicht im Papierkorb.");
    const istArtikel = weg.art === "artikel";
    if (istArtikel && weg.eintrag && arr(S.inventar).some((a) => a && a.id === id)) throw new Error("Dieser Artikel existiert schon wieder.");
    const fehlt = istArtikel ? null : korb.find((x) => x.art === "artikel" && x.eintrag && !arr(S.inventar).some((a) => a && a.id === x.id) && [...arr(weg.bewegungen), ...arr(weg.rueckgaben)].some((b) => b && b.artikelId === x.id));
    if (fehlt) throw new Error(`Zuerst den Artikel „${fehlt.eintrag.name || fehlt.id}“ wiederherstellen — seine Bewegungen gehören dazu.`);
    await monatsWache(weg);
    const neu = { ...S, bewegungen: davor(weg.bewegungen, S.bewegungen), rueckgaben: davor(weg.rueckgaben, S.rueckgaben), papierkorb: arr(S.papierkorb).filter((x) => x !== weg) };
    if (istArtikel) {
      if (weg.eintrag) neu.inventar = [...arr(S.inventar), weg.eintrag];
      if (weg.stammdatum) neu.geloeschteStammdaten = arr(S.geloeschteStammdaten).filter((x) => x !== id);
    } else {
      neu.inventar = arr(S.inventar).map((a) => (a && (weg.bestand || {})[a.id] ? { ...a, bestand: rund(zahl(a.bestand) + weg.bestand[a.id]) } : a));
      neu.verbrauch = davor(weg.verbrauch, S.verbrauch);
      neu.vorschlagEntscheidungen = { ...(weg.vorschlagEntscheidungen || {}), ...(S.vorschlagEntscheidungen || {}) };
    }
    await sSet(KV, neu);
    await logEreignis({ domaene: "material", aktion: istArtikel ? "artikel_wiederhergestellt" : "material_dashboard_wiederhergestellt", ref: id, akteur: clean(akteur) || null, grund: clean(grund),
      vorher: "gelöscht", nachher: (weg.eintrag && weg.eintrag.name) || String(arr(weg.bewegungen).length), details: { ...korbAnzahl(weg), geloeschtVon: weg.geloeschtVon || null, geloeschtAm: weg.geloeschtAm } });
    return { id, art: weg.art };
  },
}, { nurLesen: ["papierkorb"], wache: torWache("material") });
