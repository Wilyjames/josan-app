// S2 24.12.2026 — « Weise Eva Probe eine Aufgabe zu: … » : une personne au lieu d'une Abteilung.
// Un collègue du bureau reçoit la tâche en son nom (Abteilung + personne, la même forme que « Zuweisen » du Team-Chat, todo/teamAufgabe.js).
// Un Mitarbeiter de chantier n'a pas de liste de tâches : Wily le dit et propose le message, avec le même texte. Rien n'est écrit ici.
import { txt, maVon } from "../handelnBueroHilfe.js";
import { personenImSatz } from "../handelnEmpfaenger.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { antwortBauen } from "./rechnen.js";

/** Les collègues du bureau : nom, profil, compte. `null` : pas lu. */
export async function kollegen() {
  const [{ sGet }, { leseFehlerFuer }] = await Promise.all([import("../../../lib/storage.js"), import("../../../lib/leseFehler.js")]);
  const p = await sGet("state:dispoprofiles", {}); if (leseFehlerFuer(["state:dispoprofiles"])) return null;
  return Object.values(p || {}).filter((x) => x && txt(x.name) && DROLE_LABEL[txt(x.drole)]).map((x) => ({ name: txt(x.name), drole: txt(x.drole), kontoId: txt(x.id || x.kontoId) || null }));
}

/** `{ rolle, person }`, `{ halt | weiter }`, ou `null` : la phrase ne nomme personne. */
export async function aufgabeAnPerson(kopf, rest, o) {
  const l = await (o.lesen.kollegen || kollegen)(), da = l ? personenImSatz(kopf, l.map((x, i) => ({ id: String(i), name: x.name }))) : { personen: [], mehrdeutig: [] };
  if (da.mehrdeutig.length || da.personen.length > 1) return { halt: "Mehrere Kollegen passen. Nenn bitte Vor- und Nachnamen, und nur eine Person." };
  if (da.personen.length === 1) { const k = l[Number(da.personen[0].maId)]; return { rolle: k.drole, person: { name: k.name, kontoId: k.kontoId } }; }
  const ma = personenImSatz(kopf, maVon(o.welt)); if (ma.personen.length !== 1 || ma.mehrdeutig.length) return null;
  if (!l) return { halt: "Die Kollegen im Büro sind gerade nicht gelesen. Es wird nichts zugewiesen." };
  const name = ma.personen[0].name; if (!rest) return { halt: `Was soll ${name} tun? Schreib es nach einem Doppelpunkt.` };
  return { halt: `${name} hat keine Aufgabenliste in der App.`, weiter: antwortBauen(`${name} hat keine Aufgabenliste in der App`, { mehr: ["Ich kann es als Nachricht schicken. Soll ich?"], chips: [{ text: "Als Nachricht schicken", frage: `Schick ${name} eine Nachricht: ${rest.replace(/[\s.!]+$/u, "")}` }] }) };
}
