// ============================================================
//  S6 · 01.10.2026 — LA CARTE « ERFAHRUNG », BRANCHÉE.
//
//  Ce composant relie la carte pure (`ErfahrungKarte.jsx`) à ses sources et à
//  sa porte, pour que chacun des trois hôtes n'ait qu'UNE ligne à écrire :
//
//    <ErfahrungAbschnitt bereich="ln" kontext={…} weeks={…} stammdaten={…} />
//
//  CE QU'IL LIT : `useErfahrungsQuellen` (une lecture par écran), puis
//  `erfahrungFuer` pour CETTE situation — pur.
//  CE QU'IL ÉCRIT : rien lui-même. « Lehre festhalten », « Schließen » et
//  « Wieder öffnen » passent par `lehrenRepository`, sous la garde du domaine
//  `erfahrung` ; la clôture et la réouverture demandent leur motif par la
//  boîte de la maison (`frage`), jamais par une fenêtre système.
//
//  LE DROIT D'ÉCRIRE se lit dans la matrice (`darfSchreiben("erfahrung", …)`)
//  pour MONTRER les gestes ; c'est la porte qui le JUGE. Hors session (pas de
//  profil), aucun geste n'est montré : un bouton que la porte refuserait au
//  premier clic ne se pose pas.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { darfSchreiben, schreibRechteAktuell, istProfil } from "../../../lib/roles.js";
import { erfahrungFuer } from "../../../lib/erfahrung/lesen.js";
import { lehrenRepository, LEHREN_BEREICH } from "../../../lib/erfahrung/repository.js";
import { useErfahrungsQuellen } from "../hooks.js";
import ErfahrungKarte from "./ErfahrungKarte.jsx";

export default function ErfahrungAbschnitt({
  bereich, kontext = null, weeks = null, stammdaten = null,
  kontakte = null, aktionen = null, titel = "Erfahrung", toast = null,
}) {
  const quellen = useErfahrungsQuellen({ mitLn: bereich === "ln" });
  const erfahrung = useMemo(
    () => erfahrungFuer({ quellen, bereich, kontext, weeks, stammdaten }),
    [quellen, bereich, kontext, weeks, stammdaten]);

  const a = verlaufAkteur();
  const drole = a && a.drole ? String(a.drole) : "";
  const darf = !!drole && istProfil(drole) && darfSchreiben(LEHREN_BEREICH, drole, schreibRechteAktuell());

  const melde = (r, ok) => {
    if (r && r.refus) { if (toast) toast(tt(r.refus.text), "err"); return r; }
    if (toast && ok) toast(tt(ok));
    return r;
  };
  const mitGrund = async (titelText, okLabel) => {
    const antwort = await frage({
      titel: tt(titelText), okLabel: tt(okLabel),
      eingabe: { label: tt("Grund"), pflicht: true, mehrzeilig: true },
    });
    return antwort && antwort.ok ? String(antwort.text || "").trim() : null;
  };

  const onSchreiben = async (payload) => {
    try { return melde(await lehrenRepository.lehreSchreiben(payload), "Lehre festgehalten"); }
    catch (e) { return { refus: { text: (e && e.message) || "Aktion fehlgeschlagen" } }; }
  };
  const onSchliessen = async (lehre) => {
    const grund = await mitGrund("Lehre schließen — sie erscheint nicht mehr in der Vorbereitung", "Schließen");
    if (grund == null) return null;
    try { return melde(await lehrenRepository.lehreSchliessen({ id: lehre.id, grund }), "Lehre geschlossen"); }
    catch (e) { if (toast) toast(tt((e && e.message) || "Aktion fehlgeschlagen"), "err"); return null; }
  };
  const onWiederoeffnen = async (lehre) => {
    const grund = await mitGrund("Lehre wieder öffnen — sie erscheint wieder in der Vorbereitung", "Wieder öffnen");
    if (grund == null) return null;
    try { return melde(await lehrenRepository.lehreWiederoeffnen({ id: lehre.id, grund }), "Lehre wieder geöffnet"); }
    catch (e) { if (toast) toast(tt((e && e.message) || "Aktion fehlgeschlagen"), "err"); return null; }
  };

  return (
    <ErfahrungKarte erfahrung={erfahrung} titel={titel} kontakte={kontakte} aktionen={aktionen}
      darfSchreiben={darf} onSchreiben={onSchreiben} onSchliessen={onSchliessen}
      onWiederoeffnen={onWiederoeffnen} />
  );
}
