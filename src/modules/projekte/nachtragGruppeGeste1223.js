// G 16 (K11, 23.12.2026) : le geste « als einen Nachtrag erfassen ». La question dit la somme avant ; rien ne part sans elle. Porte existante : nachtragErfassen.
import { tt } from "../../i18n.js";
import { frage } from "../../lib/frage.js";
import { euro } from "../../lib/format.js";
import { zahlDe } from "./logic.js";
import { zahlWort } from "./feldWert.js";
import { projekteRepository } from "./repository.js";
import { nachtragAusGruppe } from "./nachtragGruppe1223.js";

export async function gruppeErfassen(g, { projekt, akteur, toast }) {
  const { ohnePreis, ...n } = nachtragAusGruppe(g);
  const preis = !ohnePreis ? "" : ohnePreis === g.anzahl ? tt("Kein Preis hinterlegt, der Betrag bleibt 0.") : `${tt("Ohne Preis")}: ${zahlWort(ohnePreis, "Schicht", "Schichten")}.`;
  const a = await frage({ titel: `${g.anzahl} ${tt("Schichten als einen Nachtrag erfassen?")}`, text: n.betreff,
    details: [`${zahlDe(n.menge)} h${n.betrag > 0 ? `, ${euro(n.betrag)}` : ""}.`, preis, tt("Wird er abgelehnt, erscheinen die Schichten hier wieder.")].filter(Boolean).join(" "),
    okLabel: tt("Als einen Nachtrag erfassen"), gefahr: false, eingabe: { label: tt("Begründung (kommt ins Dokument)"), pflicht: false } });
  if (!a || !a.ok) return;
  try { const r = await projekteRepository.nachtragErfassen({ projektId: projekt.id, ...n, begruendung: a.text || "" }, akteur); toast && toast(`${tt("Nachtrag erfasst ✓")} ${r.nr || ""}`.trim()); }
  catch (e) { toast && toast(e.message, "err"); }
}
