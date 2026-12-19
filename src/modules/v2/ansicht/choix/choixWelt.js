// ============================================================
//  V2 · ÉCRANS · choix/choixWelt.js (C2-ECRAN-CHOIX, lot 26, 19.12.2026) — les deux calculs de l'écran, sur COPIE FICTIVE.
//  ① concept 7.5 — degré de certitude : la demande « C annehmen, A und B halten » (ch. 09) passée au moteur
//     szenario/anfrage.js `machbarkeitAnfrage` (par sa porte anfrageTor.js, clé concept:v2_faisable_1219) sur l'état de référence fictif kriseWelt.js ; un bouton retire le
//     Fuhrpark de la copie pour montrer le cas « Quellen fehlen » (aucun verdict complet).
//  ② concept 8.2 — choix « Kosten vor Reserve » : moteur ziel/varianten.js `zielSuche` puis ziel/abwaegung.js `abwaegen`
//     sur une Übungswelt minimale (A ferme, C nouveau ; V-R véhicule interne, V-L location sans prix dans l'app).
//     Sparsam prend V-R (aucun coût supplémentaire modélisé), Robust prend V-L et garde V-R en réserve (résiste à
//     « V-R fällt aus »). Aucun montant inventé : la location n'a pas de prix dans l'app → « nicht gemessen ».
//  Codes A, B, C, R-x, S-x, V-x : aucune personne réelle. PUR : rien n'est lu, écrit, envoyé ni réservé.
// ============================================================
import { schichtSegment } from "../../kern/index.js";
import { anfrage } from "../../szenario/anfrageTor.js";   // la porte : clé concept:v2_faisable_1219 AUS → null, rien n'est calculé
import { zielSuche } from "../../ziel/varianten.js";
import { VORRANG, VORRANG_STANDARD } from "../../ziel/abwaegung.js"; import { fermetureAn } from "../fermeture.js"; import { abwaegenMitSchalter } from "../../ziel/abwaegungRang.js";   // A46 (fix:v2_fermeture_1219), AUS ; C2-ABWAEGUNG-RANG
import { kriseWelt, OPTIONEN } from "../kriseWelt.js";

export { VORRANG, VORRANG_STANDARD };

/** Lecture : le moteur écrit « Es fehlen Fahrzeuge nicht gelesen » ; l'écran dit « Es fehlen Fahrzeuge ». */
/** C2-MAQUETTE (lot 29) : pour l'AFFICHAGE seulement (le modèle et son banc gardent le texte du moteur) — dates en
 *  « TT.MM.JJJJ » comme partout à l'écran, domaines en mots allemands. */
const DOMAENE_WORT = { personal: "Personal", fahrzeug: "Fahrzeug", betten: "Unterkunft", material: "Material", buero: "Büro" };
export const anzeige = (t) => String(t)
  .replace(/\b(\d{4})-(\d\d)-(\d\d)\b/g, "$3.$2.$1")
  .replace(/(geprüft: )([a-z, ]+)/, (_m, v, l) => v + l.split(", ").map((x) => DOMAENE_WORT[x] || x).join(", "));
export const lesbar = (t) => String(t).replace(/(Es fehlen|nicht gelesen:) ([^.;]+?) nicht gelesen/g, "$1 $2");

/** ① 7.5 — la demande du ch. 09 ; `fuhrparkGelesen: false` retire le Fuhrpark de la copie (source manquante). */
export function gewissheitTafel({ fuhrparkGelesen = true } = {}) {
  const w = kriseWelt();
  const C = w.engagements.find((e) => e.engagementId === "C");
  w.engagements = w.engagements.filter((e) => e.engagementId !== "C");
  if (!fuhrparkGelesen) delete w.fahrzeug;
  const r = anfrage({ referenz: w, geschuetzt: ["A", "B"], neu: [C], periode: { von: C.segment.von, bis: C.segment.bis },
    optionen: OPTIONEN, regeln: { domaenen: ["fahrzeug", "betten"] } }); if (!r) return null;   // concept:v2_faisable_1219 AUS : pas de calcul, pas de carte
  const bester = r.plaene[0] || r.alle[0] || null;
  return { antwort: r.antwort, gewissheit: { ...r.gewissheit, text: lesbar(r.gewissheit.text) }, geltung: lesbar(r.geltung.text), bester: bester ? { name: bester.name, abdeckung: bester.abdeckung.text } : null,
    geprueft: r.alle.length, kopie: r.kopie, schreibt: r.schreibt };
}

const SEG = schichtSegment("2026-12-14", "22:00", "06:00");
const eng = (id, fest) => ({ engagementId: id, baustelle: id, segment: SEG, fest, teilbar: false,
  posten: [{ funktion: "R", anzahl: 1, pflicht: true }, { funktion: "SI", anzahl: 1, pflicht: true }], fahrzeuge: 1 });
const person = (id, f, z) => ({ typ: "person", id, verfuegbar: [SEG], eigenschaften: { funktionen: [f], zulaessig: z, hebel: "intern", bestaetigt: true } });
const fz = (id, z, e = {}) => ({ typ: "fahrzeug", id, verfuegbar: [SEG], eigenschaften: { zulaessig: z, plaetze: 2, hebel: "intern", bestaetigt: true, ...e } });

/** L'Übungswelt de 8.2 (fictive). `kosten: {}` = la location existe, son prix n'est pas dans l'app. */
export function abwaegungsWelt() {
  return {
    mandat: { id: "uebung-8-2", ziel: { neue: ["C"] }, geschuetzt: ["A"], hebel: ["intern", "miete"],
      robustheit: [{ id: "V-R-faellt-aus", art: "ressource_weg", ids: ["V-R"] }], empfaenger: { entscheider: "Geschäftsführung" } },
    zustand: {
      engagements: [eng("A", true), eng("C", false)],
      ressourcen: [person("R-A", "R", ["A"]), person("S-A", "SI", ["A"]), person("R-C", "R", ["C"]), person("S-C", "SI", ["C"]),
        fz("V-A", ["A"]), fz("V-R", ["C"]), fz("V-L", ["C"], { hebel: "miete", bestaetigt: false, kosten: {} })],
      bestehend: [], quellen: { plan: "gelesen", fuhrpark: "gelesen", unterkunft: "gelesen" },
    },
  };
}

/** Le coût lisible : jamais « 0 € » quand rien n'est mesuré. */
export function kostenText(k) {
  if (!k) return "nicht gemessen";
  if (!k.posten.length && !k.fehlt.length) return "keine Mehrkosten modelliert";
  if (!k.vollstaendig) return k.posten.length ? `${k.text}` : fermetureAn() ? `Preis: nicht gelesen (${k.fehlt.map((f) => f.id).join(", ")})` : `nicht gemessen (${k.fehlt.map((f) => f.id).join(", ")}: kein Preis in der App)`;
  return k.text;
}

/** ② 8.2 — l'ordre selon le choix du décideur ; chaque comparaison garde sa règle. `rang` (C2-ABWAEGUNG-RANG, clé concept:v2_abwaegung_rang_1219) : false = `abwaegen` inchangé ; true = ordre 8.2 complet `rang82`. */
export function abwaegungTafel({ vorrang = VORRANG_STANDARD, rang = false } = {}) {
  const { mandat, zustand } = abwaegungsWelt();
  const ergebnis = zielSuche(mandat, zustand);
  const a = abwaegenMitSchalter(ergebnis, { vorrang }, rang === true);
  const nach = new Map(ergebnis.varianten.map((v) => [v.key, v]));
  return {
    vorrang: a.vorrang, vorrangText: a.vorrangText, regel: a.regel, hinweis: a.hinweis, vergleiche: a.vergleiche.map((x) => x.text),
    zeilen: a.reihenfolge.map((x) => {
      const v = nach.get(x.key);
      return { key: x.key, platz: x.platz, titel: x.titel, dienst: v.volumen.text, kosten: kostenText(v.kosten),
        widersteht: (v.widersteht || []).length > 0, abgedeckt: v.abgedeckt.join(", ") };
    }),
  };
}
