// ============================================================
//  PLANSPIEL 1222 · MOTOR ⑤ — les 7 raccordements (konzept §8, ch. 7) : relié (trait plein) ou pas encore (pointillé), dit
//  clairement. PUR. Verdict = la clé lue dans la carte ET les briques du relevé du code :
//   · verbunden : la clé est « an » et aucune brique du raccordement ne reste seule ni à moitié ;
//   · teilweise : la clé est « an », il manque encore des briques (nommées) ;
//   · nicht     : la clé est aus. Carte ou relevé non lus → null (« nicht gelesen »), jamais « verbunden ».
// ============================================================
import { obj, arr, mehrzahl } from "./_form.js";
import { bausteine } from "./organe.js";

export const ANSCHLUESSE = Object.freeze([
  { nr: 1, name: "Ein Zustand", ziel: "Alle Bildschirme lesen dieselbe Liste auf dem Server.", schluessel: ["zwilling:ein_zustand_1213"], braucht: "Ohne ihn zeigt der Digitale Zwilling zwei Wahrheiten." },
  { nr: 2, name: "Alle Sinne schreiben hinein", ziel: "Jeder Befund eines Assistenten kommt in diese Liste, mit Profil, Frist und Stunden.", schluessel: ["zwilling:alle_sinne_1213"] },
  { nr: 3, name: "Eine Reihung", ziel: "Alle Vorschläge sind nach ihrer Wirkung auf die Stunden geordnet.", schluessel: ["zwilling:raccord_36_1213"] },
  { nr: 4, name: "Ein Simulator", ziel: "Plan, Unterkunft, Fahrten und Fristen rechnen auf derselben Kopie.", schluessel: ["zwilling:leitstand_voll_1213"], braucht: "Ohne ihn mischt „Und wenn?“ diese Themen nicht." },
  { nr: 5, name: "Eine Hand", ziel: "Alles, was ausführt, folgt derselben Stufe 1 bis 5.", schluessel: ["zwilling:alle_sinne_1213", "zwilling:autopilot_1214", "vernetzung:ausfuehrer_1217"], braucht: "Ohne ihn führt „Übernehmen“ nicht dieselben Aktionen aus wie die Simulation." },
  { nr: 6, name: "Ein Gedächtnis", ziel: "Was einmal gelernt wurde, lesen alle Assistenten.", schluessel: ["zwilling:raccord_36_1213"] },
  { nr: 7, name: "Eine Stimme", ziel: "Josan spricht überall für den Zwilling.", schluessel: ["zwilling:raccord_7_1213"] },
]);
export const URTEIL_WORT = Object.freeze({ verbunden: "verbunden", teilweise: "teilweise verbunden", nicht: "noch nicht verbunden" });

export function anschluesseModell({ elemente = null, karte = null } = {}) {
  const b = bausteine(elemente, karte), K = obj(karte) ? karte : null;
  const zeilen = ANSCHLUESSE.map((a) => {
    const mein = b ? b.filter((x) => x.anschluss === a.nr) : null;
    const an = K ? a.schluessel.every((k) => K[k] === "an") : null;
    const fehlt = mein ? mein.filter((x) => x.verbindung === "allein" || x.verbindung === "teilweise").map((x) => ({ id: x.id, name: x.name, verbindung: x.verbindung })).sort((x, y) => x.verbindung.localeCompare(y.verbindung)) : null;
    const urteil = an === false ? "nicht" : an == null || !mein ? null : fehlt.length ? "teilweise" : "verbunden";
    const da = mein ? mein.filter((x) => x.verbindung === "verbunden").length : null;
    return { nr: a.nr, name: a.name, ziel: a.ziel, braucht: a.braucht || null, planspielBraucht: !!a.braucht, urteil, strich: urteil === "verbunden" ? "voll" : "gepunktet", da, zahl: mein ? mein.length : null, fehlt,
      wort: urteil ? URTEIL_WORT[urteil] : "nicht gelesen",
      satz: urteil === "nicht" ? "Ausgeschaltet." : urteil == null ? "Nicht gelesen." : fehlt.length ? `${da} von ${mein.length} Bausteinen sind ganz verbunden. ${fehlt.length === 1 ? "Einer fehlt" : `${fehlt.length} fehlen`} noch ganz oder zum Teil.` : mein.length === 1 ? "Der Baustein ist verbunden." : `Alle ${mein.length} Bausteine sind verbunden.` };
  });
  const voll = zeilen.filter((z) => z.urteil === "verbunden").length, offen = zeilen.filter((z) => z.urteil === "teilweise" || z.urteil === "nicht").length;
  const nichtGelesen = [...(K ? [] : [{ id: "karte", text: "Schalter der App" }]), ...(arr(b) ? [] : [{ id: "bausteine", text: "Bausteine der Anschlüsse" }])];
  return { zeilen, voll, offen, nichtGelesen, satz: nichtGelesen.length ? "Anschlüsse: nicht gelesen." : voll ? `${mehrzahl(voll, "Anschluss", "Anschlüsse")} von 7 ganz verbunden.` : "Noch keiner der 7 Anschlüsse ist ganz verbunden." };
}
