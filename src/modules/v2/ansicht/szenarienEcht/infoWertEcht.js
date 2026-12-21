// ============================================================
//  c3 · K-INFO-WERT-ECHT (19.12.2026) — « Welche Auskunft entscheidet? » sur la SEMAINE RÉELLE (concept 8.1 l.587, E1-303).
//  Clé concept:v2_info_wert_echt_1219, AUS par défaut ; effet seulement si concept:v2_szenarien_echt_1219 ET
//  concept:v2_echte_daten_1217 sont AN (v2SzenarienEchtAn).
//
//  « Jemand fällt aus » (szenarien-echt) laisse des Schichten sans repli. Pour elles, on pose un MANDAT sur la COPIE du plan
//  réel sans la personne (couvrir ces Schichten, tout le reste protégé, plan tenu en place) et le moteur ziel/infoWert.js dit
//  quelle confirmation en attente départage les variantes : « Diese Auskunft entscheidet / ändert die Variante / ohne Einfluss ».
//   · L'état du moteur est construit comme ziel/lesen/realZustand.js (mêmes règles : fonctions tenues au plan, un renfort
//     externe « à confirmer » par poste ouvert, repos RUHE_MINUTEN, juge R-B), mais depuis l'entrée DÉJÀ lue par
//     anschluss/echt.js `lauf` (w.l.a.eingabe) : aucune relecture, aucun fichier modifié hors de ce lot.
//   · PRIX : aucun prix de renfort n'est lu (DECISIONS D1) → « Preis nicht festgelegt », jamais un prix inventé.
//   · TEXTES : le moteur nomme une ressource par son rôle et ses Schichten admises — par leur IDENTIFIANT. Ici chaque
//     identifiant de Schicht est remplacé par « Baustelle · Mo 14.12.2026 » ; une question qui garderait encore un
//     identifiant (ressource ou Schicht) est remplacée en entier par « Eine offene Bestätigung » : 0 id à l'écran.
//   · Les questions « Aus dem Auftrag » (mandat.js) ne sont pas montrées : le mandat est posé par cet écran, pas par le
//     décideur ; ses questions (Kostengrenze, Störung…) ne disent rien de la semaine.
//  PUR : rien n'est écrit ni réservé ; l'état de l'app n'est jamais modifié (copies).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2SzenarienEchtAn } from "./schalter.js";
import { infoWert } from "../../ziel/infoWert.js";
import { slotsVon } from "../../ziel/suche.js";
import { rbPruefer } from "../../ziel/rbPruefer.js";
import { RUHE_MINUTEN } from "../../personal/lesen/quellen.js";
import { berlinTeile } from "../../kern/zeit.js";
import { mitJahr, funktionText } from "./modell.js";

export const V2_INFO_WERT_ECHT = "concept:v2_info_wert_echt_1219";
/** AN seulement si la clé est « an » ET szenarien-echt l'est (donc echte_daten aussi). */
export const v2InfoWertEchtAn = () => { try { return schalterAn(V2_INFO_WERT_ECHT) === true && v2SzenarienEchtAn(); } catch { return false; } };

export const OFFENE_BESTAETIGUNG = "Eine offene Bestätigung";
const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v)).trim();

function inWoche(seg, w) {
  const tag = seg && Number.isFinite(seg.von) ? berlinTeile(seg.von).tag : "";
  return !!tag && tag >= w.von && tag <= w.bis;
}

/** Les fonctions tenues au plan → format R-B `funktionen` (« offen » sur l'horizon), comme realZustand.js. */
function funktionenAusPlan(ressourcen, zuteilungen, horizont) {
  const je = new Map();
  for (const z of zuteilungen) { const s = je.get(z.ressourceId) || new Set(); s.add(txt(z.rolle)); je.set(z.ressourceId, s); }
  return ressourcen.map((r) => {
    if (r.eigenschaften && r.eigenschaften.funktionen) return r;
    const f = {};
    for (const c of je.get(r.id) || []) if (c) f[c] = { gueltig: [], offen: [{ ...horizont }], abgelaufen: [], gesperrt: [] };
    return { ...r, eigenschaften: { ...(r.eigenschaften || {}), funktionen: f } };
  });
}

/**
 * Le mandat et l'état du moteur pour « `schluessel` fällt aus » sur la semaine lue `w` (modell.js wocheLesen).
 * → { mandat, zustand, ziel: [engagementId] } ; `ziel` vide = aucune Schicht de la semaine ne perd de poste.
 */
export function ausfallAuftrag(w, schluessel) {
  if (!w || !w.gelesen || !w.l || !w.l.a || !w.l.a.eingabe || schluessel == null) return null;
  const e = w.l.a.eingabe;
  const woche = liste(e.bedarfe).filter((b) => b && b.segment && inWoche(b.segment, w) && liste(b.posten).some((p) => p.anzahl > 0));
  const engagements = woche.map((b) => ({ engagementId: b.engagementId, baustelle: b.baustelle, segment: b.segment, posten: b.posten, teilbar: b.teilbar === true, fest: true }));
  const ids = new Set(engagements.map((x) => x.engagementId));
  const alle = liste(e.zuteilungen).filter((z) => z && ids.has(z.engagementId));
  const verloren = new Set(alle.filter((z) => z.ressourceId === schluessel).map((z) => z.engagementId));
  const bestehend = alle.filter((z) => z.ressourceId !== schluessel);
  const festJe = new Map();
  for (const z of bestehend) { const l = festJe.get(z.engagementId) || []; l.push(z); festJe.set(z.engagementId, l); }
  const ziel = engagements.filter((x) => verloren.has(x.engagementId) && slotsVon(x, festJe.get(x.engagementId) || null).some((s) => !s.fest)).map((x) => x.engagementId);
  const zielSet = new Set(ziel);
  const horizont = engagements.length ? { von: Math.min(...engagements.map((x) => x.segment.von)) - 1440, bis: Math.max(...engagements.map((x) => x.segment.bis)) + 1440 } : { von: 0, bis: 1 };
  const personen = funktionenAusPlan(liste(e.ressourcen).filter((r) => r && r.typ === "person" && r.id !== schluessel), bestehend, horizont);
  const verstaerkung = [];
  for (const x of engagements.filter((y) => zielSet.has(y.engagementId))) {
    slotsVon(x, festJe.get(x.engagementId) || null).filter((s) => !s.fest && s.art === "person").forEach((s, k) => {
      verstaerkung.push({ typ: "person", id: `extern:${x.engagementId}:${s.funktion}:${k}`, verfuegbar: [{ ...x.segment }],
        eigenschaften: { funktionen: [s.funktion], zulaessig: [x.engagementId], hebel: "verstaerkung", bestaetigt: false, fiktiv: true,
          kosten: { betrag: null, quelle: "Preis nicht festgelegt" } } });
    });
  }
  const regeln = { ruheMinuten: RUHE_MINUTEN };
  const offenEng = engagements.filter((x) => zielSet.has(x.engagementId)).map((x) => {
    const n = new Map();
    for (const s of slotsVon(x, festJe.get(x.engagementId) || null)) if (!s.fest && s.art === "person") n.set(s.funktion, (n.get(s.funktion) || 0) + 1);
    return { ...x, posten: [...n].map(([funktion, anzahl]) => ({ funktion, anzahl, pflicht: true })) };
  });
  const gesucht = new Set(offenEng.flatMap((x) => x.posten.map((p) => p.funktion)));
  const kandidaten = personen.filter((r) => Object.keys((r.eigenschaften && r.eigenschaften.funktionen) || {}).some((f) => gesucht.has(f)));
  const quellen = { ...(e.quellen || {}) };
  let pruefer = null;
  try { pruefer = ziel.length ? rbPruefer({ engagements: offenEng, ressourcen: kandidaten, zuteilungen: bestehend, quellen, regeln }) : null; } catch { pruefer = null; }
  return {
    ziel,
    mandat: { id: "szenario-ausfall", ziel: { neue: ziel }, geschuetzt: engagements.map((x) => x.engagementId).filter((x) => !zielSet.has(x)),
      hebel: ["intern", "verstaerkung"], planFest: true, robustheit: [], empfaenger: { entscheider: "Geschäftsführung" } },
    zustand: { engagements, ressourcen: [...personen, ...verstaerkung], bestehend, quellen, regeln, pruefer },
  };
}

/**
 * « Welche Auskunft entscheidet? » pour « `schluessel` fällt aus » : → { gelesen, text, fragen: [{ wirkung, text }] } ;
 * gelesen:false (« nicht gelesen ») sans plan ; fragen vide si aucune Schicht ne reste sans poste.
 * @param o.rechnen  le moteur (banc : un moteur témoin) ; défaut ziel/infoWert.js
 */
export function auskunftBeiAusfall(w, schluessel, { rechnen = infoWert } = {}) {
  if (!w || !w.gelesen) return { gelesen: false, text: "Wochenplan: nicht gelesen", fragen: [], preis: "" };
  const a = ausfallAuftrag(w, schluessel);
  if (!a || !a.ziel.length) return { gelesen: true, text: "Keine Schicht bleibt offen: keine Auskunft nötig.", fragen: [], preis: "" };
  let r;
  try { r = rechnen(a.mandat, a.zustand); } catch { r = null; }
  if (!r || !r.gemessen) return { gelesen: true, text: "Für diese Auswahl kann die Simulation nicht rechnen. Nichts wird angenommen.", fragen: [], preis: "" };
  // identifiant de Schicht → « Baustelle · Mo 14.12.2026 » ; tout identifiant restant → la question entière est neutralisée
  const ersatz = a.zustand.engagements.map((x) => [String(x.engagementId), `${txt(x.baustelle) || "Baustelle ohne Namen"} · ${mitJahr(x.segment).split(",")[0]}`])
    .sort((p, q) => q[0].length - p[0].length);
  const verboten = [...new Set([...a.zustand.ressourcen.map((x) => String(x.id)), ...a.zustand.engagements.map((x) => String(x.engagementId))])].filter(Boolean);
  const rIds = [...new Set(a.zustand.ressourcen.map((x) => String(x.id)))].filter(Boolean);
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const hat = (t, id) => new RegExp(`(^|[^\\w])${esc(id)}($|[^\\w])`).test(t);   // l'id entier, pas un morceau de mot
  const codes = new Set(a.zustand.engagements.flatMap((x) => liste(x.posten).map((p) => txt(p.funktion))).filter(Boolean));
  const sauber = (s) => {
    let t = String(s || "");
    if (rIds.some((id) => hat(t, id))) return null;   // AVANT le remplacement : un id de ressource contient celui de sa Schicht
    for (const [id, label] of ersatz) t = t.split(id).join(label);
    // « (100) » → « (100 SI) » : une fonction se dit par son sigle (modell.js funktionText)
    t = t.replace(/\(([^()]*)\)/g, (m, inner) => { const teile = inner.split(",").map((x) => x.trim()); return teile.length && teile.every((x) => codes.has(x)) ? `(${teile.map(funktionText).join(", ")})` : m; });
    return verboten.some((id) => hat(t, id)) ? null : t;
  };
  const fragen = liste(r.fragen).filter((f) => f && f.art !== "auftrag").map((f) => {
    const frage = sauber(f.frage); const text = sauber(f.text);
    return frage && text ? { wirkung: f.wirkung, frage, text } : { wirkung: f.wirkung, frage: OFFENE_BESTAETIGUNG, text: `${OFFENE_BESTAETIGUNG}: ${WIRKUNG_WORT[f.wirkung] || ""}`.replace(/: $/, "") };
  });
  // deux postes identiques (même fonction, même Schicht) donnent la même question : une ligne, « 2 × »
  const zusammen = [];
  for (const f of fragen) { const da = zusammen.find((g) => g.frage === f.frage && g.text === f.text); if (da) da.anzahl += 1; else zusammen.push({ ...f, anzahl: 1 }); }
  fragen.length = 0; fragen.push(...zusammen);
  const n = fragen.filter((f) => f.wirkung === "entscheidet").length;
  const preis = a.zustand.ressourcen.some((x) => x.eigenschaften && x.eigenschaften.hebel === "verstaerkung") ? "Preis einer Verstärkung: Preis nicht festgelegt." : "";
  const vorne = r.sieger ? `„${r.sieger.titel}“` : "";
  return { gelesen: true, fragen, preis,
    text: !fragen.length ? `Keine offene Auskunft: ${vorne} hängt an keiner unbestätigten Annahme.`
      : n ? `${n === 1 ? "Eine Auskunft entscheidet" : `${n} Auskünfte entscheiden`}; heute vorne: ${vorne}.`
        : `Keine offene Auskunft ändert die Wahl; heute vorne: ${vorne}.` };
}
export const WIRKUNG_WORT = Object.freeze({ entscheidet: "Diese Auskunft entscheidet.", aendert: "Ändert die Variante.", ohne_einfluss: "Ohne Einfluss auf die Wahl." });
