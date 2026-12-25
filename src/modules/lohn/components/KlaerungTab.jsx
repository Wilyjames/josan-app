// ============================================================
//  KLÄRUNG-TAB — Bloc 13 : la liste des cas à clarifier du Lohnmanagers.
//  Circuit : Klärung erforderlich → Frage gesendet (à l'Einsatzleitung,
//  DEPUIS le cas) → Antwort erhalten → geklärt → für Lohn freigegeben.
//  Les candidats (Ausfall offen, nicht bestätigt) remontent d'eux-mêmes.
// ============================================================
import { useMemo, useRef, useState } from "react"; import { monatSatz } from "../../../lib/monatUngelesen1224.js"; import { useContext } from "react"; import { MonatGeteiltKontext } from "./monatGeteilt.js";   /* P28 */ import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import { useGeschlosseneMonate } from "../../ln/lnMonatSperre.js";
import { gleicheFallPerson, fallAuswahl, fallPersonText } from "../klaerungPerson.js"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { monthKey, monthLabel, berlinZeit, berlinDatum } from "../../../lib/dates.js";
// 04.09.2026 — qui REPREND une décision se lit dans la matrice, jamais dans
// une liste recopiée : même service et même domaine qu'au Monatsabschluss, car
// c'est ce mois-là que la Freigabe débloque.
import { rechteDienst } from "../../../lib/dienste.js"; import { useSchreibWache } from "../../verwaltung/components/schreibWache.js";
// 04.09.2026 — RÈGLE (1) DE PROPRIETAIRE : « für Lohn freigeben » débloque la
// clôture du mois entier et partait au premier clic (audit A1-3, § E point 2).
import { frage } from "../../../lib/frage.js"; import { FolgenLohnTor } from "../../zwillingFolgen/FolgenTor.jsx";
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
// 05.09.2026 · DÉCISION 26b + S12 bord 4 — le champ de date de la maison pour
// l'échéance d'un cas, jamais un champ de date natif nu.
// 05.09.2026, superviseur des cent — LE COMMENTAIRE CITAIT LA BALISE QU'IL
// INTERDIT. `agenten-datumfeld ③` balaie tout `src/**.jsx` à la recherche
// d'une balise de date native ; il lit le TEXTE de la source, commentaires
// compris. La phrase d'origine la nommait entre guillemets et faisait donc
// rougir le garde sur une ligne qui ne rend rien. Le garde n'est pas désarmé —
// il est laissé exact : la règle est dite en toutes lettres, sans la citer.
import DatumFeld from "../../../components/DatumFeld.jsx";
import {
  lohnKlaerungRepository, LOHN_KLAERUNG_QK,
  offeneFaelle, offeneFaelleImMonat, klaerungsKandidaten, istUeberfaellig,
  LOHN_KLAERUNG_KEY,
} from "../klaerung.js";
// 11.11.2026 · revue complète lohn — les trois règles d'écran, pures (leur
// motif est dans le fichier) : lecture ≠ vide, écarté ≠ ouvert, clef d'envoi.
import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { klaerungLeseStand, klaerungZaehler, neuerFrageRuf } from "./klaerungSchirm.js";

// La clé Schicht d'un candidat = son futur libellé de cas : un cas déjà
// ouvert ne se repropose pas.
const schichtLabel = (k) => `${k.baustelle || "—"} · ${k.datum}`;   // la CLÉ garde l'ISO (cas déjà ouverts) ; l'AFFICHAGE dit TT.MM.JJJJ (04.11.2026 · AUD-D16-G5-007)

// 06.09.2026 — LE JETON D'UN STATUT PORTAIT UNE COULEUR QUI N'EXISTE PAS.
// La feuille connaît `.wchip.red`, `.amber`, `.blue`, `.green`, `.gold` et
// `.slate` — « orange » n'y a JAMAIS été déclarée. « Frage gesendet », le seul
// statut où le cas est parti chez quelqu'un d'autre, sortait donc en jeton
// gris nu : la couleur était écrite, elle ne peignait rien (famille (ii), une
// valeur que personne ne lit). Même teinte voulue, nom de la maison.
const STATUS_FARBE = {
  "Klärung erforderlich": "red",
  "Frage gesendet": "amber",
  "Antwort erhalten": "blue",
  // 17.09.2026 (bloc BE) — DEUX ÉTATS QUE TOUT SÉPARE PORTAIENT LA MÊME TEINTE.
  // « geklärt » RETIENT encore la clôture du mois (`offeneFaelleImMonat` le
  // compte), « für Lohn freigegeben » la LIBÈRE. Les deux sortaient en vert :
  // leur seul discriminant à l'écran était un texte qui passe par `tt()`, donc
  // illisible pour qui lit en turc ou en polonais, et pour toute sonde. Le vert
  // reste au SEUL état terminal ; `gold` (déclarée, feuille claire et sombre)
  // dit « tranché, pas encore libéré » sans inventer une couleur.
  "geklärt": "gold",
  "für Lohn freigegeben": "green",
};

// 06.09.2026 — QUI DOIT AGIR MAINTENANT. Rien de neuf n'est stocké : le statut
// le dit déjà. La question est partie → la balle est chez l'Einsatzleitung ;
// partout ailleurs elle est au Lohn. Un cas libéré ou écarté n'attend personne.
const verantwortlichFuer = (f) => {
  if (!f || f.verworfen || f.status === "für Lohn freigegeben") return "";
  return f.status === "Frage gesendet" ? "Einsatzleitung" : "Lohnbüro";
};

// Le pied d'un message du fil : qui a parlé, puis quand — heure de Berlin.
// Une trace d'hier peut n'avoir ni l'un ni l'autre : on n'écrit pas « · — »,
// on écrit le tiret seul. `berlinZeit` rend déjà « — » sur une date absente,
// et deux tirets à la suite se lisent comme une donnée perdue.
const stimme = (wer, ts) => [wer, ts ? berlinZeit(ts) : ""].filter(Boolean).join(" · ") || "—";

// Un fait de la fiche — étiquette petite en capitales, valeur forte dessous.
// MÊME GRAMMAIRE que la carte Vorschlag du Material (`.mv-fakten` / `.mv-fakt`,
// MaterialVorschlaege.jsx) : deux écrans qui montrent des faits ne s'inventent
// pas deux langues. `breit` sert au motif, qui est une phrase et prend la ligne.
function Fakt({ k, v, breit }) {
  return (
    <div className={"mv-fakt" + (breit ? " klr-fakt-breit" : "")}>
      <dt>{k}</dt><dd>{v || "—"}</dd>
    </div>);
}

export default function KlaerungTab({ einsaetze, sd, toast, suche, drole }) {
  const { gemeinsamerMonat = null, onMonat = null } = useContext(MonatGeteiltKontext) || {}; const [monat, setMonatLokal] = useState(gemeinsamerMonat || monthKey(new Date())); const setMonat = (m) => { setMonatLokal(m); if (onMonat && m) onMonat(m); };   // P28 (16-M1, lohn:monat_geteilt) : le mois vient de LohnBereich (contexte) et y retourne ; AUS = {} → le mois d'avant
  const [zeigeErledigte, setZeigeErledigte] = useState(false); const [alleKandidaten, setAlleKandidaten] = useState(false);
  // Formulaire « Fall anlegen »
  const [fName, setFName] = useState("");
  const [fSchicht, setFSchicht] = useState("");
  const [fGrund, setFGrund] = useState("");
  // S12, bord 4 — « le cas doit passer `überfällig` sans se fermer tout seul ».
  // L'échéance est FACULTATIVE : le cahier en pose une (« délai 05.10 »), un cas
  // ouvert depuis la liste des candidats n'en a pas, et on n'en invente aucune.
  const [fFrist, setFFrist] = useState("");
  // Saisies par cas (question / décision)
  const [frageFuer, setFrageFuer] = useState(null);
  const [frageTxt, setFrageTxt] = useState("");
  const [entschFuer, setEntschFuer] = useState(null);
  const [entschTxt, setEntschTxt] = useState("");
  // 04.09.2026 — le chemin du retour : reprendre « für Lohn freigegeben ».
  const [zurueckFuer, setZurueckFuer] = useState(null);
  const [zurueckTxt, setZurueckTxt] = useState("");
  // 04.09.2026 — écarter un cas ouvert par erreur : le cas ciblé, son motif.
  const [verwerfFuer, setVerwerfFuer] = useState(null); const [verwerfGesehen, setVerwerfGesehen] = useState(null);   // PR-lohn-c-04 (part écran, 11.11) : le statut VU à l'ouverture de « Verwerfen »
  const [verwerfTxt, setVerwerfTxt] = useState("");
  // 11.11.2026 — voir `neuerFrageRuf` (③) : la clef de la question ouverte.
  const [frageRuf, setFrageRuf] = useState(null);
  // 11.11.2026 — UN GESTE, UNE ÉCRITURE. Aucun bouton d'écriture de cet écran
  // ne se taisait pendant son propre envoi : un second appui rejouait la porte
  // (« Erst klären, dann freigeben » en rouge APRÈS une Freigabe réussie, deux
  // boîtes de question empilées). Le verrou est une réf (lue dans le même
  // tick) doublée d'un état (les boutons se grisent).
  const laeuftRef = useRef(false);
  const [laeuft, setLaeuft] = useState(false);
  const einmal = (fn) => async () => {
    if (laeuftRef.current) return;
    laeuftRef.current = true; setLaeuft(true);
    try { await fn(); } finally { laeuftRef.current = false; setLaeuft(false); }
  };

  const schreibRechte = (sd && sd.schreibrechte) || null;
  const darfZuruecknehmen = rechteDienst.darf("abschluss", drole || "", schreibRechte);
  // 22.10.2026 · SIM5 X05 — SES PROPRES ECRITURES N'AVAIENT AUCUN VERROU.
  // Les gestes de RETOUR etaient gardes (ligne au-dessus, domaine `abschluss`)
  // et « Fall anlegen », « geklaert » et « freigeben » — domaine `lohn`, porte
  // `lohnKlaerungRepository` gardee par `torWache("lohn")` — ne demandaient
  // rien. Sous la matrice standard il n'y a pas de mur (qui voit la vue
  // « lohn » ecrit « lohn »), donc le trou etait LATENT : il s'ouvrait a la
  // premiere surcharge des Stammdaten.
  //
  // ET ON DEMANDE LA GARDE, PAS LA PROP. `sd.schreibrechte` est la voie par
  // laquelle App.jsx passe la surcharge aux ecrans (roles.js:1852-1858), mais
  // c'est une COPIE : absente, perimee ou simplement pas cablee par l'hote,
  // l'ecran repondrait autre chose que la porte, qui lit toujours la valeur
  // VIVANTE (`torWache` → `schreibRechteAktuell()`). Mesure : avec la seule
  // prop, ce banc restait rouge. Une seule source, donc — la garde — et c'est
  // elle qui redige le motif, en nommant le profil et le domaine.
  const wacheFehler = useSchreibWache("lohn", "anlegen");
  const darfSchreibenLohn = !wacheFehler;
  const ohneLohnRecht = wacheFehler || "";

  // 01.10.2026 · n°159 : la personne de la session d abord, le profil ensuite.
  const akteur = akteurPerson(verlaufAkteur()) || (drole === "master" ? tt("Master") : tt("Lohnbüro"));
  const q = useQuery({ queryKey: LOHN_KLAERUNG_QK, queryFn: () => lohnKlaerungRepository.liste() });
  const faelle = useMemo(() => {
    const l = (q.data || []).filter((f) =>
      !suche || String(f.name || "").toLowerCase().includes(String(suche).toLowerCase()));
    // 04.09.2026 — UNE RECHERCHE NOMME QUELQU'UN : ON NE LUI CACHE PAS LA
    // MOITIÉ DE SON DOSSIER. Tant que la liste est libre, elle montre ce qui
    // reste à faire (les cas libérés sortent, c'est le métier de la liste).
    // Mais taper « Lili » n'est pas parcourir une file d'attente : c'est
    // demander CE QUI CONCERNE LILI. Les cas libérés — ceux-là mêmes dont la
    // Freigabe se reprend maintenant — restaient invisibles derrière une case
    // à cocher que rien n'annonçait.
    return zeigeErledigte || String(suche || "").trim() ? l : offeneFaelle(l);
  }, [q.data, suche, zeigeErledigte]);

  const monate = useMemo(() => {
    const s = new Set([monat]);
    for (const e of einsaetze) if (e.date) s.add(monthKey(e.date));
    return [...s].sort().reverse();
  }, [einsaetze, monat]);

  // Les cas que la paie ne peut pas trancher seule — un clic les ouvre.
  const kandidaten = useMemo(() => {
    const jeSchicht = new Map(); for (const f of q.data || []) jeSchicht.set(f.schicht, [...(jeSchicht.get(f.schicht) || []), f]);
    return klaerungsKandidaten(einsaetze, monat)
      .filter((k) => !(jeSchicht.get(schichtLabel(k)) || []).some((f) => gleicheFallPerson(f, k)))
      ;
  }, [einsaetze, monat, q.data]);

  const zuStand = useGeschlosseneMonate([monat, ...(faelle || []).map((f) => f && f.monat)]); const zuText = (m) => (m && zuStand[m] ? monatSatz(`${tt("Der Monat")} ${m} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}`) : ""); const wahl = useMemo(() => fallAuswahl(sd), [sd]); const anlegen = async ({ name: wert, maId: nr, schicht, grund, frist }) => { const p = !nr && wahl.find((m) => m.wert === wert), name = p ? p.name : wert, maId = p ? p.maId : nr;   // M1.ba-03b : zuText = la phrase de klaerung.js#monatVerriegelt, avant le clic
    try {
      await lohnKlaerungRepository.anlegen({ name, maId, monat, schicht, grund, frist }, akteur);
      toast && toast(tt("Fall angelegt — Klärung erforderlich"));
      setFName(""); setFSchicht(""); setFGrund(""); setFFrist("");
    } catch (e) { toast && toast(tt(e.message || "Fehlgeschlagen"), "err"); }
  };

  const { status: zaehler, verworfen: verworfenZahl } = klaerungZaehler(q.data);
  const gefallen = useLeseFehler(LOHN_KLAERUNG_KEY); const leseStand = gefallen ? "fehler" : klaerungLeseStand(q);

  // 06.09.2026 — LES CAS QUI RETIENNENT LA PAIE DU MOIS CHOISI. Même autorité
  // que la clôture et que le bandeau rouge du Monat : `offeneFaelleImMonat`,
  // jamais un filtre refait ici.
  const sperren = useMemo(() => offeneFaelleImMonat(q.data || [], monat), [q.data, monat]);

  return (
    // 05.09.2026 — `lohn-klr` n'est qu'un ANCRAGE de territoire : `kf-lt` reste
    // en place (les sondes la lisent). Il porte les 44 px au pouce et le repli
    // des barres d'actions de CET écran, sans toucher les `.uk-karte` des
    // autres modules qui partagent la même classe.
    <div className="kf-lt lohn-klr">
      {/* 22.10.2026 · SIM5 X05 — le refus A DEMEURE, avant le clic. Cet ecran
          connait deja la regle et l'ecrit pour ses candidats : « la liste ne
          propose pas un bouton qui ne peut qu'echouer ». Elle vaut aussi pour
          le droit, pas seulement pour les champs manquants. */}
      {!!ohneLohnRecht && (
        <p className="hint orange" role="status" data-testid="lohn-klaerung-schreibwache-refus">🔒 {ohneLohnRecht}</p>
      )}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("⚖")}</span>
          <span className="sec-t">{tt("LOHN-KLÄRUNG — FÄLLE, DIE DER LOHN NICHT ALLEIN ENTSCHEIDET")}</span></div>
        <div className="sec-b">
          {/* ============================================================
              06.09.2026 — DEUX MOTS DE MACHINE SONT SORTIS DE L'ÉCRAN.
              Le titre disait « DIE PAIE » : un mot français au milieu d'une
              phrase allemande, que les cinq dictionnaires ont recopié tel quel
              (« LE PAIE », « PAIE'NİN », « PAIE NU LE DECIDE »). Et la ligne
              d'aide s'ouvrait sur « Bloc 13 » — le numéro du cahier de
              spécification, un identifiant que personne à l'écran ne peut
              lire. Le circuit se dit maintenant en une phrase, dans la langue
              du lecteur, sans référence interne.
              ============================================================ */}
          <div className="hint no-print">{tt("Der Fall trägt sein Gespräch: Frage an die Einsatzleitung, Antwort, Entscheidung — dann für den Lohn freigeben.")}</div>
          <div className="kf-lt-akt klr-leiste no-print">
            <JosanWahl className="inp" value={monat} onChange={(e) => setMonat(e.target.value)}>
              {monate.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
            </JosanWahl>
            {zaehler.map(({ s, n }) => n > 0 &&
              <span key={s} className={"wchip " + (STATUS_FARBE[s] || "")}>{tt(s)} · {n}</span>)}
            {verworfenZahl > 0 &&
              <span className="wchip slate" data-testid="klaerung-zaehler-verworfen">{tt("verworfen")} · {verworfenZahl}</span>}
            <span className="grow" />
            <label className="chk fns"><input type="checkbox" checked={zeigeErledigte}
              onChange={(e) => setZeigeErledigte(e.target.checked)} /> {tt("auch freigegebene und verworfene zeigen")}</label>
          </div>

          {/* ============================================================
              06.09.2026 — LE MOTIF DU BLOCAGE, MOT POUR MOT, LÀ OÙ VIVENT LES
              CAS. La Freigabe du Lohn refuse avec CETTE phrase
              (repository.js#lohnKlaerungSperrText) et le bandeau rouge du
              Monat la répète (LohnBereich.jsx) ; l'onglet qui porte les cas
              ne la disait nulle part — on lisait une liste sans savoir
              qu'elle retenait la paie du mois. Même clef de traduction, même
              cas nommé par son numéro puis par son homme : une seule
              formulation pour un seul verrou.
              ============================================================ */}
          {sperren.length > 0 &&
            <div className="hint rot klr-sperre">
              ⚖ {tt("Lohn-Freigabe wartet auf Klärung:")}{" "}
              {sperren.map((f) => (f.nummer ? `${f.nummer} · ${f.name}` : f.name)).join(", ")}
            </div>}

          {/* ---------- Candidats automatiques du mois ---------- */}
          {kandidaten.length > 0 &&
            <div className="ln-panel klr-kandidaten no-print">
              <div className="ln-panel-t">{tt("Kandidaten aus dem Plan")} ({kandidaten.length > 20 && !alleKandidaten ? `20 ${tt("von")} ${kandidaten.length}` : kandidaten.length})</div>
              {(alleKandidaten ? kandidaten : kandidaten.slice(0, 20)).map((k, i) => (
                <div key={i} className="rowbtns klr-kandidat">
                  <span className="fns"><b>{fallPersonText(sd, k)}</b> · {k.datumUnlesbar ? k.datum : berlinDatum(k.datum)}{k.baustelle ? ` · ${k.baustelle}` : ""} — {tt(k.grund)}</span>
                  <span className="grow" />
                  {darfSchreibenLohn && <button className="btn-mini" data-anker="lohn-klaerung-anlegen" disabled={!!zuText(monat)} title={zuText(monat) || undefined} onClick={() =>
                    anlegen({ name: k.name, maId: k.maId, schicht: schichtLabel(k), grund: k.grund })}>
                    {tt("Fall anlegen")}</button>}
                </div>))}
              {kandidaten.length > 20 && <button type="button" className="btn-ghost sm no-print" data-testid="lohn-klaerung-alle" onClick={() => setAlleKandidaten((a) => !a)}>{tt(alleKandidaten ? "weniger zeigen" : "alle zeigen")}</button>}
            </div>}

          {/* ---------- Fall von Hand anlegen (n°93 : grille étiquetée) ---------- */}
          <div className="uk-karte klr-neu no-print">
            <div className="uk-kopf"><b className="uk-name">⚖ {tt("Fall anlegen")}</b></div>
            <div className="fgrid klr-neu-g">
              <label>{tt("Mitarbeiter")}
                <JosanWahl className="inp" value={fName} onChange={(e) => setFName(e.target.value)}>
                  <option value="">{tt("— Mitarbeiter wählen —")}</option>
                  {wahl.map((m) => <option key={m.maId || m.wert} value={m.wert}>{m.text}</option>)}
                </JosanWahl></label>
              <label>{tt("Schicht/Baustelle (optional)")}
                <input className="inp" value={fSchicht} onChange={(e) => setFSchicht(e.target.value)} /></label>
              {/* S12, bord 4 : l'échéance de la RÉPONSE. Elle se VOIT (le cas
                  passe « überfällig »), elle n'agit pas : ni horloge, ni
                  relance automatique, ni statut qui bouge tout seul — c'est
                  exactement la signature d'échec que le cahier nomme. */}
              <label>{tt("Frist")}
                <DatumFeld className="inp" value={fFrist} onChange={(e) => setFFrist(e.target.value)} /></label>
              <label className="f2">{tt("Grund — warum ist der Fall unklar?")}
                {/* 04.09 — RÈGLE (3) : un motif est un texte, pas une ligne. */}
                <textarea className="inp ta" rows={3} value={fGrund}
                  onChange={(e) => setFGrund(e.target.value)} /></label>
              <div className="fakt">
                {/* 17.09.2026 (bloc BE) — LE BOUTON QUI NE POUVAIT QU'ÉCHOUER.
                    La porte exige le nom puis le motif (« Mitarbeiter ist
                    Pflicht », « Der Grund ist Pflicht ») ; formulaire vide, le
                    clic partait quand même et ne rendait qu'un toast rouge.
                    C'est la règle que ce fichier applique déjà à la liste des
                    candidats — « la liste ne propose pas un bouton qui ne peut
                    qu'échouer » — et que le formulaire de main n'appliquait pas. */}
                {darfSchreibenLohn && <button className="btn-mini" data-testid="klaerung-fall-anlegen"
                  disabled={!String(fName).trim() || !String(fGrund).trim() || !!zuText(monat)} title={zuText(monat) || undefined}
                  onClick={() => anlegen({ name: fName, schicht: fSchicht, grund: fGrund, frist: fFrist })}>
                  ⚖ {tt("Fall anlegen")}</button>}
              </div>
            </div>
          </div>

          {/* ---------- La liste des cas ---------- */}
          {/* 06.09.2026 — UN VIDE QUI RÉPOND À LA QUESTION QU'ON SE POSE ICI.
              « Nichts zu klären » disait ce qu'il n'y avait pas ; la seule
              chose qu'on veut savoir devant cette liste, c'est si la paie peut
              partir. Elle le dit. Et quand un filtre est posé — une recherche,
              ou les cas archivés — le vide n'est plus le même : il ne promet
              rien sur la Freigabe, il constate que la vue est vide. */}
          {/* 11.11.2026 — et il ne répond QUE s'il a lu (`klaerungLeseStand`) :
              pendant la lecture il dit qu'il lit, après une lecture tombée il
              dit qu'il n'a rien mesuré — jamais « nicht blockiert » à l'aveugle. */}
          {leseStand === "liest" &&
            <div className="hint lohn-leer klr-leer" role="status" data-testid="klaerung-liest">
              {tt("Die Klärungen werden gelesen.")}</div>}
          {leseStand === "fehler" &&
            <div className="hint rot klr-leer" role="alert" data-testid="klaerung-lesefehler">
              {tt("Die Klärungen konnten nicht gelesen werden — nicht gemessen, nicht „keine“.")}</div>}
          {leseStand === "gelesen" && !faelle.length &&
            <div className="hint lohn-leer klr-leer">
              {zeigeErledigte || String(suche || "").trim()
                ? tt("Kein Fall gefunden.")
                : tt("Keine offenen Klärungen — die Freigabe ist nicht blockiert.")}
            </div>}
          {faelle.map((f) => (
            <div key={f.id} className="uk-karte klr-fall">
              {/* 05.09.2026 · DÉCISION 26b — « K-2026-09-014 · Uwe Pfaff ».
                  Le numéro passe DEVANT le nom parce que c'est par lui qu'on
                  nomme le cas au téléphone, dans la cloche et au Verlauf
                  (12.fix.json : « L'app ne porte AUCUN numéro lisible […] il
                  n'apparaît nulle part à l'écran ni dans la cloche »). Un cas
                  d'hier qui n'en aurait pas garde son nom nu — la reprise se
                  fait à la lecture, jamais par une écriture de rattrapage. */}
              {/* 06.09.2026 — L'EN-TÊTE DIT QUI ET OÙ ; LE STATUT, À DROITE,
                  DIT OÙ EN EST LE CAS. Le numéro portait un `.wchip` — un
                  jeton de STATUT, en capitales et en 900 — alors qu'il n'est
                  pas un statut mais un identifiant qu'on épelle au téléphone :
                  il prend la chasse fixe de la maison. L'horodatage de
                  l'ouverture quitte l'en-tête pour la grille de faits, où il
                  est nommé au lieu d'être deviné. */}
              <div className="uk-kopf klr-kopf">
                {f.nummer && <span className="klr-nr">{f.nummer}</span>}
                <b className="uk-name">{fallPersonText(sd, f)}</b>
                {f.monat && <span className="klr-monat">{monthLabel(f.monat)}</span>}
                <span className="grow" />
                <span className={"wchip " + (STATUS_FARBE[f.status] || "")}>{tt(f.status)}</span>
                {istUeberfaellig(f) && <span className="wchip red">{tt("überfällig")}</span>}
                {f.verworfen && <span className="wchip slate">{tt("verworfen")}</span>}
              </div>
              {/* LES FAITS DU CAS. Le motif était une phrase entière rangée
                  dans une pastille ronde faite pour trois mots ; il prend la
                  ligne, sous son étiquette, comme sur la carte Vorschlag. */}
              <dl className="mv-fakten klr-fakten">
                <Fakt k={tt("Grund")} v={f.grund} breit />
                <Fakt k={tt("Quelle")} v={f.schicht} />
                <Fakt k={tt("Frist")} v={f.frist ? berlinDatum(f.frist) : ""} />
                <Fakt k={tt("Verantwortlich")}
                  v={verantwortlichFuer(f) ? tt(verantwortlichFuer(f)) : ""} />
                <Fakt k={tt("Angelegt am")} v={`${berlinZeit(f.createdAt)} · ${f.von || "—"}`} />
              </dl>
              {/* ============================================================
                  LE FIL DU CAS — question, réponse, décision. Les trois voix
                  vivaient sur une ligne chacune, texte et signature collés en
                  italique au bout : on ne savait plus où finissait la réponse
                  de l'Einsatzleitung et où commençait qui l'avait donnée.
                  Chaque message porte maintenant son en-tête — la voix, l'auteur,
                  l'heure de Berlin — puis son texte dessous. Les classes du
                  dialogue (.klr-dialog + frage / antwort / fertig) restent :
                  c'est la même trace, mieux posée.
                  ============================================================ */}
              {(f.frage || f.antwort || f.entscheidung || f.freigabeZurueckGrund) &&
                <div className="klr-faden">
                  {f.frage &&
                    <div className="klr-dialog klr-msg frage">
                      <div className="klr-msg-k"><b>❓ {tt("Frage")}</b>
                        <span className="klr-zeit">{stimme(tt("an die Einsatzleitung"), f.frageTs)}</span></div>
                      <div className="klr-msg-t">{f.frage}</div>
                    </div>}
                  {f.antwort &&
                    <div className="klr-dialog klr-msg antwort">
                      <div className="klr-msg-k"><b>💬 {tt("Antwort")}</b>
                        <span className="klr-zeit">{stimme(f.antwortVon, f.antwortTs)}</span></div>
                      <div className="klr-msg-t">{f.antwort}</div>
                    </div>}
                  {f.entscheidung &&
                    <div className="klr-dialog klr-msg fertig">
                      <div className="klr-msg-k"><b>✔ {tt("Entscheidung")}</b>
                        <span className="klr-zeit">{stimme(f.geklaertVon, f.geklaertTs)}</span></div>
                      <div className="klr-msg-t">{f.entscheidung}</div>
                    </div>}
                  {/* LA REPRISE EST UNE VOIX DU FIL, ET UNE SEULE FOIS. Elle
                      était écrite à DEUX endroits — dans la rangée des gestes
                      d'un cas libéré, et en petit sous la carte d'un cas qui
                      ne l'était plus — deux formes pour un même fait, selon le
                      statut. Ici, elle se lit toujours au même endroit, datée
                      et signée comme les trois autres. */}
                  {f.freigabeZurueckGrund &&
                    <div className="klr-dialog klr-msg klr-storno">
                      <div className="klr-msg-k"><b>↩ {tt("Entscheidung zurückgenommen")}</b>
                        <span className="klr-zeit">{stimme(f.freigabeZurueckVon, f.freigabeZurueckTs)}</span></div>
                      <div className="klr-msg-t">{f.freigabeZurueckGrund}</div>
                    </div>}
                </div>}
              {/* CE QU'ON ATTEND, ET DE QUI — une ligne à part. Cette phrase
                  vivait DANS la rangée des gestes, à côté de boutons : elle se
                  lisait comme un bouton grisé. Et elle nommait deux fois le
                  même service (« der Einsatzleitung (Durchführung) »). */}
              {f.status === "Frage gesendet" && !f.verworfen &&
                <div className="hint klr-warte no-print">{tt("Wartet auf die Antwort der Einsatzleitung.")}</div>}

              {/* Actions selon le statut du circuit — alignées à droite, au
                  bout de la fiche : on lit le cas, puis on agit. */}
              {f.status !== "für Lohn freigegeben" && !f.verworfen &&
                <div className="rowbtns klr-akt no-print">
                  {/* 11.11.2026 — la question est une ÉCRITURE du domaine `lohn`
                      (porte `fragen`, `torWache("lohn")`) : elle suit la règle
                      X05 de ses voisines — pas de bouton qui ne peut qu'échouer. */}
                  {darfSchreibenLohn && (f.status === "Klärung erforderlich" || f.status === "Antwort erhalten") && (
                    frageFuer === f.id
                      ? <>
                          {/* 04.09 — RÈGLE (3) : une étiquette VISIBLE. Le
                              champ n'avait qu'un placeholder, qui disparaît à
                              la première lettre — on ne savait plus à qui on
                              écrivait. */}
                          <label className="lbl klr-form">{tt("Frage an Einsatzleitung")}
                            <textarea className="inp ta" rows={3} value={frageTxt}
                              onChange={(e) => setFrageTxt(e.target.value)} /></label>
                          <button className="btn-mini" data-testid="klaerung-frage-senden"
                            disabled={laeuft || !frageTxt.trim()}
                            title={frageTxt.trim() ? "" : tt("Die Frage ist Pflicht")}
                            onClick={einmal(async () => {
                            try { await lohnKlaerungRepository.fragen(f.id, frageTxt, akteur, frageRuf);
                              setFrageFuer(null); setFrageTxt(""); setFrageRuf(null);
                              toast && toast(tt("Frage gesendet — die Einsatzleitung ist benachrichtigt."));
                            } catch (e) { toast && toast(tt(e.message), "err"); }
                          })}>📨 {tt("Senden")}</button>
                          <button className="linkbtn" onClick={() => setFrageFuer(null)}>{tt("Abbrechen")}</button>
                        </>
                      : <button data-anker="lohn-klaerung-fragen" className="btn-mini" onClick={() => { setFrageFuer(f.id); setFrageTxt(""); setFrageRuf(neuerFrageRuf()); }}>
                          📨 {tt("Frage an Einsatzleitung")}</button>)}
                  {/* 04.09.2026 — LE BOUTON QUI NE COÛTAIT AUCUNE PORTE.
                      `geklaert` (klaerung.js) n'a jamais eu de garde de statut :
                      elle accepte un cas dont la question est partie. L'écran,
                      lui, ne l'offrait que sur deux statuts — une question sans
                      réponse enfermait donc le cas dans l'attente, alors que le
                      Lohn s'était éclairci par ailleurs (un appel, un mail). On
                      ouvre le troisième statut : aucune ligne de dépôt. */}
                  {darfSchreibenLohn && (f.status === "Klärung erforderlich" || f.status === "Antwort erhalten"
                    || f.status === "Frage gesendet") && frageFuer !== f.id && (
                    entschFuer === f.id
                      ? <>
                          {/* Même règle, et l'étiquette est COURTE : `.lbl` est
                              une étiquette de la maison — capitales, graisse
                              900 — et une phrase entière posée dedans se lit
                              comme un cri. Ce que devenait la décision n'a plus
                              à être promis ici : le fil, au-dessus, la montre
                              datée et signée dès qu'elle est prise. */}
                          <label className="lbl klr-form">{tt("Entscheidung")}
                            <textarea className="inp ta" rows={3} value={entschTxt}
                              onChange={(e) => setEntschTxt(e.target.value)} /></label>
                          {/* 11.11.2026 — sur UNE ligne : l'ancre et sa porte restent voisines (banc anc-pose-lohn, fenêtre 1). */}
                          <button className="btn-mini" data-anker="lohn-klaerung-geklaert" disabled={laeuft || !entschTxt.trim()} title={entschTxt.trim() ? "" : tt("Die Entscheidung ist Pflicht")} onClick={einmal(async () => {
                            try { await lohnKlaerungRepository.geklaert(f.id, entschTxt, akteur);
                              setEntschFuer(null); setEntschTxt("");
                              toast && toast(tt("geklärt ✓"));
                            } catch (e) { toast && toast(tt(e.message), "err"); }
                          })}>✔ {tt("Speichern")}</button>
                          <button className="linkbtn" onClick={() => setEntschFuer(null)}>{tt("Abbrechen")}</button>
                        </>
                      /* 06.09.2026 — « geklärt … » ÉTAIT LE MÊME MOT DEUX FOIS
                         SUR LA MÊME CARTE : le jeton de statut dit déjà
                         « geklärt », et le bouton qui l'ouvrait le répétait
                         avec trois points de suspension — une élision de
                         machine, pas un verbe. Le geste se nomme par ce qu'il
                         fait ; le statut reste le statut. */
                      : <button className="btn-mini" onClick={() => { setEntschFuer(f.id); setEntschTxt(""); }}>
                          ✔ {tt("Entscheidung festhalten")}</button>)}
                  {/* 04.09.2026 — RÈGLE (1) : ON DEMANDE AVANT DE LIBÉRER (A1-3).
                      Ce bouton est le dernier verrou entre un cas litigieux et
                      la paie : tant qu'il n'est pas poussé, le mois ne se ferme
                      pas. Il partait au premier clic. Pas de mot
                      d'irréversibilité — la Klärung se rouvre (bouton
                      « zurücknehmen » plus bas) — mais la question, elle, est
                      obligatoire. Sans `eingabe`, `frage()` rend un BOOLÉEN. */}
                  {darfSchreibenLohn && f.status === "geklärt" &&
                    <button data-anker="lohn-klaerung-freigeben" className="btn-mini" disabled={laeuft} onClick={einmal(async () => {
                      const ja = await frage({
                        titel: tt("Diesen Fall für den Lohn freigeben?"),
                        text: `${f.name} · ${f.grund || "—"}`,
                        details: <>{tt("Der Fall zählt danach als geklärt und blockiert den Monatsabschluss nicht mehr. Die Stunden dieser Schicht gehen so in den Lohn.")}<FolgenLohnTor geste="klaerung" daten={{ monat: f.monat || monat, offen: q.data ? offeneFaelleImMonat(q.data, f.monat || monat).length : null }} /></>,
                        gefahr: true,
                        okLabel: tt("für Lohn freigeben"),
                      });
                      if (!ja) return;
                      try { await lohnKlaerungRepository.freigeben(f.id, akteur);
                        toast && toast(tt("für Lohn freigegeben ✓"));
                      } catch (e) { toast && toast(tt(e.message), "err"); }
                    })}>💶 {tt("für Lohn freigeben")}</button>}
                  {/* ============================================================
                      04.09.2026 — LE CAS OUVERT PAR ERREUR SE REFERME.
                      Un clic sur « Fall anlegen » — ici même, ou dans la liste
                      des candidats du plan — ouvrait un cas qui BLOQUAIT la
                      clôture du mois entier, et que rien ne pouvait retirer :
                      il fallait jouer tout le circuit pour s'en défaire. Ce
                      bouton l'écarte : le cas sort des listes d'attente, cesse
                      de retenir le mois, et garde son dossier entier.
                      ============================================================ */}
                  {darfZuruecknehmen && verwerfFuer !== f.id &&
                    <button data-anker="lohn-klaerung-verwerfen" className="linkbtn" disabled={!!zuText(f.monat)} title={zuText(f.monat) || undefined} onClick={() => { setVerwerfGesehen(f.status || null); setVerwerfFuer(f.id); setVerwerfTxt(""); }}>
                      ✕ {tt("Fall verwerfen")}</button>}
                  {verwerfFuer === f.id && <>
                    {/* 04.09 — RÈGLE (3) : étiquette VISIBLE (un placeholder
                        disparaît à la frappe) et trois lignes pour un motif. */}
                    <label className="lbl klr-form">
                      {tt("Warum wird der Fall verworfen? (Pflicht)")}
                      <textarea className="inp ta" rows={3} value={verwerfTxt}
                        onChange={(e) => setVerwerfTxt(e.target.value)} />
                    </label>
                    <button className="btn-mini" disabled={laeuft || !verwerfTxt.trim()} onClick={einmal(async () => {
                      try {
                        await lohnKlaerungRepository.fallVerwerfen(f.id, verwerfTxt, akteur,
                          drole || null, schreibRechte, verwerfGesehen);
                        setVerwerfFuer(null); setVerwerfTxt("");
                        toast && toast(tt("Fall verworfen"));
                      } catch (e) { toast && toast(tt(e.message), "err"); }
                    })}>{tt("Verwerfen")}</button>
                    <button className="linkbtn" onClick={() => setVerwerfFuer(null)}>{tt("Abbrechen")}</button>
                  </>}
                </div>}

              {/* Un cas écarté reste LISIBLE, avec son motif — et il revient.
                  06.09.2026 : le motif — une phrase citée entre guillemets —
                  était rangé dans un `.wchip`, c'est-à-dire en CAPITALES et en
                  900. Une raison écrite à la main n'est pas un jeton de
                  statut : elle rejoint le fil, comme les trois autres voix. */}
              {f.verworfen &&
                <div className="klr-faden">
                  <div className="klr-dialog klr-msg klr-storno">
                    <div className="klr-msg-k"><b>✕ {tt("verworfen")}</b>
                      <span className="klr-zeit">{stimme(f.verworfenVon, f.verworfenTs)}</span></div>
                    <div className="klr-msg-t">{f.verwerfGrund}</div>
                  </div>
                </div>}
              {f.verworfen && darfZuruecknehmen &&
                <div className="rowbtns klr-akt no-print">
                  <button className="linkbtn" disabled={laeuft || !!zuText(f.monat)} title={zuText(f.monat) || undefined} onClick={einmal(async () => {
                    // 23.09.2026 (Gate Sweep ⑤) — rouvrir re-bloque le mois :
                    // la porte exige désormais le motif, la boîte le demande.
                    // Avec `eingabe`, `frage()` rend `{ ok, text }`.
                    const a = await frage({
                      titel: tt("Fall wieder öffnen"),
                      text: `${f.name} · ${f.verwerfGrund || "—"}`,
                      details: <FolgenLohnTor geste="klaerung" daten={{ auf: true, monat: f.monat || monat, offen: q.data ? offeneFaelleImMonat(q.data, f.monat || monat).length : null }} />,
                      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
                      okLabel: tt("Fall wieder öffnen"),
                    });
                    if (!a || !a.ok) return;
                    try { await lohnKlaerungRepository.verwerfenZuruecknehmen(f.id, a.text, akteur,
                      drole || null, schreibRechte);
                      toast && toast(tt("Fall wieder geöffnet"));
                    } catch (e) { toast && toast(tt(e.message), "err"); }
                  })}>↩ {tt("Fall wieder öffnen")}</button>
                </div>}

              {/* ============================================================
                  04.09.2026 — LE DERNIER MOT SE REPREND.
                  « für Lohn freigegeben » débloque la clôture du mois entier
                  (klaerung.js#offeneFaelleImMonat). Posé sur le mauvais cas, il
                  n'avait aucune porte de retour : le bloc d'actions ci-dessus
                  disparaît, et les deux autres portes refusent un cas libéré.
                  Même geste qu'au Monatsabschluss : motif obligatoire, rôle de
                  la matrice, refus si le mois est déjà photographié.
                  ============================================================ */}
              {f.status === "für Lohn freigegeben" && darfZuruecknehmen &&
                <div className="rowbtns klr-akt no-print">
                  {zurueckFuer !== f.id
                    ? <button className="linkbtn" disabled={!!zuText(f.monat)} title={zuText(f.monat) || undefined} onClick={() => { setZurueckFuer(f.id); setZurueckTxt(""); }}>
                        ↩ {tt("Entscheidung zurücknehmen")}</button>
                    : <>
                        {/* 04.09 — RÈGLE (3) : label + trois lignes. */}
                        <label className="lbl klr-form">
                          {tt("Grund (Pflicht)")}
                          <textarea className="inp ta" rows={3} value={zurueckTxt}
                            onChange={(e) => setZurueckTxt(e.target.value)} />
                        </label>
                        <button className="btn-mini" disabled={laeuft || !zurueckTxt.trim()} onClick={einmal(async () => {
                          try {
                            await lohnKlaerungRepository.freigabeZuruecknehmen(
                              f.id, zurueckTxt, akteur, drole || null, schreibRechte);
                            setZurueckFuer(null); setZurueckTxt("");
                            toast && toast(tt("Entscheidung zurückgenommen"));
                          } catch (e) { toast && toast(tt(e.message), "err"); }
                        })}>{tt("Zurücknehmen")}</button>
                        <button className="linkbtn" onClick={() => setZurueckFuer(null)}>{tt("Abbrechen")}</button>
                      </>}
                </div>}
            </div>))}
        </div>
      </section>
    </div>
  );
}
