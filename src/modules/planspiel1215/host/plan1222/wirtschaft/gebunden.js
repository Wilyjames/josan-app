// ============================================================
//  PLANSPIEL · WIRTSCHAFT P2 (compte 4, C4-PLAN-WIRTSCHAFT, 22.12.2026 ; AU-6.7 « coût engagé », AU-4.2k) — GEBUNDEN : ce qui est promis par
//  contrat et n'est pas encore dans les coûts. Clé planspiel:wirtschaft_1222. PUR.
//  AUCUN calcul neuf : les collecteurs de la Statistik (sammler.js#kostenAusUnterkunft, #kostenAusMietmaterial), menés jusqu'à la fin du
//  contrat au lieu d'aujourd'hui ; on ne garde que ce qui vient APRÈS ce que « Kosten & Erlöse » compte déjà (unterkunftHorizont).
//  Un contrat sans fin, une location sans jour de retour : NOMMÉS dans `offen`, jamais comptés 0.
//  Le Tankgeld accordé est déjà dans les coûts (kostenAusKraftstoff) : jamais ici, sinon il compterait deux fois.
// ============================================================
import { kostenAusMietmaterial, kostenAusUnterkunft, unterkunftHorizont } from "../../../../statistik/sammler.js";
import { vertragStatusAm } from "../../../../unterkunft/logic.js";
import { istArchiviert, mieteTag } from "../../../../material/miete.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const clean = (v) => String(v ?? "").trim();
const tag = (v) => (/^\d{4}-\d{2}-\d{2}/.test(clean(v)) ? clean(v).slice(0, 10) : null);
const ct = (n) => Math.round((+n || 0) * 100);
/** Ce que l'app n'enregistre nulle part : dit à l'écran, pour que la somme ne passe pas pour complète. */
export const NICHT_ERFASST = "Aufträge an Nachunternehmer und offene Bestellungen";

/** → { posten: [{ art, was, baustelle, betrag, bis }], offen: [{ art, was, baustelle, fehlt }], nichtGelesen: [mots] } */
export function gebundenLesen({ heute, unterkunft = null, zuordnungen = null, vertraege = null, zahlungen = null, material = null } = {}) {
  const posten = [], offen = [], nichtGelesen = [];
  if (unterkunft && zuordnungen && vertraege && zahlungen) {
    const Z = liste(zuordnungen.zuordnungen), V = liste(vertraege.vertraege), Zl = liste(zahlungen.zahlungen), jahr = String(heute).slice(0, 4);
    // « Kosten & Erlöse » va jusqu'à ce mois-là, dans l'année en cours seulement (aucune année à venir)
    const h = unterkunftHorizont({ heute: new Date(`${heute}T12:00:00`), zuordnungen: Z, zahlungen: Zl, unterkunft }), schon = h.slice(0, 4) > jahr ? `${jahr}-12` : h;
    for (const u of liste(unterkunft.unterkuenfte)) {
      if (!u || !u.id) continue;
      const laufend = V.filter((v) => v && v.unterkunftId === u.id && !["Storniert", "Beendet", "Abgelaufen"].includes(vertragStatusAm(v, heute))), name = clean(u.name) || "Unterkunft";
      const ohneEnde = laufend.filter((v) => !tag(v.bis)), mit = laufend.filter((v) => tag(v.bis));
      if (ohneEnde.length) { offen.push({ art: "unterkunft", was: name, baustelle: clean(u.baustelle) || null, fehlt: "Ende des Mietvertrags" }); continue; }
      if (!mit.length) continue;
      const bis = mit.map((v) => tag(v.bis)).sort().at(-1), je = new Map();
      for (const p of kostenAusUnterkunft({ unterkuenfte: [u] }, { bisMonat: bis.slice(0, 7), unterkunftZuordnungen: Z, unterkunftVertraege: mit, unterkunftZahlungen: [] }))
        if (clean(p.datum).slice(0, 7) > schon) { const k = `${p.leerstand ? "leer" : ""}|${clean(p.baustelle) || clean(p.heimatBaustelle)}`; je.set(k, (je.get(k) || 0) + ct(p.betrag)); }
      for (const [k, c] of je) if (c > 0) { const [leer, b] = k.split("|"); posten.push({ art: "unterkunft", was: `Miete ${name}${leer ? ", leere Betten" : ""}`, baustelle: b || null, betrag: c / 100, bis }); }
    }
  } else nichtGelesen.push("Unterkunft");
  if (material) for (const m of liste(material.miete)) {
    if (!m || !m.id || istArchiviert(m) || mieteTag(m.rueckgabeIst) || m.status === "zurueckgegeben") continue;
    const was = clean(m.bezeichnung) || "Mietmaterial", b = clean(m.baustelle) || null, bis = mieteTag(m.rueckgabeGeplant);
    if (!bis) { offen.push({ art: "material", was, baustelle: b, fehlt: "Rückgabetag" }); continue; }
    const s = (t) => kostenAusMietmaterial({ miete: [m] }, { heute: t }).reduce((x, p) => x + ct(p.betrag), 0), rest = bis > heute ? s(bis) - s(heute) : 0;
    if (rest > 0) posten.push({ art: "material", was: `Miete ${was}`, baustelle: b, betrag: rest / 100, bis });
  } else nichtGelesen.push("Material");
  return { posten, offen, nichtGelesen };
}
