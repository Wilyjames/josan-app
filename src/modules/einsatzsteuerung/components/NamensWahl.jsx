// ============================================================
//  W3 · NamensWahl — LE CHAMP QUI PROPOSE, ET QUI NE CRIE PLUS
//  (clause 241 ③ · rendu premium clause 228)
//
//  CE QU'IL REMPLACE, ET CE QU'IL GARDE.
//
//  Il remplace le couple « <StabilesFeld list="k2-manames"> + <datalist> +
//  nameEntgangen » (App.jsx l.7268, l.7269, l.8277, l.6411). Il GARDE, mot
//  pour mot, la loi de `StabilesFeld` (n°423, S01) : la valeur affichée
//  pendant la frappe est LOCALE, la valeur venue d'ailleurs n'est adoptée
//  que si le champ n'a pas le focus et que ce n'est pas notre propre écho
//  (`uebernehmen`, lib/feldEcho.js), et au blur la vérité redevient celle du
//  magasin. Un refus ne reste donc jamais affiché comme s'il avait été pris.
//
//  CE QU'IL NE FAIT PAS.
//   · Il ne juge aucun droit : `pruefe(wert, maId)` est appelée au moment de
//     la POSE et son motif est rendu tel quel. La porte reste
//     `darfEingeplantWerden`, le verrou du mois reste `monatSperrt`.
//   · Il n'écrit rien pendant la frappe : la cellule ne reçoit que des
//     valeurs RÉSOLUES. C'est ce qui rend inutile le retour sec de `setP`
//     sur un préfixe (App.jsx l.6341).
//   · Il ne calcule aucune pastille : Auslastung, Ruhe, Note et absence
//     arrivent en props (`chips`, `zeileChips`). Les recalculer ferait la
//     seconde autorité que la maison ferme partout ailleurs.
//
//  TOUTE LA CONDUITE EST DANS `wahlSchritt` (namenKern.js), pure : ce dépôt
//  n'a ni jsdom ni testing-library, et le banc joue les touches sur la
//  machine plutôt que de simuler un navigateur qu'il n'a pas.
//
//  Garde : src/modules/einsatzsteuerung/__tests__/w3-namenswahl-schirm.test.jsx
// ============================================================
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { uebernehmen } from "../../../lib/feldEcho.js";
import {
  WAHL_LEER, WIRKUNG, lageArt, listenLage, sichtbareVorschlaege, wahlSchritt, eintragDerZelle, refusNeuBewerten,
} from "../namenKern.js";

const LISTEN_HOEHE = 280;

// Les styles calculés des ancêtres, du plus proche au plus lointain. Lecture
// seule, et jamais au-delà du corps du document : c'est ce que `lageArt`
// juge (le piège n°301 / n°438 — un `transform` sur un ancêtre recadre un
// `position:fixed`). Hors navigateur, la liste est vide et `lageArt` rend
// « absolut », le défaut sûr.
function ahnenStile(el) {
  const raus = [];
  if (!el || typeof window === "undefined" || !window.getComputedStyle) return raus;
  let p = el.parentElement;
  while (p && p !== document.body && raus.length < 24) {
    const s = window.getComputedStyle(p);
    raus.push({
      transform: s.transform, filter: s.filter, perspective: s.perspective,
      backdropFilter: s.backdropFilter, webkitBackdropFilter: s.webkitBackdropFilter,
      contain: s.contain, willChange: s.willChange,
      overflow: s.overflow, overflowX: s.overflowX, overflowY: s.overflowY,
    });
    p = p.parentElement;
  }
  return raus;
}

export default function NamensWahl({
  wert = "",
  eintraege = [],
  onWahl = null,
  onLeeren = null,
  pruefe = null,
  tt = (x) => x,
  anker = "namenswahl",
  platzhalter = "",
  className = "",
  title = "",
  disabled = false,
  readOnly = false,
  max = 8,
  chips = null,
  zeileChips = null,
  allesZeigen = false,
  freieEingabe = false,
  onFokus = null,
  // 13.10.2026 · K16 (renfort conversion) — CE QUI DISTINGUE CETTE LISTE DES
  // AUTRES. L'ancre de ce composant est STABLE par construction (« k2-gemeldet »
  // sur chaque ligne du Wochenplan, et c'est juste : une ancre ne porte ni
  // indice ni valeur de donnée). Mais trente gestes du Drehbuch visaient UNE
  // cellule et ne pouvaient pas la nommer : la même prise sur chaque ligne,
  // chaque jour, chaque Kasten de la semaine. L'appelante passe donc ici les
  // attributs de donnée qui désignent SA cellule ; ils se posent à côté de
  // l'ancre, jamais dedans, et le joueur vise les deux ensemble.
  kennung = null,
  // AUD-D04-G2-001 (04.11.2026) : le contexte de la LIGNE qui décide de la porte (fonction, paire).
  // Quand il change, un refus en cours se rejuge (namenKern.js#refusNeuBewerten) au lieu de rester figé.
  kontext = "",
}) {
  const extern = wert == null ? "" : String(wert);
  const [z, setZ] = useState({ ...WAHL_LEER, text: extern });
  const [lage, setLage] = useState(null);
  const hatFokus = useRef(false);
  const letzteEmission = useRef(extern);
  const feldRef = useRef(null);
  const basis = useId().replace(/:/g, "");
  const listenId = `nw-l-${basis}`;

  // DEUX CONTEXTES, ET CE N'EST PAS UN ORNEMENT. La liste ne dépend pas de
  // la porte : un appelant qui passe `pruefe` en flèche anonyme (ce que fait
  // une cellule de tableau à chaque rendu) referait sinon le classement de
  // trois cents noms à chaque rendu du Kasten, pour rien. Le classement se
  // refait quand le TEXTE change, et alors seulement.
  const listenCtx = useMemo(() => ({ eintraege, max, allesZeigen }), [eintraege, max, allesZeigen]);
  const liste = useMemo(() => sichtbareVorschlaege(z, listenCtx), [z, listenCtx]);
  const ctx = useMemo(
    () => ({ ...listenCtx, pruefe, aktuell: extern, freieEingabe }),
    [listenCtx, pruefe, extern, freieEingabe],
  );

  // S01 · la loi de StabilesFeld, inchangée : l'écho différé de notre propre
  // écriture ne touche pas la frappe ; la modification d'un collègue arrive.
  useEffect(() => {
    if (!uebernehmen({ extern, letzteEmission: letzteEmission.current, hatFokus: hatFokus.current })) return;
    letzteEmission.current = extern;
    setZ((a) => ({ ...a, text: extern, refus: "", refusGrund: "" }));
  }, [extern]);

  // Où la liste se pose. Mesuré à l'ouverture et suivi au défilement : une
  // liste `fixed` posée une fois resterait en l'air quand le Kasten défile.
  const messen = useCallback(() => {
    const el = feldRef.current;
    if (!el || typeof window === "undefined" || !el.getBoundingClientRect) { setLage(null); return; }
    const r = el.getBoundingClientRect();
    const art = lageArt(ahnenStile(el));
    const l = listenLage({
      feld: { oben: r.top, unten: r.bottom, links: r.left, breite: r.width },
      fenster: { breite: window.innerWidth || 0, hoehe: window.innerHeight || 0 },
      hoehe: LISTEN_HOEHE,
    });
    // `listenLage` raisonne en pixels de FENÊTRE — c'est ce dont un
    // `position:fixed` a besoin, et c'est mesurable sans navigateur. Une
    // liste `absolute` se pose, elle, contre son ancre : on convertit ici,
    // au seul endroit qui connaît le rectangle.
    setLage({ ...l, art, relLinks: l.links - r.left });
  }, []);

  // La mesure se prend à l'OUVERTURE et se rejoue au défilement : une liste
  // posée une fois resterait en l'air quand le Kasten défile sous elle. Elle
  // s'efface, elle, dans le geste qui ferme (`anwenden`) et non dans un
  // effet : fermer est un geste, pas une synchronisation.
  useEffect(() => {
    if (!z.offen) return undefined;
    messen();
    if (typeof window === "undefined") return undefined;
    const auf = () => messen();
    window.addEventListener("scroll", auf, true);
    window.addEventListener("resize", auf);
    return () => { window.removeEventListener("scroll", auf, true); window.removeEventListener("resize", auf); };
  }, [z.offen, messen]);

  const abgelehnt = useRef(null);   // AUD-D04-G2-001 : le choix que la porte vient de refuser
  const kontextVorher = useRef(kontext);
  useEffect(() => {
    if (kontextVorher.current === kontext) return;
    kontextVorher.current = kontext;
    const { zustand, wirkung } = refusNeuBewerten(z, abgelehnt.current, ctx);
    if (wirkung.art === WIRKUNG.KEINE) return;
    setZ(zustand);
    if (wirkung.art === WIRKUNG.SETZEN) {
      abgelehnt.current = null;
      letzteEmission.current = wirkung.wert;
      if (onWahl) onWahl({ wert: wirkung.wert, name: wirkung.name, maId: wirkung.maId });
    }
  }, [kontext, z, ctx, onWahl]);

  const anwenden = useCallback((geste) => {
    // Revue M1 (11.11) : `gesehen` = ce que ce champ a adopté ou émis en dernier —
    // un texte resté égal à ce repère n'écrase pas la saisie d'un collègue (namenKern.js#abschliessen).
    const { zustand, wirkung } = wahlSchritt(z, geste, { ...ctx, gesehen: letzteEmission.current });
    setZ(zustand);
    abgelehnt.current = wirkung.art === WIRKUNG.VERWEIGERT ? { wert: wirkung.wert, maId: wirkung.maId } : (zustand.refus === WIRKUNG.VERWEIGERT ? abgelehnt.current : null);
    // Une mesure périmée ne survit pas à la fermeture : sans cela, la
    // réouverture peindrait la liste, le temps d'une trame, à la place
    // qu'elle occupait avant le défilement.
    if (!zustand.offen) setLage(null);
    if (wirkung.art === WIRKUNG.SETZEN) {
      letzteEmission.current = wirkung.wert;
      if (onWahl) onWahl({ wert: wirkung.wert, name: wirkung.name, maId: wirkung.maId });
    } else if (wirkung.art === WIRKUNG.LEEREN) {
      letzteEmission.current = "";
      if (onLeeren) onLeeren();
      else if (onWahl) onWahl({ wert: "", name: "", maId: "" });
    }
    return { zustand, wirkung };
  }, [z, ctx, onWahl, onLeeren]);

  const taste = (e) => {
    const k = e.key;
    if (k === "ArrowDown" || k === "ArrowUp" || k === "Escape") e.preventDefault();
    if (k === "Enter") e.preventDefault();
    if (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === "Escape" || k === "Tab") {
      anwenden({ art: "taste", taste: k });
    }
  };

  // Le motif du refus, composé des DEUX phrases que la maison porte déjà
  // dans les cinq langues (logic.js `UNBEKANNT_TEXT`, et le libellé du toast
  // de `nameEntgangen`). Aucune chaîne neuve n'entre par ce composant.
  const refusText = z.refus === WIRKUNG.UNBEKANNT
    ? `⛔ ${z.text} ${tt("kann nicht eingeplant werden")} — ${tt("Kein Mitarbeiter mit diesem Namen")}`
    : (z.refus === WIRKUNG.VERWEIGERT ? z.refusGrund : "");

  // Wortlaut 552 (21.10.2026) : le nom ENREGISTRÉ dans la cellule, planifié
  // dans une fonction qui ne lui est pas zugeordnet, se peint en violet. On
  // juge la valeur du magasin, pas la frappe : pendant qu'on écrit, le texte
  // n'est encore le nom de personne. Le motif se lit au survol, avec les
  // phrases que la liste emploie déjà.
  const gewaehlt = useMemo(() => eintragDerZelle(eintraege, extern), [eintraege, extern]);
  const fremd = !!gewaehlt && gewaehlt.passt === false && z.text === extern;
  const fremdTitel = fremd && gewaehlt.hinweis
    ? `${tt(gewaehlt.hinweis)}${gewaehlt.hinweisFunktion ? ` · ${gewaehlt.hinweisFunktion}` : ""}` : "";

  // LA LISTE EXISTE DÈS QU'ELLE EST OUVERTE, ET NE SE PEINT QU'UNE FOIS
  // MESURÉE (classe `gemessen`). Sa pose d'attente est celle de son ancre
  // — `left:0`, `width:100%` — donc elle ne déborde jamais de la page, même
  // le temps de la trame qui précède la mesure. C'est la clause 228 point 5
  // du téléphone, et c'est la mise en page qui la tient, pas la peinture.
  const offen = z.offen && liste.length > 0;
  const stil = lage
    ? (lage.art === "fest"
      ? { position: "fixed", ...(lage.richtung === "oben" && lage.abUnten != null ? { bottom: `${Math.round(lage.abUnten)}px` } : { top: `${Math.round(lage.oben)}px` }), left: `${Math.round(lage.links)}px`,
        width: `${Math.round(lage.breite)}px`, maxHeight: `${Math.round(lage.maxHoehe)}px` }
      : { left: `${Math.round(lage.relLinks)}px`, width: `${Math.round(lage.breite)}px`,
        maxHeight: `${Math.round(lage.maxHoehe)}px` })
    : undefined;

  return (
    <span className={`nwahl${offen ? " offen" : ""}${refusText ? " abgelehnt" : ""}`}
      data-anker={anker} {...(kennung || {})}
      data-fremd={fremd ? (gewaehlt.hinweisGrund || "andere_funktion") : undefined}>
      <span className="nwahl-feld">
        <input
          ref={feldRef}
          className={`nwahl-in ${className}${fremd ? " nwahl-in-fremd" : ""}`.trim()}
          data-anker={`${anker}-feld`}
          type="text"
          role="combobox"
          aria-expanded={offen}
          aria-controls={listenId}
          aria-autocomplete="list"
          aria-activedescendant={offen && z.markiert >= 0 ? `${listenId}-${z.markiert}` : undefined}
          aria-invalid={refusText ? true : undefined}
          aria-label={platzhalter || title || undefined}
          autoComplete="off"
          spellCheck={false}
          value={z.text}
          placeholder={platzhalter}
          title={refusText || [fremdTitel, title].filter(Boolean).join(" · ")}
          disabled={disabled}
          readOnly={readOnly}
          onFocus={(e) => { hatFokus.current = true; anwenden({ art: "oeffnen" }); if (onFokus) onFokus(e); }}
          onChange={(e) => anwenden({ art: "tippen", text: e.target.value })}
          onKeyDown={taste}
          onBlur={() => {
            hatFokus.current = false;
            const { zustand, wirkung } = anwenden({ art: "blur" });
            // S01 : le focus parti, la vérité est celle du magasin — MAIS pas
            // quand le champ garde volontairement son texte. Trois cas le
            // gardent, et chacun le DIT : la question ouverte (plusieurs
            // candidats, la liste reste ouverte), le refus de la porte
            // (`refus`), et l'inconnu (`refus`). Les remettre à la valeur
            // enregistrée effacerait sous les doigts ce qu'on venait d'écrire
            // — c'est le défaut que S01 corrigeait, retourné.
            if (zustand.offen || zustand.refus) return;
            if (wirkung.art !== WIRKUNG.KEINE) return;   // le magasin va bouger
            if (!uebernehmen({ extern, letzteEmission: letzteEmission.current, hatFokus: false })) return;
            letzteEmission.current = extern;
            setZ((a) => ({ ...a, text: extern }));
          }}
        />
        {offen && (
          <ul className={`nwahl-liste${lage ? " gemessen" : ""}${lage && lage.art === "fest" ? " fest" : ""}${lage && lage.richtung === "oben" ? " nach-oben" : ""}`}
            id={listenId} data-anker={`${anker}-liste`} role="listbox"
            aria-label={platzhalter || title || undefined}
            style={stil}
            onMouseDown={(e) => e.preventDefault()}>
            {liste.map((e, i) => (
              <li key={`${e.maId || ""}|${e.wert}`}
                id={`${listenId}-${i}`}
                data-anker={`${anker}-zeile`}
                data-art={e.art}
                role="option"
                aria-selected={i === z.markiert}
                className={`nwahl-zeile${i === z.markiert ? " markiert" : ""}${e.passt === false ? " nwahl-fremd" : ""}`}
                /* W7 · Wortlaut 372 et 259 : celui qui ne tient pas la
                   fonction de la ligne reste ATTEIGNABLE — il est seulement
                   marqué, et le motif est lisible au survol comme au
                   lecteur d'écran. Le retirer viderait la cellule tant que
                   la maison n'a pas fini de classer. */
                title={e.passt === false && e.hinweis
                  ? `${tt(e.hinweis)}${e.hinweisFunktion ? ` · ${e.hinweisFunktion}` : ""}` : undefined}
                onMouseEnter={() => setZ((a) => ({ ...a, markiert: i }))}
                onClick={() => anwenden({ art: "waehlen", index: i })}>
                <span className="nwahl-nam">{e.name || e.wert}</span>
                {e.zusatz ? <span className="nwahl-zus">{e.zusatz}</span> : null}
                {e.passt === false ? (
                  <span className="nwahl-marke" data-anker={`${anker}-marke`}
                    data-grund={e.hinweisGrund || "andere_funktion"}>
                    {tt(e.hinweis || "nicht für diese Funktion eingetragen")}
                  </span>
                ) : null}
                {zeileChips ? <span className="nwahl-chips">{zeileChips(e)}</span> : null}
              </li>
            ))}
          </ul>
        )}
      </span>
      {chips}
      {refusText ? (
        <span className="nwahl-refus" data-anker={`${anker}-refus`} role="status">{refusText}</span>
      ) : null}
    </span>
  );
}
