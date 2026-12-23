// ============================================================
//  LE REMPLISSAGE DE LA MATRICE — le runner de U4.4, enfin branché.
//
//  Il existait, benché, et n'avait jamais tourné : le lancer voulait dire des
//  centaines d'appels à un service public et des écritures en production.
//  Feu vert donné le 15.08.
//
//  CE QUI COMPTE ICI N'EST PAS LA BOUCLE, C'EST CE QU'ELLE INSCRIT.
//
//  `lib/geo.js` a un défaut connu : `routeKm` interroge OSRM et, en cas
//  d'échec, retombe SILENCIEUSEMENT sur la distance à vol d'oiseau ×1,3 —
//  puis rend un nombre ordinaire. Les deux sortent du même `return`. Or U4.1
//  dit qu'une distance devinée n'a PAS le droit de départager
//  (`darfRanken(geschaetzt) === false`), et U4.2 exige que chaque case porte
//  sa source.
//
//  Utiliser `routeKm` tel quel remplirait donc la matrice de valeurs
//  `gemessen` dont une partie serait devinée — et tout ce que E4 a construit
//  n'aurait servi à rien, parce que le mensonge serait entré par la porte
//  d'écriture au lieu de la porte d'affichage.
//
//  `holen()` refait donc les deux étapes séparément et NOMME ce qu'il a
//  obtenu : `route` (→ gemessen) ou `luftlinie` (→ geschaetzt).
//
//  RYTHME. Nominatim tolère un appel par seconde ; `GEO_PAUSE_MS` vaut 1100 et
//  `darfGeoAufrufen` le fait respecter tour par tour. On ne le contourne pas :
//  un service public qu'on martèle finit par nous bloquer, et il n'aura pas
//  tort.
// ============================================================
import { useState, useRef, useEffect } from "react";
import {
  geoTakt, geoFortschritt, fehlendeStrecken, GEO_ERGEBNIS, GEO_PAUSE_MS,
  DISTANZ_QUELLE,
} from "../logic.js";
import { distanzRepository } from "../repository.js";
import { holenMitQuelle } from "../strecke-holen.js";
import { darfSchreiben } from "../../../lib/roles.js"; import { werSchreibt } from "../../../lib/werDarf.js";
import { C } from "../../../styles.js";
import DistanzKorrektur from "./DistanzKorrektur.jsx";
import { lesbar } from "../../../lib/farbeLesbar.js";

// `holenMitQuelle` a quitte ce fichier le 02.10 (clause 341) : l ecran
// Unterkunft a besoin du MEME savoir pour enregistrer le releve qu un homme
// y demande, et deux copies d un meme fait divergent au premier correctif.
// Il vit maintenant dans ../strecke-holen.js, avec son en-tete d origine.
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function GeoLauf({ matrix, mitarbeiter, baustellen, tt, toast, onErfassen,
  drole = null, schreibRechte = null, akteur = null }) {
  const [laeuft, setLaeuft] = useState(false);
  const [stand, setStand] = useState(null);
  const weiter = useRef(false); useEffect(() => () => { weiter.current = false; }, []);   // 11.11 (audit F18) : l'écran quitté arrête la course — sinon une seconde partait en parallèle au retour

  const f = geoFortschritt(matrix, { mitarbeiter, baustellen });
  // 04.09.2026 — R7 : la correction manuelle du km (voir DistanzKorrektur).
  // Sans `drole` fourni par l'hôte, rien ne se monte : on ne devine pas un
  // droit d'écriture pour ouvrir une porte qui touche à l'argent.
  const darfKorrigieren = !!drole && darfSchreiben("plan", drole, schreibRechte);
  const korrektur = (
    <DistanzKorrektur matrix={matrix} darfKorrigieren={darfKorrigieren}
      akteur={akteur || drole} tt={tt} toast={toast} />
  );

  // ZERO TRAJET A CALCULER SE DIT — ET LA RAISON AUSSI.
  // Mesure du 15.08 : 8 semaines, 14 chantiers, ZERO adresse de chantier
  // enregistree, et 25 Mitarbeiter sur 69 avec une adresse. `fehlendeStrecken`
  // exige LES DEUX BOUTS : sans l'un, la file est vide.
  //
  // Un bandeau muet aurait laisse croire que la matrice est remplie, ou que
  // le remplissage geo a echoue. La verite est ailleurs et plus haut : rien
  // n'est saisi. Et ca, personne ne peut le deviner depuis un ecran vide.
  //
  // C'est la meme lecon que le magasin manquant, un cran plus loin : on
  // cherchait un probleme de service exterieur la ou il y avait un probleme
  // de fiche.
  const ohne = (mitarbeiter || []).filter((m) => m && !(m.start || m.adresse));
  const ohneNamen = ohne.map((m) => m.name).filter(Boolean).sort();
  const mitAdresse = (mitarbeiter || []).length - ohne.length;
  const ohneBaustelle = !(baustellen || []).filter(Boolean).length;
  if (!f.gesamt) {
    // 04.09.2026 — R7 : « plus rien a calculer » ne veut pas dire « plus rien
    // a corriger ». C'est meme l'inverse : une matrice pleine est exactement
    // celle ou une case fausse passe inapercue. Le bandeau disparait, la
    // porte de correction reste.
    if (!ohneBaustelle && mitAdresse) return darfKorrigieren ? korrektur : null;
    return (
      <>
      <div className="geld-banner no-print reihe" id="geo-lauf"
        >
        <b>{tt("Entfernungs-Matrix")}</b>
        <span className="fns" style={{ color: lesbar(C.red) }}>
          {tt("nichts zu berechnen")}
        </span>
        {ohneBaustelle && <span className="wchip red"
          title={tt("Ohne Baustellen-Adresse kann keine Entfernung berechnet werden")}>
          {tt("keine Baustellen-Adresse hinterlegt")}</span>}
        {/* ON NOMME CEUX QUI MANQUENT, PAS SEULEMENT COMBIEN.
            « 25 / 69 » est une statistique : personne ne peut agir dessus.
            Les noms, si — c'est la difference exacte entre « 4 Schichten non
            evaluables » (du constat) et « 4x Kein Kostenmodell » (une
            reparation), que `reparaturenListe` a apprise a E9.
            Et c'est le blocage RACINE : sans adresse de depart, aucune
            distance, donc pas de Kraftstoff, pas de cas Unterkunft, pas
            d'optimiseur. La liste ci-dessous est le vrai plan de travail. */}
        <span className="wchip" title={ohneNamen.length
          ? `${tt("Ohne Startadresse")}: ${ohneNamen.slice(0, 40).join(", ")}`
            + (ohneNamen.length > 40 ? ` … +${ohneNamen.length - 40}` : "")
          : tt("Startadresse im Stammblatt")}>
          {`${mitAdresse} / ${(mitarbeiter || []).length} ${tt("mit Startadresse")}`}</span>
        {onErfassen && <button className="linkbtn" onClick={onErfassen}>
          {tt("Adressen erfassen")}</button>}
      </div>
      {korrektur}
      </>
    );
  }

  async function starten() {
    if (weiter.current) return; weiter.current = true; setLaeuft(true);   // revue 11.11 : un double tap ne lance pas deux courses
    let m = { ...(matrix || {}) };
    let versuche = {};
    let letzterAufruf = 0;
    let geschrieben = 0, nichtGefunden = 0, geschaetzt = 0, aufgegeben = 0;
    // ON GARDE LES STRECKEN ECRITES, pas seulement la matrice. Reconstruire
    // `{art, von, nach}` en decoupant la cle marcherait par accident : la cle
    // porte des adresses NORMALISEES (`schluesselTeil`), et une adresse qui
    // contient le separateur ressortirait coupee en deux. On reecrirait alors
    // une case a une cle differente de celle qu'on vient de lire — et la
    // matrice grossirait de doublons invisibles.
    const geschriebene = [];
    let gestoppt = false;
    try {
      // ON RECALCULE LA FILE A CHAQUE TOUR. Une file figée au départ
      // retenterait des cases qu'un autre tour vient de remplir, et surtout
      // ignorerait une adresse saisie pendant que ça tourne.
      for (;;) {
        // 16.10.2026 · BUGS-947 S123-3 — UN ARRET SE DIT. La boucle sortait
        // par « Stopp » (ou par le verdict GESTOPPT du takt) et l'ecran
        // annoncait quand meme le bilan en vert : les comptes etaient vrais,
        // mais rien ne disait que la course s'etait arretee avant la fin.
        if (!weiter.current) { gestoppt = true; break; }
        const offen = fehlendeStrecken(m, { mitarbeiter, baustellen });
        if (!offen.length) break;
        const jetzt = Date.now();
        const attente = Math.max(0, letzterAufruf + GEO_PAUSE_MS - jetzt);
        if (attente > 0) { await new Promise((r) => setTimeout(r, attente)); }
        const t = await geoTakt({
          matrix: m, strecken: offen, versuche,
          holen: holenMitQuelle, weiter: () => weiter.current,
          letzterAufruf: 0, jetzt: Date.now(), pauseMs: 0,
        });
        letzterAufruf = Date.now();
        m = t.matrix; versuche = t.versuche;
        if (t.ergebnis === GEO_ERGEBNIS.GESTOPPT) { gestoppt = true; break; }
        const behandelt = offen[0];
        if (t.ergebnis === GEO_ERGEBNIS.GESCHRIEBEN) {
          geschrieben++;
          geschriebene.push(behandelt);
          if (m[behandelt.schluessel]
            && m[behandelt.schluessel].quelle === DISTANZ_QUELLE.LUFTLINIE) geschaetzt++;
        }
        if (t.ergebnis === GEO_ERGEBNIS.NICHT_GEFUNDEN) {
          nichtGefunden++; geschriebene.push(behandelt);
        }
        if (t.ergebnis === GEO_ERGEBNIS.AUFGEGEBEN) {
          aufgegeben++; geschriebene.push(behandelt);
        }
        const fo = geoFortschritt(m, { mitarbeiter, baustellen });
        setStand({ ...fo, geschrieben, nichtGefunden, geschaetzt, aufgegeben });
        // ON ENREGISTRE PAR PAQUETS DE 20. Ecrire a chaque tour ferait autant
        // d'invalidations de requete, donc autant de re-rendus du plan entier.
        // Mais on ecrit AUSSI regulierement, et pas seulement a la fin : un
        // arret brutal au tour 400 perdrait sinon les 400 trajets, et il
        // faudrait tout redemander au service public.
        if (geschriebene.length >= 20) {
          // 16.10.2026 · BUGS-947 S123-6 — LE PAQUET NE SORT DE LA LISTE
          // QU'UNE FOIS ECRIT. `splice` s'executait AVANT l'attente : si
          // `schreiben` levait, ces vingt trajets avaient deja quitte
          // `geschriebene`, et le `catch` ne reecrivait que le reste. Vingt
          // courses au service public perdues sans un mot. On copie, on
          // ecrit, et on ne retire qu'ensuite.
          const paket = geschriebene.slice();
          await schreiben(m, paket);
          geschriebene.splice(0, paket.length);
        }
      }
      await schreiben(m, geschriebene);
      const bilanz = `${tt("Matrix")}: ${geschrieben} ${tt("Strecken")}, `
        + `${geschaetzt} ${tt("geschätzt")}, ${nichtGefunden + aufgegeben} ${tt("unbekannt")}`;
      // S123-3 : les comptes sont les memes, le ton et le mot disent l'arret.
      if (gestoppt) toast(`${tt("Stopp")} — ${bilanz}`, "warn");
      else toast(bilanz, "ok");
    } catch (e) {
      // S123-6, seconde moitie : cette ecriture-ci peut lever a son tour (le
      // depot est le MEME que celui qui vient d'echouer). Une exception partie
      // d'un `catch` n'a plus personne pour la rattraper : le `finally`
      // tournerait, mais l'appelant recevrait une promesse rejetee a la place
      // du message. Le motif de la panne d'origine passe avant tout.
      try { await schreiben(m, geschriebene); } catch { /* le motif d'origine compte */ }
      toast(`${tt("Geo-Lauf abgebrochen")}: ${e && e.message}`, "err");
    } finally { weiter.current = false; setLaeuft(false); }
  }

  /** L'écriture. On repasse par le dépôt, jamais par `sSet` directement : la
   *  trace et l'invalidation lui appartiennent. Et on lui donne les
   *  `{art, von, nach}` d'origine — c'est lui qui refabrique la clé, avec la
   *  même fonction qui l'a lue. */
  async function schreiben(m, strecken) {
    const paare = (strecken || [])
      .filter((st) => st && m[st.schluessel])
      .map((st) => ({ kriterien: { art: st.art, von: st.von, nach: st.nach },
        eintrag: m[st.schluessel] }));
    if (paare.length) await distanzRepository.setzenViele(paare, "geo");
  }

  const s = stand || f;
  return (
    <>
    <div className="geld-banner no-print reihe" id="geo-lauf"
      >
      <b>{tt("Entfernungs-Matrix")}</b>
      <span className="fns" style={{ color: s.offen ? "var(--st-warn, #B0893C)" : "#3E7A4C" }}>
        {`${s.fertig} / ${s.gesamt}`}
      </span>
      {s.offen > 0 && <span className="wchip" title={tt("Ein Aufruf pro Sekunde — Nominatim-Regel")}>
        {`≈ ${mmss(s.restSekunden)}`}</span>}
      {/* MEME EN COURSE, on dit combien de trajets restent HORS D ATTEINTE.
          Un compteur « 23 / 23 » se lit « tout est calcule » alors qu il veut
          dire « tout ce qu on POUVAIT calculer l est ». Les 44 sans adresse
          n entrent meme pas dans le denominateur — ils sont invisibles a la
          barre de progression, et c est exactement pour ca qu il faut les
          nommer a cote. */}
      {ohneNamen.length > 0 && (
        <span className="wchip amber"
          title={`${tt("Ohne Startadresse")}: ${ohneNamen.slice(0, 40).join(", ")}`
            + (ohneNamen.length > 40 ? ` … +${ohneNamen.length - 40}` : "")}>
          {`${ohneNamen.length}× ${tt("ohne Startadresse")}`}</span>)}
      {stand && stand.geschaetzt > 0 && (
        <span className="wchip amber" title={tt("Luftlinie ×1,3 — zählt nicht für die Reihenfolge")}>
          {`${stand.geschaetzt}× ${tt("geschätzt")}`}</span>)}
      {stand && (stand.nichtGefunden + stand.aufgegeben) > 0 && (
        <span className="wchip red" title={tt("Adresse nicht gefunden — im Stammblatt prüfen")}>
          {`${stand.nichtGefunden + stand.aufgegeben}× ${tt("unbekannt")}`}</span>)}
      <span className="grow" />
      {!laeuft && onErfassen && ohneNamen.length > 0 && (
        <button className="linkbtn" onClick={onErfassen}>{tt("Adressen erfassen")}</button>)}
      {/* C2-ROLLEN16 (23.12) : le dépôt juge `plan`. Un profil qui lit seulement (LN-Management) lançait la course, interrogeait le
          service public, puis lisait « Geo-Lauf abgebrochen » : pas de bouton, et l'écran dit qui peut. */}
      {!laeuft && s.offen > 0 && (!drole || darfKorrigieren
        ? <button className="linkbtn" onClick={starten}>{tt("Matrix füllen")}</button>
        : <span className="fns" data-anker="geo-lauf-wer">{werSchreibt("plan", schreibRechte)}</span>)}
      {laeuft && (
        <button className="linkbtn" onClick={() => { weiter.current = false; }}>
          {tt("Stopp")}</button>)}
    </div>
    {korrektur}
    </>
  );
}
