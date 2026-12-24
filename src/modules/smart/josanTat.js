// S5, 24.12.2026 — was Josan zu einer Sache tun kann, und die Nummern der Personen dafür (components/JosanTat.jsx zeigt es). Nichts wird hier gesendet.
import { istProfil } from "../../lib/roles.js";
import { frageVon } from "../zwillingNeu/kern/fragen1224.js";

const s = (x) => String(x ?? "").trim();
const klein = (x) => s(x).replace(/\s+/g, " ").toLowerCase();
export const leuteLesen = async () => (await (await import("../planspiel1215/host/innen.js")).innenStammdatenLesen()).mitarbeiter;

/** Die Nummer jeder Person, wie sie in den Stammdaten steht : nach der Nummer, sonst nach dem ganzen Namen, wenn er nur einmal vorkommt. Nicht gefunden : maId leer, die Karte nennt sie. Nicht gelesen : Fehler, nichts geht hinaus. */
export async function mitNummer(personen, lesen = leuteLesen) {
  const leute = await lesen(); if (!Array.isArray(leute)) throw new Error("Stammdaten nicht gelesen");
  return personen.map((p) => { const nach = p.id ? leute.filter((l) => klein(l.id) === klein(p.id)) : [], da = nach.length ? nach : leute.filter((l) => klein(l.name) === klein(p.name)); return { ...p, maId: da.length === 1 ? s(da[0].id) : "" }; });
}

/** Was Josan hier tun kann : { art: "bitte", frage } | { art: "relais", an, frage, fakten } | null. PUR. */
export function tatVon(e, profil) {
  if (!e || !istProfil(profil) || profil === "mitarbeiter") return null;
  const dran = s(e.bei) || s(e.dran), fremd = e.meins === false || !!e.entscheidet || (!!dran && dran !== profil);
  if (!fremd) { const frage = frageVon(e); return frage ? { art: "bitte", frage } : null; }
  if (!dran || dran === profil || dran === "mitarbeiter" || !istProfil(dran)) return null;
  return { art: "relais", an: dran, frage: [`${s(e.was)}.`, "Kannst du das bitte erledigen?"].join(" "), fakten: [s(e.wo), s(e.wann), e.bis ? `Bis: ${s(e.bis)}` : "", s(e.folge)].filter(Boolean) };
}

