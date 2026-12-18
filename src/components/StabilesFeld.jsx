// ============================================================
//  StabilesFeld — champ texte qui ne « saute » pas pendant la frappe.
//  Wortlaut 24.07 : « quand on ecrit le nom du baustelle ou son adresse
//  il ya des bug .. les ecriture beugent ».
//
//  CAUSE : les champs du Baustellenkasten sont contrôlés par `data.weeks`.
//  Chaque lettre déclenche une sauvegarde différée de `plan:week:<tag>` ; le
//  temps réel renvoie ENSUITE cette écriture, l'app relit la semaine depuis le
//  serveur et remplace l'objet — donc la valeur du champ — par une version
//  antérieure aux dernières lettres. Résultat : caractères qui disparaissent
//  ou reviennent en arrière.
//
//  CORRECTIF : la valeur affichée pendant la frappe est LOCALE. La valeur
//  venue d'ailleurs n'est adoptée que si (a) le champ n'a pas le focus ET
//  (b) elle diffère de ce que nous avons nous-mêmes émis en dernier — donc
//  ce n'est pas notre propre écho. Une modification faite par un COLLÈGUE
//  arrive toujours : elle ne correspond pas à notre dernière émission.
//
//  Aucun code de synchronisation n'est touché : le correctif vit entièrement
//  dans le champ. C'est la leçon du rollback a681253 — un garde-fou posé sur
//  le chemin de synchro avait coupé la propagation.
//
//  ------------------------------------------------------------
//  05.09.2026 · S01 « Der Kasten am Sonntagabend », mesuré À L'ÉCRAN —
//  LE CHAMP MONTRAIT UN HOMME QUE LE PLAN NE PORTAIT PAS.
//
//  MESURE : sur le Kasten `BS-KETTE-NORD` (KW37), le nom tapé dans la colonne
//  « GEMELDET ALS » restait affiché indéfiniment — plus de 7 s, après le Tab,
//  après avoir quitté le champ — puis disparaissait au rechargement. La
//  `Funktion` et la case `Auto` de la MÊME ligne, elles, persistaient. Le
//  Unbestätigt-Board lisait alors 0 ligne au lieu de 20.
//
//  CAUSE : le champ « garde le texte tapé » (n°423) — et il le gardait AUSSI
//  quand la porte du plan avait REFUSÉ ce texte (`setP` : verrou du mois clos,
//  refus de `darfEingeplantWerden`, préfixe d'un nom en cours de frappe). Le
//  seul chemin qui ramenait le champ à la vérité était l'effet, dont la
//  dépendance est `[extern]` : quand le magasin ne bouge PAS — précisément le
//  cas d'un refus — l'effet ne se rejoue jamais. Rien, jamais, ne rendait sa
//  valeur au champ. L'écran affirmait une affectation qui n'existait pas, et
//  les dix modules qui lisent le plan (Bestätigung, cloches, Unterkunft,
//  Fahrgemeinschaft, Material, Rentabilität) la contredisaient en silence.
//
//  CORRECTIF : QUAND LE FOCUS PART, LA VÉRITÉ EST CELLE DU MAGASIN. La règle
//  ne change pas — elle s'applique à un SECOND instant : `uebernehmen` est
//  appelée telle quelle au blur, `hatFokus: false`. Si le magasin a pris la
//  frappe (cas normal), `extern === letzteEmission` et RIEN ne bouge : pas un
//  pixel des 24.07 / n°423 ne change, et l'écho différé reste ignoré. S'il l'a
//  refusée, le champ revient à ce qui est réellement enregistré, au lieu de
//  mentir jusqu'au prochain F5.
//  ------------------------------------------------------------
// ============================================================
import { useEffect, useRef, useState } from "react";
import { uebernehmen } from "../lib/feldEcho.js";
import { tt } from "../i18n.js";
import { spaeter } from "../lib/sucheSpaet.js"; import { useLetzterAtem } from "./stabilesFeldAtem.js";   // R7-FIX (C) 18.12 : fix:wochenplan_gleichzeitig_1218

// FAUTE StabilesFeld (A.l-revue-b, sœur de PR-dispo-c-13 ; Wortlaut l. 5569-5572 ② : la collision « se voit »).
// La règle S01 reste : à la sortie du champ, la vérité est celle du magasin. Mais quand le magasin a reçu PENDANT
// la frappe une valeur qui n'est ni la nôtre (une de nos émissions, ou son écho normalisé) ni celle d'avant le
// focus (un refus de la porte), c'est un COLLÈGUE : on l'adopte comme avant, et le champ le DIT, avec le texte
// perdu et « Meinen Text behalten » (qui le réécrit et rend le focus : la sortie normale du champ suit).
const feldSchluessel = (v) => String(v == null ? "" : v).trim().replace(/\s+/g, " ").toLowerCase();

// HOTFIX 15.11.2026 (lenteur : « quand on remplit la carte il y a trop de latence », propriétaire) — `spaetMs`.
// Mesuré (app locale, téléphone, 430 clés de prod) : le nom de la Baustelle émettait à CHAQUE lettre → tout le
// plan recalculé (230 à 400 ms par lettre) et 54 appels réseau pour 6 lettres (semaine, présence, cloches).
// Avec `spaetMs` > 0 : la lettre s’affiche tout de suite (texte local, comme toujours), l’hôte ne reçoit la
// valeur que `spaetMs` après la DERNIÈRE touche, et TOUJOURS à la sortie du champ et au démontage (rien ne se
// perd). Sans `spaetMs` : le champ d’avant, à l’identique.
export default function StabilesFeld({ value, onChange, onFocus, onBlur, mehrzeilig = false, spaetMs = 0, gleichzeitig = null, ...rest }) {   // R7-FIX : `gleichzeitig` = { mein } d’un conflit de la fusion (fix:wochenplan_gleichzeitig_1218 ; AUS : null)
  const extern = value == null ? "" : String(value);
  const [lokal, setLokal] = useState(extern);
  const hatFokus = useRef(false);
  const letzteEmission = useRef(extern);
  const eigene = useRef(new Set());   // clés de nos émissions + la valeur d'avant le focus, pendant le focus
  const fremd = useRef(false);   // une valeur d'ailleurs est arrivée pendant la frappe
  const feld = useRef(null);
  const [kollision, setKollision] = useState(null);   // { jetzt, mein } — dit une fois, sous le champ
  const melden = useRef(onChange);
  const spaet = useRef(null);
  const [nachBlur, setNachBlur] = useState(0);   // spaetMs : la sortie du champ vient d’envoyer la valeur — la vérité du magasin se lit au rendu suivant
  useEffect(() => { melden.current = onChange; }, [onChange]);
  useEffect(() => () => { if (spaet.current) spaet.current.jetzt(); }, []);   // démontage (Zuklappen pendant la frappe) : l’envoi en attente part
  useLetzterAtem(spaet, spaetMs);   // R7-FIX (C) : onglet fermé / caché pendant l’attente → l’envoi part AVANT le dernier souffle d’App (clé AUS : rien)
  const spaeterMelden = (v) => {
    if (!spaet.current) spaet.current = spaeter((w) => { if (melden.current) melden.current({ target: { value: w }, currentTarget: { value: w } }); }, spaetMs);
    spaet.current(v);
  };
  // spaetMs, après la sortie du champ : la règle S01 inchangée (`uebernehmen`, hatFokus faux), au rendu qui suit l’envoi —
  // valeur prise par le magasin : rien ne bouge ; refusée : le champ revient à ce qui est enregistré.
  useEffect(() => {
    if (!nachBlur || hatFokus.current) return;
    if (!uebernehmen({ extern, letzteEmission: letzteEmission.current, hatFokus: false })) return;
    setLokal(extern);
    letzteEmission.current = extern;
  }, [nachBlur, extern]);

  useEffect(() => {
    if (hatFokus.current && extern !== letzteEmission.current && !eigene.current.has(feldSchluessel(extern))) fremd.current = true;
    if (!uebernehmen({ extern, letzteEmission: letzteEmission.current, hatFokus: hatFokus.current })) return;
    setLokal(extern);
    letzteEmission.current = extern;
  }, [extern]);

  const handlers = {
    value: lokal,
    onFocus: (e) => { hatFokus.current = true; eigene.current = new Set([feldSchluessel(extern), feldSchluessel(letzteEmission.current)]); fremd.current = false; if (onFocus) onFocus(e); },
    onBlur: (e) => {
      // spaetMs (réserve du contrôle oz6s, 15.11) : un COLLÈGUE a écrit ce champ pendant ma frappe → mon envoi en attente ne part PAS
      // (il écraserait le sien sans un mot) ; la règle d’avant joue telle quelle plus bas : sa valeur est adoptée, mon texte est DIT.
      const kollege = fremd.current && !eigene.current.has(feldSchluessel(extern)) && feldSchluessel(lokal) !== feldSchluessel(extern);
      if (kollege && spaet.current) spaet.current.ab();
      const gespuelt = !kollege && !!(spaet.current && spaet.current.jetzt());   // spaetMs : l’envoi en attente part AVANT le onBlur de l’hôte
      hatFokus.current = false;
      if (onBlur) onBlur(e);
      if (gespuelt) { fremd.current = false; setNachBlur((n) => n + 1); return; }
      // S01 (05.09.2026) : le focus parti, la vérité est celle du magasin.
      // MÊME règle, second instant — un refus ne reste pas à l'écran.
      const verdraengt = fremd.current && !eigene.current.has(feldSchluessel(extern)) && feldSchluessel(lokal) !== feldSchluessel(extern) ? lokal : null; fremd.current = false;
      if (!uebernehmen({ extern, letzteEmission: letzteEmission.current, hatFokus: false })) return;
      if (verdraengt != null && feldSchluessel(verdraengt) !== "") setKollision({ jetzt: extern, mein: verdraengt });
      setLokal(extern);
      letzteEmission.current = extern;
    },
    onChange: (e) => {
      letzteEmission.current = e.target.value; eigene.current.add(feldSchluessel(e.target.value)); if (kollision) setKollision(null);
      setLokal(e.target.value);
      if (onChange) { if (spaetMs > 0) spaeterMelden(e.target.value); else onChange(e); }
    },
  };
  const meinenBehalten = () => {
    const mein = kollision && kollision.mein; setKollision(null);
    if (mein == null) return;
    letzteEmission.current = mein; setLokal(mein);
    if (onChange) onChange({ target: { value: mein }, currentTarget: { value: mein } });
    if (feld.current && feld.current.focus) feld.current.focus();
  };
  const el = mehrzeilig ? <textarea ref={feld} {...rest} {...handlers} /> : <input ref={feld} {...rest} {...handlers} />;
  if (!kollision && gleichzeitig && gleichzeitig.mein) return (<>{el}<span className="feld-fremd" role="status" data-anker="feld.gleichzeitig" style={{ display: "block", fontSize: "var(--fs-xs)", lineHeight: 1.35, marginTop: 4, fontWeight: 600 }}>
    {tt("Inzwischen von jemand anderem geändert.")} {tt("Dein Text")}: „{gleichzeitig.mein}“ — {tt("Zu entscheiden")}</span></>);   // R7-FIX : le conflit de la fusion se dit AUSSI sous le champ (le choix reste dans « Zu entscheiden »)
  if (!kollision) return el;
  return (<>{el}<span className="feld-fremd" role="status" data-anker="feld.fremd" style={{ display: "block", fontSize: "var(--fs-xs)", lineHeight: 1.35, marginTop: 4, fontWeight: 600 }}>
    {tt("Inzwischen von jemand anderem geändert.")} {tt("Dein Text")}: „{kollision.mein}“{" "}
    {!rest.readOnly && !rest.disabled && <button type="button" onClick={meinenBehalten} style={{ marginLeft: 6, fontSize: "var(--fs-xs)", padding: "2px 8px", minHeight: 28, cursor: "pointer" }}>{tt("Meinen Text behalten")}</button>}
  </span></>);
}
