// PLANSPIEL-2 · E6 — monde de démonstration du quartier « Autopilot / Vernetzung » : le VRAI relevé pupitre.gen.json,
// des réglages et des ordres INVENTÉS (aucun nom, aucun montant). Partagé par les bancs et les captures.
import { pupitreGen as d1Pupitre } from "../../../katalogD1Schalter1222.js";
const GEN = d1Pupitre();   // fix:planspiel_katalog_d1_1222 (C2-ROUGES p14) : le Steuerpult que la ville lit — clé absente = celui de la prod, à l'octet
import { DOMAENEN } from "../../../pupitre.js";
import { lesenZentrale } from "../../../zentrale.js";

export const HEUTE = "2026-12-18";
export const KARTE = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:ereignis_1217": "an", "vernetzung:kette_1217": "an",
  "vernetzung:schutz_regler_1217": "an", ...Object.fromEntries(DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, d === "komm" ? "aus" : "an"])) };
const ids = (d) => Object.keys(GEN.ablaeufe).filter((id) => GEN.ablaeufe[id].d === d && !GEN.ablaeufe[id].p).sort();
export const PLAN = ids("plan").find((id) => !/abwesen/i.test(id));
export const ABW = ids("plan").find((id) => /abwesen/i.test(id));
export const GELD = ids("geld")[0];
export const LOHN = Object.keys(GEN.ablaeufe).filter((id) => GEN.ablaeufe[id].d === "lohn").sort()[0];
const schritt = (id) => (GEN.ablaeufe[id].s.find((s) => s[1]) || GEN.ablaeufe[id].s[0])[0];
/** « netz » entièrement arrêté (Stopp), « res » à moitié. */
export function ablaufStufen() {
  const st = {};
  for (const id of ids("netz")) st[id] = { stufe: 0, quelle: "eigen" };
  ids("res").slice(0, 2).forEach((id) => { st[id] = { stufe: 0, quelle: "eigen" }; });
  st[PLAN] = { stufe: 3, quelle: "eigen" };
  return { stufen: st, darf: true };
}
export const AUTOPILOT = { plan: 4, terrain: 2, geld: 2, verw: 3 };
export const SCHUTZ = { "V3.netz.paie": 0, "V3.netz.schutz": 2 };
const A = (n, ablauf, status, extra = {}) => ({ id: `00000000-0000-4000-8000-00000000000${n}`, schluessel: `k${n}`, geste: "plan.schichtErsetzen", ablauf,
  schritt: schritt(ablauf), stufe: 3, status, einspruch_bis: null, erstellt_am: "2026-12-18T07:15:00Z", entschieden_am: null, ausgefuehrt_am: null,
  rueckgaengig_am: null, entwurf: { name: "Anna Muster", betrag: 123.45 }, ergebnis: { text: "Anna Muster" }, grund: "Anna Muster krank", ...extra });
export const AUFTRAEGE = [
  A(1, PLAN, "ausgefuehrt", { ausgefuehrt_am: "2026-12-18T08:00:00Z" }),
  A(2, PLAN, "wartet_ja"),
  A(3, GELD, "einspruch_frist", { stufe: 4, einspruch_bis: "2026-12-19T07:15:00Z" }),
  A(4, PLAN, "abgelehnt", { entschieden_am: "2026-12-17T10:00:00Z", erstellt_am: "2026-12-17T09:00:00Z" }),
  A(5, PLAN, "fehler"),
  A(6, ABW, "ausgefuehrt"),
  A(7, LOHN, "vorschlag"),
  A(8, PLAN, "rueckgaengig", { rueckgaengig_am: "2026-12-18T09:00:00Z", ausgefuehrt_am: "2026-12-18T08:30:00Z" }),
];
export const quellen = (o = {}) => ({ pupitreGen: GEN, karte: KARTE, ablaufStufen: ablaufStufen(), autopilotStufen: AUTOPILOT, auftraege: AUFTRAEGE,
  netzVerlauf: { stufen: [] }, schutzRegler: SCHUTZ, ...o });
export const demoZentrale = (q = {}, o = {}) => lesenZentrale(quellen(q), { profil: "chefin", heute: HEUTE, ...o });
