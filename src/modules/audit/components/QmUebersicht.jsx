// ============================================================
//  QM3 · 01.10.2026 — L'ÜBERSICHT DU QUALITÄTSMANAGEMENT.
//
//  CE QUE PROPRIETAIRE A DEMANDÉ, ses mots : « Il manque un module dans ce profil
//  qui guide le Qualitätsmanager à avoir un Übersicht general de tt ce qu il a
//  a faire… il doit avoir en quelque sorte un QM assistant qui le guide dans
//  son analyse. »
//
//  CE QUI MANQUAIT VRAIMENT, mesuré avant d'écrire : le profil ouvrait l'app
//  sur le Baustellen-Postfach, qui montre des documents de LN ; la file de
//  décision produisait SEIZE faits pour lui et il n'avait aucune porte pour en
//  voir un seul ; et il était le seul profil chargé de faits sans Kompass.
//
//  L'ÉCRAN NE CALCULE RIEN. Les six espaces rangent ce que la file unique dit
//  déjà, par `qmLage`, qui ne juge rien non plus.
//
//  ET IL NE REND PAS SON PROPRE KOMPASS. La coque en pose un en tête de
//  l'écran que chaque profil OUVRE (`KOMPASS_HEIMAT`), et cet écran est
//  désormais celui-ci : ce qui l'attend se lit donc au-dessus, dans le
//  composant que toute la maison emploie, et les six espaces dessous. Un
//  second Kompass ici montrerait deux fois les mêmes tâches.
//
//  LE GUIDE DE L'ANALYSE, c'est l'ORDRE. Les six espaces sont ceux du §8 du
//  concept, dans son ordre, et chacun porte les Aufgaben du §2 qu'il sert. Le
//  Qualitätsmanager lit de haut en bas : ce qui l'attend, puis où il en est
//  dans chacun de ses six domaines, puis ce que personne n'a encore mesuré.
//
//  TROIS CHOSES QUE CET ÉCRAN REFUSE DE TAIRE, et ce sont les plus utiles :
//  les sources qui n'ont pas répondu, les faits que la file lui montre sans
//  qu'ils appartiennent à l'un de ses six espaces, et les règles qu'aucun
//  espace ne range. Un rangement qui cache son reste est un rangement qui ment.
// ============================================================
import { oderLuecke, zahlOderStrich } from "../../../lib/planUngelesen.js"; import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useEffect, useMemo, useState, useSyncExternalStore } from "react"; import { zustandAbonnieren, zustandVersion } from "../../zwillingZustand/zustand.js"; import SucheKopf from "../../suche/SucheKopf.jsx"; import { zuSchirm } from "../../suche/ziel.js"; import { qmSuchQuellen, qmSchluessel } from "../sucheQuellen.js";   /* SUCHE-MODULE L6 */
import { tt } from "../../../i18n.js";
import { regelVon } from "../../../lib/entscheidungen.js";
import { qmLage } from "../qmLage.js"; import { qmInfoAn } from "../qmInfo.js"; import QmTafel from "./QmTafel.jsx"; import { QmRisikoPanel } from "../../zwillingRegler/verhalten/QmZwilling.jsx";   /* Z1 F5b (13.12) : clé zwilling:modul_verhalten_1213 (AUS : rien) */
//  SIM5 O1, 23.10.2026 — (9) et (12) du train 4, sous extension ecrite
//  (8aff7d93a : ce fichier m est ouvert POUR LE SEUL bouton « Nachfassen »).
//
//  LA FILE ARRIVE PAR LA COQUE, ET C EST UNE LECON PAYEE SUR PLACE. Mon
//  premier jet appelait `useLeitstand` ICI : cet ecran devenait consommateur
//  de React Query, et les bancs voisins qui le montent sans
//  `QueryClientProvider` sont devenus ROUGES (« No QueryClient set »). Un
//  geste a moi qui fait rougir le banc d un autre ne se repare pas en
//  touchant son banc. L ecran redevient donc PUR cote file : la coque lit
//  (App.jsx:4376, `bilanzLt` — deja garde par la vue « fuel », qui est
//  l autorite du DROIT DE VOIR cette file) et passe la liste en propriete.
//  Sans la propriete, la section dit honnetement qu elle n a rien lu.
import { antwortLage } from "../../../lib/antwortzeit.js"; import { anzeigeTag } from "../../../lib/dates.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js";   // 11.11.2026 · MOD-AUDIT 2
import { darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js";
import { nachfassenRepository, nachfassGlockeLaeuten } from "../nachfassenRepository.js";
//  TRAIN 5 (23.10) — « non decide » se demande au module des absences.
import { abwesenheitUnentschieden } from "../../abwesenheit/logic.js"; import AuditKennzahlenKarte from "./AuditKennzahlen.jsx"; import { auditParcoursAn } from "../parcours.js";   // P82 (M2) : les Kennzahlen du parcours guide, sous audit:parcours_gefuehrt

/** Une ligne de fait, sous un espace. Elle NOMME, elle ne juge pas : la
 *  sévérité et la phrase viennent de la règle, comme partout ailleurs. */
const ZEICHEN = { blitz: "⚡", kette: "⛓", info: "ℹ" }; /* un fait du serveur porte le NOM de son pictogramme : jamais « blitz » en clair */ function Fakt({ e, onGehZu }) {
  return (
    <li className={`qmu-f qmu-${e.schwere || "info"}`} data-anker="qm.fakt"
      data-regel={e.regel} data-entscheidung={e.id} data-such-key={qmSchluessel(e)}>
      <span className="qmu-f-ic" aria-hidden="true">{ZEICHEN[e.ic] || e.ic}</span>
      <span className="qmu-f-t">{tt(e.text)}{(e.zusammen || []).map((x) => <span key={x.id} data-anker="qm.fakt.zusammen">{" · "}{tt(x.text)}</span>)}</span>
      {e.anzahl != null && e.anzahl > 1
        ? <span className="qmu-z" data-anker="qm.fakt.anzahl">{e.anzahl}</span>
        : null}
      {/* LES NOMS VOYAGENT HORS DU TEXTE : un chantier ne se traduit pas. */}
      {e.baustelle || e.person
        ? <span className="qmu-f-n">{[e.baustelle, e.person].filter(Boolean).join(" · ")}</span>
        : null}
      {typeof onGehZu === "function"
        ? <button type="button" className="qmu-btn" data-anker="qm.fakt.oeffnen"
          data-entscheidung={e.id} onClick={() => onGehZu(e.ziel, e)}>
          {tt("Öffnen")}</button>
        : null}
    </li>
  );
}

/*  LA FILE QU ON RELANCE, ET LE BOUTON QUI ERINNERT SANS DECIDER.
 *
 *  POURQUOI LA FILE ET LE BOUTON SONT UN SEUL GESTE. L ordre les donne
 *  separes — (9) le bouton, (12) la file. Mais un `Fakt` de `qmLage` porte
 *  `{id, regel, text, ziel}` : NI `art` NI `refId`, et la porte exige
 *  exactement ces deux-la (« Nachfassen ohne Anfrage » sinon). Le bouton n a
 *  donc rien ou s accrocher avant que la file existe.
 *
 *  L INTERDIT DE PROPRIETAIRE DU 22.10, 21 h 05, TENU ET ECRIT : « le QM pointe,
 *  il ne decide rien. » Le seul geste offert est la relance. Le domaine
 *  lui-meme s appelle « Nachfassen (Erinnerung ohne Entscheidung) » dans
 *  `SCHREIB_BEREICHE` : la limite est dans le nom du droit, elle est aussi
 *  sous les yeux de qui lit l ecran.
 *
 *  L AGE SE COMPTE DEPUIS LE DERNIER REGARD, pas depuis la demande :
 *  `antwortLage` prend `nachgefasstAm` sinon `ts`. Sans cela une demande
 *  pointee hier resonnerait demain a l identique, et on aurait construit une
 *  cloche qu on apprend a ne plus lire.
 *
 *  ET LE NOMBRE NE VA PAS DANS LA PHRASE : « une phrase qui porte un nombre
 *  n est pas une cle de dictionnaire » (regle de cet ecran, plus bas). L age
 *  vit donc dans sa pastille, a cote d un mot qui, lui, se traduit. */
function NachfassTankanfragen({ profil, anfragen = null }) {
  const nichtGelesen = !!useLeseFehler("state:fuelreq");  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState("");
  //  LE DERNIER REGARD, LU ICI ET EN UNE FOIS (`regardJe`). Il ne peut pas
  //  venir de la coque : dans `App.jsx` on REMPLACE et on n INSERE JAMAIS —
  //  un `useEffect` neuf la-bas serait une insertion. Il vit donc dans ce
  //  fichier-ci, que l extension m ouvre, et il ne demande aucun
  //  `QueryClient` : les bancs qui montent cet ecran nu restent verts.
  const [regards, setRegards] = useState(null);
  useEffect(() => {
    let vivant = true;
    nachfassenRepository.regardJe("tankanfrage")
      .then((r) => { if (vivant) setRegards(r || {}); })
      .catch(() => { if (vivant) setRegards({}); });
    return () => { vivant = false; };
  }, [meldung]);
  //  LE DROIT SE DEMANDE A LA MATRICE, avec la surcharge que la maison lit —
  //  donc exactement ce que `torWache("nachfassen")` demandera. Aucune liste
  //  de profils n est ecrite ici : la faute n°97 est « un deuxieme calcul de
  //  la meme regle », et je viens de m y reprendre une fois ce jour-la.
  const darf = darfSchreiben("nachfassen", profil || "", schreibRechteAktuell());
  const offene = useMemo(() => (anfragen || [])
    .map((a) => ({
      a,
      lage: antwortLage({ art: "tankanfrage", status: a && a.status,
        ts: a && a.createdAt,
        //  L AGE SE COMPTE DEPUIS LE DERNIER REGARD, et le dernier regard est
        //  celui que la porte a ECRIT — jamais un champ devine sur la demande.
        nachgefasstAm: (regards && a && regards[String(a.id)]) || null },
        //  TRAIN 5 — L AGE SE COMPTE JUSQU A MAINTENANT. Sans `jetzt`,
        //  `werkStundenZwischen(ts, undefined)` rend null : la pastille
        //  disait toujours « — » et « Überfällig » ne paraissait jamais.
        { jetzt: new Date() }),
    }))
    .filter((x) => x.lage.offen && x.lage.wartetAuf === "haus")
    .sort((x, y) => (y.lage.werkstunden || 0) - (x.lage.werkstunden || 0)),
  [anfragen, regards]);

  const relancer = async (anfrage, lage) => {
    setMeldung(null);
    setLaeuft(String(anfrage.id));
    try {
      const r = await nachfassenRepository.nachfassen({
        art: "tankanfrage", refId: anfrage.id, werkstunden: lage.werkstunden });
      //  TRAIN 5 — LA CLOCHE PART VERS LE DECIDEUR. La porte rendait la
      //  cloche « a envoyer » et personne ne l envoyait.
      const gelaeutet = await nachfassGlockeLaeuten(r);
      //  LE SECOND CLIC EST RECONNU ET RENDU SANS RIEN ECRIRE (la porte le
      //  dit : `wiederholung: true`). On ne le fait pas passer pour un geste
      //  neuf, et on ne l annonce pas comme une erreur non plus.
      setMeldung({ ok: true, text: r && r.wiederholung
        ? "Schon nachgefasst — nichts Neues geschickt."
        : gelaeutet ? "Nachgefasst ✓" : "Nachgefasst — die Erinnerung ist nicht zugestellt." });
    } catch (e) {
      //  ON NE MASQUE PAS LE MOTIF DE LA PORTE. Il sort en allemand quand il
      //  est fabrique par interpolation (ecart
      //  TORWACHE-MOTIF-INTERPOLE-INTRADUISIBLE-01, route le 23.10) : `tt()`
      //  le rend tel quel plutot que de le taire.
      setMeldung({ ok: false, text: klartextBreit((e && e.message) || "Nachfassen fehlgeschlagen") });
    } finally { setLaeuft(""); }
  };

  return (
    <section className="qmu-rest" data-anker="qm.nachfassen">
      <b className="qmu-rest-t">{tt("Offene Tankanfragen")}</b>
      {/* LA LIMITE EST ECRITE, PAS SEULEMENT RESPECTEE. */}
      {/*  SA PROPRE CLASSE, ET C EST UN BANC VOISIN QUI ME L A APPRIS. En
           empruntant `qmu-raum-s` — la phrase des six espaces — je faisais
           compter SEPT phrases la ou `qm3 ⑦` en attend SIX. Un geste a moi ne
           change pas le sens du selecteur d un autre : `.qmu-rest-s` est posee
           dans styles.js avec la MEME declaration et un nom a elle. */}
      <p className="qmu-rest-s" data-anker="qm.nachfassen.grenze">
        {tt("Nachfassen erinnert — es entscheidet nicht.")}</p>
      {/* UN ECRAN N OFFRE PAS UN GESTE QUI SERA REFUSE (doctrine de
          fahrgemeinschaft/components/FgProbleme.jsx:78). Sans le droit, la
          file reste LISIBLE et le motif est ecrit — une phrase CONSTANTE,
          donc une cle, qui nomme LE DROIT et non une liste de roles. */}
      {darf ? null
        : <p className="qmu-leer" data-anker="qm.nachfassen.verweigert">
          {tt("Keine Berechtigung: eine Erinnerung schickt nur, wer das Nachfassen schreiben darf.")}</p>}
      {anfragen == null
        ? <p className="qmu-leer" data-anker="qm.nachfassen.laedt">{tt("Wird gelesen …")}</p>
        : offene.length
          ? <ul className="qmu-liste" data-anker="qm.nachfassen.liste">
            {offene.map(({ a, lage }) => (
              <li key={a.id} className="qmu-f qmu-info" data-anker="qm.nachfassen.zeile"
                data-anfrage={a.id}>
                {/* LES NOMS VOYAGENT HORS DU TEXTE : un salarie ne se traduit pas. */}
                <span className="qmu-f-n">{a.maName || a.name || a.maId}</span>
                <span>{tt("wartet seit")}</span>
                <span className="qmu-z" data-anker="qm.nachfassen.alter">
                  {lage.werkstunden == null ? "—" : Math.round(lage.werkstunden)}</span><span>{tt("Arbeitsstunden")}</span>
                {lage.ueberfaellig
                  ? <span className="qmu-z qmu-z-stumm" data-anker="qm.nachfassen.ueberfaellig">
                    {tt("Überfällig")}</span>
                  : null}
                {darf
                  ? <button type="button" className="qmu-btn"
                    data-anker="qm.nachfassen.knopf" data-anfrage={a.id}
                    disabled={laeuft === String(a.id)}
                    onClick={() => relancer(a, lage)}>{tt("Nachfassen")}</button>
                  : null}
              </li>
            ))}
          </ul>
          /*  UN ZERO ET UN INCONNU NE SE DISENT PAS AVEC LA MEME PHRASE — la
              regle de cet ecran. Le registre des lectures (lib/leseFehler.js)
              dit maintenant laquelle des deux est vraie. */
          : <p className="qmu-leer" data-anker="qm.nachfassen.leer">
            {tt(nichtGelesen ? "Die Tankanfragen konnten nicht gelesen werden." : "Keine offene Tankanfrage.")}</p>}
      {meldung
        ? <p className={meldung.ok ? "qmu-leer" : "qmu-f-t"} data-anker="qm.nachfassen.meldung">
          {tt(meldung.text)}</p>
        : null}
    </section>
  );
}

/*  TRAIN 5 · 23.10.2026 — LES URLAUB QUI TRAINENT, ET LE MEME BOUTON.
 *
 *  L ORDRE DE PROPRIETAIRE : « le QM lit les Tankanfragen et les Urlaub et ne
 *  decide RIEN, il POINTE ce qui traine ». La section des Tank existait ;
 *  celle des Urlaub manquait. Elle suit le MEME patron, et ses trois
 *  autorites sont les memes :
 *  · « non decide » — `abwesenheitUnentschieden` (le module des absences),
 *    parce que `antragOffen` tient un Urlaub `genehmigt` pour ouvert ;
 *  · « qui doit agir » et l age — `antwortLage` (art « antrag ») : une
 *    Rueckfrage attend le salarie, la maison ne traine pas ;
 *  · le droit — `darfSchreiben("nachfassen", …)`, la porte de `torWache`.
 *  La file arrive par la coque (App.jsx, `props.antraege`), comme celle des
 *  Tank : cet ecran ne lit aucun magasin de demande.
 *
 *  `erstellt` est la date de l Antrag dans `state:antraege` ; un instant
 *  numerique (Date.now()) se lit aussi — sans cela il ne vieillirait pas. */
const antragZeit = (a) => {
  const x = a && (a.erstellt != null ? a.erstellt : a.createdAt);
  return typeof x === "number" ? new Date(x) : x;
};

function NachfassUrlaub({ profil, antraege = null }) {
  const nichtGelesen = !!useLeseFehler("state:antraege");  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState("");
  const [regards, setRegards] = useState(null);
  useEffect(() => {
    let vivant = true;
    nachfassenRepository.regardJe("antrag")
      .then((r) => { if (vivant) setRegards(r || {}); })
      .catch(() => { if (vivant) setRegards({}); });
    return () => { vivant = false; };
  }, [meldung]);
  const darf = darfSchreiben("nachfassen", profil || "", schreibRechteAktuell());
  const offene = useMemo(() => (antraege || [])
    .filter((a) => a && a.typ === "urlaub" && abwesenheitUnentschieden(a.status))
    .map((a) => ({
      a,
      lage: antwortLage({ art: "antrag", status: a.status, ts: antragZeit(a),
        nachgefasstAm: (regards && regards[String(a.id)]) || null },
        { jetzt: new Date() }),
    }))
    .filter((x) => x.lage.offen && x.lage.wartetAuf === "haus")
    .sort((x, y) => (y.lage.werkstunden || 0) - (x.lage.werkstunden || 0)),
  [antraege, regards]);

  const relancer = async (antrag, lage) => {
    setMeldung(null);
    setLaeuft(String(antrag.id));
    try {
      const r = await nachfassenRepository.nachfassen({
        art: "antrag", refId: antrag.id, werkstunden: lage.werkstunden });
      const gelaeutet = await nachfassGlockeLaeuten(r);
      setMeldung({ ok: true, text: r && r.wiederholung
        ? "Schon nachgefasst — nichts Neues geschickt."
        : gelaeutet ? "Nachgefasst ✓" : "Nachgefasst — die Erinnerung ist nicht zugestellt." });
    } catch (e) {
      setMeldung({ ok: false, text: klartextBreit((e && e.message) || "Nachfassen fehlgeschlagen") });
    } finally { setLaeuft(""); }
  };

  return (
    <section className="qmu-rest" data-anker="qm.nachfassen-urlaub">
      <b className="qmu-rest-t">{tt("Offene Urlaubsanträge")}</b>
      <p className="qmu-rest-s" data-anker="qm.nachfassen-urlaub.grenze">
        {tt("Nachfassen erinnert — es entscheidet nicht.")}</p>
      {darf ? null
        : <p className="qmu-leer" data-anker="qm.nachfassen-urlaub.verweigert">
          {tt("Keine Berechtigung: eine Erinnerung schickt nur, wer das Nachfassen schreiben darf.")}</p>}
      {antraege == null
        ? <p className="qmu-leer" data-anker="qm.nachfassen-urlaub.laedt">{tt("Wird gelesen …")}</p>
        : offene.length
          ? <ul className="qmu-liste" data-anker="qm.nachfassen-urlaub.liste">
            {offene.map(({ a, lage }) => (
              <li key={a.id} className="qmu-f qmu-info" data-anker="qm.nachfassen-urlaub.zeile"
                data-anfrage={a.id}>
                <span className="qmu-f-n">{a.name || a.maName || a.maId}</span>
                {a.von ? <span className="qmu-f-n">{anzeigeTag(a.von)}{a.bis && a.bis !== a.von ? ` → ${anzeigeTag(a.bis)}` : ""}</span> : null}
                <span>{tt(antragZeit(a) == null ? "Antragsdatum für dein Profil nicht sichtbar" : "wartet seit")}</span>
                {antragZeit(a) == null ? null : <span className="qmu-z" data-anker="qm.nachfassen-urlaub.alter">
                  {lage.werkstunden == null ? "—" : Math.round(lage.werkstunden)}</span>}{antragZeit(a) == null ? null : <span>{tt("Arbeitsstunden")}</span>}
                {lage.ueberfaellig
                  ? <span className="qmu-z qmu-z-stumm" data-anker="qm.nachfassen-urlaub.ueberfaellig">
                    {tt("Überfällig")}</span>
                  : null}
                {darf
                  ? <button type="button" className="qmu-btn"
                    data-anker="qm.nachfassen-urlaub.knopf" data-anfrage={a.id}
                    disabled={laeuft === String(a.id)}
                    onClick={() => relancer(a, lage)}>{tt("Nachfassen")}</button>
                  : null}
              </li>
            ))}
          </ul>
          : <p className="qmu-leer" data-anker="qm.nachfassen-urlaub.leer">
            {tt(nichtGelesen ? "Die Urlaubsanträge konnten nicht gelesen werden." : "Kein offener Urlaubsantrag.")}</p>}
      {meldung
        ? <p className={meldung.ok ? "qmu-leer" : "qmu-f-t"} data-anker="qm.nachfassen-urlaub.meldung">
          {tt(meldung.text)}</p>
        : null}
    </section>
  );
}

/** A2-TERRAIN 1223 : gemessen, aber bei einem anderen Profil — das ist kein « nichts offen ». Nur die Zahl, keine Person. */
const BeiAnderen = ({ n }) => (n ? <p className="qmu-leer" data-anker="qm.bei-anderen"><b>{n}</b> {tt(n === 1 ? "Fall liegt bei einem anderen Profil, nicht bei dir." : "Fälle liegen bei anderen Profilen, nicht bei dir.")}</p> : null);

/** Sous la clé : la question et ses cas d'abord ; les phases et les espaces, qui comptent autrement les mêmes faits, sont dessous, fermés. */
const falten = (zu, risiko, inhalt) => (zu ? <details className="qmu-rest" data-anker="qm.weitere"><summary className="qmu-rest-t">{tt("Nach Risiko, Phasen und Räumen")}</summary>{risiko}{inhalt}</details> : inhalt);
/** Sous la clé : les demandes que d'autres décident, fermées, avec leur nombre (le même tri que les deux listes) ; pas encore lues : dit, jamais 0. */
const wartend = (l, art, zeit, jetzt = new Date()) => (l || []).filter((a) => { const x = antwortLage({ art, status: a && a.status, ts: zeit(a) }, { jetzt }); return x.offen && x.wartetAuf === "haus"; }).length;
function AntraegeZu({ anfragen, antraege, children }) {
  const n = anfragen == null || antraege == null ? null : wartend(anfragen, "tankanfrage", (a) => a && a.createdAt) + wartend(antraege.filter((a) => a && a.typ === "urlaub" && abwesenheitUnentschieden(a.status)), "antrag", antragZeit);
  return <details className="qmu-rest" data-anker="qm.antraege"><summary className="qmu-rest-t">{tt("Anträge, die andere entscheiden")}: {n === null ? tt("wird gelesen") : n ? `${n} ${tt("offen")}` : tt("keine")}</summary>{children}</details>;
}

export default function QmUebersicht({ welt = null, profil = "qm", onGehZu = null,
  anfragen = null, antraege = null, parcours = null }) {
  const risiko = <QmRisikoPanel welt={welt} profil={profil} oeffnen={typeof onGehZu === "function" ? () => onGehZu("abweichungen") : null} />, neu = qmInfoAn(), kennzahlenAn = parcours === null ? auditParcoursAn() : !!parcours;const stand = useSyncExternalStore(zustandAbonnieren, zustandVersion, zustandVersion); const lage = useMemo(() => qmLage(welt, { profil, stand }), [welt, profil, stand]);   /* A2 1223 : la file du serveur arrive après l'écran ; sans abonnement il gardait la première lecture */   /* SUCHE-MODULE L6 */ const suchQuellen = useMemo(() => qmSuchQuellen({ lage, label: { text: tt, raum: tt }, oeffnen: (k) => zuSchirm("qmcockpit", k, { aktuelleView: "qmcockpit" }) }), [lage]);

  return (
    <div className="qmu" data-anker="qm.schirm"><SucheKopf modulId="qm" quellen={suchQuellen} views={["qmcockpit"]} view="qmcockpit" label={tt("QM-Übersicht durchsuchen")} platzhalter={tt("Fakt, Baustelle, Person oder Raum suchen")} kurz={tt("QM durchsuchen")} />
      <header className="qmu-kopf" data-anker="qm.kopf">
        <h3 className="qmu-h3">
          {tt("QM-Übersicht")}
          <span className="qmu-info" tabIndex={0} role="note"
            title={tt("Von oben nach unten: was ansteht, wo du in deinen sechs Räumen stehst, und was noch niemand gemessen hat. Dieser Schirm rechnet nichts aus — er ordnet, was die eine Warteschlange schon sagt.")}>
            ⓘ
          </span>
        </h3>
        {lage && !neu
          ? <div className="qmu-summe" data-anker="qm.summe">
            <span className="qmu-z" data-anker="qm.summe.offen">{zahlOderStrich(lage.offen)}</span>
            <span>{tt("offen")}</span>
            <span className="qmu-z qmu-z-stumm" data-anker="qm.summe.stumm">{lage.stumm}</span>
            <span>{tt("nicht gemessen")}</span>
          </div>
          : null}
      </header>{neu ? <QmTafel welt={welt} profil={profil} /> : null}{neu ? null : risiko}{/* Z1 F5b (13.12) : Kontrollen nach Risiko (AUS : rien) */}

      {falten(neu, risiko, !lage
        ? <div className="qmu-stumm" data-anker="qm.ungelesen">
          <span className="qmu-stumm-t">{tt("QM-Übersicht")}</span>
          <em className="qmu-stumm-w">{tt("nicht gemessen")}</em>
        </div>
        : (
          <>
            {/* ============================================================
                07.10.2026 · Q3 — LES TROIS PHASES DU CHANTIER, EN TÊTE.

                ORDRE DE PROPRIETAIRE : « son profil devrait etre orienté en trois
                phase...preparation avant le baustelle ..le travail fait
                pendant le baustelle et ce qui vient apres le baustelle » et
                « le QM übersicht doit etre mieux optimiser ».

                POURQUOI EN TÊTE, ET AU-DESSUS DES SIX ESPACES. Les six
                espaces répondent à « de quoi s'agit-il » ; le
                Qualitätsmanager, lui, travaille en répondant à « où en
                est-on ». Le temps du chantier est la seule ossature qui dise
                d'un fait s'il est encore évitable, s'il se constate
                maintenant, ou s'il faut désormais le prouver. Les six
                espaces restent dessous, entiers : la phase est une seconde
                LECTURE des mêmes faits, jamais un second comptage, et le
                banc Q2 vérifie que les deux sommes sont égales.

                CHAQUE COLONNE MONTRE QUOI, PAS SEULEMENT COMBIEN. Un compte
                seul oblige à chercher ; la colonne porte donc son fait le
                plus grave, nommé, avec sa porte. Le reste se lit dessous.
                ============================================================ */}
            <ol className="qmu-phasen" data-anker="qm.phasen">
              {lage.phasen.map((p, i) => (
                <li key={p.code} className={`qmu-phase qmu-phase-${p.code}`}
                  data-anker="qm.phase" data-phase={p.code}>
                  <div className="qmu-phase-kopf">
                    <span className="qmu-phase-n" aria-hidden="true">{i + 1}</span>
                    <b className="qmu-phase-t">{tt(p.wort)}</b>
                    <span className="qmu-z" data-anker="qm.phase.offen">{zahlOderStrich(p.offen)}</span>
                  </div>
                  <p className="qmu-phase-s">{tt(p.satz)}</p>
                  {p.dringend
                    ? <ul className="qmu-liste qmu-phase-top">
                      <Fakt e={p.dringend} onGehZu={onGehZu} />
                    </ul>
                    : p.beiAnderen ? null : <p className="qmu-leer" data-anker="qm.phase.leer">
                      {tt(oderLuecke("Gelesen: in dieser Phase steht nichts offen."))}</p>}<BeiAnderen n={p.beiAnderen} />
                  {p.raeume.length
                    ? <div className="qmu-phase-raeume" data-anker="qm.phase.raeume">
                      {p.raeume.map((r) => (
                        <span key={r.code} className="qmu-phase-raum" data-raum={r.code}>
                          {tt(r.wort)}
                          <span className="qmu-z qmu-z-ruhig">{zahlOderStrich(r.offen)}</span>
                        </span>
                      ))}
                    </div>
                    : null}
                </li>
              ))}
            </ol>

            {/* UN FAIT DONT LA RÈGLE NE NOMME AUCUNE COUCHE. Vide aujourd'hui.
                Le montrer plutôt que de le ranger par défaut dans « avant » :
                une règle neuve doit dire à quel moment du chantier elle vit. */}
            {lage.ohnePhase.length
              ? <section className="qmu-rest" data-anker="qm.ohne-phase">
                <b className="qmu-rest-t">{tt("Fakten, deren Regel keine Phase nennt")}</b>
                <ul className="qmu-liste">
                  {lage.ohnePhase.map((e) => <Fakt key={e.id} e={e} onGehZu={onGehZu} />)}
                </ul>
              </section>
              : null}

            {/* ② LES SIX ESPACES DU CONCEPT, DANS SON ORDRE. */}
            <ul className="qmu-raeume" data-anker="qm.raeume">
              {lage.raeume.map((r) => (
                <li key={r.code} className="qmu-raum" data-anker="qm.raum" data-raum={r.code}>
                  <div className="qmu-raum-kopf">
                    <b className="qmu-raum-t">{tt(r.wort)}</b>
                    <span className="qmu-z" data-anker="qm.raum.offen">{zahlOderStrich(r.offen)}</span>
                    {/* 01.10.2026 · QM3 — LA PASTILLE POINTILLÉE EST CELLE DE
                        L'ESPACE. Elle portait la silence de la maison entière
                        (et donc zéro partout sauf dans un espace) ; elle porte
                        maintenant les sources de CET espace qui n'ont pas
                        répondu, pour que son zéro ne passe pas pour un calme. */}
                    {(r.nimmtStumme ? r.ungemessen : r.eigeneStumme.length)
                      ? <span className="qmu-z qmu-z-stumm" data-anker="qm.raum.stumm">
                        {r.nimmtStumme ? r.ungemessen : r.eigeneStumme.length}</span>
                      : null}
                  </div>
                  <p className="qmu-raum-s">{tt(r.satz)}</p>
                  {/* A2-TERRAIN 1223 — les numéros des Aufgaben du §2 (« AUFGABE 4 5 »)
                      ne disaient rien à qui lit l'écran : ils sont retirés de
                      la vue. La table `QM_RAEUME.aufgaben` les garde. */}
                  {r.fakten.length
                    ? <ul className="qmu-liste">
                      {r.fakten.map((e) => <Fakt key={e.id} e={e} onGehZu={onGehZu} />)}
                    </ul>
                    /* UN ZÉRO ET UN INCONNU NE SE DISENT PAS AVEC LA MÊME
                       PHRASE. Si les sources de l'espace se sont tues, l'écran
                       le dit ; il ne déclare pas une lecture qu'il n'a pas
                       faite. Mesuré le 01.10 sur « Baustellenkontrollen ». */
                    : r.ohneQuelle
                      /* NI UN ZÉRO NI UN INCONNU : UN ESPACE HORS DE PORTÉE.
                         Aucune règle de cet espace n'arrive sur une vue de ce
                         profil. Le dire est la seule forme honnête ; l'ouvrir
                         serait une décision de droit, et elle est à Proprietaire. */
                      ? <p className="qmu-leer" data-anker="qm.raum.ohne-quelle">
                        {tt("Keine Quelle für dieses Profil: dieser Raum wird von keiner sichtbaren Regel gespeist.")}</p>
                      : r.eigeneStumme.length
                        ? <p className="qmu-leer" data-anker="qm.raum.ungelesen">
                          {tt("Nicht gelesen: die Quellen dieses Raums haben nicht geantwortet.")}</p>
                        : r.beiAnderen ? null : <p className="qmu-leer" data-anker="qm.raum.leer">
                          {tt(oderLuecke("Gelesen: in diesem Raum steht nichts offen."))}</p>}<BeiAnderen n={r.beiAnderen} />
                  {(r.nimmtStumme ? r.stumm : r.eigeneStumme).length
                    ? <div className="qmu-stumm" data-anker="qm.raum.stumm-liste">
                      <span className="qmu-stumm-t">{tt("Quellen ohne Antwort")}</span>
                      {(r.nimmtStumme ? r.stumm : r.eigeneStumme).map((e) => (
                        <span key={e.id} className="qmu-stumm-p" data-anker="qm.stumm.punkt"
                          data-regel={e.regel}>{tt(e.text)}</span>
                      ))}
                    </div>
                    : null}
                </li>
              ))}
            </ul>

            {/* ③ CE QUE LA FILE LUI MONTRE HORS DE SES SIX ESPACES. Ce n'est
                pas du bruit : ou bien la clef de rangement est incomplète, ou
                bien sa liste de vues est plus large que sa mission. Les deux
                méritent d'être vues. */}
            {lage.ausserhalb.length
              ? <section className="qmu-rest" data-anker="qm.ausserhalb">
                <b className="qmu-rest-t">{tt("Weitere offene Punkte")}</b>
                <ul className="qmu-liste">
                  {lage.ausserhalb.map((e) => <Fakt key={e.id} e={e} onGehZu={onGehZu} />)}
                </ul>
              </section>
              : null}

            {/* ④ LES RÈGLES QU'AUCUN ESPACE NE RANGE. Une règle neuve y paraît
                le jour où elle naît, au lieu de disparaître dans un total. */}
            {lage.ungeordnet.length
              ? <details className="qmu-rest" data-anker="qm.ungeordnet">
                <summary className="qmu-rest-t">{tt("Mehr dazu: Regeln, die noch keinem Raum zugeordnet sind")}</summary>
                <div className="qmu-stumm">
                  {lage.ungeordnet.map((code) => {
                    const r = regelVon(code);
                    return (
                      <span key={code} className="qmu-stumm-p" data-anker="qm.ungeordnet.punkt"
                        data-regel={code}>{r ? tt(r.text) : code}</span>
                    );
                  })}
                </div>
              </details>
              : null}

          </>
        ))}

      {/*  ⑤ LA FILE QU ON RELANCE — (9) et (12) du train 4.
           HORS DU CONDITIONNEL, et mon premier jet l avait mise dedans. Le
           `Lage` du QM et la file des Tankanfragen sont DEUX sources : la
           premiere vient de `welt`, la seconde de la coque. Accrocher la
           relance a la lecture du `Lage` aurait fait disparaitre la file
           entiere parce qu une AUTRE mesure manquait — c est exactement la
           faute que cet ecran refuse ailleurs (« un zero et un inconnu ne se
           disent pas avec la meme phrase »). Mes deux clauses de RENDU l ont
           attrape : sans elles, un banc de texte serait reste vert. */}
      {neu ? <AntraegeZu anfragen={anfragen} antraege={antraege}><NachfassTankanfragen profil={profil} anfragen={anfragen} /><NachfassUrlaub profil={profil} antraege={antraege} /></AntraegeZu> : null}
      {!kennzahlenAn ? null : neu ? <details className="qmu-rest" data-anker="qm.kennzahlen-zu"><summary className="qmu-rest-t">{tt("Kennzahlen für das Audit")}</summary><AuditKennzahlenKarte /></details> : <AuditKennzahlenKarte />}
      {neu ? null : <NachfassTankanfragen profil={profil} anfragen={anfragen} />}
      {/* TRAIN 5 — les Urlaub non decides, meme patron, meme limite. */}
      {neu ? null : <NachfassUrlaub profil={profil} antraege={antraege} />}
    </div>
  );
}
