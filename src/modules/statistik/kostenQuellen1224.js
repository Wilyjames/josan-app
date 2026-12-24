// ============================================================
//  24.12.2026 (ordre du Chef, 17:35) — « Est-ce que tous les coûts réels remontent réellement aux statistiques ? »
//  Deux sources ne remontaient pas ; elles deviennent des positions DÉRIVÉES comme les autres (sammler.js) : id stable, rien n'est recopié.
//   ① state:finanzen.ausgaben — les « Ausgaben (real) » de Finanzen. L'écran disait déjà « die Statistik rechnet sie mit allen Kosten ».
//   ② la Kaution que le bailleur garde (unterkunft_vertraege[].kautionBuchungen, art « einbehalten ») : versée et rendue, elle n'est
//     qu'un dépôt ; gardée, c'est de l'argent perdu.
//  Les Pauschalen de Finanzen (kostenmodell) sont une estimation : elles n'entrent pas.
// ============================================================
import { clean } from "../../lib/format.js";

const zahl = (x) => { const n = typeof x === "string" ? +x.replace(",", ".") : +x; return Number.isFinite(n) ? n : 0; };
const cent = (x) => Math.round(zahl(x) * 100);
/** « 2026-12-03 », un instant ISO ou « 03.12.2026 » → le jour ISO ; sinon null. */
const tag = (d) => { const s = String(d || "").trim(), m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(s); return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : null; };

export const FINANZEN_AUSGABE = "finanzen_ausgabe";
/** L'art choisie dans Finanzen → la catégorie du Kostenmodell. Une art sans famille reste libre, sous son propre nom. */
const KATEGORIE = Object.freeze({
  "Schulung/Fortbildung": "ausbildung", "Ausbildung/Fortbildung": "ausbildung", "Ausrüstung/PSA": "psa_kleidung", "PSA/Kleidung": "psa_kleidung", Schuhe: "psa_kleidung",
  Sicherheitsausrüstung: "psa_kleidung", Verpflegung: "verpflegung", Unterkunft: "unterkunft", Versicherung: "steuern", "Fahrzeug (Leasing/Vers./Steuer)": "leasing", Material: "material",
});
/** Pour reconnaître la même dépense saisie aussi à l'Abteilung, un Tankgeld se compare au Kraftstoff ; il s'affiche sous son nom. */
const vergleichKat = (typ) => (typ === "Kraftstoff" ? "kraftstoff" : KATEGORIE[typ] || `frei:${typ.toLowerCase()}`);
const katVon = (p) => (p.kategorie === "frei" ? `frei:${clean(p.kategorieFrei).toLowerCase()}` : clean(p.kategorie));

/** Les Ausgaben de Finanzen en positions. `andere` : les positions des Abteilungen. La même dépense (famille, mois, centimes, et Baustelle quand les
 *  deux la nomment) y est déjà ? Elle ne compte qu'une fois, à l'Abteilung ; chaque position n'en couvre qu'une. */
export function kostenAusFinanzen(finanzen = {}, andere = []) {
  const liste = (Array.isArray(finanzen && finanzen.ausgaben) ? finanzen.ausgaben : []).filter((a) => a && a.id && !a.geloescht && cent(a.betrag) !== 0);
  if (!liste.length) return [];
  const ersterTag = liste.map((a) => tag(a.datum)).filter(Boolean).sort()[0] || `${new Date().getFullYear()}-01-01`;
  const verbraucht = new Set();
  const schonDa = (a, typ, monat) => {
    const k = vergleichKat(typ), bs = clean(a.baustelle).toLowerCase();
    const i = (andere || []).findIndex((p, n) => {
      if (!p || verbraucht.has(n) || katVon(p) !== k || cent(p.betrag) !== cent(a.betrag)) return false;
      const pb = clean(p.baustelle).toLowerCase(); if (bs && pb && bs !== pb) return false;
      return a.monatlich ? p.rhythmus === "monatlich" : String(p.datum || "").slice(0, 7) === monat;
    });
    if (i < 0) return false;
    verbraucht.add(i); return true;
  };
  const out = [];
  for (const a of liste) {
    const typ = clean(a.typ) || "Sonstiges", monatlich = a.monatlich === true;
    // chaque mois : du premier au dernier mois, en entier, comme l'écran Finanzen (monatlicheAusgabeZaehlt) ; sans début : depuis la première Ausgabe connue
    const d = tag(a.datum), datum = monatlich ? `${(d || ersterTag).slice(0, 7)}-01` : d;
    if (schonDa(a, typ, String(datum || "").slice(0, 7))) continue;
    const kategorie = KATEGORIE[typ] || "frei", baustelle = clean(a.baustelle) || null;
    out.push({
      id: `finanzen:${a.id}`, kategorie, kategorieFrei: kategorie === "frei" ? typ : null, art: typ,
      bezeichnung: [`Ausgabe: ${typ}`, clean(a.notiz)].filter(Boolean).join(" · "),
      betrag: cent(a.betrag) / 100, datum, baustelle,
      ...(monatlich ? { rhythmus: "monatlich", guelltigBis: tag(a.bis), monatsposten: true } : {}),
      verteilungsregel: baustelle ? "direkt" : "pro_kopf_tag",
      quelle: FINANZEN_AUSGABE, quelleId: a.id, erstelltRolle: "statistiker", eigen: false, abgeleitet: true,
    });
  }
  return out;
}

/** La Kaution gardée par le bailleur, le jour où elle l'est, à la Baustelle de l'Unterkunft quand elle en a une. */
export function kostenAusKaution(vertraege = [], unterkuenfte = []) {
  const haus = new Map((unterkuenfte || []).filter(Boolean).map((u) => [u.id, u]));
  return (vertraege || []).filter(Boolean).flatMap((v) => (Array.isArray(v.kautionBuchungen) ? v.kautionBuchungen : [])
    .filter((b) => b && b.id && b.art === "einbehalten" && cent(b.betrag) > 0).map((b) => {
      const u = haus.get(v.unterkunftId) || {}, baustelle = clean(u.baustelle) || null;
      return { id: `unterkunft:kaution:${b.id}`, kategorie: "unterkunft", bezeichnung: `Kaution einbehalten ${clean(u.name) || clean(v.partner) || "Unterkunft"}`,
        betrag: cent(b.betrag) / 100, datum: tag(b.datum), baustelle, zuordnung: baustelle ? "automatisch" : null,
        quelle: "unterkunft_kaution", quelleId: b.id, erstelltRolle: "verwaltung", eigen: false, abgeleitet: true };
    }));
}

/** Les contrats d'assurance dont la facture est déjà dans les Kfz-Kosten : liés par leur id, ou même véhicule, même montant, datée dans le contrat (ou jusqu'à
 *  60 jours avant). Le contrat se tait, la facture compte ; chaque facture n'en couvre qu'un. Aucun écran ne posait le lien : la prime comptait deux fois. */
export function versicherungSchonGebucht(fp = {}) {
  const kosten = (fp.kfzKosten || []).filter((k) => k && !k.geloescht), aus = new Set(kosten.flatMap((k) => [k.versicherungId, k.quelleId].filter(Boolean))), verbraucht = new Set();
  const vor = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - 60); return d.toISOString().slice(0, 10); };
  for (const v of fp.versicherungen || []) {
    if (!v || aus.has(v.id) || !v.fahrzeugId) continue;
    const summen = new Set([cent(v.beitrag), cent(v.beitrag) + cent(v.beitragBisJanuar)].filter((x) => x > 0)), von = tag(v.von), bis = tag(v.bis);
    const i = kosten.findIndex((k, n) => { const d = tag(k.datum); return !verbraucht.has(n) && k.art === "versicherung" && k.fahrzeugId === v.fahrzeugId && summen.has(cent(k.betrag)) && !!d && !!(von || bis) && (!von || d >= vor(von)) && (!bis || d <= bis); });
    if (i >= 0) { verbraucht.add(i); aus.add(v.id); }
  }
  return aus;
}
