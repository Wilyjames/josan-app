// ============================================================
//  LE PANNEAU DE SEMIS — visible UNIQUEMENT avec `?saat=1` dans l'URL.
//
//  POURQUOI DERRIÈRE UN PARAMÈTRE, ET PAS DANS UN MENU.
//  Ce panneau écrit dans la base de production. Un bouton rangé dans un menu
//  finit par être cliqué : par curiosité, par erreur de frappe, par un
//  collègue qui explore. Le paramètre d'URL n'est pas une sécurité — c'est
//  une barrière d'INTENTION : on ne tape pas `?saat=1` sans savoir ce qu'on
//  cherche.
//
//  POURQUOI DANS L'APP, ET PAS DANS LA CONSOLE.
//  Un semis lancé depuis la console passe par une SECONDE instance des
//  modules : la base reçoit bien les écritures, mais l'état React de l'app,
//  lui, ne bouge pas. On croirait tester l'application alors qu'on teste un
//  double. Ici tout passe par `setStammdaten`, `updateWeek`, `setIst` — les
//  mêmes fonctions que la Disposition utilise toute la journée.
//
//  Il affiche son REGISTRE avant d'agir : ce qui sera créé, nommément. Un
//  semis qu'on ne peut pas énumérer ne peut pas être nettoyé de bonne foi.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { QUALIS_UNGELESEN_TEXT } from "../../../lib/qualisStand.js";
import {
  P, SAAT_BAUSTELLE, SAAT_LEUTE, SAAT_UNTERKUNFT, SAAT_BEWOHNER,
  saatBlock, saatBlockIndex, saatIst, istOhneSaat, saatId, saatName,
  stammdatenMitSaat, stammdatenOhneSaat, saatRegister, saatBelegung,
  qualisMitSaat, qualisOhneSaat, saatQualis,
  SAAT_FAHRER, SAAT_FAHRZEUGE, saatFuehrerschein,
  SAAT_BAUSTELLEN, SAAT_LEUTE_GROSS, saatBloeckeGross, saatBlockIndizes,
  distanzenSaen, distanzenPurgieren,
  SAAT_AKTE, personalakteSaen, personalaktePurgieren,
} from "../saat.js";
import { unterkunftRepository } from "../../unterkunft/repository.js";
import { fuhrparkRepository } from "../../fuhrpark/repository.js";
import { faelleRepository } from "../repository.js";
import { isoDay, dayDate } from "../../../lib/dates.js";
import { clean } from "../../../lib/format.js";
// A10 (02.09.2026, agents) : la porte NOMMEE de suppression d un Kasten. Le
// semis ne coupe plus les blocs dans son coin — il emprunte le meme chemin.
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../../../lib/baustelleCascade.js";

import { tt } from "../../../i18n.js";
// Règle de le propriétaire du 04.09.2026 : avant un acte irréversible, la boîte de la
// maison — jamais une fenêtre système, qui disparaît en WebView.
import { frage } from "../../../lib/frage.js";
export default function SaatPanel({ data, setStammdaten, week, wi, updateWeek,
  ist, setIst, qualis, setQualis, toast }) {
  const [laeuft, setLaeuft] = useState("");
  const [bericht, setBericht] = useState([]);
  // 16.10.2026 · BUGS-947 S125-7 — LE SEMIS ECRIT CE QUI EST, PAS CE QUI ETAIT
  // AU CLIC. `setIst` et `setQualis` recevaient `{...ist}` / `qualisOhneSaat(
  // qualis)` construits depuis les props CAPTUREES a l'entree du gestionnaire.
  // Entre-temps la cascade attend une dizaine d'ecritures reseau (`await`), et
  // tout ce qui a change pendant — un Schein ajoute dans Stammdaten, une heure
  // reelle saisie dans la Disposition — etait ecrase par la version perimee.
  // Les portes de l'hote n'acceptent PAS de fonction de mise a jour
  // (`setQualis` refuse ce qui n'est pas un tableau, `setIst` ecrirait la
  // fonction dans le miroir) : la forme possible ici est la RELECTURE de la
  // derniere valeur rendue, comme `AbwesenheitenView` le fait pour ses
  // demandes. Un `setIst`/`setQualis` qui accepterait une fonction demanderait
  // `src/legacy/App.jsx` l.2000 et l.2066, hors de ce lot — route en
  // coordination.
  const istJetzt = useRef(ist);
  const qualisJetzt = useRef(qualis);
  useEffect(() => { istJetzt.current = ist; }, [ist]);
  useEffect(() => { qualisJetzt.current = qualis; }, [qualis]);
  const sagen = (z) => setBericht((b) => [...b, z]);

  const bi = saatBlockIndex(week);
  const gesaet = bi >= 0;
  const reg = saatRegister({ weekTag: week && week.tag, bi: bi >= 0 ? bi : null });

  /** LE SEMIS A L ECHELLE — huit chantiers, trente personnes.
   *
   *  Le petit semis prouve les REGLES ; celui-ci prouve l ECHELLE. Une matrice
   *  se remplit en N x M : c est la, et seulement la, que se voient le rythme
   *  impose par Nominatim, la reprise apres arret, l ecriture par paquets et
   *  le cout d un re-rendu du plan a chaque invalidation.
   *
   *  Il n ecrit AUCUNE distance : c est le runner qui doit les calculer, pour
   *  de vrai, contre les vrais services. Les pre-remplir reviendrait a tester
   *  le semeur au lieu du runner. */
  async function saenGross() {
    if (!week) { toast("Keine Woche geladen.", "warn"); return; }
    setLaeuft("gross"); setBericht([]);
    try {
      setStammdaten(stammdatenMitSaat(data.stammdaten, true));
      sagen(`${SAAT_LEUTE_GROSS.length} Mitarbeiter ${P}Skala* + Stundensätze`);
      const schon = saatBlockIndizes(week);
      if (!schon.length) {
        updateWeek(wi, (w) => { for (const b of saatBloeckeGross()) w.blocks.push(b); });
        sagen(`${SAAT_BAUSTELLEN.length} Baustellen mit Adresse`);
      } else sagen(`${schon.length} Baustellen waren schon da`);
      sagen("Keine Strecken geschrieben — der Geo-Lauf soll sie holen.");
      toast("Skala gesät — Seite neu laden, dann Matrix füllen.", "ok");
    } catch (e) {
      sagen(`FEHLER: ${e && e.message}`);
      toast(`Skala fehlgeschlagen: ${e && e.message}`, "err");
    } finally { setLaeuft(""); }
  }

  async function saen() {
    if (!week) { toast("Keine Woche geladen.", "warn"); return; }
    // B3 : le semis AJOUTE ses Scheine au registre. Ajouter à un registre qui
    // n'a pas répondu réécrirait `state:qualis` avec les seuls Scheine de la
    // Saat — et effacerait toutes les pièces de la maison. On refuse, avant
    // la première écriture (Stammdaten, bloc), pas à la troisième étape.
    if (!Array.isArray(qualis)) { toast(tt(QUALIS_UNGELESEN_TEXT), "warn"); return; }
    setLaeuft("saat"); setBericht([]);
    try {
      // 1. LES PERSONNES D'ABORD. Le bloc les référence par `maId` ; les
      //    poser après laisserait des cellules pointant vers personne, et
      //    `personDerZelle` (U0.1) rendrait `null` — on testerait le trou.
      setStammdaten(stammdatenMitSaat(data.stammdaten));
      sagen(`${SAAT_LEUTE.length} Mitarbeiter ${P}* + Stundensätze`);

      // 2. LE BLOC. `updateWeek` mute la semaine courante, exactement comme
      //    le bouton « + Baustelle » de la Disposition.
      let neuBi = bi;
      if (bi < 0) {
        updateWeek(wi, (w) => { w.blocks.push(saatBlock()); });
        neuBi = ((week.blocks || []).length);
        sagen(`Baustelle ${SAAT_BAUSTELLE} — 3 Tage, 8 Schichten`);
      } else sagen(`Baustelle ${SAAT_BAUSTELLE} war schon da`);

      // 3. LES SCHEINE. Asymetriques a dessein : sans non-porteurs, le
      //    filtre par fonction n'aurait personne a ecarter et on croirait
      //    qu'il marche en regardant une liste qu'il n'a pas touchee.
      setQualis(qualisMitSaat(qualisJetzt.current || qualis, new Date()));
      sagen(`${saatQualis().length} Scheine (SIPO / SAKRA, dont 1 abgelaufen)`);

      // 4. LES DISTANCES. Uniquement entre adresses du semis.
      const n = await distanzenSaen("saat-panel");
      sagen(`${n} Strecken in der Matrix (route → gemessen)`);

      // 4. LES HEURES REELLES, avec leur biais volontaire.
      setIst({ ...(istJetzt.current || ist || {}), ...saatIst(week.tag, neuBi) });
      sagen(`${Object.keys(saatIst(week.tag, neuBi)).length} Ist-Zeiten (+20…45 min)`);

      // 5. LA CHAINE PERMIS -> VEHICULE -> AFFECTATION.
      //    Dans cet ordre exact : `zuordnen` REFUSE une attribution sans
      //    permis valable (JOSAN-P1-033). Inverser les deux ferait echouer
      //    l'attribution, et on aurait un vehicule sans conducteur — donc
      //    aucune consommation de fiche, donc un Kraftstoff `geschaetzt`,
      //    donc un total non comparable. Toute la chaine tient a l'ordre.
      for (const code of SAAT_FAHRER) {
        await fuhrparkRepository.fuehrerscheinSetzen(saatId(code), saatFuehrerschein());
      }
      const fzListe = (await fuhrparkRepository.uebersicht()).fahrzeuge || [];
      for (const f of SAAT_FAHRZEUGE) {
        let fz = fzListe.find((x) => clean(x.kennzeichen) === f.kennzeichen);
        if (!fz) fz = await fuhrparkRepository.speichern({
          kennzeichen: f.kennzeichen, name: f.name, typ: "auto", verbrauch: f.verbrauch,
          status: "verfuegbar",
        });
        if (fz && fz.id) await fuhrparkRepository.zuordnen({
          fahrzeugId: fz.id, mitarbeiterId: saatId(f.code),
          mitarbeiterName: saatName(f.code), akteur: "saat-panel" });
      }
      sagen(`${SAAT_FAHRER.length} Führerscheine + ${SAAT_FAHRZEUGE.length} Fahrzeuge zugeordnet`);

      // 6. LE LOGEMENT et ses occupants.
      const alle = await unterkunftRepository.liste();
      let haus = alle.find((u) => clean(u.name) === SAAT_UNTERKUNFT.name);
      if (!haus) {
        haus = await unterkunftRepository.anlegen({
          ...SAAT_UNTERKUNFT,
          vertragsBeginn: isoDay(dayDate(week.monday, 0)),
          vertragsEnde: "",
        }, "saat-panel");
        const von = isoDay(dayDate(week.monday, 0));
        const bis = isoDay(dayDate(week.monday, 6));
        for (const code of SAAT_BEWOHNER) {
          await unterkunftRepository.belegen(haus.id, saatBelegung(code, von, bis), "saat-panel");
        }
        sagen(`${SAAT_UNTERKUNFT.name} + ${SAAT_BEWOHNER.length} Belegungen`);
      } else sagen(`${SAAT_UNTERKUNFT.name} war schon da`);

      toast("Saat gesät — Seite neu laden, damit alle Ansichten sie sehen.", "ok");
    } catch (e) {
      sagen(`FEHLER: ${e && e.message}`);
      toast(`Saat fehlgeschlagen: ${e && e.message}`, "err");
    } finally { setLaeuft(""); }
  }

  /** 01.10.2026 (clause 310, decision Q-310) — LA PIECE A L ANCIEN FORMAT.
   *  Une piece P- dans `state:verwaltung`, avec sa part sensible (nom de
   *  fichier, note) dans la meme ligne : la forme d avant le n°403. Ouvrir
   *  l ecran Verwaltung lance la migration (`personalakteTrennen`), qui la
   *  deplace et l ecrit au Verlauf (« personalakte_getrennt »). « Purgieren »
   *  la retire des deux cles. Rien d autre n est touche (saat.js, 6 bis). */
  async function akteSaen() {
    setLaeuft("akte"); setBericht([]);
    try {
      const r = await personalakteSaen();
      if (r.gesaet) {
        sagen(`Personalakte ${SAAT_AKTE.person} : 1 Dokument im alten Format (${SAAT_AKTE.fname})`);
        toast("Personalakte gesät — Verwaltung öffnen: die Migration verschiebt sie.", "ok");
      } else {
        sagen(`Personalakte nicht gesät: ${r.grund}`);
        toast(`Personalakte nicht gesät: ${r.grund}`, r.schon ? "warn" : "err");
      }
    } catch (e) {
      sagen(`FEHLER: ${e && e.message}`);
      toast(`Personalakte fehlgeschlagen: ${e && e.message}`, "err");
    } finally { setLaeuft(""); }
  }

  // ============================================================
  //  RÈGLE DE LE PROPRIÉTAIRE, 04.09.2026 · audit A1-30.
  //  « Purgieren » détruit en cascade : Unterkunft, Kästen (avec photos, LN,
  //  factures, statuts, Bestätigungen, Durchführung via
  //  `baustelleSidecarsLoeschen`), Fahrzeuge, Führerscheine, fils de Fälle,
  //  Strecken, Scheine, Mitarbeiter et leurs Stundensätze. AUCUNE de ces
  //  portes n'a de corbeille (§0.3 de l'audit : `unterkunftRepository.
  //  loeschen` et `fp.loeschen` détruisent pour de bon).
  //  Le panneau est atténué — `?saat=1`, bordure rouge, préfixe de test —
  //  mais il écrit dans la base de PRODUCTION, et son propre en-tête le dit.
  //  Un acte qui emporte autant demande donc le mot tapé à la main : toucher
  //  un bouton n'est pas toujours volontaire, taper « PURGIEREN » l'est.
  //  Le compte des objets touchés est celui du REGISTRE, calculé avant
  //  l'acte : une purge qu'on ne peut pas énumérer ne se confirme pas de
  //  bonne foi (c'est la doctrine de ce fichier, en-tête).
  // ============================================================
  async function purgieren() {
    // B3 : même refus que `saen` — retirer de ce qu'on n'a pas lu, c'est
    // réécrire le magasin avec ce qu'on croit y avoir vu.
    if (!Array.isArray(qualis)) { toast(tt(QUALIS_UNGELESEN_TEXT), "warn"); return; }
    if (!await frage({
      titel: tt("Alle Saat-Daten purgieren?"),
      text: `${P} · ${reg.mitarbeiter.length} ${tt("Mitarbeiter")} · ${reg.distanzen} ${tt("Strecke(n)")}`
        + ` · ${reg.baustelle}`,
      details: tt("Entfernt Unterkunft, Baustellen samt Fotos, LN, Rechnungen, Bestätigungen und Durchführung, Fahrzeuge, Führerscheine, Fall-Fäden, Strecken, Scheine, Mitarbeiter und ihre Stundensätze.")
        + "\n" + tt("Dieser Schritt ist unwiderruflich — es gibt keinen Papierkorb dafür."),
      gefahr: true,
      wort: "PURGIEREN",
      okLabel: tt("Saat purgieren"),
    })) return;
    setLaeuft("purge"); setBericht([]);
    try {
      // ORDRE INVERSE DU SEMIS. Les occupants avant la maison, le bloc avant
      // les personnes : retirer une personne encore référencée par une
      // cellule laisserait une cellule qui nomme quelqu'un d'inexistant, et
      // c'est précisément le défaut n°151 que cette campagne a fermé.
      const alle = await unterkunftRepository.liste();
      const haus = alle.find((u) => clean(u.name) === SAAT_UNTERKUNFT.name);
      if (haus) { await unterkunftRepository.loeschen(haus.id, "saat-panel", "Prüfdaten (Saat) purgiert"); sagen("Unterkunft entfernt"); }

      if (bi >= 0) {
        setIst(istOhneSaat(ist, week.tag, bi));
      }
      // A10 · « le SaatPanel retire des Kästen sans la cascade : les photos
      // glissent de chantier » (02.09.2026, agents). Le retrait se faisait ici
      // par `w.blocks.splice(i, 1)`, de la fin vers le debut — ce qui evitait
      // bien de decaler les index PENDANT la boucle, mais laissait tous les
      // sidecars a cle POSITIONNELLE (`${week.tag}|${bi}`) pointer l ancienne
      // place. Mesure : semaine 15.02, [0] Kaiserslautern retire, les trois
      // photos de Mannheim (cle `|1`) s affichaient dans le dossier de Berlin
      // et celles de Berlin nulle part. Le commentaire de la cascade le dit
      // mot pour mot : « sans reindexation, un "nicht durchgefuehrt"
      // GLISSERAIT sur le chantier qui prend la place du supprime ».
      //
      // Le semis passe donc par LA MEME PORTE que la Disposition : le plan
      // nomme les Kästen (par TITRE, comme `saatBlockIndizes` — jamais par
      // position), `baustelleSidecarsLoeschen` reindexe photos, LN, factures,
      // statuts, Bestätigungen et Durchfuehrung, puis on retire les blocs
      // d apres CE plan. Une seule autorite sur la suppression d un Kasten.
      const alleWeeks = (data && data.weeks) || (week ? [week] : []);
      const plan = baustellenLoeschplan(alleWeeks, {
        baustellen: [SAAT_BAUSTELLE, ...SAAT_BAUSTELLEN.map((b) => b.name)],
      });
      if (plan.refs.length) {
        const erg = await baustelleSidecarsLoeschen(plan,
          { wer: "saat-panel", grund: "Saat purgiert" });
        const proWoche = {};
        plan.refs.forEach((r) => (proWoche[r.weekTag] || (proWoche[r.weekTag] = new Set())).add(r.bi));
        alleWeeks.forEach((w, i) => {
          const ids = proWoche[w.tag];
          if (ids) updateWeek(i, (nw) => { nw.blocks = nw.blocks.filter((_, idx) => !ids.has(idx)); });
        });
        sagen(`${plan.refs.length} Baustelle(n) + Ist-Zeiten entfernt · ${erg.bereiche} Bereiche bereinigt`);
      }

      const fzListe = (await fuhrparkRepository.uebersicht()).fahrzeuge || [];
      for (const f of SAAT_FAHRZEUGE) {
        const fz = fzListe.find((x) => clean(x.kennzeichen) === f.kennzeichen);
        if (fz) {
          // DETACHER AVANT DE SUPPRIMER : un vehicule encore attribue a
          // quelqu'un qui n'existe plus est exactement le n°151 (une cellule
          // qui nomme un fantome), vu depuis le Fuhrpark.
          await fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: null,
            mitarbeiterName: "", akteur: "saat-panel" });
          await fuhrparkRepository.loeschen(fz.id, "saat-panel", { grund: "Prüfdaten (Saat) purgiert" });
        }
      }
      for (const code of SAAT_FAHRER) {
        await fuhrparkRepository.fuehrerscheinSetzen(saatId(code), { nummer: "", klassen: "", gueltigBis: "" });
      }
      sagen("Fahrzeuge + Führerscheine entfernt");

      // Les fils de reponse des cas semes. On reconnait par le PREFIXE dans la
      // cle, jamais par une liste memorisee : une liste se desynchronise.
      //
      // MAIS EN MINUSCULES. La cle d un Fall passe par `schluesselTeil`, qui
      // NORMALISE : `fall:unterkunft:p-bau-pruefung:2026-08-10`. Mon premier
      // predicat cherchait « P- » tel quel et ne trouvait rien — la purge
      // rendait 0 et laissait le fil derriere elle.
      //
      // Et elle ne le DISAIT pas : la ligne de rapport ne s affichait que si
      // quelque chose partait, donc « rien a retirer » et « je n ai rien
      // trouve » s ecrivaient pareil. Une purge muette sur zero est une purge
      // qu on croit complete. Elle parle desormais dans les deux cas.
      const fw = await faelleRepository.entfernenWo(
        (k) => String(k).toLowerCase().includes(P.toLowerCase()), "saat-panel",
        { grund: "Prüfdaten (Saat) purgiert" });
      sagen(`${fw} Fall-Faden entfernt`);

      const weg = await distanzenPurgieren("saat-panel");
      sagen(`${weg} Strecken entfernt`);

      // 01.10.2026 (Q-310) : la piece P- de la Personalakte, des deux cles.
      const akte = await personalaktePurgieren();
      sagen(`Personalakte: ${akte.verwaltung} Dokument(e) aus Verwaltung, ${akte.personalakte} aus der Personalakte entfernt`);

      setQualis(qualisOhneSaat(qualisJetzt.current || qualis));
      sagen("Scheine entfernt");

      setStammdaten(stammdatenOhneSaat(data.stammdaten));
      sagen("Mitarbeiter + Stundensätze entfernt");

      toast("Saat entfernt — Seite neu laden und prüfen.", "ok");
    } catch (e) {
      sagen(`FEHLER: ${e && e.message}`);
      toast(`Purge fehlgeschlagen: ${e && e.message}`, "err");
    } finally { setLaeuft(""); }
  }


  /** La purge de la SEULE piece Personalakte de la semence (les deux cles),
   *  sans toucher au reste du semis : la recette master-personalakte-trennen
   *  retire ainsi son propre objet. La boite de la maison avant l acte. */
  async function aktePurgieren() {
    if (!await frage({
      titel: "Personalakte (P-) purgieren?",
      text: `${SAAT_AKTE.person} · ${SAAT_AKTE.fname}`,
      details: "Entfernt nur das Prüfdokument der Saat aus state:verwaltung und state:personalakte.",
      gefahr: true,
      okLabel: "Purgieren",
    })) return;
    setLaeuft("akte-purge"); setBericht([]);
    try {
      const r = await personalaktePurgieren();
      sagen(`Personalakte purgiert: ${r.verwaltung} aus Verwaltung, ${r.personalakte} aus der Personalakte`);
      toast("Personalakte (P-) purgiert.", "ok");
    } catch (e) {
      sagen(`FEHLER: ${e && e.message}`);
      toast(`Personalakte-Purge fehlgeschlagen: ${e && e.message}`, "err");
    } finally { setLaeuft(""); }
  }

  return (
    <div className="geld-banner no-print reihe gb-fokus gb-rot gb-saat" id="saat-panel"
      >
      <b className="koo-neg">{tt("🌱 SAAT")}</b>
      <span className="fns koo-neg">
        {tt("Prüfdaten, alle mit Präfix")} {P} {tt("— nur zum Testen, danach löschen.")}
      </span>
      <span className="wchip">{gesaet ? tt("gesät") : tt("nicht gesät")}</span>
      <span className="wchip" title={reg.mitarbeiter.map((m) => m.name).join(", ")}>
        {`${reg.mitarbeiter.length}× Mitarbeiter`}
      </span>
      <span className="wchip">{`${reg.distanzen}× Strecke`}</span>
      <span className="wchip">{reg.baustelle}</span>
      <span className="grow" />
      <button className="linkbtn" disabled={!!laeuft} onClick={saen}>
        {laeuft === "saat" ? "…" : tt("Säen")}
      </button>
      <button className="linkbtn" disabled={!!laeuft} onClick={saenGross}
        title={`${SAAT_BAUSTELLEN.length} Baustellen × ${SAAT_LEUTE_GROSS.length} Mitarbeiter — ohne Strecken`}>
        {laeuft === "gross" ? "…" : tt("Skala säen")}
      </button>
      <button className="linkbtn" disabled={!!laeuft} onClick={akteSaen}
        title={`${SAAT_AKTE.person} · ${SAAT_AKTE.fname}`}>
        {laeuft === "akte" ? "…" : tt("Personalakte säen (P-)")}
      </button>
      <button className="linkbtn" disabled={!!laeuft} onClick={aktePurgieren}
        title={`${SAAT_AKTE.person} · ${SAAT_AKTE.fname}`}>
        {laeuft === "akte-purge" ? "…" : tt("Personalakte purgieren (P-)")}
      </button>
      <button className="linkbtn" disabled={!!laeuft} onClick={purgieren}>
        {laeuft === "purge" ? "…" : tt("Purgieren")}
      </button>
      {bericht.length > 0 && (
        <div className="gb-note" style={{ flexBasis: "100%", fontSize: "var(--fs-xxs)" }}>
          {bericht.map((z, i) => <div key={i}>· {z}</div>)}
        </div>
      )}
    </div>
  );
}
