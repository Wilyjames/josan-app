// ============================================================
//  04.09.2026, ronde 7 — LE BOUTON DE RETOUR DE LA VERWALTUNG.
//
//  RÈGLE POSÉE PAR WILFRID LE 04.09 : « toute décision tranchée reste
//  RÉVISABLE par un rôle habilité, avec un MOTIF obligatoire, une ligne de
//  Verlauf avant/après, la cloche au demandeur, et le verrou du mois clos qui
//  refuse. » Quatre portes de retour naissent le même jour dans ce module
//  (document archivé, Schulung en corbeille, livraison PSA, marque de report),
//  plus la corbeille des Kostenpositionen. Écrire CINQ FOIS le même
//  la meme question (frage de la maison, eingabe pflicht) puis le même try/catch/toast, c'est
//  cinq occasions de les écrire différemment — et la maison a déjà payé ce
//  prix (la même question posée à deux endroits finit par ne plus dire la même
//  chose). Un seul bouton, une seule question, un seul chemin d'erreur.
//
//  CE QU'IL GARANTIT, ET QUE LE BANC RELIT :
//   · sans le droit, il ne rend RIEN — pas un bouton grisé qui invite au clic
//     pour répondre « Keine Berechtigung » (l'écran ne ment pas sur ce qu'il
//     offre) ;
//   · le motif est demandé AVANT le geste, par la `frage()` de la maison —
//     la personne voit la règle avant de buter dessus, et la porte l'exige de
//     toute façon ;
//   · un refus de la porte (rôle, mois clos, pièce déjà revenue) revient
//     TEL QUEL dans le toast : le message de la porte est le message de
//     l'écran, jamais une paraphrase qui perdrait le nom du mois.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";

export default function RueckwegKnopf({
  darf = false,
  label = "↩ Wiederherstellen",
  titel,
  text = "",
  details = "",
  okLabel,
  eingabeLabel = "Grund (Pflicht)",
  gefahr = false,
  className = "btn-ghost sm",
  testId = "rueckweg", anker, datenId,
  onGrund,
  toast,
  erfolg = "Zurückgenommen — im Verlauf dokumentiert",
}) {
  const [busy, setBusy] = useState(false);
  if (!darf) return null;

  const klick = async () => {
    const a = await frage({
      titel: tt(titel || "Entscheidung zurücknehmen — Grund ist Pflicht"),
      text: text || undefined,
      details: details ? tt(details) : undefined,
      gefahr,
      eingabe: { label: tt(eingabeLabel), pflicht: true, mehrzeilig: true },
      okLabel: tt(okLabel || "Zurücknehmen"),
    });
    if (!a || !a.ok) return;
    setBusy(true);
    try {
      const nachher = await onGrund((a.text || "").trim()); // 23.10 (lot C ③) : ce que l'appelant REND est retenu. Il ne crie plus lui-meme son avertissement AVANT le mot de succes.
      toast && toast(tt(erfolg)); if (typeof nachher === "string" && nachher) toast && toast("⚠ " + tt(nachher), "warn"); // …il vient APRES, comme pour l'annulation : le geste A EU LIEU, seule la cloche est tombee. Les toasts s'empilent (App.jsx:1210), donc les deux se voient. // 23.10, CORRECTION DE MOI : `if (nachher)` seul etait un DEFAUT. Les NEUF autres portes derriere ce bouton rendent un OBJET truthy (`return neu`, `return { id, endgueltig: true }`…) : chacun des dix autres `onGrund=` de l'ecran se mettait a crier « ⚠ [object Object] ». Le contrat est donc etroit — UN LIBELLE, ou rien.
    } catch (e) {
      // Le message de la porte, mot pour mot : « Monat 2026-08 ist
      // abgeschlossen — erst den Monat wieder öffnen » nomme LE mois.
      toast && toast(tt((e && e.message) || "Zurücknehmen fehlgeschlagen"), "err");
    }
    setBusy(false);
  };

  return (
    <button type="button" className={className + " no-print"} disabled={busy}
      data-testid={testId} data-anker={anker} data-id={datenId} title={tt("Grund ist Pflicht")} onClick={klick}>
      {tt(label)}
    </button>
  );
}
