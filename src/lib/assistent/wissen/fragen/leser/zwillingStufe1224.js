// JOSAN · Die Stufen des Zwillings (Z0, 24.12.2026 ; COORD : « un niveau ne change jamais par une phrase ; Wily ouvre l'écran des niveaux à la bonne ligne »). PUR.
//  Wily sagt, was gilt und was zuletzt umgestellt wurde, und führt zur Zeile. Er stellt nichts um, auch nicht nach einem « Ja ».
import { satz, liste, txt, zeitpunkt } from "../werkzeug.js";
const ANSICHT = "zwilling_regler", NIE = "Eine Stufe ändere ich nie auf einen Satz hin. Das machst du dort selbst.";
/** Die Bereiche, wie man sie nennt ; der längste Name zuerst, damit « Leistungsnachweise » nicht « Nachweise » der Verwaltung wird. */
const WORT = [["ln", /leistungsnachweis|\blns?\b/], ["verw", /verwaltung|personal/], ["terrain", /mitarbeiter|baustelle/], ["res", /ressource|fuhrpark|material|unterkunft/], ["komm", /kommunikation|nachricht/], ["projekte", /projekt/], ["netz", /abl[aä]uf/], ["notation", /bewertung/], ["lohn", /lohn/], ["geld", /geld|rechnung|finanz/], ["plan", /planung|\bplan\b|disposition/]];
export const bereichIn = (text) => { const t = txt(text).toLowerCase(), w = WORT.find(([, re]) => re.test(t)); return w ? w[0] : null; };
const zu = (anker) => ({ view: ANSICHT, anker });

export const ZWILLING_STUFE = {
  "sys-f9": {
    titel: "Stufen des Zwillings", quelle: "Zwilling-Steuerung (Stufen und letzte Umstellungen)", braucht: ["zwillingStufen"], darf: (d) => d === "chefin" || d === "master", ansichtFrei: ["chefin", "master"],
    leser(x) {
      const q = x.q.zwillingStufen, id = bereichIn(x.f.text), b = id ? liste(q.bereiche).find((y) => y.id === id) : null, V = Array.isArray(q.verlauf) ? q.verlauf : null;
      const wort = (v) => `${txt(v.name)}: jetzt „${txt(v.nach)}“, vorher „${txt(v.von)}“, ${[zeitpunkt(v.am), txt(v.wer)].filter(Boolean).join(", ")}`;
      if (/zurueck/.test(x.f.text)) {
        if (!V) return satz("Was zuletzt umgestellt wurde, ist gerade nicht gelesen.", [], { ziel: zu("zst.zuletzt"), grenze: NIE });
        const i = V.findIndex((v) => !v.stopp && (!id || liste(v.fuer).includes(id))), v = V[i];   // « letzte Stufe » : ein Stopp ist keine Stufe
        if (!v) return satz(b ? `Bei „${b.name}“ wurde noch keine Stufe umgestellt.` : "Es wurde noch keine Stufe umgestellt.", [], { ziel: zu(b ? `zst.bereich.${b.id}` : "zst.zuletzt") });
        const weg = !q.darf ? "Mit deinem Profil kannst du die Stufe dort ansehen, nicht ändern." : v.zurueck ? "„Rückgängig“ steht dort an dieser Zeile. Drücken musst du es selbst." : txt(v.warum) || "Für diese Umstellung gibt es kein „Rückgängig“ mehr.";
        return satz(`Zuletzt umgestellt: ${txt(v.name)}.`, [{ text: wort(v) }, { text: weg }], { ziel: zu(i < 4 || !b ? "zst.zuletzt" : `zst.bereich.${b.id}`), grenze: NIE });
      }
      if (id && !b) return satz("Diesen Bereich gibt es in deiner Zwilling-Steuerung nicht.", [], { ziel: { view: ANSICHT } });
      const steht = (y) => `${txt(y.name)}: ${txt(y.stufe) ? `„${txt(y.stufe)}“` : txt(y.satz)}`, grenze = q.darf ? NIE : "Mit deinem Profil kannst du die Stufen dort ansehen, nicht ändern.";
      if (b) return satz(txt(b.stufe) ? `${txt(b.name)}: „${txt(b.stufe)}“.` : `${steht(b)}.`, txt(b.stufe) ? [{ text: `${txt(b.satz)}` }] : [], { ziel: zu(`zst.bereich.${b.id}`), grenze });
      return satz("Diese Stufen gelten jetzt.", liste(q.bereiche).map((y) => ({ text: steht(y), ziel: zu(`zst.bereich.${y.id}`) })), { ziel: { view: ANSICHT }, max: 12, grenze });
    },
  },
};
