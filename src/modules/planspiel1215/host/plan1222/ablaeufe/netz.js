// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — LES 10 CHAÎNES DE PROPAGATION ET LES LIENS DU NETZ (concept §2 plan B, §5). PUR.
//   startet   un signal (Meldung, Regel, Kalender, Ereignis) démarre un Ablauf ;
//   meldet    la FIN d'un Ablauf en annonce un autre ;
//   ergaenzt  un Ablauf complète une chaîne du code.
//  Les liens sont ceux de l'app : drahtVorschlaege.js (avec les décisions lues au serveur, `draehte`) et katalog.js. Aucun n'est ajouté ici.
// ============================================================
import { KATALOG_KETTEN, katalogAktuell, katalogGemeinsamAktuell, katalogVerknuepfungen } from "../../../../../lib/zwilling/katalog.js";
import { DRAHT_VORSCHLAEGE } from "../../../../../lib/zwilling/drahtVorschlaege.js";
import { SCHRITT_WORT } from "../../../../ketten/wortlaut.js";
import { ABLAUF_IDS, rattachement } from "./rattachement.js";
import { SCHUTZ_TEXT, endeText } from "./worte.js";

/** Les dix, dans l'ordre et avec les mots du concept §5. */
export const KETTEN_NAME = Object.freeze({
  abwesenheit: "Abwesenheit", baustellenende: "Baustellenende", neuer_auftrag: "Neuer Auftrag", aufnahme: "Aufnahme", audit_probe: "Audit-Probe",
  erneuerung_nachweis: "Erneuerung Nachweis", erneuerung_tuev: "TÜV", erneuerung_fuehrerschein: "Führerschein", erneuerung_material: "Material", ersatz_schichten: "Ersatz",
});
/** Le rôle d'une étape de chaîne → le profil qui la reçoit. */
const ROLLE_PROFIL = Object.freeze({ plan: "einsatzleiter", meldungen: "einsatzleiter", dateien: "verwaltung" });

/** → [{ code, name, modell, geteiltVon[], schritte: [{ nr, code, titel, profil, funktion, frist, ende, schutz, ort, modellNr }], profile[] }] */
export function kettenBauen() {
  const kat = katalogAktuell(), gem = katalogGemeinsamAktuell();
  return Object.keys(KETTEN_NAME).filter((c) => KATALOG_KETTEN[c]).map((code) => {
    const g = gem.find((x) => x.kette === code) || null;
    const zeile = g ? null : kat.find((z) => (z.kette || []).includes(code)) || null;
    const fakten = g ? g.schritte : zeile ? zeile.kettenSchritte.filter((s) => s.kette === code) : [];
    const schritte = KATALOG_KETTEN[code].schritte.map((s, i) => {
      const f = fakten.find((x) => x.ketteSchritt === s.code) || null, rolle = s.traeger || s.bereich || null, profil = ROLLE_PROFIL[rolle] || rolle;
      const ende = s.bedingungCode ? `bedingung:${code}.${s.bedingungCode}` : null;
      return Object.freeze({ nr: Number(s.nr) || i + 1, code: s.code, titel: SCHRITT_WORT[s.label] || SCHRITT_WORT[`kette.schritt.${s.code}`] || s.code, profil, funktion: f ? f.funktion : null, frist: f ? f.frist : null,
        ende: ende ? endeText(ende) : endeText(null), schutz: (f ? f.schutz : []).map((key) => ({ key, text: SCHUTZ_TEXT[key] || key })), ort: rattachement(null, profil) || (zeile ? rattachement(zeile.id) : null), modellNr: f ? f.zu : null });
    });
    return Object.freeze({ code, name: KETTEN_NAME[code], modell: zeile ? zeile.id : null, geteiltVon: g ? [...g.geteiltVon] : [], schritte: Object.freeze(schritte), profile: [...new Set(schritte.map((s) => s.profil).filter(Boolean))] });
  });
}

/** Les liens, en trois sortes → [{ id, art, von, vonAblauf, nach, text, wenn, stand }]. `draehte` : décisions lues (tagesbericht_draehte_lesen) ; `quelleText` : les mots de l'app pour une source. */
export function linksBauen({ draehte = null, quelleText = (v) => v } = {}) {
  const gueltig = new Set(ABLAUF_IDS), entscheid = new Map((Array.isArray(draehte) ? draehte : []).filter((d) => d && d.draht_id).map((d) => [d.draht_id, d.entscheidung]));
  const stand = (id) => (Array.isArray(draehte) ? entscheid.get(id) || "offen" : null);   // ja · offen · null = Entscheidung nicht gelesen
  const aus = [];
  for (const d of DRAHT_VORSCHLAEGE) {
    if (d.wirkung !== "startet" || !gueltig.has(d.nach)) continue;
    const ende = d.von.startsWith("ende:") ? d.von.slice(5) : null;
    if (d.von.startsWith("kette:")) continue;   // « Ergänzung zur Kette » : la troisième sorte, lue au catalogue
    if ((ende && !gueltig.has(ende)) || stand(d.id) === "nein") continue;   // abgelehnt : ce lien n’existe pas
    aus.push({ id: d.id, art: ende ? "meldet" : "startet", von: d.von, vonAblauf: ende || (d.von.startsWith("schritt:") ? d.von.slice(8).split("#")[0] : null), nach: d.nach, text: ende ? null : quelleText(d.von), wenn: d.wenn || null, stand: stand(d.id) });
  }
  for (const v of katalogVerknuepfungen()) if (gueltig.has(v.von)) aus.push({ id: `kette:${v.von}:${v.nach}`, art: "ergaenzt", von: v.von, vonAblauf: v.von, nach: v.nach, text: KETTEN_NAME[v.nach] || v.nach, wenn: null, stand: null });
  return aus;
}
/** Ce qui entre dans un Ablauf et ce qui en sort. */
export function linksJe(links, ablaufId) {
  return { startet: links.filter((l) => l.art === "startet" && l.nach === ablaufId), kommtVon: links.filter((l) => l.art === "meldet" && l.nach === ablaufId),
    meldet: links.filter((l) => l.art === "meldet" && l.vonAblauf === ablaufId), ergaenzt: links.filter((l) => l.art === "ergaenzt" && l.vonAblauf === ablaufId) };
}
