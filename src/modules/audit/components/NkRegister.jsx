// ============================================================
//  QM2 · 01.10.2026 — L'ÉCRAN DU REGISTRE DES ÉCARTS (Abweichungen und
//  Maßnahmen). Concept du Qualitätsmanager, §8 : « Écarts, actions,
//  responsabilités, échéances, preuves et acceptations. »
//
//  POURQUOI IL EXISTE. Mesuré le 01.10 : le registre portait ONZE opérations
//  — les six étapes de la réforme R13, de la constatation à la clôture, plus
//  la réouverture — et son dépôt n'était appelé que trois fois dans toute
//  l'application, les trois fois par `liste()`. Les DIX écritures n'avaient
//  aucun appelant. Les lecteurs existaient tous : la file de décision, l'
//  Audit-Probe, la chronique de l'Abteilung. C'était l'écrivain qui manquait.
//  Cet écran est cet écrivain, et rien d'autre.
//
//  CE QU'IL N'EST PAS. Il ne juge rien. Le statut d'un dossier se LIT
//  (`nkStatus`), les étapes qui manquent se LISENT (`nkFehlendeSchritte`), et
//  chaque geste passe par la porte qui existe déjà. Un second juge dans un
//  écran diverge du premier au premier correctif — c'est la leçon que la
//  maison a payée assez souvent.
//
//  IL NE PROMET JAMAIS CE QUE LA PORTE REFUSE. Chaque geste est désactivé
//  quand la matrice ne l'accorde pas à ce profil, et le bouton DIT pourquoi
//  dans son infobulle. Et si une porte refuse quand même — l'état du dossier,
//  un champ manquant, un droit retiré entre-temps — le refus s'affiche AVEC
//  SON MOTIF, parce qu'un refus sans motif n'apprend rien.
//
//  UN INCONNU N'EST PAS UN VIDE. Tant que le registre n'a pas répondu, l'
//  écran écrit « nicht gemessen ». Il n'écrit jamais « aucun écart » à partir
//  d'une liste qu'il n'a pas lue : ce serait le n°450, et ici le chiffre des
//  écarts ouverts est un chiffre que la Deutsche Bahn lira.
//
//  AUCUN NOMBRE DANS UNE PHRASE. Les comptes vivent dans leur pastille, à
//  côté du mot ; les phrases restent nues et traduisibles.
// ============================================================
import FolgenTor from "../../zwillingFolgen/FolgenTor.jsx"; import { folgeFuer, folgeTun } from "../../zwillingFolgen/folge.js"; import NkBeschreibung from "./NkBeschreibung.jsx"; import SchliessenLassen from "./SchliessenLassen.jsx"; import { oderLuecke, zahlOderStrich, QUELLE } from "../../../lib/planUngelesen.js"; import { useCallback, useEffect, useInsertionEffect, useMemo, useRef, useState } from "react"; import { felderAus, vorlageSehen, vorlageWeg } from "../abweichungVorlage.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { ErgebnisPanel, FristPanel, MassnahmeErgebnis } from "./MassnahmeErgebnis.jsx"; import { NkWirksamkeitPanel } from "../../zwillingRegler/verhalten/QmZwilling.jsx";   /* Z1 F5b (13.12) : clé zwilling:modul_verhalten_1213 (AUS : rien) */
import { useQuery, useQueryClient } from "@tanstack/react-query"; import { nkListeNachGeste, nkGesteWort, nkSchreibFehler } from "../nkGeste.js";   // R3.4 Q1 ; G20 (24 #7) : le refus du serveur en mots allemands
import { tt } from "../../../i18n.js"; import NkFoto1214 from "./NkFoto1214.jsx";   // ULTRA 14.12 · zwilling:uploads_verbunden_1214
import DatumFeld from "../../../components/DatumFeld.jsx"; import { zustandNachGeste } from "../../zwillingZustand/zustand.js";
import { darfSchreiben, SCHREIB_BEREICHE, DROLE_LABEL } from "../../../lib/roles.js";
import { berlinDatum, isoTageLesbar } from "../../../lib/dates.js";
import {
  nichtkonformitaetenRepository as REGISTER, NK_QK, NK_HERKUNFT, NK_SCHWERE,
  NK_MASSNAHME_ART, nkStatus, nkSichtbarFuer, nkAlleMassnahmenGemeldet, nkSchritteVorAbschluss, nkFehlendeSchritte, NK_STATUS_WORT, NK_FEHLT_WORT, NK_SCHWERE_WORT, NK_ART_WORT, nkSichtbareMassnahmen, nkWirksamkeitWort,
} from "../../../lib/audit/nichtkonformitaeten.js"; import { nkListeGelesen } from "../../../lib/audit/nkGelesen1226.js";
import { NK_BEREICH } from "../rechte.js"; import { nkHinzeigen } from "../nkHinzeigen1225.js"; import HierWennNah from "../../../components/loesen/HierWennNah.jsx";
import { stilEinsetzen as nkInfoZielStil } from "./nkInfoZielStil.js";   // M3.css-cibles-2 (12.11.2026, wagon W5c) : la zone de 44 px du « ⓘ », posée dans <head> (aucun fichier de plus dans dist/assets)
import { nkVerantwortlichArg } from "../../../lib/audit/nkMassnahmeMa.js"; import { fixGros3An, verantwortlichNachId } from "../../../lib/fixGros31208.js";   // L7 v2 (C38) : la cloche au Mitarbeiter responsable (clé AUS) · M3 08.12 gros-3 n°6/n°44 (projekte:fix_gros3_1208, AUS = comme avant)

/** Le mot de chaque état. Le statut est DÉRIVÉ du dossier ; cette table ne
 *  fait que le dire en allemand, et `tt` le dit dans les cinq autres. */
const STATUS_WORT = Object.freeze({   // EXT-03 (28.10.2026) : les mots vivent au registre ; le livre Qualität (PDF) lit les mêmes
  erfasst: NK_STATUS_WORT.erfasst,
  bewertet: NK_STATUS_WORT.bewertet,
  massnahmen: NK_STATUS_WORT.massnahmen,
  korrektur_gemeldet: NK_STATUS_WORT.korrektur_gemeldet,
  wirksamkeit_geprueft: NK_STATUS_WORT.wirksamkeit_geprueft,
  wirksamkeit_fehlgeschlagen: NK_STATUS_WORT.wirksamkeit_fehlgeschlagen,
  geschlossen: NK_STATUS_WORT.geschlossen,
});

/** La gravité de l'affichage, et elle ne commande rien : elle colore le
 *  liseré, comme dans la file de décision. Un statut vit dans sa pastille. */
const STATUS_TON = Object.freeze({
  wirksamkeit_fehlgeschlagen: "rot",
  korrektur_gemeldet: "orange",
  erfasst: "orange",
  geschlossen: "grau",
});

/** Les étapes manquantes, mot à mot. `nkFehlendeSchritte` rend les codes ;
 *  ici ils reçoivent leur phrase, et aucune ne porte de nombre. */
const FEHLT_WORT = Object.freeze({
  bewertung: NK_FEHLT_WORT.bewertung,
  sofortmassnahme: NK_FEHLT_WORT.sofortmassnahme,
  ursache: NK_FEHLT_WORT.ursache,
  ursache_unvollstaendig: NK_FEHLT_WORT.ursache_unvollstaendig,
  massnahmen: NK_FEHLT_WORT.massnahmen,
  korrektur: NK_FEHLT_WORT.korrektur,
  wirksamkeit: NK_FEHLT_WORT.wirksamkeit,
  abschluss: NK_FEHLT_WORT.abschluss,
});

const SCHWERE_WORT = NK_SCHWERE_WORT;
const ART_WORT = NK_ART_WORT;

/** Les filtres de la file. Chacun dit CE QU'IL MONTRE, jamais un nombre dans
 *  sa phrase : le compte vit dans la pastille à côté. */
const FILTER = Object.freeze([
  { code: "offen", wort: "Offen", nimmt: (n) => nkStatus(n) !== "geschlossen" },
  // R3.3 (Inhaber, Etappe 2, point 3) : « Wirksamkeit offen » = ce que le bouton
  //  permet de verifier — toutes les mesures declarees faites.
  { code: "wirksamkeit", wort: "Wirksamkeit offen",
    nimmt: (n) => nkStatus(n) === "korrektur_gemeldet" && nkAlleMassnahmenGemeldet(n) },
  { code: "nicht_wirksam", wort: "Nicht wirksam", nimmt: (n) => nkStatus(n) === "wirksamkeit_fehlgeschlagen" },
  { code: "geschlossen", wort: "Geschlossen", nimmt: (n) => nkStatus(n) === "geschlossen" },
  { code: "alle", wort: "Alle", nimmt: () => true },
]);

const text = (v) => String(v == null ? "" : v).trim();
// AUD-D15-004 (04.11.2026) : « 2026-10-30 · p-rolle-einsatzleiter@josan-test.invalid » — l'ISO
// et l'adresse du compte. Le jour s'écrit TT.MM.JJJJ (Berlin) ; une adresse e-mail n'est pas un
// nom : l'écran dit le PROFIL qui a agi (l'e-mail est une donnée personnelle hors de propos ici).
const tag = (iso) => (text(iso) ? berlinDatum(text(iso)) : "");
const wer = (person, rolle) => (/@/.test(text(person)) ? (DROLE_LABEL[text(rolle)] || tt("Konto")) : text(person));

/** Une valeur absente s'ÉCRIT. Elle ne se devine pas et elle ne vaut pas zéro. */
function Wert({ wert, anker = null }) {
  const v = text(wert);
  if (v) return <span className="nk-w" data-anker={anker}>{v}</span>;
  return <span className="nk-offen" data-anker={anker}>{tt("zu ergänzen")}</span>;
}

/** Un geste. Il n'existe à l'écran que s'il mène quelque part, et il DIT
 *  pourquoi il est fermé quand il l'est. */
function Geste({ anker, wort, titel, bereich, drole, schreibRechte, busy, onClick, stark = false }) {
  const erlaubt = darfSchreiben(bereich, drole, schreibRechte);
  const grund = erlaubt
    ? titel
    : `${tt("Dein Profil darf in diesem Bereich nicht schreiben")}: ${tt(
      (SCHREIB_BEREICHE[bereich] && SCHREIB_BEREICHE[bereich].label) || bereich)}`;
  return (
    <button
      type="button"
      className={stark ? "nk-btn nk-btn-stark" : "nk-btn"}
      data-anker={anker}
      disabled={!erlaubt || busy}
      title={grund}
      onClick={onClick}
    >
      {tt(wort)}
    </button>
  );
}

export default function NkRegister({
  drole = "", person = null, schreibRechte = null,
  baustellen = [], mitarbeiter = [], toast = null,
}) {
  useInsertionEffect(() => { nkInfoZielStil(); }, []);   // M3.css-cibles-2 (12.11.2026, wagon W5c) : posée avant la mise en page, une seule fois (patron de gemeinsam/ModulSuche.jsx)
  const qc = useQueryClient();
  const frage = useQuery({ queryKey: NK_QK, queryFn: () => nkListeGelesen() });
  const [filter, setFilter] = useState("offen");
  const [panel, setPanel] = useState(() => (vorlageSehen() ? { geste: "erfassen", vorlage: vorlageSehen() } : null)); useEffect(vorlageWeg, []);     // { geste, id, massnahmeId }
  const [refus, setRefus] = useState(null);
  const [busy, setBusy] = useState(false);

  // LA LISTE N'A PEUT-ÊTRE PAS ÉTÉ LUE. `undefined` tant que la requête n'a
  // pas répondu : on ne compte pas, et on ne rend pas « rien à faire ».
  const gelesen = frage.data !== undefined && !frage.isError;
  // CE QUE CE PROFIL VOIT, et c'est le module qui le dit. L'écran s'ouvre aux
  // quinze profils parce que signaler est ouvert à tous ; mais voir le
  // registre entier n'est pas signaler, et les onze qui ne peuvent que
  // signaler ne voient que ce qu'ils ont eux-mêmes signalé. La règle vit dans
  // `nkSichtbarFuer`, pure et jouée sans DOM : un second juge ici divergerait
  // du premier au premier correctif.
  const alle = useMemo(
    () => nkSichtbarFuer(Array.isArray(frage.data) ? frage.data : [], { drole, person, schreibRechte }),
    [frage.data, drole, person, schreibRechte]);

  const zaehler = useMemo(() => {
    if (!gelesen) return null;
    const z = {};
    for (const f of FILTER) z[f.code] = alle.filter(f.nimmt).length;
    return z;
  }, [alle, gelesen]);

  const sichtbar = useMemo(() => {
    const f = FILTER.find((x) => x.code === filter) || FILTER[0];
    return alle.filter(f.nimmt);
  }, [alle, filter]);

  /** Le chemin UNIQUE vers une porte. Un seul endroit qui appelle, un seul
   *  qui lit le refus : c'est ce qui permet que tous les refus se ressemblent
   *  et qu'aucun ne se perde. */
  // 15.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — LA CLEF DE
  // L'ENVOI, UNE PAR GESTE OUVERT. Deux portes de ce registre EMPILAIENT sur
  // un second depart du meme clic : `massnahmeHinzufuegen` posait `-M01` ET
  // `-M02` pour une decision (donc deux echeances a tenir pour une promise),
  // `erklaerungAnfordern` posait `-E01` ET `-E02` pour une question (donc la
  // personne la recevait deux fois sans savoir a laquelle repondre).
  //  La clef est frappee au premier depart, GARDEE tant que le geste n'a pas
  // reussi — un second clic, un F5 pendant l'envoi, un rejeu de la file
  // hors-ligne repartent avec la MEME, et la porte rend ce qui est deja ecrit.
  // Elle retombe au succes (le panneau se ferme) et quand on referme le
  // panneau a la main : un geste neuf est un envoi neuf.
  //  Elle ne part QU'AUX DEUX PORTES QUI LA LISENT : passer une clef a une
  // porte qui ne la connait pas la ferait voyager dans un argument muet.
  const rufeRef = useRef({});
  const porte = useCallback(async (nom, args) => {
    setBusy(true);
    setRefus(null);
    const avecClef = nom === "massnahmeHinzufuegen" || nom === "erklaerungAnfordern";
    const ruf = avecClef
      ? (rufeRef.current[nom] = rufeRef.current[nom]
        || ("r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)))
      : null;
    try {
      const r = await REGISTER[nom](ruf ? { ...args, clientRequestId: ruf } : args);
      if (r && r.refus) {
        setRefus({ ...r.refus, geste: nom });
        return null;
      }
      if (ruf) delete rufeRef.current[nom];
      zustandNachGeste(); /* das Band « Zuerst: … bewerten » geht mit dem Schritt weg, nicht erst nach einer Minute */ qc.setQueryData(NK_QK, (alt) => nkListeNachGeste(alt, r)); await Promise.all([qc.invalidateQueries({ queryKey: NK_QK }), qc.invalidateQueries({ queryKey: ["audit", "mappe-quellen"] })]);   // R3.4 Q1 : la liste prend le dossier écrit TOUT DE SUITE, puis relit (la Mappe aussi)
      setPanel(null); if (toast && !(r && r.unveraendert)) toast(tt(nkGesteWort(nom)), "ok");   // R3.4 Q1 : chaque geste dit son mot
      return r;
    } catch (e) {
      // Une porte qui LÈVE est un défaut de la porte, pas de l'écran : on le
      // montre au lieu de blanchir la page.
      console.warn("[nk] " + nom, e); setRefus({ ...nkSchreibFehler(e), geste: nom });   // G20 (24 #7) : un refus du serveur en mots allemands, jamais le texte brut (cles, bereiche, teilnamen) ; le brut reste a la console
      return null;
    } finally {
      setBusy(false);
    }
  }, [qc, toast]);

  const schliessenPanel = useCallback(() => {
    rufeRef.current = {}; // panneau referme : le prochain geste est un envoi neuf
    setPanel(null); setRefus(null);
  }, []); const massnahmeFuer = useCallback((id) => { rufeRef.current = {}; setRefus(null); setFilter("offen"); setPanel({ geste: "massnahme", id }); nkHinzeigen(id); }, []);   // Z3 25.12 : « Maßnahme festlegen » oben, derselbe Vorgang wie im Fall

  return (
    <div className="nk" data-anker="nk.schirm">
      <header className="nk-kopf" data-anker="nk.kopf">
        <h3 className="nk-h3">
          {tt("Abweichungen & Maßnahmen")}
          <span className="nk-info" tabIndex={0} role="note"
            title={tt("Jede Abweichung durchläuft sechs Schritte: Erfassung, Bewertung, Sofortmaßnahme, Ursachen, Maßnahmen, geprüfte Wirksamkeit. Eine gemeldete Korrektur schließt nichts.")}>
            ⓘ
          </span>
        </h3>
        <nav className="nk-filter" aria-label={tt("Abweichungen filtern")} data-anker="nk.filter">
          {FILTER.map((f) => (
            <button
              key={f.code}
              type="button"
              className={`nk-f${filter === f.code ? " nk-f-an" : ""}`}
              aria-pressed={filter === f.code}
              data-anker={`nk.filter.${f.code}`}
              onClick={() => setFilter(f.code)}
            >
              <span>{tt(f.wort)}</span>
              {zaehler
                ? <span className="nk-f-z">{zahlOderStrich(zaehler[f.code], QUELLE.abweichungen)}</span>
                : <span className="nk-f-z nk-f-stumm">{tt("nicht gemessen")}</span>}
            </button>
          ))}
        </nav>
        <div className="nk-kopf-akt">
          <Geste
            anker="nk.geste.erfassen" wort="Abweichung erfassen" stark
            titel={tt("Eine Abweichung in das Register aufnehmen — aus einer Kontrolle, einem Ereignis, einer Reklamation oder einer Meldung.")}
            bereich={NK_BEREICH.melden} drole={drole} schreibRechte={schreibRechte} busy={busy}
            onClick={() => { setRefus(null); setPanel({ geste: "erfassen" }); }}
          />
        </div>
      </header><NkWirksamkeitPanel nks={gelesen ? alle : null} massnahme={darfSchreiben(NK_BEREICH.massnahme, drole, schreibRechte) ? massnahmeFuer : null} />{/* Z1 F5b (13.12) : Wirksamkeit gemessen — ist die Abweichung wiedergekommen? (AUS : rien) */}

      {/* LE REFUS, AVEC SON MOTIF. Il vit en tête, sous les filtres, parce
          qu'un refus qu'il faut chercher est un refus qu'on ne lit pas. */}
      {refus
        ? <div className="nk-refus" role="alert" data-anker="nk.refus" data-code={refus.code}>
          <b>{tt("Abgelehnt")}</b>
          <span>{tt(refus.text).replace(/Nichtkonformität/g, "Abweichung")}</span>{/* A6 23.12 : le mot de cet écran ; la règle garde le sien (preuves datées du Gate Sweep) */}
          {refus.grund ? <span className="nk-refus-g">{refus.grund}</span> : null}
        </div>
        : null}

      {panel && panel.geste === "erfassen"
        ? <ErfassenPanel vorlage={panel.vorlage}
          baustellen={baustellen} mitarbeiter={mitarbeiter} busy={busy}
          onAbbrechen={schliessenPanel}
          onErfassen={(a) => porte("erfassen", a)}   /* R3.4 Q1 : le mot vient de la porte, une fois */
          /* (deux lignes rendues par le geste : le mot ne se dit plus ici, il se dit à la porte) */

        />
        : null}

      {!gelesen
        ? <div className="nk-stumm" data-anker="nk.ungelesen">
          <span className="nk-stumm-t">{tt("Register der Abweichungen")}</span>
          <em className="nk-stumm-w">{tt("nicht gemessen")}</em>
        </div>
        : sichtbar.length
          ? <ul className="nk-liste" data-anker="nk.liste">
            {sichtbar.map((n) => (
              <Dossier
                key={n.id} n={n} drole={drole} schreibRechte={schreibRechte} busy={busy}
                panel={panel && panel.id === n.id ? panel : null}
                // S093-6 (BUGS-947) : fermer le panneau par « Abbrechen »
                //  gardait la clef d envoi (`rufeRef`), que seul
                //  `schliessenPanel` remet a zero. Apres un geste qui a LEVE
                //  apres l ecriture, la mesure suivante, DIFFERENTE, repartait
                //  avec la MEME clef : la porte la reconnaissait comme « deja
                //  envoyee » (`unveraendert`) et la jetait en silence — une
                //  mesure corrective perdue, avec son responsable et son
                //  delai. Fermer, c est fermer : la clef part avec le panneau.
                onPanel={(p) => {
                  if (!p) { schliessenPanel(); return; }
                  setRefus(null); setPanel({ ...p, id: n.id });
                }}
                onPorte={porte} mitarbeiter={mitarbeiter}
              />
            ))}
          </ul>
          : <p className="nk-leer" data-anker="nk.leer">
            {tt(oderLuecke("Das Register wurde gelesen: zu diesem Filter steht nichts offen.", QUELLE.abweichungen))}
          </p>}
    </div>
  );
}

// ------------------------------------------------------------
//  UN DOSSIER, ET LES GESTES QUE SON ÉTAT AUTORISE.
// ------------------------------------------------------------
function Dossier({ n, drole, schreibRechte, busy, panel, onPanel, onPorte, mitarbeiter }) {
  const stand = n.status || nkStatus(n);
  const fehlt = Array.isArray(n.fehlendeSchritte) ? n.fehlendeSchritte : [];
  const massnahmen = nkSichtbareMassnahmen(n);
  const geschlossen = stand === "geschlossen";
  const p = (geste) => () => onPanel(panel && panel.geste === geste ? null : { geste });

  return (
    <li className={`nk-d nk-${STATUS_TON[stand] || "info"}`} data-anker="nk.dossier"
      data-nk={n.id} data-such-key={`nk:${n.id}`} data-stand={stand}>
      <div className="nk-d-kopf">
        <b className="nk-d-t">{n.titel}</b>
        <span className="nk-pille" data-anker="nk.status">{tt(STATUS_WORT[stand] || stand)}</span>
      </div> {geschlossen ? null : <HierWennNah ursache="abweichung" dinge={[{ id: `abweichung:${n.id}`, name: n.titel }]} titel={n.titel} ort={n.ziel && n.ziel.bezeichnung ? n.ziel.bezeichnung : ""} />}{/* JUMEAU-2 25.12 */}

      {/* LES NOMS VOYAGENT HORS DU TEXTE : un chantier ne se traduit pas. */}
      <div className="nk-d-meta" data-anker="nk.herkunft">
        <span>{tt(NK_HERKUNFT[n.herkunft && n.herkunft.art] || "")}</span>
        {n.ziel && n.ziel.bezeichnung ? <span>{n.ziel.bezeichnung}</span> : null}
        <span>{tag(n.erfasstAm)}</span>
        {n.erfasstVon ? <span>{wer(n.erfasstVon, n.erfasstRolle)}</span> : null}
      </div>

      {n.beschreibung ? <NkBeschreibung text={n.beschreibung} titel={n.titel} lesbar={isoTageLesbar} /> : null} {n.herkunft && n.herkunft.art === "meldung" ? <NkFoto1214 fileId={n.herkunft.ref} /> : null}{/* ULTRA 14.12 · zwilling:uploads_verbunden_1214 : AUS, rien */}

      {/* R3.3 (Inhaber, Etappe 2 point 5) : les Meldungen qui completent ce
          dossier — qui, quand, quoi. */}
      {Array.isArray(n.ergaenzungen) && n.ergaenzungen.length
        ? <ul className="nk-m-liste" data-anker="nk.ergaenzungen">
          {n.ergaenzungen.map((e, i) => (
            <li key={i} className="nk-m" data-anker="nk.ergaenzung">
              <span><b>{wer(e.von, e.rolle)}</b>{" · "}{tag(e.am)}</span>
              <span className="nk-m-t">{e.beschreibung ? isoTageLesbar(e.beschreibung) : tt("zu ergänzen")}</span> {e.ref ? <NkFoto1214 fileId={e.ref} /> : null}
            </li>
          ))}
        </ul>
        : null}

      <dl className="nk-gitter">
        <div className="nk-paar">
          <dt>{tt("Schwere")}</dt>
          <dd><Wert anker="nk.schwere"
            wert={n.bewertung ? tt(SCHWERE_WORT[n.bewertung.schwere] || n.bewertung.schwere) : ""} /></dd>
        </div>
        <div className="nk-paar">
          <dt>{tt("Wesentlich")}</dt>
          <dd>
            {n.bewertung && n.bewertung.wesentlich === true
              ? <span className="nk-w" data-anker="nk.wesentlich">{tt("Ja")}</span>
              : n.bewertung && n.bewertung.wesentlich === false
                ? <span className="nk-w" data-anker="nk.wesentlich">{tt("Nein")}</span>
                : <span className="nk-offen" data-anker="nk.wesentlich">{tt("zu ergänzen")}</span>}
          </dd>
        </div>
        <div className="nk-paar">
          <dt>{tt("Sofortmaßnahme")}</dt>
          <dd><Wert anker="nk.sofort" wert={n.sofortmassnahme ? n.sofortmassnahme.text : ""} /></dd>
        </div>
        <div className="nk-paar">
          <dt>{tt("Wirksamkeit")}</dt>
          <dd>
            {n.wirksamkeit
              ? <span className="nk-w" data-anker="nk.wirksamkeit">
                {tt(nkWirksamkeitWort(n))}
              </span>
              : <span className="nk-offen" data-anker="nk.wirksamkeit">{tt("Nicht geprüft")}</span>}
          </dd>
        </div>
      </dl>{n.bewertung && n.bewertung.begruendung ? <p className="nk-d-grund" data-anker="nk.begruendung">{tt("Begründung")}: {n.bewertung.begruendung}</p> : null /* A6 23.12 : saisie, enregistrée, et nulle part relue */}{n.ursache ? <NkUrsache n={n} /> : null}{/* AUDIT2-1113 A2-outils-02 */}

      {/* CE QUI MANQUE SE NOMME. Le bordereau du Nachweis-Paket lit la même
          liste : un dossier à moitié rempli ne se lit pas comme un dossier
          traité. */}
      {fehlt.length
        ? <div className="nk-fehlt" data-anker="nk.fehlt">
          {fehlt.map((f) => (
            <span key={f} className="nk-fehlt-p" data-anker={`nk.fehlt.${f}`}>
              {tt(FEHLT_WORT[f] || f)}
            </span>
          ))}
        </div>
        : null}

      {massnahmen.length
        ? <ul className="nk-m-liste" data-anker="nk.massnahmen">
          {massnahmen.map((m) => (
            <li key={m.id} className="nk-m" data-anker="nk.massnahme" data-massnahme={m.id}>
              <span className="nk-m-art">{tt(ART_WORT[m.art] || m.art)}</span>
              <span className="nk-m-t">{m.text}</span>
              <span className="nk-m-v">{m.verantwortlich}</span>
              <span className="nk-m-f">{tag(m.frist)}</span>
              <span className={m.gemeldetAm ? "nk-m-s nk-m-ok" : "nk-m-s"} data-anker="nk.massnahme.stand">
                {tt(m.gemeldetAm ? "Erledigt gemeldet" : "Offen")}
              </span>{m.gemeldetAm ? <MassnahmeErgebnis m={m} datum={tag} geste={geschlossen ? null : (wort, titel) => <Geste anker="nk.geste.ergebnis" wort={wort} titel={titel} bereich={NK_BEREICH.massnahme} drole={drole} schreibRechte={schreibRechte} busy={busy} onClick={() => onPanel({ geste: "ergebnis", massnahmeId: m.id })} />} /> : null}
              {!m.gemeldetAm && !geschlossen
                ? <Geste anker="nk.geste.korrektur" wort="Erledigt melden"
                  titel={tt("Melden, dass diese Maßnahme durchgeführt wurde. Das schließt das Dossier nicht.")}
                  bereich={NK_BEREICH.massnahme} drole={drole} schreibRechte={schreibRechte} busy={busy}
                  onClick={() => onPanel({ geste: "korrektur", massnahmeId: m.id })} />
                : null}{!m.gemeldetAm && !geschlossen ? <Geste anker="nk.geste.frist" wort="Frist ändern" titel={tt("Dieser Maßnahme einen anderen Tag geben. Die alte Frist bleibt im Vorgang stehen.")} bereich={NK_BEREICH.massnahme} drole={drole} schreibRechte={schreibRechte} busy={busy} onClick={() => onPanel({ geste: "frist", massnahmeId: m.id })} /> : null}
              {!geschlossen
                ? <Geste anker="nk.geste.zuruecknehmen" wort="Zurückziehen"
                  titel={tt("Diese Maßnahme zurückziehen — mit Grund.")}
                  // R3.3 : la porte `massnahmeZurueckziehen` garde
                  //  `nichtkonformitaet_massnahme` ; le bouton demandait
                  //  `nichtkonformitaet` et restait ferme a l Einsatzleitung.
                  bereich={NK_BEREICH.massnahme} drole={drole} schreibRechte={schreibRechte} busy={busy}
                  onClick={() => onPanel({ geste: "zuruecknehmen", massnahmeId: m.id })} />
                : null}
            </li>
          ))}
        </ul>
        : null}

      {/* 07.10.2026 — LES EXPLICATIONS DEMANDÉES (concept QM, table des rôles :
          « recueillir les explications »). Chaque question, à qui, et sa
          réponse — ou l'attente, dite. */}
      {Array.isArray(n.erklaerungen) && n.erklaerungen.length
        ? <ul className="nk-m-liste" data-anker="nk.erklaerungen">
          {n.erklaerungen.map((e) => (
            <li key={e.id} className="nk-m" data-anker="nk.erklaerung" data-erklaerung={e.id}>
              <span><b>{e.name || e.maId}</b>{" · "}{e.frage}</span>
              {e.zurueckgezogenAm
                ? <span className="nk-m-s" data-anker="nk.erklaerung.zurueckgezogen">
                  {tt("Zurückgezogen")}{e.zurueckgezogenGrund ? " · " + e.zurueckgezogenGrund : ""}</span>
                : e.antwortAm
                  ? <span className="nk-m-s nk-m-ok" data-anker="nk.erklaerung.antwort">{e.antwort}</span>
                  : <span className="nk-m-s" data-anker="nk.erklaerung.offen">{tt("Antwort ausstehend")}</span>}
              {!geschlossen && !e.antwortAm && !e.zurueckgezogenAm
                ? <Geste anker="nk.geste.erklaerung-zurueck" wort="Frage zurückziehen"
                  titel={tt("Die Frage zurückziehen — mit Grund. Sie bleibt im Dossier, als zurückgezogen.")}
                  bereich={NK_BEREICH.bearbeiten} drole={drole} schreibRechte={schreibRechte} busy={busy}
                  onClick={() => onPanel({ geste: "erklaerung-zurueck", massnahmeId: e.id })} />
                : null}
            </li>
          ))}
        </ul>
        : null}

      <div className="nk-d-akt">
        {!geschlossen && !n.bewertung
          ? <Geste anker="nk.geste.bewerten" wort="Bewerten" stark
            titel={tt("Schwere und Wesentlichkeit im Sinne des Auftraggebers festhalten.")}
            bereich={NK_BEREICH.bearbeiten} drole={drole} schreibRechte={schreibRechte} busy={busy}
            onClick={p("bewerten")} />
          : null}
        {!geschlossen && !n.sofortmassnahme
          ? <Geste anker="nk.geste.sofort" wort="Sofortmaßnahme"
            titel={tt("Was wurde sofort getan, um den Zustand zu beenden?")}
            bereich={NK_BEREICH.massnahme} drole={drole} schreibRechte={schreibRechte} busy={busy}
            onClick={p("sofort")} />
          : null}
        {!geschlossen
          ? <Geste anker="nk.geste.ursache" wort="Ursachen festhalten"
            titel={tt("Die fünf Warum, geschrieben. Eine Ursachenanalyse ohne Worte ist keine.")}
            bereich={NK_BEREICH.bearbeiten} drole={drole} schreibRechte={schreibRechte} busy={busy}
            onClick={p("ursache")} />
          : null}
        {!geschlossen
          ? <Geste anker="nk.geste.erklaerung" wort="Erklärung anfordern"
            titel={tt("Eine Person um ihre Erklärung bitten. Das ist keine Sanktion: sie erklärt, sie wird nicht beurteilt.")}
            bereich={NK_BEREICH.bearbeiten} drole={drole} schreibRechte={schreibRechte} busy={busy}
            onClick={p("erklaerung")} />
          : null}
        {!geschlossen
          ? <Geste anker="nk.geste.massnahme" wort="Maßnahme hinzufügen"
            titel={tt("Eine Korrektur oder Vorbeugung mit verantwortlicher Person und Frist.")}
            bereich={NK_BEREICH.massnahme} drole={drole} schreibRechte={schreibRechte} busy={busy}
            onClick={p("massnahme")} />
          : null}
        {/* S093-7 (BUGS-947) — APRES UN « NON », LE BOUTON NE REVENAIT JAMAIS.
            La porte exigeait `!n.wirksamkeit`, et AUCUN geste de cet ecran ne
            remet ce champ a zero : une fois la verification concluant NON, le
            dossier ne pouvait plus etre verifie DEPUIS CET ECRAN, et
            `schliessen` refusait pour toujours (wirksamkeit_fehlgeschlagen).
            Le magasin, lui, accepte une nouvelle verification : il n a jamais
            refuse d ecraser un verdict (`wirksamkeitPruefen`). C etait donc
            l ecran qui fermait la seule issue. Le bouton revient des que le
            verdict n est pas « wirksam », et avec JOSAN-V2-R10 le dossier
            reclame lui-meme ce second controle. */}
        {!geschlossen && (!n.wirksamkeit || n.wirksamkeit.wirksam !== true)
          && nkAlleMassnahmenGemeldet(n)
          ? <Geste anker="nk.geste.wirksamkeit" wort="Wirksamkeit prüfen" stark
            titel={tt("Mit Nachweis festhalten, ob die Maßnahme gewirkt hat — sie kann auch NICHT gewirkt haben.")}
            bereich={NK_BEREICH.bearbeiten} drole={drole} schreibRechte={schreibRechte} busy={busy}
            onClick={p("wirksamkeit")} />
          : null}
        {/* AUD-D15-001 (04.11.2026) — LE BOUTON MANQUAIT SANS UN MOT. La règle
            (Inhaber-Entscheid 27.10, R3.3 point 3 : toutes les mesures d'abord)
            reste ; l'écran dit maintenant POURQUOI « Wirksamkeit prüfen » n'est
            pas là, et QUI doit agir — la Korrektur automatique d'une Kontrolle
            porte le nom d'une autre personne que le QM. */}
        {!geschlossen && (!n.wirksamkeit || n.wirksamkeit.wirksam !== true)
          && !nkAlleMassnahmenGemeldet(n) && nkSichtbareMassnahmen(n).length
          ? <span className="nk-panel-hinweis" data-anker="nk.wirksamkeit-wartet">
            {tt("Wirksamkeit prüfbar, sobald alle Maßnahmen erledigt gemeldet sind — offen bei:")}{" "}
            {[...new Set(nkSichtbareMassnahmen(n).filter((m) => !m.gemeldetAm)
              .map((m) => m.verantwortlich || "—"))].join(", ")}</span>
          : null}
        {!geschlossen
          ? <SchliessenLassen n={n} darf={darfSchreiben(NK_BEREICH.abschluss, drole, schreibRechte)}><Geste anker="nk.geste.schliessen" wort="Dossier schließen"
            titel={tt(fixGros3An() ? "Schließen — mit bestätigter Wirksamkeit; fehlt ein Schritt, nur mit begründeter Ausnahme. Eine gemeldete Korrektur reicht nicht." : "Schließen — nur mit bestätigter Wirksamkeit. Eine gemeldete Korrektur reicht nicht.")}
            bereich={NK_BEREICH.abschluss} drole={drole} schreibRechte={schreibRechte} busy={busy}
            onClick={p("schliessen")} /></SchliessenLassen>
          : <Geste anker="nk.geste.wiedereroeffnen" wort="Wieder öffnen"
            titel={tt("Ein geschlossenes Dossier wieder öffnen — mit Grund.")}
            bereich={NK_BEREICH.abschluss} drole={drole} schreibRechte={schreibRechte} busy={busy}
            onClick={p("wiedereroeffnen")} />}
      </div>

      {panel
        ? <GestenPanel
          /* S093-8 (BUGS-947) : sans clef, React reutilise le MEME element a la
             meme place quand le geste ou la mesure change — avec ses
             `useState` (le texte, le nachweis, la date). Celui qui annulait
             « Korrektur melden » sur une mesure et ouvrait la meme porte sur
             une AUTRE y retrouvait le texte de la premiere, et pouvait
             l envoyer sans le relire. Une clef par (geste, mesure) : chaque
             panneau s ouvre vide, comme il le promet. */
          key={panel.geste + ":" + (panel.massnahmeId || "")}
          geste={panel.geste} massnahmeId={panel.massnahmeId || ""} n={n} busy={busy}
          mitarbeiter={mitarbeiter}
          onAbbrechen={() => onPanel(null)}
          onPorte={onPorte}
        />
        : null}
    </li>
  );
}

// ------------------------------------------------------------
//  LES PANNEAUX. « Toute décision à plusieurs champs passe dans un
//  panneau » (charte 4B, point 5). Chacun porte SES champs et rien de plus.
// ------------------------------------------------------------
function Feld({ label, children, anker = null }) {
  return (
    <label className="nk-feld" data-anker={anker}>
      <span className="nk-feld-l">{tt(label)}</span>
      {children}
    </label>
  );
}

// 01.10.2026 · QM3 — UN BOUTON QUI REFUSE DIT POURQUOI (S38).
//  Le panneau posait `disabled={busy || !kannSenden}` sans un mot : l'écran
//  gelait le bouton et laissait le lecteur chercher lequel de ses champs
//  manquait. Chaque appelant nomme donc son motif, et le motif n'apparaît que
//  pour le refus de RÈGLE : l'attente d'un envoi en cours (`busy`) est
//  passagère, et une attente n'est pas un refus.
const NK_ERST_WIRKSAMKEIT = "Noch nicht zu schließen: Erst muss geprüft und bestätigt sein, dass die Maßnahme gewirkt hat. Eine Ausnahme ersetzt das nicht."; function PanelRahmen({ anker, titel, busy, onAbbrechen, onSenden, senden, kannSenden = true, grund = "", folge = null, children }) {
  return (
    <div className="nk-panel" data-anker={anker}>
      <b className="nk-panel-t">{tt(titel)}</b>
      {children} {folge ? <FolgenTor geste="haus" folge={folgeFuer(folge[0], folge[1], senden)} onTun={(fo) => { if (busy || !kannSenden) return false; Promise.resolve(onSenden()).then((r) => { if (r) folgeTun(fo); }); return true; }} /> : null}{/* JUMEAU-2 25.12 : was der Schritt auslöst */}
      <div className="nk-panel-akt">
        <button type="button" className="nk-btn" onClick={onAbbrechen} disabled={busy}
          data-anker="nk.panel.abbrechen">{tt("Abbrechen")}</button>
        <button type="button" className="nk-btn nk-btn-stark" onClick={onSenden}
          disabled={busy || !kannSenden} title={kannSenden ? "" : tt(grund)}
          data-anker="nk.panel.senden">{tt(senden)}</button>
      </div>
    </div>
  );
}

export function GestenPanel({ geste, massnahmeId, n, busy, mitarbeiter, onAbbrechen, onPorte }) {
  const [schwere, setSchwere] = useState("");
  const [wesentlich, setWesentlich] = useState("");
  const [begruendung, setBegruendung] = useState("");
  const [eins, setEins] = useState("");
  const [warum, setWarum] = useState(() => warumVorher(n));   // AUDIT2-1113 A2-outils-02 : le panneau repart des « Warum » déjà écrits (voir la fin du fichier)
  const [ergebnis, setErgebnis] = useState(() => String((n && n.ursache && n.ursache.ergebnis) || ""));
  const [art, setArt] = useState("korrektur");
  const [verantwortlich, setVerantwortlich] = useState("");
  const [frist, setFrist] = useState("");
  const [wirksam, setWirksam] = useState("");
  const [nachweis, setNachweis] = useState("");

  const id = n.id;

  if (geste === "bewerten") {
    return (
      <PanelRahmen anker="nk.panel.bewerten" folge={["nk_bewerten", { n }]} titel="Bewerten" senden="Bewertung festhalten"
        busy={busy} onAbbrechen={onAbbrechen}
        kannSenden={!!schwere && wesentlich !== ""} grund="Schwere und Wesentlichkeit fehlen."
        onSenden={() => onPorte("bewerten", {
          id, schwere, wesentlich: wesentlich === "ja", begruendung,
        })}>
        <Feld label="Schwere" anker="nk.panel.schwere">
          <JosanWahl className="nk-inp" value={schwere} onChange={(e) => setSchwere(e.target.value)}>
            <option value="">{tt("Bitte wählen")}</option>
            {NK_SCHWERE.map((s) => <option key={s} value={s}>{tt(SCHWERE_WORT[s])}</option>)}
          </JosanWahl>
        </Feld>
        <Feld label="Wesentlich im Sinne des Auftraggebers" anker="nk.panel.wesentlich">
          <JosanWahl className="nk-inp" value={wesentlich} onChange={(e) => setWesentlich(e.target.value)}>
            <option value="">{tt("Bitte wählen")}</option>
            <option value="ja">{tt("Ja")}</option>
            <option value="nein">{tt("Nein")}</option>
          </JosanWahl>
        </Feld>
        <Feld label="Begründung" anker="nk.panel.begruendung">
          <textarea className="nk-inp" rows={2} value={begruendung}
            onChange={(e) => setBegruendung(e.target.value)} />
        </Feld>
      </PanelRahmen>
    );
  }

  if (geste === "sofort") {
    return (
      <PanelRahmen anker="nk.panel.sofort" folge={["nk_sofort", { n }]} titel="Sofortmaßnahme" senden="Festhalten"
        busy={busy} onAbbrechen={onAbbrechen} kannSenden={!!eins.trim()}
        grund="Das Feld ist noch leer."
        onSenden={() => onPorte("sofortmassnahme", { id, text: eins })}>
        <Feld label="Was wurde sofort getan?" anker="nk.panel.sofort-text">
          <textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.target.value)} />
        </Feld>
      </PanelRahmen>
    );
  }

  if (geste === "ursache") {
    return (
      <PanelRahmen anker="nk.panel.ursache" folge={["nk_ursache", { n }]} titel="Ursachenanalyse" senden="Ursachen festhalten"
        busy={busy} onAbbrechen={onAbbrechen} kannSenden={warum.some((w) => w.trim())}
        grund="Keine Ursache genannt."
        onSenden={() => onPorte("ursacheFesthalten", {
          id, warum: warum.map((w) => w.trim()).filter(Boolean), ergebnis,
        })}>
        {warum.map((w, i) => (
          <Feld key={i} label={`${i + 1}. ${tt("Warum?")}`} anker={`nk.panel.warum.${i + 1}`}>
            <input className="nk-inp" type="text" value={w}
              onChange={(e) => setWarum(warum.map((x, j) => (j === i ? e.target.value : x)))} />
          </Feld>
        ))}
        <Feld label="Ergebnis" anker="nk.panel.ergebnis">
          <textarea className="nk-inp" rows={2} value={ergebnis}
            onChange={(e) => setErgebnis(e.target.value)} />
        </Feld>
      </PanelRahmen>
    );
  }

  if (geste === "massnahme") { const perId = fixGros3An() && (mitarbeiter || []).length > 0, vId = perId ? verantwortlichNachId(mitarbeiter, verantwortlich) : null;   // gros-3 n°6 : sous la clé, l'option porte l'ID (deux homonymes restent deux personnes)
    return (
      <PanelRahmen anker="nk.panel.massnahme" folge={["nk_massnahme", { n }]} titel="Maßnahme hinzufügen" senden="Maßnahme festhalten"
        busy={busy} onAbbrechen={onAbbrechen}
        kannSenden={!!eins.trim() && (perId ? !!vId : !!verantwortlich.trim()) && !!frist}
        grund="Maßnahme, Verantwortlicher oder Frist fehlt."
        onSenden={() => onPorte("massnahmeHinzufuegen", perId ? { id, art, text: eins, verantwortlich: vId ? vId.name : "", frist, ...(vId ? { verantwortlichId: vId.verantwortlichId } : {}) } : {
          id, art, text: eins, verantwortlich, frist, ...nkVerantwortlichArg(mitarbeiter, verantwortlich),   // L7 v2 (C38) : AUS = {}
        })}>
        <Feld label="Art" anker="nk.panel.art">
          <JosanWahl className="nk-inp" value={art} onChange={(e) => setArt(e.target.value)}>
            {NK_MASSNAHME_ART.map((a) => <option key={a} value={a}>{tt(ART_WORT[a])}</option>)}
          </JosanWahl>
        </Feld>
        <Feld label="Maßnahme" anker="nk.panel.massnahme-text">
          <textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.target.value)} />
        </Feld>
        <Feld label="Verantwortlich" anker="nk.panel.verantwortlich">
          {(mitarbeiter || []).length ? <JosanWahl className="nk-inp" value={verantwortlich} onChange={(e) => setVerantwortlich(e.target.value)}>   {/* 04.11.2026 · AUD-D15-007 : une PERSONNE de l'annuaire, plus un texte libre */}
            <option value="">{tt("— Person wählen —")}</option>
            {(mitarbeiter || []).filter((m) => m && m.name && (!perId || m.id)).map((m) => <option key={m.id || m.name} value={perId ? m.id : m.name}>{m.name}</option>)}
          </JosanWahl> : <input className="nk-inp" type="text" value={verantwortlich}
            onChange={(e) => setVerantwortlich(e.target.value)} />}   {/* annuaire non lu : la saisie reste possible */}
        </Feld>
        <Feld label="Frist" anker="nk.panel.frist">
          {/* 01.10.2026 · QM3 — LA DATE PASSE PAR LE CHAMP DE LA MAISON.
              J'avais posé un `input` de date nu : il rend le calendrier du
              navigateur, qui n'affiche ni la forme allemande ni le repli des
              appareils qui n'ont pas ce type. DatumFeld est le seul endroit du
              dépôt où une date se saisit, et la chaîne du banc le tient. */}
          <DatumFeld className="nk-inp" value={frist} onChange={(e) => setFrist(e.target.value)} />
        </Feld>
      </PanelRahmen>
    );
  }

  if (geste === "erklaerung") {
    // S094-1 (BUGS-947) : l option portait `m.name || m.id` et le `find`
    //  rapprochait sur cette valeur. Deux salaries homonymes — frequent sur un
    //  chantier, et la maison en a — faisaient toujours partir la question au
    //  PREMIER des deux : un homme devait s expliquer sur l ecart d un autre,
    //  et celui qu on voulait interroger n etait jamais prevenu. Les clefs
    //  d option se percutaient par-dessus. L option porte donc l IDENTIFIANT,
    //  qui est unique, et le nom reste ce qu on LIT.
    const wahl = (mitarbeiter || []).find((m) => m && m.id === verantwortlich) || null;
    return (
      <PanelRahmen anker="nk.panel.erklaerung" folge={["nk_erklaerung", { n }]} titel="Erklärung anfordern" senden="Frage senden"
        busy={busy} onAbbrechen={onAbbrechen}
        kannSenden={!!wahl && !!eins.trim()}
        grund="Person oder Frage fehlt."
        onSenden={() => onPorte("erklaerungAnfordern", {
          id, maId: (wahl && wahl.id) || "", name: (wahl && (wahl.name || wahl.id)) || "", frage: eins,
        })}>
        <Feld label="Person" anker="nk.panel.erklaerung-person">
          <JosanWahl className="nk-inp" value={verantwortlich} onChange={(e) => setVerantwortlich(e.target.value)}>
            <option value="">{tt("Person wählen")}</option>
            {(mitarbeiter || []).filter((m) => m && m.id).map((m) => (
              <option key={m.id} value={m.id}>{m.name || m.id}</option>))}
          </JosanWahl>
        </Feld>
        <Feld label="Frage" anker="nk.panel.erklaerung-frage">
          <textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.target.value)} />
        </Feld>
      </PanelRahmen>
    );
  }

  if (geste === "erklaerung-zurueck") {
    return (
      <PanelRahmen anker="nk.panel.erklaerung-zurueck" folge={["nk_erklaerung_zurueck", { n }]} titel="Frage zurückziehen" senden="Zurückziehen"
        busy={busy} onAbbrechen={onAbbrechen}
        kannSenden={!!eins.trim()}
        grund="Ohne Grund: warum wird die Frage zurückgezogen?"
        onSenden={() => onPorte("erklaerungZurueckziehen", { id, erklaerungId: massnahmeId, grund: eins })}>
        <Feld label="Grund" anker="nk.panel.erklaerung-zurueck-grund">
          <textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.target.value)} />
        </Feld>
      </PanelRahmen>
    );
  }

  if (geste === "korrektur") {
    return (
      <PanelRahmen anker="nk.panel.korrektur" folge={["nk_erledigt", { n, massnahmeId }]} titel="Erledigt melden" senden="Als erledigt melden"
        busy={busy} onAbbrechen={onAbbrechen}
        onSenden={() => onPorte("korrekturMelden", { id, massnahmeId, text: eins })}>
        <p className="nk-panel-hinweis">
          {tt("Eine gemeldete Korrektur schließt nichts: die Wirksamkeit wird getrennt geprüft.")}
        </p>
        <Feld label="Anmerkung" anker="nk.panel.korrektur-text">
          <textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.target.value)} />
        </Feld>
      </PanelRahmen>
    );
  }

  if (geste === "ergebnis") return <ErgebnisPanel n={n} massnahmeId={massnahmeId} busy={busy} onAbbrechen={onAbbrechen} onPorte={onPorte} Rahmen={PanelRahmen} Feld={Feld} />; if (geste === "frist") return <FristPanel n={n} massnahmeId={massnahmeId} busy={busy} onAbbrechen={onAbbrechen} onPorte={onPorte} Rahmen={PanelRahmen} Feld={Feld} />; if (geste === "zuruecknehmen") {
    return (
      <PanelRahmen anker="nk.panel.zuruecknehmen" folge={["nk_zurueck", { n, massnahmeId }]} titel="Maßnahme zurückziehen" senden="Zurückziehen"
        busy={busy} onAbbrechen={onAbbrechen} kannSenden={!!eins.trim()}
        grund="Das Feld ist noch leer."
        onSenden={() => onPorte("massnahmeZurueckziehen", { id, massnahmeId, grund: eins })}>
        <Feld label="Grund" anker="nk.panel.ruecknahmegrund">
          <textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.target.value)} />
        </Feld>
      </PanelRahmen>
    );
  }

  if (geste === "wirksamkeit") {
    return (
      <PanelRahmen anker="nk.panel.wirksamkeit" folge={["nk_wirksam", { n, wirksam }]} titel="Wirksamkeit prüfen" senden="Prüfung festhalten"
        busy={busy} onAbbrechen={onAbbrechen} kannSenden={wirksam !== "" && !!nachweis.trim()}
        grund="Urteil oder Nachweis fehlt."
        onSenden={() => onPorte("wirksamkeitPruefen", {
          id, wirksam: wirksam === "ja", nachweis, text: eins,
        })}>
        <Feld label="Hat die Maßnahme gewirkt?" anker="nk.panel.wirksam">
          <JosanWahl className="nk-inp" value={wirksam} onChange={(e) => setWirksam(e.target.value)}>
            <option value="">{tt("Bitte wählen")}</option>
            <option value="ja">{tt("Ja, bestätigt")}</option>
            <option value="nein">{tt("Nein, nicht wirksam")}</option>
          </JosanWahl>
        </Feld>
        <Feld label="Nachweis" anker="nk.panel.nachweis">
          <input className="nk-inp" type="text" value={nachweis}
            onChange={(e) => setNachweis(e.target.value)} />
        </Feld>
        <Feld label="Anmerkung" anker="nk.panel.wirksamkeit-text">
          <textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.target.value)} />
        </Feld>
      </PanelRahmen>
    );
  }

  if (geste === "schliessen") {
    // AUD-D15-002 (04.11.2026) : les étapes R13 manquantes se nomment ICI, et la
    // clôture sans elles exige une Ausnahme motivée (la porte `schliessen` la refuse sinon).
    const offen = nkSchritteVorAbschluss(n); const wirkt = !!(n.wirksamkeit && n.wirksamkeit.wirksam === true) && !nkFehlendeSchritte(n).includes("wirksamkeit");   // A2 1223 : la porte refuse toujours sans Wirksamkeit bestätigte ; l'écran le dit avant, il ne demande plus une Ausnahme pour rien
    return (
      <PanelRahmen anker="nk.panel.schliessen" folge={["nk_schliessen", { n }]} titel="Dossier schließen" senden="Schließen"
        busy={busy} onAbbrechen={onAbbrechen}
        kannSenden={wirkt && (!offen.length || !!begruendung.trim())}
        grund={wirkt ? "Begründung der Ausnahme fehlt." : NK_ERST_WIRKSAMKEIT}
        onSenden={() => onPorte("schliessen", { id, text: eins, ausnahme: offen.length ? begruendung : "" })}>
        <p className="nk-panel-hinweis">
          {tt(!wirkt ? NK_ERST_WIRKSAMKEIT : fixGros3An() ? "Geschlossen wird mit bestätigter Wirksamkeit. Fehlt ein Schritt, schließt nur eine begründete Ausnahme." : "Geschlossen wird nur mit bestätigter Wirksamkeit. Fehlt sie, nennt die Ablehnung den Grund.")}
        </p>
        {offen.length
          ? <p className="nk-panel-hinweis" data-anker="nk.panel.schliessen-offen">
            {offen.map((k) => tt(NK_FEHLT_WORT[k] || k)).join(" · ")}</p>
          : null}
        {wirkt ? <Feld label="Anmerkung" anker="nk.panel.schliessen-text">
          <textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.target.value)} />
        </Feld> : null}
        {wirkt && offen.length
          ? <Feld label="Begründung der Ausnahme" anker="nk.panel.schliessen-ausnahme">
            <textarea className="nk-inp" rows={2} value={begruendung} onChange={(e) => setBegruendung(e.target.value)} />
          </Feld>
          : null}
      </PanelRahmen>
    );
  }

  if (geste === "wiedereroeffnen") {
    return (
      <PanelRahmen anker="nk.panel.wiedereroeffnen" folge={["nk_wieder", { n }]} titel="Wieder öffnen" senden="Wieder öffnen"
        busy={busy} onAbbrechen={onAbbrechen} kannSenden={!!eins.trim()}
        grund="Das Feld ist noch leer."
        onSenden={() => onPorte("wiedereroeffnen", { id, grund: eins })}>
        <Feld label="Grund" anker="nk.panel.oeffnungsgrund">
          <textarea className="nk-inp" rows={2} value={eins} onChange={(e) => setEins(e.target.value)} />
        </Feld>
      </PanelRahmen>
    );
  }

  return null;
}

// ------------------------------------------------------------
//  LA SAISIE. Sept origines, trois sortes d'objet — celles que le refus du
//  module nomme lui-même : « zu welcher Baustelle, Person oder Sache ».
// ------------------------------------------------------------
const ZIEL_ART = Object.freeze([
  // R3.3 : « baustelle » comme la Meldung du Mitarbeiter, la Demo-Welt et la vue du chantier (smart/verbunden.js) ; l id est le TITRE du Kasten, pas un numero d Akte.
  { art: "baustelle", wort: "Baustelle" },
  { art: "person", wort: "Person" },
  { art: "sache", wort: "Sache" },
]);

function ErfassenPanel({ vorlage = null, baustellen, mitarbeiter, busy, onAbbrechen, onErfassen }) {
  useEffect(() => { const e = vorlage && document.querySelector("[data-anker='nk.panel.erfassen']"); if (e) { e.style.setProperty("scroll-margin-top", "5rem"); e.scrollIntoView({ block: "start" }); } }, [vorlage]);   // la feuille remplie arrive sous les yeux
  const [start] = useState(() => felderAus(vorlage, baustellen));   // A2 1223 : « Als Abweichung festhalten » arrive rempli ; rien n'est écrit avant « Erfassen »
  const [herkunft, setHerkunft] = useState(start.herkunft);
  const [zielArt, setZielArt] = useState(start.zielArt), [zielId, setZielId] = useState(start.zielId);
  const [titel, setTitel] = useState(start.titel), [beschreibung, setBeschreibung] = useState(start.beschreibung);

  // S094-2 (BUGS-947) : `id: b.id || b.name` donnait le NOM comme identifiant
  //  aux entrees qui n en ont pas. Deux chantiers sans identifiant et de meme
  //  nom — donnee inhabituelle, mais le depot en porte — partageaient alors une
  //  clef React et une valeur d option : l ecart partait sur l un des deux au
  //  hasard, et le dossier visait un objet que personne ne pouvait retrouver.
  //  On ne montre que ce qu on peut DESIGNER : les entrees sans identifiant
  //  sont ecartees, plutot que de fabriquer un identifiant qui n en est pas un.
  const kandidaten = zielArt === "baustelle"
    ? (baustellen || []).filter((b) => b && b.id).map((b) => ({ id: b.id, name: b.name || b.id }))
    : zielArt === "person"
      ? (mitarbeiter || []).filter((m) => m && m.id).map((m) => ({ id: m.id, name: m.name || m.id }))
      : [];

  const bezeichnung = (kandidaten.find((k) => k.id === zielId) || {}).name || zielId;

  return (
    <PanelRahmen anker="nk.panel.erfassen" titel="Abweichung erfassen" senden="Erfassen"
      busy={busy} onAbbrechen={onAbbrechen}
      kannSenden={!!herkunft && !!titel.trim() && !!zielId.trim()}
      grund="Herkunft, Titel oder Ziel fehlt."
      onSenden={() => onErfassen({
        herkunft, ziel: { art: zielArt, id: zielId, bezeichnung }, titel, beschreibung,
      })}>
      {vorlage && !herkunft ? <p className="nk-d-grund" role="status" data-anker="nk.panel.fehlt">{tt("Wähle noch die Herkunft, dann „Erfassen“.")}</p> : null}<Feld label="Herkunft" anker="nk.panel.herkunft">
        <JosanWahl className="nk-inp" value={herkunft} onChange={(e) => setHerkunft(e.target.value)}>
          <option value="">{tt("Bitte wählen")}</option>
          {Object.keys(NK_HERKUNFT).map((h) => (
            <option key={h} value={h}>{tt(NK_HERKUNFT[h])}</option>
          ))}
        </JosanWahl>
      </Feld>
      <Feld label="Bezug" anker="nk.panel.ziel-art">
        <JosanWahl className="nk-inp" value={zielArt}
          onChange={(e) => { setZielArt(e.target.value); setZielId(""); }}>
          {ZIEL_ART.map((z) => <option key={z.art} value={z.art}>{tt(z.wort)}</option>)}
        </JosanWahl>
      </Feld>
      <Feld label="Welcher Bezug?" anker="nk.panel.ziel">
        {kandidaten.length
          ? <JosanWahl className="nk-inp" value={zielId} onChange={(e) => setZielId(e.target.value)}>
            <option value="">{tt("Bitte wählen")}</option>
            {kandidaten.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
          </JosanWahl>
          : <input className="nk-inp" type="text" value={zielId}
            onChange={(e) => setZielId(e.target.value)} />}
      </Feld>
      <Feld label="Titel" anker="nk.panel.titel">
        <input className="nk-inp" type="text" value={titel} onChange={(e) => setTitel(e.target.value)} />
      </Feld>
      <Feld label="Beschreibung" anker="nk.panel.beschreibung">
        <textarea className="nk-inp" rows={3} value={beschreibung}
          onChange={(e) => setBeschreibung(e.target.value)} />
      </Feld>
    </PanelRahmen>
  );
}

// AUDIT2-1113 A2-outils-02 — posé en FIN de fichier (les lignes du haut sont citées par numéro).
// Les « Warum » déjà écrits : le panneau en repart, et le dossier les montre. La porte
// `ursacheFesthalten` REMPLACE l'analyse : un panneau vide les effaçait sans le dire.
function warumVorher(n) {
  const alt = (n && n.ursache && Array.isArray(n.ursache.warum) ? n.ursache.warum : []).map((w) => String(w || ""));
  return alt.length >= 5 ? alt : [...alt, ...Array(5 - alt.length).fill("")];
}
function NkUrsache({ n }) {
  const w = n && n.ursache && Array.isArray(n.ursache.warum) ? n.ursache.warum : [];
  if (!w.length) return null;
  return (
    <ol className="nk-m-liste" data-anker="nk.ursache">
      {w.map((x, i) => (
        <li key={i} className="nk-m" data-anker="nk.ursache.warum">
          <span className="nk-m-art">{tt("Warum?")}</span>
          <span className="nk-m-t">{x}</span>
        </li>
      ))}
      {n.ursache.ergebnis
        ? <li className="nk-m" data-anker="nk.ursache.ergebnis">
          <span className="nk-m-art">{tt("Ergebnis")}</span>
          <span className="nk-m-t">{n.ursache.ergebnis}</span>
        </li>
        : null}
    </ol>
  );
}
