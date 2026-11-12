// ============================================================
//  LE GARDE DE LA SESSION — il compte, il avertit, il déconnecte.
//
//  07.10.2026, le propriétaire : « il faut aussi que lorsque quelqu'un ouvre une
//  session et est inactif pendant 25 min, la session se déconnecte
//  automatiquement ».
//
//  CE QU'IL FAIT. Il écoute les gestes qui prouvent une présence (un clic, une
//  touche, un défilement, un doigt, le retour sur l'onglet), il regarde
//  l'heure toutes les cinq secondes, il AVERTIT pendant la dernière minute
//  avec un bouton pour rester, puis il appelle la porte de déconnexion que la
//  coque lui a donnée.
//
//  CE QU'IL NE FAIT PAS, ET C'EST VOULU.
//   · Il ne déconnecte jamais sans porte : sans `onAbmelden`, il ne fait rien,
//     au lieu de recharger la page de son propre chef.
//   · Il ne compte pas un mouvement de souris comme une présence : une souris
//     bouge quand on pousse le bureau.
//   · Il ne touche à aucune donnée. Ce qui attend d'être envoyé reste sur
//     l'appareil et appartient au compte, exactement comme après une
//     déconnexion à la main : la coque le dit déjà, et rien ici ne l'efface.
//
//  L'AVERTISSEMENT EST UNE BANDE, PAS UNE BOÎTE. Une boîte modale volerait le
//  clavier à quelqu'un qui écrit ; la bande se voit, se lit, et le moindre
//  geste la fait disparaître puisqu'il remet le compteur à zéro.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../i18n.js";
import {
  AKTIVITAET_EREIGNISSE, SITZUNG_FRIST_MS, SITZUNG_TAKT_MS, SITZUNG_WARNUNG_MS,
  fristMinuten, sitzungsLage,
} from "../lib/sitzungsablauf.js";
import { praesenzGeste } from "./sitzungsPraesenz.js";
import { abmeldeGrundSetzen } from "../lib/abmeldeGrund.js";   // E5 · G30 : le push reste au téléphone après une fermeture pour inactivité
import { STEMPEL_TAKT_MS, startNachStempel, stempelLesen, stempelLoeschen, stempelSchreiben } from "../lib/sitzungsStempel.js";   // G31 le propriétaire 09.11

//  G31 : le magasin et le compte, lus sans importer `storage.js` (le banc monte ce
//  composant sans DOM). `window.storage.kontoId()` est la source unique de l'identité.
const magazinStandard = () => { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch { return null; } };
const kontoStandard = () => { try { return (typeof window !== "undefined" && window.storage?.kontoId?.()) || null; } catch { return null; } };

export default function SitzungsWache({
  onAbmelden = null,
  aktiv = true,
  fristMs = SITZUNG_FRIST_MS,
  warnungMs = SITZUNG_WARNUNG_MS,
  //  Pour le banc : une horloge et un battement injectés.
  jetzt = null,
  taktMs = SITZUNG_TAKT_MS,
  //  G31 : le magasin du tampon et le compte, injectables pour le banc.
  speicher = undefined,
  kontoLesen = kontoStandard,
}) {
  //  L'HEURE NE SE LIT PAS PENDANT UN RENDU. Un rendu doit rendre la même
  //  chose deux fois de suite ; `Date.now()` ne le permet pas, et React le
  //  refuse à juste titre. Le premier geste est donc posé par l'effet, au
  //  montage, et `null` jusque-là veut dire « on ne sait pas encore » — donc
  //  aucune déconnexion (règle ① de `sitzungsablauf.js`).
  const letzte = useRef(null);
  const [lage, setLage] = useState({ lesbar: false, warnt: false, abgelaufen: false, restSekunden: null });
  const abgemeldet = useRef(false);

  //  07.10.2026, MESURÉ AU NAVIGATEUR — LA PORTE VIT DANS UNE RÉFÉRENCE, ET
  //  C'EST TOUT LE DÉFAUT QUE LE BANC NE POUVAIT PAS VOIR.
  //
  //  Premier jet : `onAbmelden` était dans les dépendances de l'effet. L'hôte
  //  la passe en flèche (`onAbmelden={() => onHome()}`), donc une fonction
  //  NEUVE à chaque rendu : l'effet se démontait et se remontait à chaque
  //  rendu, et le montage compte comme un geste. Le compteur repartait donc de
  //  zéro plusieurs fois par minute, et la session ne se fermait JAMAIS. Un
  //  garde qui ne garde rien, et vert partout : aucun banc ne monte la coque,
  //  et l'écran ne montrait rien — c'est précisément ce qu'il fallait voir.
  //
  //  La porte est donc tenue par une référence, mise à jour à part, et elle
  //  sort des dépendances : l'effet se monte UNE fois, et l'horloge court.
  const porte = useRef(onAbmelden);
  useEffect(() => { porte.current = onAbmelden; }, [onAbmelden]);

  useEffect(() => {
    if (!aktiv || typeof window === "undefined") return undefined;
    const jetztMs = () => (jetzt ? new Date(jetzt).getTime() : Date.now());
    //  G31 · LE TAMPON SUR L'APPAREIL. Le compte est lu au montage : sans compte,
    //  rien n'est gardé (ancien comportement, mémoire seule).
    const magazin = speicher === undefined ? magazinStandard() : speicher;
    const konto = typeof kontoLesen === "function" ? kontoLesen() : null;
    let geschrieben = null;
    const stempeln = (at) => {
      if (geschrieben !== null && at - geschrieben < STEMPEL_TAKT_MS) return;
      if (stempelSchreiben(magazin, konto, at)) geschrieben = at;
    };
    //  LA PORTE, EN UN SEUL ENDROIT : elle ne s'ouvre qu'une fois, et
    //  seulement si l'hôte en a posé une.
    const abmelden = () => {
      if (abgemeldet.current || typeof porte.current !== "function") return;
      abgemeldet.current = true;
      stempelLoeschen(magazin);   // G31 : la prochaine connexion repart de zéro
      abmeldeGrundSetzen("inaktiv");
      porte.current({ grund: "inaktiv", fristMinuten: fristMinuten(fristMs) });
    };
    //  BUGS-947 · S010-1 — UN RETOUR D'ONGLET NE RESSUSCITE PLUS UNE SESSION
    //  DÉJÀ EXPIRÉE. `focus` et `visibilitychange` comptent comme une
    //  présence, et `merken()` remettait le compteur à zéro sans rien
    //  demander. Or pendant qu'un onglet est GELÉ (téléphone, onglet mis en
    //  sommeil par le navigateur), aucun battement ne passe : personne ne
    //  constate l'expiration. Le `focus` du retour arrivait donc AVANT le
    //  premier battement et relançait pour un tour complet une session que
    //  le délai avait condamnée — un appareil de chantier posé toute la nuit
    //  et rouvert le matin retrouvait la session de la veille. Le geste est
    //  désormais LU avant d'être honoré. (`focus` reste un geste de
    //  présence : le retirer rendrait le délai faux dans l'autre sens.)
    const merken = () => {
      const jetztDa = jetztMs();
      const { tun, lage: gelesen } = praesenzGeste(letzte.current, jetztDa, { fristMs, warnungMs });
      if (tun === "abmelden") { setLage(gelesen); abmelden(); return; }
      letzte.current = jetztDa;
      stempeln(jetztDa);
    };
    //  Le montage compte comme un geste : quelqu'un vient d'ouvrir l'écran.
    //  `letzte.current` y vaut encore `null`, donc la lecture dit « on ne
    //  sait pas » et c'est bien le compteur qui part (règle ①).
    //  G31 · AVANT ce premier geste, le tampon gardé est lu : expiré, on ferme
    //  (même après un rechargement) ; vif, le compteur REPREND à lui.
    const start = startNachStempel(stempelLesen(magazin, konto), jetztMs(), { fristMs, warnungMs });
    if (start.tun === "abmelden") { setLage(start.lage); abmelden(); return undefined; }
    if (start.tun === "fortsetzen") letzte.current = start.letzte;
    else merken();
    for (const e of AKTIVITAET_EREIGNISSE) window.addEventListener(e, merken, { passive: true });

    const schlagen = () => {
      //  M1.ba-10 (11.11.2026) · T-09 (M2.audit-transverse) : DEUX ONGLETS DU MÊME COMPTE. Le tampon partagé
      //  n'était lu qu'au montage : B travaillait, A (sans geste) jugeait sa seule mémoire, se fermait à 25 min,
      //  effaçait le tampon et la sortie (signOut local) fermait B en plein travail. Le battement relit donc le
      //  tampon du compte et reprend un geste plus récent — jamais au-delà de « maintenant » (horloge d'un autre onglet).
      const jetztDa = jetztMs();
      const geteilt = stempelLesen(magazin, konto);
      if (typeof geteilt === "number" && (letzte.current === null || geteilt > letzte.current)) letzte.current = Math.min(geteilt, jetztDa);
      const l = sitzungsLage(letzte.current, jetztDa, { fristMs, warnungMs });
      setLage(l);
      //  LA DÉCONNEXION N'ARRIVE QU'UNE FOIS, et seulement si la porte existe.
      if (l.lesbar && l.abgelaufen) abmelden();
    };
    const uhr = window.setInterval(schlagen, Math.max(1000, Number(taktMs) || SITZUNG_TAKT_MS));
    return () => {
      window.clearInterval(uhr);
      for (const e of AKTIVITAET_EREIGNISSE) window.removeEventListener(e, merken);
      //  G31 : un démontage DANS l'app est une fin de session (déconnexion,
      //  changement de coque) ; un rechargement ne passe pas ici.
      stempelLoeschen(magazin);
    };
  }, [aktiv, fristMs, warnungMs, jetzt, taktMs, speicher, kontoLesen]);

  if (!aktiv || !lage.lesbar || !lage.warnt) return null;

  return (
    <div className="sw-band" role="status" data-anker="sitzung.warnung">
      <span className="sw-text">
        {tt("Du wirst gleich abgemeldet, weil nichts mehr passiert ist.")}
      </span>
      <span className="sw-rest">
        {lage.restSekunden} {tt("Sekunden")}
      </span>
      <button type="button" className="sw-bleiben" data-anker="sitzung.bleiben"
        onClick={() => { letzte.current = jetzt ? new Date(jetzt).getTime() : Date.now();
          stempelSchreiben(speicher === undefined ? magazinStandard() : speicher, kontoLesen?.(), letzte.current);
          setLage((a) => ({ ...a, warnt: false })); }}>
        {tt("Angemeldet bleiben")}
      </button>
    </div>
  );
}
