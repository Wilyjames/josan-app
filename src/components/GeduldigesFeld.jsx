// ============================================================
//  GeduldigesFeld — LE CHAMP QUI ATTEND LA FIN DU MOT.
//
//  Wortlaut 249 (29.09.2026, Proprietaire, capture du Wochenplan KW 40) : « quand
//  on veut ecrire un nom au spalte abgerechnet als ca met directement l
//  erreur.. au lieu d attendre que l on finisse d ecrirele nom et que ca
//  propose le dit nom sur sa liste deroulante.. » — cinq refus pour cinq
//  lettres de « Fabian » — puis « et il ya bcp derreur de ce genre dans le
//  planning et dans tout l app..ces erreurs doivent etre toutes corriger ».
//
//  CE QUE CE CHAMP TIENT, ET QUI N'EST PAS NÉGOCIABLE :
//
//   1. IL GARDE LE TEXTE. La valeur affichée pendant la frappe est locale.
//      C'est la règle du `StabilesFeld` (24.07, n°423, S01) : ni l'écho
//      différé du temps réel, ni un refus, ne retirent une lettre déjà tapée.
//
//   2. IL PROPOSE PENDANT LA FRAPPE. Les valeurs connues passent dans un
//      `<datalist>` filtré sur ce qui est tapé. C'est la moitié de la phrase
//      de Proprietaire, et c'est elle qui fait du champ autre chose qu'un piège :
//      le nom cherché arrive AVANT que la porte ait à dire non.
//
//   3. IL NE JUGE QU'UNE VALEUR COMPLÈTE. `pruefen` n'est jamais appelée
//      pendant la frappe. Elle l'est à trois instants, et à ceux-là seulement :
//      le choix dans la liste (la valeur tapée EST une proposition), la sortie
//      du champ, la touche Entrée. Un préfixe n'est pas une valeur : c'est un
//      mot en train de naître.
//
//   4. LE REFUS SE DIT UNE FOIS, AVEC SON MOTIF. Pas un toast par touche : une
//      ligne sous le champ et le même texte dans le `title`. Le motif vient de
//      la porte — jamais un « ungültig » nu. Un refus sans motif est un mur
//      (règle de la maison, 09.08).
//
//   5. LA PORTE NE S'AFFAIBLIT PAS. Ce champ DÉPLACE le moment du jugement ; il
//      ne le supprime pas. Un droit, un mois clos, un catalogue refusent
//      exactement ce qu'ils refusaient — mais une fois, à la fin du mot, et en
//      disant pourquoi. Tant que la porte refuse, `onCommit` n'est PAS appelée
//      et le magasin ne bouge pas.
//
//  CE QUE CE CHAMP NE FAIT PAS : il n'invente aucune valeur. `Escape` rend la
//  valeur du magasin ET le dit (r35 B3) ; un champ vide reste vide (jamais un
//  0 né d'un `+""`). Une valeur collée ou remplie d'un coup est jugée tout de suite.
//
//  LA DÉCISION N'EST PAS ÉCRITE ICI. Elle vit dans `lib/geduldigesFeld.js`,
//  en logique pure, parce que cette suite de bancs n'a pas de DOM : le banc
//  KETTE joue la MÊME fonction que l'écran, et non un faux champ écrit pour
//  lui plaire (15e faux vert, « un PASS qui commente le désastre »).
// ============================================================
import { useEffect, useId, useRef, useState } from "react";
import { tt } from "../i18n.js";
import { feldStart, feldSchritt, feldHaelt, vorschlaegeFiltern, istEinsetzen } from "../lib/geduldigesFeld.js";
import { schalterAn } from "../lib/schalterKarte.js"; import { useEntwurfSicherung } from "../hooks/useEntwurfSicherung.js";

export default function GeduldigesFeld({
  value,
  vorschlaege = [],
  pruefen,
  onCommit,
  onFocus,
  onBlur,
  onKeyDown,
  mehrzeilig = false,
  listId,
  refusAussen = "",
  ankerName = "",
  sichern = false,   // PERF 03.11 : envoi aussi au démontage, en arrière-plan et après une pause (hooks/useEntwurfSicherung.js)
  sperrGrund = "",   // HOTFIX TREFFPUNKT (03.12, M9) : pourquoi le champ est fermé par un DROIT (clé de tt()) — dit sous le champ, en clair
  pauseMs = 0, entwurf = null,   // LOT K 2 (11.11.2026) : une saisie REFUSÉE par le magasin (collision) que l'hôte rend au champ — le texte reste, la valeur relue du serveur devient `extern`, et la sortie du champ ou Entrée la renvoie
  ...rest
}) {
  const extern = value == null ? "" : String(value);
  const [zustand, setZustand] = useState(() => (entwurf == null ? feldStart(extern) : { ...feldStart(extern), text: String(entwurf) }));
  const hatFokus = useRef(false);
  const eigeneId = useId();
  useEntwurfSicherung({ aktiv: !!sichern, zustand, setZustand, pruefen, vorschlaege, onCommit, pauseMs });
  const liste = listId || (vorschlaege.length ? `gf-${eigeneId}` : undefined);

  // La valeur venue d'ailleurs n'entre que hors frappe (règle du 24.07).
  useEffect(() => {
    setZustand((z) => (z.extern === extern ? z : feldSchritt(z, { art: "aussen", wert: extern, hatFokus: feldHaelt(z, hatFokus.current, feldCursorAn()) || entwurf != null })));
  }, [extern, entwurf]);

  // Un pas de la mécanique, et ce qui en SORT : une écriture neuve part au
  // magasin, une seule fois. `onCommit` n'est jamais appelée pour un refus.
  // L'appel à `onCommit` est un EFFET : il ne vit pas dans la fonction de mise
  // à jour de React (rejouée deux fois en StrictMode — une écriture doublée,
  // et le magasin ne le dirait pas). Le pas se calcule ici, l'effet part ici,
  // et l'état neuf est posé ensuite.
  const schritt = (ereignis) => {
    const n = feldSchritt(zustand, ereignis, { pruefen, vorschlaege });
    const angenommen = n.schreibungen.length > zustand.schreibungen.length;
    if (angenommen) {
      const wert = n.schreibungen[n.schreibungen.length - 1];
      if (typeof onCommit === "function") onCommit(wert);
      // Les écritures ne s'empilent pas dans l'état d'un champ : elles sont
      // parties. Ce qui compte pour le banc est le compte, pas le stock.
      setZustand({ ...n, extern: wert, schreibungen: [], meldungen: [] });
    } else {
      setZustand({ ...n, meldungen: [] });
    }
    return angenommen;
  };

  const vorschlaegeJetzt = vorschlaegeFiltern(vorschlaege, zustand.text);
  // Le motif remonte en allemand, clé de `tt()` comme partout ailleurs : un
  // refus qui reste allemand ne se corrige pas — celui qui le lit ne sait pas
  // ce qu'on lui demande.
  const rohMotif = zustand.refus || (refusAussen ? String(refusAussen) : "");
  const motifSichtbar = rohMotif ? tt(rohMotif) : "";
  // HOTFIX TREFFPUNKT (03.12, propriétaire : « quand on écrit ça ne donne pas ») : un champ fermé par un droit
  // ne disait son motif que dans le `title` — invisible au téléphone : on tapait, rien ne venait, sans un mot.
  // `sperrGrund` n'est dit que si le champ est VRAIMENT fermé (readOnly ou disabled) ; ouvert, rien ne change.
  const sperrText = sperrGrund && (rest.readOnly || rest.disabled) ? tt(String(sperrGrund)) : "";

  const handlers = {
    value: zustand.text,
    list: liste,
    "aria-invalid": motifSichtbar ? "true" : undefined,
    // Un refus dit toujours pourquoi ; sans refus, le champ annonce QUAND il
    // jugera, pour que l'attente ne passe pas pour une panne.
    // WORTLAUT 473, LOT H2 (08.10.2026), mesuré au navigateur (recette kunden-r3) : un champ FERMÉ
    // annonçait « Wird geprüft, wenn das Feld verlassen wird » et écrasait le motif que l'hôte lui
    // passait (« pourquoi tu n'écris pas ») : un refus sans sa raison. Fermé, il garde le title de l'hôte.
    title: motifSichtbar || sperrText || (rest.disabled && rest.title ? rest.title : tt("Wird geprüft, wenn das Feld verlassen wird")),
    "data-anker": ankerName || undefined,
    onFocus: (e) => { hatFokus.current = true; if (onFocus) onFocus(e); },
    // r35 B3 : coller / autofill / valeur posée par programme = une valeur entière, jugée tout de suite.
    onChange: (e) => { const t = e.nativeEvent && e.nativeEvent.inputType; schritt({ art: istEinsetzen(t, hatFokus.current) ? "einsetzen" : "tippen", text: e.target.value }); },
    onKeyDown: (e) => {
      if (onKeyDown) onKeyDown(e);
      if (e.key === "Enter" && !mehrzeilig) { e.preventDefault(); schritt({ art: "enter" }); }
      if (e.key === "Escape") schritt({ art: "escape" });
    },
    onBlur: (e) => {
      hatFokus.current = false;
      const angenommen = schritt({ art: "verlassen" });
      // LE TÉMOIN NE PRÉCÈDE PAS LE FAIT. `onBlur` porte souvent la trace au
      // Verlauf (`spur(…)` du Lohn) : la faire partir sur une valeur que la
      // porte vient de REFUSER écrirait un changement qui n'a pas eu lieu.
      // C'est la leçon de n°233 (« aus → an » au journal, la règle immobile).
      if (onBlur && (angenommen || zustand.text === zustand.extern)) onBlur(e);
    },
  };

  return (
    <span className="gf">
      {mehrzeilig ? <textarea {...rest} {...handlers} /> : <input {...rest} {...handlers} />}
      {liste && vorschlaegeJetzt.length > 0 && !listId && (
        <datalist id={liste}>{vorschlaegeJetzt.map((v) => <option key={v} value={v} />)}</datalist>
      )}
      {motifSichtbar && <span className="gf-refus" role="alert">{motifSichtbar}</span>}
      {!motifSichtbar && sperrText && <span className="gf-hinweis gf-gesperrt" role="note" data-anker={ankerName ? `${ankerName}-gesperrt` : undefined} style={{ display: "block", marginTop: 4, fontSize: "var(--fs-xs)", opacity: 0.8 }}>🔒 {sperrText}</span>}
      {!motifSichtbar && zustand.hinweis && <span className="gf-hinweis" role="status" style={{ display: "block", marginTop: 4, fontSize: "var(--fs-xs)", opacity: 0.8 }}>{tt(zustand.hinweis)}</span>}
    </span>
  );
}
// K11 23.12.2026 · fix:feld_cursor_1223 (AUS par défaut) : le curseur posé n'est pas une frappe. Le champ gardait l'ancien texte, et le
// RENVOYAIT à la sortie par-dessus ce qu'un collègue venait d'écrire, sans un mot. Sous AN il suit le magasin tant que rien n'est tapé.
function feldCursorAn() { try { return schalterAn("fix:feld_cursor_1223") === true; } catch { return false; } }
