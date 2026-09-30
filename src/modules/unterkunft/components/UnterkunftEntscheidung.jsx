// ============================================================
//  UNTERKUNFT-ENTSCHEIDUNG — l'écran qui MONTRE le calcul.
//  F2, update 13 du concept de professionnalisation (Wortlaut 219),
//  paramètres de la clause 224, rendu de la clause 228.
//
//  CE QU'IL RÉPARE. Le module savait dire « fern » et rien de plus. Cet écran
//  dit, par salarié et par mission planifiée : combien de jours se suivent,
//  combien de nuits cela fait ET POURQUOI, quelle distance et D'OÙ ELLE VIENT,
//  ce que coûtent les trajets répétés AVEC LA FORMULE, ce que coûte l'offre
//  AVEC LA SIENNE, l'écart entre les deux, l'urgence et ses raisons, le jour
//  où la décision devient tardive.
//
//  CE QU'IL N'AFFIRME JAMAIS :
//   · il ne réserve rien, et ne dit nulle part qu'il réserve. Le bouton pose
//     une DÉCISION HUMAINE, et c'est un homme qui la signe de son nom ;
//   · il ne chiffre rien sans ses entrées. Sans règle de trajet, il écrit
//     « Regel fehlt » ; sans prix par nuit, il écrit « prüfen ». Jamais un
//     zéro à la place d'un inconnu ;
//   · il ne montre AUCUNE adresse privée. Le lien de recherche externe se
//     construit avec la destination et les dates : `sucheVorlage` n'a pas de
//     paramètre pour le domicile, donc l'écran n'en a aucun à laisser fuir.
//
//  LES SEUILS SONT DES PROPOSITIONS, ET ÇA SE VOIT. Chaque chiffre de la
//  clause 224 porte sa marque « Vorschlag, von JOSAN zu bestätigen » tant que
//  personne ne l'a confirmé. Le plafond par nuit n'existe pas : l'écran écrit
//  « kein Deckel — von JOSAN festzulegen », jamais « dans le budget ».
//
//  LE RENDU (clause 228, docs/DESIGN-PREMIUM.md) : jetons de P0 seulement,
//  une colonne sous 430 px, en-tête collant, actions en bas, cibles 44 px,
//  aucune couleur en dur, aucun !important. Le bloc de style est
//  `ANKER-F2-UNTERKUNFT-ENTSCHEIDUNG` dans src/styles.js.
//
//  CLAUSE 249 : aucune saisie ne refuse lettre par lettre. Les quatre champs
//  de l'offre et le motif de reprise passent par `GeduldigesFeld`.
//
//  LES ANCRES, dans la forme de P1 (`<zone>[.<geste>]`) :
//    unterkunft-entscheidung, .parameter, .parameter.<feld>, .liste, .leer,
//    .fall, .fall.stand, .fall.entfernung, .fall.naechte, .fall.fahrt,
//    .fall.unterkunft, .fall.ersparnis, .fall.dringlichkeit, .fall.suche,
//    .fall.angebot.<preis|fix|lokal|storno>, .fall.wahl.<unterkunft|fahrt|offen>,
//    .fall.festhalten, .fall.grund, .fall.zuruecknehmen, .fall.fehler,
//    .fall.festgehalten
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx";
import { euro, clean } from "../../../lib/format.js";
import {
  unterkunftEntscheidungRepository, unterkunftEntscheidungRegelnRepository,
  unterkunftZuordnungRepository,
} from "../repository.js";
import {
  entscheidungFuerMitarbeiter, entscheidungenSortieren, parameterMarken,
  unterkunftKosten, ersparnisRechnen, PARAMETER_MARKE, QUELLE_LABEL,
  ENTSCHEIDUNG_WAHL, zuordnungAusEntscheidung,
} from "../entscheidung.js";

/** La pastille de chaque état du dossier. L'état se lit dans SA pastille,
 *  jamais dans la couleur d'un bouton (charte 4B.6). */
const STAND_CHIP = {
  vorhanden: "green", kandidat: "amber", kein_kandidat: "slate",
  pruefen: "blue", regel_fehlt: "red",
};
const STAND_TEXT = {
  vorhanden: "Unterkunft vorhanden", kandidat: "Kandidat — prüfen und entscheiden",
  kein_kandidat: "Kein Kandidat", pruefen: "prüfen", regel_fehlt: "Regel fehlt",
};
const DRING_CHIP = { hoch: "red", mittel: "amber", niedrig: "blue", keine: "slate", unbekannt: "slate" };
const DRING_TEXT = { hoch: "hoch", mittel: "mittel", niedrig: "niedrig", keine: "keine", unbekannt: "unbekannt" };
const WAHL_TEXT = { unterkunft: "Unterkunft", fahrt: "Fahrt", offen: "offen" };
/** Le nom ALLEMAND de chaque paramètre de la clause 224. Un écran ne montre
 *  pas un identifiant de code : `kandidatAbKm` ne se traduit pas, et laissé
 *  tel quel il sortirait des cinq langues par la porte de derrière. */
const PARAM_TEXT = {
  kandidatAbKm: "Kandidat ab (km, einfache Fahrt)",
  kandidatAbMinuten: "Kandidat ab (Minuten, einfache Fahrt)",
  mindestTageInFolge: "Mindestens Tage in Folge",
  empfehlungAbErsparnisProzent: "Empfehlung ab Ersparnis (%)",
  zimmerTeilenErlaubt: "Zimmer teilen erlaubt",
  maxProNachtEuro: "Höchstpreis pro Nacht",
  entscheidungsVorlaufTage: "Vorlauf für die Entscheidung (Tage)",
};

/** Un montant, ou le mot qui dit pourquoi il n'y en a pas. Jamais un tiret
 *  muet et jamais zéro (docs/DESIGN-PREMIUM.md, principe 4). */
const geldOder = (betrag, wort) => (betrag == null ? tt(wort) : euro(betrag));

/** Un nombre saisi, ou `null`. Un champ vide reste vide : il ne devient pas
 *  zéro par un `+""` (la leçon du GeduldigesFeld). */
function zahlOderNull(v) {
  const s = clean(v).replace(",", ".");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export default function UnterkunftEntscheidung({
  faelle = [], unterkuenfte = [], messen = null, toast,
  akteur = "Verwaltung", geladen = true,
}) {
  const [angebote, setAngebote] = useState({});
  const [wahlen, setWahlen] = useState({});
  const [gruende, setGruende] = useState({});
  const [fehler, setFehler] = useState({});
  const [paramOffen, setParamOffen] = useState(false);

  const qE = useQuery({ queryKey: ["unterkunft", "entscheidungen"],
    queryFn: () => unterkunftEntscheidungRepository.liste() });
  const qP = useQuery({ queryKey: ["unterkunft", "entscheidung-regeln"],
    queryFn: () => unterkunftEntscheidungRegelnRepository.lesen() });
  // `null` N'EST PAS `[]`. Tant que la lecture n'a pas abouti, on ne dit pas
  // « aucune décision enregistrée » : on ne dit rien.
  const entscheidungen = qE.isSuccess && Array.isArray(qE.data) ? qE.data : null;
  const regeln = qP.isSuccess ? qP.data : null;

  const marken = useMemo(() => parameterMarken(regeln), [regeln]);
  const alleBestaetigt = marken.every((m) => m.marke === "bestaetigt");

  /** La clé d'un cas : la personne, le chantier et le début. C'est la même
   *  que celle du refus de doublon à la porte. */
  const schluessel = (f) => `${f.mitarbeiterId || f.mitarbeiterName}|${f.baustelle}|${f.von}`;

  const dossiers = useMemo(() => {
    if (!regeln) return null;
    const gerechnet = (faelle || []).map((f) => {
      const ang = angebote[schluessel(f)] || {};
      const dossier = entscheidungFuerMitarbeiter({
        mitarbeiterId: f.mitarbeiterId, mitarbeiterName: f.mitarbeiterName,
        baustelle: f.baustelle, tage: f.tage, nachtSchicht: f.nachtSchicht === true,
        routeKm: f.routeKm, routeMinuten: f.routeMinuten, plzStufe: f.plzStufe,
        fahrtenProWoche: f.fahrtenProWoche,
        angebot: {
          preisProNachtEuro: zahlOderNull(ang.preis),
          fixkostenEuro: zahlOderNull(ang.fix) || 0,
          lokaleFahrtenEuro: zahlOderNull(ang.lokal) || 0,
          stornoEuro: zahlOderNull(ang.storno) || 0,
        },
        vorhandeneUnterkunft: f.vorhandeneUnterkunft || null,
        freiePlaetze: f.freiePlaetze == null ? null : f.freiePlaetze,
        heute: f.heute || "", regeln,
      });
      return { ...dossier, schluessel: schluessel(f), angebotName: ang.name || "", quelle: ang.quelle || "" };
    });
    return entscheidungenSortieren(gerechnet);
  }, [faelle, angebote, regeln]);

  const setzeAngebot = (k, feld, wert) =>
    setAngebote((a) => ({ ...a, [k]: { ...(a[k] || {}), [feld]: wert } }));

  const festgehaltenFuer = (d) => {
    if (!entscheidungen) return null;
    return entscheidungen.find((e) => e && !e.zurueckgenommen
      && clean(e.baustelle).toLowerCase() === clean(d.baustelle).toLowerCase()
      && clean(e.mitarbeiterName).toLowerCase() === clean(d.mitarbeiterName).toLowerCase()
      && clean(e.von).slice(0, 10) === clean(d.tageInFolge.von)) || null;
  };

  const sage = (k, text) => setFehler((f) => ({ ...f, [k]: text }));

  async function festhalten(d) {
    const k = d.schluessel;
    sage(k, "");
    const ang = angebote[k] || {};
    const wahl = wahlen[k] || "";
    try {
      await unterkunftEntscheidungRepository.entscheidungFesthalten({
        mitarbeiterId: d.mitarbeiterId, mitarbeiterName: d.mitarbeiterName,
        baustelle: d.baustelle, von: d.tageInFolge.von, bis: d.tageInFolge.bis,
        wahl, angebotName: clean(ang.name), quelle: clean(ang.quelle),
        unterkunftId: clean(ang.unterkunftId),
        kostenEuro: wahl === "unterkunft" ? (d.unterkunft && d.unterkunft.betrag) : (d.fahrt && d.fahrt.betrag),
        naechte: d.naechte.naechte,
        formel: wahl === "unterkunft" ? (d.unterkunft && d.unterkunft.formel) : (d.fahrt && d.fahrt.formel),
        annahmen: (d.fahrt && d.fahrt.annahmen) || [],
        entschiedenVon: akteur,
      }, akteur);
      await qE.refetch();
      if (toast) toast(tt("Entscheidung festgehalten."));
    } catch (e) { sage(k, tt(e && e.message ? e.message : "Unbekannter Fehler")); }
  }

  /** SANS DOUBLE SAISIE. La Zuordnung se remplit avec ce que la décision
   *  porte déjà ; personne ne retape la maison, la Baustelle ni la période.
   *  C'est la porte EXISTANTE du module qui écrit : celle-ci a ses gardes,
   *  sa trace et sa cloche, et rien de tout cela ne se recopie. */
  async function zuordnungAnlegen(d, eintrag) {
    const k = d.schluessel;
    sage(k, "");
    const daten = zuordnungAusEntscheidung(eintrag);
    if (!daten) { sage(k, tt("Diese Entscheidung nennt keine eigene Unterkunft.")); return; }
    try {
      await unterkunftZuordnungRepository.anlegen(daten, akteur);
      if (toast) toast(tt("Zuordnung aus der Entscheidung angelegt."));
    } catch (e) { sage(k, tt(e && e.message ? e.message : "Unbekannter Fehler")); }
  }

  async function zuruecknehmen(d, eintrag) {
    const k = d.schluessel;
    sage(k, "");
    try {
      await unterkunftEntscheidungRepository.entscheidungZuruecknehmen({
        id: eintrag.id, grund: gruende[k] || "", akteur,
      });
      await qE.refetch();
      if (toast) toast(tt("Entscheidung zurückgenommen."));
    } catch (e) { sage(k, tt(e && e.message ? e.message : "Unbekannter Fehler")); }
  }

  if (!geladen || !regeln || dossiers == null)
    return (
      <div className="skel-karte" role="status" aria-busy="true" aria-label={tt("Lädt …")}>
        <div className="skel skel-z lang" />
        <div className="skel skel-z mittel" />
      </div>
    );

  return (
    <div className="uke" data-anker="unterkunft-entscheidung">
      <div className="uke-kopf">
        <h3 className="uke-titel">{tt("Unterkunft-Entscheidung")}</h3>
        <span className="hint">
          {tt("Je Mitarbeiter und geplanter Einsatz: Bedarf, Wirtschaftlichkeit und Dringlichkeit mit Formel. Es wird nichts gebucht.")}
        </span>
      </div>

      {/* LES PARAMÈTRES DE LA CLAUSE 224, ET LEUR MARQUE. Tant que JOSAN n'a
          rien confirmé, chaque chiffre porte « Vorschlag ». */}
      <section className="uke-param" data-anker="unterkunft-entscheidung.parameter">
        <button type="button" className="chip-pick uke-param-auf"
          aria-expanded={paramOffen ? "true" : "false"}
          onClick={() => setParamOffen((o) => !o)}>
          {tt("Parameter")} {alleBestaetigt ? "" : `· ${tt(PARAMETER_MARKE)}`}
        </button>
        {paramOffen && (
          <ul className="uke-param-liste">
            {marken.map((m) => (
              <li key={m.feld} data-anker={"unterkunft-entscheidung.parameter." + m.feld}>
                <span className="uke-param-name">{tt(PARAM_TEXT[m.feld] || m.feld)}</span>
                <span className="uke-param-wert">
                  {m.wert == null ? tt("kein Deckel — von JOSAN festzulegen")
                    : (typeof m.wert === "boolean" ? tt(m.wert ? "ja" : "nein") : String(m.wert))}
                </span>
                <span className={"wchip " + (m.marke === "bestaetigt" ? "green" : "amber")}>{tt(m.text)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {!dossiers.length && (
        <div className="empty" data-anker="unterkunft-entscheidung.leer">
          {tt("Kein geplanter Einsatz, für den eine Unterkunft zu prüfen wäre.")}
        </div>
      )}

      <div className="uke-liste" data-anker="unterkunft-entscheidung.liste">
        {dossiers.map((d) => {
          const k = d.schluessel;
          const ang = angebote[k] || {};
          const eintrag = festgehaltenFuer(d);
          const wahl = wahlen[k] || "";
          const ukNeu = unterkunftKosten({
            naechte: d.naechte.naechte,
            preisProNachtEuro: zahlOderNull(ang.preis),
            fixkostenEuro: zahlOderNull(ang.fix) || 0,
            lokaleFahrtenEuro: zahlOderNull(ang.lokal) || 0,
            stornoEuro: zahlOderNull(ang.storno) || 0,
            regeln,
          });
          const ers = ersparnisRechnen({ fahrtEuro: d.fahrt && d.fahrt.betrag,
            unterkunftEuro: ukNeu.betrag, regeln });
          // Le refus dit pourquoi, et le `title` le porte (règle de la maison).
          const warumNicht = !wahl ? tt("Zuerst die Entscheidung wählen")
            : (wahl === "unterkunft" && !clean(ang.name) ? tt("Das gewählte Angebot ist Pflicht.")
              : (wahl === "unterkunft" && !clean(ang.quelle) ? tt("Die Quelle des Angebots ist Pflicht.")
                : (wahl === "unterkunft" && ukNeu.betrag == null ? tt("Die Kosten des Angebots sind Pflicht.") : "")));
          return (
            <article key={k} className="uke-fall card" data-anker="unterkunft-entscheidung.fall">
              <header className="uke-fall-kopf">
                <span className="uke-fall-wer">{d.mitarbeiterName || tt("unbekannt")}</span>
                <span className="uke-fall-wo">{d.baustelle || tt("unbekannt")}</span>
                <span className={"wchip " + (STAND_CHIP[d.stand] || "slate")}
                  data-anker="unterkunft-entscheidung.fall.stand">
                  {tt(STAND_TEXT[d.stand] || d.stand)}
                </span>
              </header>

              <dl className="uke-fakten">
                <div data-anker="unterkunft-entscheidung.fall.entfernung">
                  <dt>{tt("Entfernung (einfach)")}</dt>
                  <dd>
                    {d.entfernung.km.bekannt
                      ? `${d.entfernung.km.wert} km`
                      : tt("unbekannt")}
                    {d.entfernung.minuten.bekannt ? ` · ${d.entfernung.minuten.wert} min` : ""}
                    <span className="uke-quelle">
                      {tt(QUELLE_LABEL[d.entfernung.km.bekannt ? d.entfernung.km.quelle
                        : (d.entfernung.stufenQuelle || "unbekannt")])}
                    </span>
                    {d.entfernung.stufe && !d.entfernung.km.bekannt
                      ? <span className="hint">{` (${tt("PLZ-Heuristik")}: ${d.entfernung.stufe})`}</span> : null}
                    {typeof messen === "function" && !d.entfernung.km.bekannt && (
                      <button type="button" className="btn-ghost uke-messen"
                        data-anker="unterkunft-entscheidung.fall.messen"
                        onClick={() => messen((faelle || []).find((f) =>
                          clean(f.baustelle) === clean(d.baustelle)
                          && clean(f.mitarbeiterName) === clean(d.mitarbeiterName)) || {})}>
                        {tt("Entfernung berechnen")}
                      </button>
                    )}
                  </dd>
                </div>
                <div data-anker="unterkunft-entscheidung.fall.naechte">
                  <dt>{tt("Nächte")}</dt>
                  <dd>
                    {d.naechte.bekannt ? d.naechte.naechte : tt("unbekannt")}
                    <span className="uke-formel">{d.naechte.formel}</span>
                    <span className="hint">
                      {`${tt("Tage in Folge")}: ${d.tageInFolge.laenge}`}
                      {d.tageInFolge.von ? ` (${d.tageInFolge.von} → ${d.tageInFolge.bis})` : ""}
                    </span>
                  </dd>
                </div>
                <div data-anker="unterkunft-entscheidung.fall.fahrt">
                  <dt>{tt("Wiederholte Fahrten")}</dt>
                  <dd>
                    <span className="num">{geldOder(d.fahrt && d.fahrt.betrag,
                      d.fahrt && d.fahrt.grund === "regel_fehlt" ? "Regel fehlt" : "prüfen")}</span>
                    <span className="uke-formel">{(d.fahrt && d.fahrt.formel) || tt("Regel fehlt")}</span>
                    {(d.fahrt && d.fahrt.annahmen || []).map((a) => (
                      <span className="hint" key={a}>{a}</span>
                    ))}
                  </dd>
                </div>
                <div data-anker="unterkunft-entscheidung.fall.unterkunft">
                  <dt>{tt("Unterkunft")}</dt>
                  <dd>
                    <span className="num">{geldOder(ukNeu.betrag, "prüfen")}</span>
                    <span className="uke-formel">{ukNeu.formel}</span>
                    {/* TROIS ÉTATS, et jamais un quatrième par défaut : sans
                        plafond fixé (clause 224 ⑥) on le DIT, et sans prix à
                        comparer on ne prétend pas être dans la limite. */}
                    <span className="hint">
                      {ukNeu.deckelStand === "kein_deckel"
                        ? tt("kein Deckel — von JOSAN festzulegen")
                        : (ukNeu.deckelStand === "ueber" ? tt("über dem hinterlegten Deckel")
                          : (ukNeu.deckelStand === "innerhalb" ? tt("innerhalb des Deckels")
                            : tt("Deckel: nicht prüfbar, Preis unbekannt")))}
                    </span>
                  </dd>
                </div>
                <div data-anker="unterkunft-entscheidung.fall.ersparnis">
                  <dt>{tt("Ersparnis")}</dt>
                  <dd>
                    <span className="num">{geldOder(ers.ersparnisEuro, "prüfen")}</span>
                    <span className="uke-formel">{ers.formel}</span>
                    <span className="hint">
                      {ers.schwelleProzent == null ? tt("Schwelle fehlt")
                        : `${tt("Schwelle")}: ${ers.schwelleProzent} %`}
                    </span>
                  </dd>
                </div>
                <div data-anker="unterkunft-entscheidung.fall.dringlichkeit">
                  <dt>{tt("Dringlichkeit")}</dt>
                  <dd>
                    <span className={"wchip " + (DRING_CHIP[d.dringlichkeit.stufe] || "slate")}>
                      {tt(DRING_TEXT[d.dringlichkeit.stufe] || d.dringlichkeit.stufe)}
                    </span>
                    {d.dringlichkeit.gruende.map((g) => <span className="hint" key={g}>{g}</span>)}
                    <span className="hint">
                      {d.dringlichkeit.entscheidenBis
                        ? `${tt("Entscheiden bis")}: ${d.dringlichkeit.entscheidenBis}`
                        : tt("Entscheidungsfrist unbekannt")}
                    </span>
                  </dd>
                </div>
              </dl>

              {/* LA RECHERCHE EXTERNE : destination et dates, rien d'autre. */}
              <div className="uke-suche" data-anker="unterkunft-entscheidung.fall.suche">
                <span className="uke-param-name">{tt("Externe Suche")}</span>
                <span className="uke-wert">
                  {`${d.suche && d.suche.ziel ? d.suche.ziel : tt("unbekannt")}`}
                  {d.suche && d.suche.von ? ` · ${d.suche.von} → ${d.suche.bis || tt("offen")}` : ""}
                </span>
                {d.suche && d.suche.url
                  ? <a className="btn-ghost" href={d.suche.url} target="_blank" rel="noreferrer noopener">
                    {tt("Suche öffnen")}</a>
                  : <span className="hint">{tt(d.suche ? d.suche.text : "Zielort unbekannt")}</span>}
                <span className="hint">{tt("Die Privatadresse des Mitarbeiters wird nie mitgegeben.")}</span>
              </div>

              {/* L'OFFRE. Quatre champs patients (clause 249) : aucun refus
                  pendant la frappe, le jugement vient à la sortie du champ. */}
              {!eintrag && (
                <div className="uke-angebot">
                  {/* UNE DE NOS MAISONS, OU UNE OFFRE EXTERNE. Choisir une
                      maison remplit l'offre ET prépare la Zuordnung : c'est
                      la fin de la double saisie. Le choix vide reste
                      possible : toutes les offres ne sont pas à nous. */}
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.haus">
                    <span>{tt("Eigene Unterkunft")}</span>
                    <select className="inp" value={ang.unterkunftId || ""}
                      onChange={(ev) => {
                        const id = ev.target.value;
                        const u = (unterkuenfte || []).find((x) => x && x.id === id) || null;
                        setAngebote((a) => ({ ...a, [k]: { ...(a[k] || {}),
                          unterkunftId: id,
                          name: u ? u.name : (a[k] || {}).name || "",
                          quelle: u ? tt("Eigene Unterkunft") : (a[k] || {}).quelle || "" } }));
                      }}>
                      <option value="">{tt("externes Angebot")}</option>
                      {(unterkuenfte || []).map((u) => (
                        <option key={u.id} value={u.id}>{u.name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.name">
                    <span>{tt("Angebot")}</span>
                    <GeduldigesFeld className="inp" value={ang.name || ""}
                      placeholder={tt("noch einzutragen")}
                      onCommit={(v) => setzeAngebot(k, "name", v)} />
                  </label>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.quelle">
                    <span>{tt("Quelle")}</span>
                    <GeduldigesFeld className="inp" value={ang.quelle || ""}
                      placeholder={tt("noch einzutragen")}
                      onCommit={(v) => setzeAngebot(k, "quelle", v)} />
                  </label>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.preis">
                    <span>{tt("Preis pro Nacht")}</span>
                    <GeduldigesFeld className="inp num" inputMode="decimal" value={ang.preis || ""}
                      placeholder={tt("unbekannt")}
                      onCommit={(v) => setzeAngebot(k, "preis", v)} />
                  </label>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.fix">
                    <span>{tt("Fixkosten")}</span>
                    <GeduldigesFeld className="inp num" inputMode="decimal" value={ang.fix || ""}
                      placeholder="0" onCommit={(v) => setzeAngebot(k, "fix", v)} />
                  </label>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.lokal">
                    <span>{tt("Lokale Fahrten")}</span>
                    <GeduldigesFeld className="inp num" inputMode="decimal" value={ang.lokal || ""}
                      placeholder="0" onCommit={(v) => setzeAngebot(k, "lokal", v)} />
                  </label>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.storno">
                    <span>{tt("Stornokosten")}</span>
                    <GeduldigesFeld className="inp num" inputMode="decimal" value={ang.storno || ""}
                      placeholder="0" onCommit={(v) => setzeAngebot(k, "storno", v)} />
                  </label>
                </div>
              )}

              {/* CE QUI EST DÉJÀ DÉCIDÉ, et son chemin de retour. */}
              {eintrag && (
                <div className="uke-fest" data-anker="unterkunft-entscheidung.fall.festgehalten">
                  <span className="wchip green">{tt(WAHL_TEXT[eintrag.wahl] || eintrag.wahl)}</span>
                  <span className="uke-wert">
                    {`${eintrag.angebotName || tt("ohne Angebot")} · `}
                    {eintrag.kostenEuro == null ? tt("unbekannt") : euro(eintrag.kostenEuro)}
                    {` · ${tt("Quelle")}: ${eintrag.quelle || tt("unbekannt")}`}
                    {` · ${tt("entschieden von")} ${eintrag.entschiedenVon} ${tt("am")} ${eintrag.entschiedenAm}`}
                  </span>
                  <span className="hint">
                    {eintrag.gebucht == null ? tt("Buchung: unbekannt")
                      : tt(eintrag.gebucht ? "Buchung: erfolgt" : "Buchung: nicht erfolgt")}
                  </span>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.grund">
                    <span>{tt("Grund der Rücknahme")}</span>
                    <GeduldigesFeld className="inp" value={gruende[k] || ""}
                      placeholder={tt("Pflicht")}
                      onCommit={(v) => setGruende((g) => ({ ...g, [k]: v }))} />
                  </label>
                </div>
              )}

              <footer className="uke-akt">
                {!eintrag && (
                  <div className="uke-wahl" role="group" aria-label={tt("Entscheidung")}>
                    {ENTSCHEIDUNG_WAHL.map((w) => (
                      <button key={w} type="button"
                        className={"chip-pick" + (wahl === w ? " on" : "")}
                        aria-pressed={wahl === w ? "true" : "false"}
                        data-anker={"unterkunft-entscheidung.fall.wahl." + w}
                        onClick={() => setWahlen((s) => ({ ...s, [k]: w }))}>
                        {tt(WAHL_TEXT[w])}
                      </button>
                    ))}
                  </div>
                )}
                {!eintrag
                  ? <button type="button" className="btn-prim"
                    data-anker="unterkunft-entscheidung.fall.festhalten"
                    disabled={!!warumNicht} title={warumNicht || ""}
                    onClick={() => festhalten(d)}>{tt("Entscheidung festhalten")}</button>
                  : <>
                    <button type="button" className="btn-ghost uke-zuordnen"
                      data-anker="unterkunft-entscheidung.fall.zuordnen"
                      disabled={!zuordnungAusEntscheidung(eintrag)}
                      title={zuordnungAusEntscheidung(eintrag) ? ""
                        : tt("Diese Entscheidung nennt keine eigene Unterkunft.")}
                      onClick={() => zuordnungAnlegen(d, eintrag)}>
                      {tt("Zuordnung anlegen")}
                    </button>
                    <button type="button" className="btn-danger"
                      data-anker="unterkunft-entscheidung.fall.zuruecknehmen"
                      disabled={!clean(gruende[k])}
                      title={!clean(gruende[k]) ? tt("Eine Rücknahme braucht einen Grund — bitte die Notiz ausfüllen.") : ""}
                      onClick={() => zuruecknehmen(d, eintrag)}>{tt("Zurücknehmen")}</button>
                  </>}
              </footer>

              {fehler[k] && (
                <div className="uke-fehler" role="alert" data-anker="unterkunft-entscheidung.fall.fehler">
                  {fehler[k]}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
