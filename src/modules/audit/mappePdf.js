// ============================================================
//  T35 · 12.11.2026 — LA MAPPE EN PDF.
//  « Ni impression ni PDF de la Mappe » (concept T35, AuditMappe.jsx:233).
//
//  Ce fichier est PUR : il range ce que l'écran a déjà calculé (les chaînes
//  de preuve, les lacunes, la somme du paquet) dans le modèle de document de
//  la maison (`lib/export/dokument.js`). Le dessin est celui de TOUS les PDF
//  de l'app (`lib/export/pdf.js`, jsPDF chargé à la demande) : aucune
//  dépendance neuve, aucun second gabarit.
//
//  Il ne lit rien et n'écrit rien : la Mappe exportée est exactement celle
//  que la personne a sous les yeux (même version, mêmes maillons, même
//  « nicht gemessen »). Un maillon non mesuré reste « nicht gemessen » —
//  jamais « fehlt », jamais vide.
//
//  INTERRUPTEUR `read_from["audit:mappe_pdf"] = "an"` : le bouton n'apparaît
//  qu'allumé. AUS (défaut) = l'écran d'aujourd'hui à l'identique.
// ============================================================
import { neuesDokument, kpiBlock, tabelleBlock, textBlock, abschnittBlock } from "../../lib/export/dokument.js";
import { MAILLON_STAND } from "../../lib/audit/auditMappe.js";

export const MAPPE_PDF_SCHALTER = "audit:mappe_pdf";

const STAND_WORT = {
  [MAILLON_STAND.DA]: "vorhanden",
  [MAILLON_STAND.FEHLT]: "fehlt",
  [MAILLON_STAND.UNGEMESSEN]: "nicht gemessen",
};
const HERKUNFT_WORT = { hand: "von Hand", gemessen: "gemessen" };
const txt = (v) => String(v == null ? "" : v).trim();
const tagDe = (iso) => { const s = txt(iso); return /^\d{4}-\d{2}-\d{2}/.test(s) ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : s; };
const dateiTeil = (s) => txt(s).replace(/[^A-Za-z0-9ÄÖÜäöüß_-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 60) || "Mappe";

/** Le document de la Mappe. `ketten` = les chaînes de l'écran (ketteFuer),
 *  `lueckenListe` = luecken(ketten), `pakete` = mappeFuerPaket(...). */
export function mappePdfDokument({ mappe, ketten = [], lueckenListe = [], pakete = null, stichtag = "" } = {}) {
  if (!mappe) throw new Error("Keine Audit-Mappe gewählt");
  const umfang = mappe.umfang || null;
  const zr = mappe.auswahl && mappe.auswahl.zeitraum;
  const meta = [
    ["Version", mappe.version],
    zr && (zr.von || zr.bis) ? ["Zeitraum", `${tagDe(zr.von) || "…"} – ${tagDe(zr.bis) || "…"}`] : null,
    stichtag ? ["Stichtag", tagDe(stichtag)] : null,
    umfang && umfang.graine ? ["Stichprobe", `${umfang.stichprobe}/${umfang.ausWievielen} · Startwert ${umfang.graine}`] : null,
    mappe.zurueckgezogen ? ["Zurückgezogen", txt(mappe.zurueckgezogen.grund)] : null,
  ];
  const bloecke = [];
  if (pakete && pakete.summe) {
    const s = pakete.summe;
    bloecke.push(kpiBlock([
      { label: "Baustellen", wert: String(s.baustellen) },
      { label: "vorhanden", wert: String(s.da) },
      { label: "fehlt", wert: String(s.fehlt) },
      { label: "nicht gemessen", wert: String(s.ungemessen) },
    ]));
  }
  bloecke.push(abschnittBlock({ titel: "Nachweiskette" }));
  if (!ketten.length) bloecke.push(textBlock("Noch kein Umfang festgelegt."));
  for (const k of ketten) {
    bloecke.push(tabelleBlock({
      titel: `${txt(k.aNummer)}${k.baustelle && k.baustelle !== k.aNummer ? " · " + txt(k.baustelle) : ""}`
        + ` — ${k.da} vorhanden · ${k.fehlt} fehlt · ${k.ungemessen} nicht gemessen`,
      kopf: ["Glied", "Stand", "Herkunft"],
      zeilen: (k.glieder || []).map((g) => [txt(g.wort), txt(g.kurz) || STAND_WORT[g.stand] || "nicht gemessen",
        HERKUNFT_WORT[g.herkunft] || ""]),
      ausrichtung: ["l", "l", "l"],
    }));
  }
  bloecke.push(abschnittBlock({ titel: "Lücken" }));
  bloecke.push(lueckenListe.length
    ? tabelleBlock({ kopf: ["A-Nummer", "Glied", "Stand"], ausrichtung: ["l", "l", "l"],
      zeilen: lueckenListe.map((l) => [txt(l.aNummer), txt(l.wort), STAND_WORT[l.stand] || "nicht gemessen"]) })
    : textBlock("Keine Lücken."));
  bloecke.push(textBlock("Das Nachweis-Paket entsteht im Datencenter. Die Mappe übergibt ihren Umfang und ihre Lücken, ohne einen Teil davon zu verschweigen.", "hinweis"));
  return neuesDokument({
    titel: `Audit-Mappe: ${txt(mappe.titel) || "ohne Titel"}`,
    untertitel: "Nachweiskette, Lücken und Übergabe an das Nachweis-Paket",
    meta, bloecke,
    dateiname: `Audit-Mappe_${dateiTeil(mappe.titel)}_v${mappe.version}.pdf`,
  });
}

/** Le geste du bouton : compose et télécharge (chaîne PDF de la maison). */
export async function mappePdfHerunterladen(args) {
  const { erzeugePremiumPdf } = await import("../../lib/export/pdf.js");
  return erzeugePremiumPdf(mappePdfDokument(args));
}
