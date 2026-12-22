// ============================================================
//  PLAN 1222 · HAND — I.15c : LE CONTRAT D'UN PROJET (Art des Auftrags, Vertragspriorität) ET LE STAND D'UN LOS (L0–L7).
//  Mêmes portes que l'écran Projekte (projekte/vertragsdaten.js) et que l'écran Pilot (v2/ansicht/pilot/losStand1222.jsx) ;
//  la base garde le droit et la clé planspiel:konzept_auftrag_daten_1222. Rien de saisi = « nicht hinterlegt ».
// ============================================================
import { ART } from "../_vertrag.js";
import { txt, HandNein } from "../form.js";

const FELD = Object.freeze({ art: "Art des Auftrags", prioritaet: "Vertragspriorität" });
const wertAus = (w) => (txt(w.wert) === "" ? null : w.feld === "prioritaet" ? Number(w.wert) : txt(w.wert));
const gut = (r) => { if (!r || !r.ok) throw new HandNein((r && r.text) || "Nicht gespeichert."); };
const alsStand = (l) => ({ art: l.art || null, prioritaet: l.prioritaet ? Number(l.prioritaet) : null });

export const projektAuftrag = { art: ART.auftrag, titel: "Vertrag des Projekts einstellen", bereich: null, neu: [["projekte"]],
  async lesen(w, p) {
    const v = await p.vertrag(), [r, l] = await Promise.all([v.lesen(w.projektId), (await p.projekte()).repo.liste()]);
    if (!r || !r.ok || !Array.isArray(l)) return null;
    const x = l.find((y) => String(y.id) === String(w.projektId));
    return { projekt: x ? txt(x.titel || x.name || x.nr) || "Projekt" : "", art: r.wert.art || "", prioritaet: r.wert.prioritaet || "", an: v.an(), darf: v.darf(p.wer().drole) };
  },
  pruefen(w, l) {
    if (!l.an) return "Diese Angabe ist in der App noch nicht eingeschaltet.";
    if (!l.darf) return { ohneRecht: "Art und Priorität stellen Geschäftsführung, Administrator und Projektmanager ein." };
    if (!l.projekt) return "Dieses Projekt gibt es nicht mehr.";
    if (!FELD[w.feld]) return "Diese Angabe kennt die App nicht.";
    return txt(l[w.feld]) === txt(w.wert) ? "Das ist schon so eingestellt." : "";
  },
  satz(w, l, p) {
    const n = p.vertragWort, vor = l ? n(w.feld, l[w.feld]) : "nicht gelesen";
    return `${FELD[w.feld] || "Vertrag"} im Projekt ${(l && l.projekt) || "nicht gelesen"}: ${vor} → ${n(w.feld, wertAus(w))}.`;
  },
  betroffen: (w, l) => [l && l.projekt],
  zurueck: { moeglich: true, satz: "Rückgängig möglich: der vorherige Eintrag kommt zurück." },
  async tun(w, l, p) { gut(await (await p.vertrag()).schreiben(w.projektId, alsStand(l), { [w.feld]: wertAus(w) })); return { merk: { alt: l[w.feld] || null } }; },
  async rueck(w, m, p) { const v = await p.vertrag(), r = await v.lesen(w.projektId); if (!r || !r.ok) throw new HandNein("Der Stand ist nicht gelesen."); gut(await v.schreiben(w.projektId, r.wert, { [w.feld]: m.alt })); },
  ziel: () => ({ view: "projekte" }), zielName: "Projekte & Nachträge" };

export const losStand = { art: ART.losStand, titel: "Stand eines Loses setzen", bereich: null, neu: [],
  async lesen(w, p) {
    const v = await p.lose(), k = await v.lesen(), z = k && k.get(w.los);
    return k ? { stand: z ? z.stand : "", nachweis: z && z.nachweis ? z.nachweis : "", name: v.name(w.los), an: v.an(), darf: v.darf(p.wer().drole) } : null;
  },
  pruefen: (w, l) => (!l.an ? "Diese Angabe ist in der App noch nicht eingeschaltet." : !l.darf ? { ohneRecht: "Den Stand der Lose setzt nur die Geschäftsführung." } : !l.name ? "Dieses Los gibt es nicht." : txt(l.stand) === txt(w.stand) ? "Das ist schon so eingestellt." : ""),
  satz: (w, l, p) => `Los ${w.los}${l && l.name ? ` (${l.name})` : ""}: ${l ? p.losWort(l.stand) : "nicht gelesen"} → ${p.losWort(w.stand)}.${l && l.nachweis && !txt(w.stand) ? " Der Nachweis wird mit entfernt." : ""}`,
  betroffen: (w) => [`Los ${w.los}`],
  zurueck: { moeglich: true, satz: "Rückgängig möglich: der vorherige Stand kommt zurück." },
  async tun(w, l, p) { const v = await p.lose(); await (txt(w.stand) ? v.setzen(w.los, w.stand, l.nachweis || null) : v.loeschen(w.los)); return { merk: { stand: l.stand, nachweis: l.nachweis } }; },
  async rueck(w, m, p) { const v = await p.lose(); await (m.stand ? v.setzen(w.los, m.stand, m.nachweis || null) : v.loeschen(w.los)); },
  ziel: () => ({ view: "mein_zwilling" }), zielName: "Zwilling-Steuerung" };
