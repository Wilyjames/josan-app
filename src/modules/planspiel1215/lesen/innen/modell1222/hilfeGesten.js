// ============================================================
//  C2-PS-INNEN-W3 · 22.12.2026 — AUCUN OBJET ARRÊTÉ SANS GESTE (clé planspiel:innen_modell_1222). PUR.
//   · fensterDazu : un objet arrêté dont le domaine ne dit aucun geste reçoit l'écran de son bâtiment ; sans le droit de l'ouvrir, le nom de
//                   celui qui le tient. Un geste déjà là reste seul : rien n'est remplacé.
//   · handObjekt  : ce même objet pour la main unique (host/plan1222/hand, C2-UEBERNEHMEN) : ses gestes sur place, « Aufgabe zuweisen » compris.
//                   Seulement les types dont l'identifiant est celui de l'app ; tout le reste = « pruefung » (une tâche, rien d'autre).
// ============================================================
import { linkAdresse } from "../../../../../lib/navigation/adresse.js";

const S = (view, name, wer) => Object.freeze({ view, name, wer });
/** L'écran où se règle ce qui est arrêté dans ce bâtiment. */
export const SCHIRM_VON = Object.freeze({
  antraege: S("antr", "Anträge", "Einsatzleitung"), finanzen: S("finanzen", "Finanzen", "Statistik und Rechnung"), kommunikation: S("showroom", "Nachrichten", "Empfänger"), verwaltung: S("dokumente", "Dokumente", "Verwaltung"),
  qm: S("abweichungen", "Abweichungen", "Qualitätsmanagement"), signale: S("lage", "Lage", "Zuständiges Profil"), wochenplan: S("plan", "Wochenplan", "Einsatzleitung"), baustelle: S("plan", "Wochenplan", "Einsatzleitung"), berichte: S("ln", "Leistungsnachweise", "LN-Management"),
  mitarbeiter: S("stamm", "Stammdaten", "Verwaltung"), sakra: S("plan", "Wochenplan", "Einsatzleitung"), projekte: S("projekte", "Projekte", "Projektleitung"), fuhrpark: S("fzliste", "Fahrzeugliste", "Fuhrpark"), kraftstoff: S("fuel", "Kraftstoff", "Kraftstoff"),
  fahrgemeinschaft: S("fahrgemeinschaft", "Fahrgemeinschaft", "Fahrgemeinschaft"), unterkunft: S("unterkunft", "Unterkunft", "Unterkunft"), material: S("material", "Material", "Materialwirtschaft"), zwilling: S("tagesberichte_team", "Abläufe", "Administrator"),
  "profil/einsatzleiter": S("plan", "Wochenplan", "Einsatzleitung"), "profil/statistiker": S("finanzen", "Finanzen", "Statistik und Rechnung"), "profil/projektmanager": S("projekte", "Projekte", "Projektleitung"), "profil/master": S("konto", "Konten", "Administrator"),
  "profil/chefin": S("lage", "Lage", "Geschäftsführung"), "profil/teamleiter": S("tagesberichte_team", "Abläufe", "Teamleitung"), "profil/lnb": S("ln", "Leistungsnachweise", "LN-Management"),
});
const schirmFuer = (domaene, ziel) => SCHIRM_VON[domaene === "profil" ? `profil/${ziel}` : domaene] || (domaene === "profil" ? SCHIRM_VON[ziel] : null) || null;

export function fensterDazu(M, { domaene, ziel = null } = {}, rechte = null) {
  const s = schirmFuer(domaene, ziel); if (!M || !Array.isArray(M.objekte) || !s) return M;
  let neu = false; const darf = Array.isArray(rechte) && rechte.includes(s.view);
  const objekte = M.objekte.map((o) => { if (o.zustand !== "blockiert" || (o.gesten || []).length) return o; neu = true;
    return { ...o, gesten: [darf ? { id: "fenster", name: `${s.name} öffnen`, ziel: linkAdresse(`/${s.view}`) } : { id: "fenster", name: `In „${s.name}“ klären`, ziel: null, wer: o.verantwortlich || s.wer }] }; });
  return neu ? { ...M, objekte } : M;
}

/** Une chose ouverte n'est jamais « Nichts zu tun » (C4-ABNAHME-3, M4d) : le geste n'est pas à ce profil, on dit à qui c'est. */
export function dranSagen(M) {
  if (!M || !Array.isArray(M.objekte)) return M;
  let neu = false;
  const objekte = M.objekte.map((o) => {
    if (!["blockiert", "offen"].includes(o.zustand) || !o.fuenf) return o;
    const g = String(o.fuenf.geste || ""), tat = (o.gesten || []).find((x) => x && x.ziel);
    if (g ? !/nichts zu tun/i.test(g) : !!tat) return o;
    neu = true; const wer = String(o.verantwortlich || "").trim();
    return { ...o, fuenf: { ...o.fuenf, geste: tat ? tat.name : `${wer ? `Dran ist: ${wer}. ` : ""}Dein Profil hat hier keinen Handgriff.` } };
  });
  return neu ? { ...M, objekte } : M;
}

/** « System » : les erreurs répétées de l'app (Diagnose, 14 jours) dans la pièce Umsetzung de la Werkstatt ; pas lues : rien d'inventé, la pièce reste telle quelle. */
export function systemDazu(M, fehler, rechte = null) {
  if (!M || !M.achse || !Number.isInteger(fehler) || !M.achse.stufen.some((s) => s.id === "umsetzung") || M.objekte.some((o) => o.id === "system:fehler")) return M;
  const zahl = `${fehler.toLocaleString("de-DE")} ${fehler === 1 ? "wiederholter Fehler" : "wiederholte Fehler"}`, grund = fehler ? `${zahl} in 14 Tagen` : "Keine wiederholten Fehler in 14 Tagen";
  const system = { id: "system:fehler", art: "pruefung", name: "System", stufe: "umsetzung", zustand: fehler ? "offen" : "ok", grund, kurz: grund, unter: "Läuft die App?", verantwortlich: fehler ? "Administrator" : null, frist: null, stunden: null, links: [], bedingungen: [], bild: {},
    fuenf: { geplant: "Die App läuft ohne wiederkehrende Fehler", getan: null, beweise: "Diagnose der letzten 14 Tage", fehlt: fehler ? "Klärung der Fehler" : "Nichts" },
    gesten: fehler && Array.isArray(rechte) && rechte.includes("diagnose") ? [{ id: "fenster", name: "Diagnose öffnen", ziel: linkAdresse("/diagnose") }] : [] };
  return { ...M, objekte: [system, ...M.objekte] };
}

const ZAHL = /^\d{1,3}$/;   // un numéro de rang, pas un identifiant
const DIREKT = Object.freeze({ fahrzeug: "fahrzeug", haus: "unterkunft", ueberbelegt: "unterkunft", mitarbeiter: "person", ohnebett: "person", projekt: "projekt", artikel: "material" });
/** L'objet de la main unique ; null = rien à faire (en ordre, sans lecture, une pièce). */
export function handObjekt(o) {
  if (!o || o.raum || !o.id || !["blockiert", "offen"].includes(o.zustand)) return null;
  const m = /^([a-z]+):([^:]+)$/.exec(o.id), name = String(o.titel || o.name || "").trim(), typ = m && !ZAHL.test(m[2]) ? DIREKT[m[1]] : null;
  return typ ? { typ, id: m[2], name: typ === "person" ? name.split(" · ")[0] : name } : { typ: "pruefung", id: o.id, name };
}
