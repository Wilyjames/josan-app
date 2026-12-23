// ============================================================
//  Checkliste — 29.09.2026 · UPDATE 3, phase C (clause 219 du Wortlaut).
//  « Une Baustellen-Checkliste vivante par chantier » : un brouillon UNIQUE
//  par AKTE, visible dans son dossier, consolidant toutes les semaines de la
//  grappe — jamais une nouvelle checkliste chaque KW.
//  R35 · 27.10.2026 (Inhaber) : « la checklist, c'est par Baustelle. Et on doit
//  pouvoir mettre le temps, le Zeitraum ». Une Checkliste par Baustelle (Akte,
//  A-Nummer) ET par Zeitraum — par défaut les jours travaillés ; jamais par
//  projet (`ZeitraumWahl`, plus bas ; lib/dokument/zeitraumKette.js).
//
//  IL VIT DANS LE DOSSIER DU CHANTIER. D'où sa place dans
//  `modules/projekte/components/`, à côté de `ProjekteBereich.jsx` : c'est là
//  que la grappe (`baustellenRegister`) et l'AKTE (`lib/akte.js`) se lisent.
//  Le DOCUMENT qui en sort, lui, vit dans le Baustellen-Postfach et se montre
//  par `DokumentAnsicht` (C1) — cet écran-ci ne le redessine pas.
//
//  ============================================================
//  CET ÉCRAN N'ÉCRIT RIEN. Aucun repository n'est importé, et c'est voulu :
//  il rend ses gestes à son appelant (`onAkteAnlegen`, `onEntwurfSpeichern`,
//  `onDokumentOeffnen`), et c'est l'intégration (C5) qui passe la porte à sept
//  étapes. Un écran ne détient pas le droit d'écrire.
//
//  ============================================================
//  CE QU'IL MONTRE, ET POURQUOI.
//
//  · LA VERSION QU'IL SUIT. Le PDF vierge fait foi, « et l'écran affiche
//    quelle version il suit » : elle est écrite en tête. R35 (Inhaber, a) : le
//    DOCX n'est plus suivi, et le bandeau du conflit a quitté l'écran.
//  · LE RAPPROCHEMENT À CONFIRMER. « Si le projet est absent ou l'identité
//    ambiguë, le rapprochement à confirmer est affiché » (F1). Deux dossiers
//    touchés : rien n'est fusionné, la question est posée.
//  · POURQUOI `IST` EST VIDE. Le constat vient du consommé confirmé, donc de
//    l'update 12, qui n'existe pas. L'écran le DIT — un vide muet se lirait
//    comme un oubli.
//  · CE QUE LA MAISON NE SAIT PAS. La liste « zu ergänzen » est montrée
//    entière, obligatoires d'abord, chacun avec SON motif : un manque sans
//    motif ne se corrige pas (09.08).
//
//  CE QU'IL NE FAIT JAMAIS : cocher une case DE LUI-MÊME, proposer un nom de
//  signataire, écrire « Josan » là où l'entreprise étrangère est inconnue, ou
//  remplir une cellule `IST`.
//
//  ============================================================
//  22.10.2026 · LA CASE OK SE COCHE — PAR UNE PERSONNE. Note 29 du Wortlaut,
//  amendée sur la parole de Proprietaire, donnée directement : « oui, la personne
//  qui a contrôlé peut cocher elle-même dans l'app avec son nom et l'heure ».
//
//  CE QUI CHANGE : la colonne OK n'est plus une image inerte. Qui détient le
//  droit d'écrire coche le point qu'il vient de contrôler sur place, et
//  l'écran montre le nom et l'heure QUE LA PORTE A ÉCRITS.
//
//  CE QUI NE CHANGE PAS, et c'est le sens entier de la phrase d'origine :
//  jamais pré-cochée ; jamais cochée par un automate ni par l'application
//  elle-même ; aucune signature fabriquée ; la vue ne s'horodate pas de son
//  cru, sinon elle fabriquerait une attestation ; un point décoché GARDE SA
//  TRACE ; et sans le droit d'écrire la case reste exactement l'image
//  d'avant — c'est elle qui sort au papier.
//
//  L'ÉCRAN NE GAGNE AUCUN DROIT D'ÉCRIRE au passage : il rend le geste
//  `onPunktGeprueft` à son appelant, et c'est l'intégration qui passe la
//  porte et journalise au Verlauf.
//
//  CHARTE 4B : classes déclarées dans `src/styles.js` (préfixe `.ckl-`),
//  aucune couleur en dur, aucun `!important`, une colonne sous 430 px, cibles
//  de 44 px, mode sombre complet, chaque statut dans sa pastille. Chaque texte
//  passe par `tt()` (cinq langues).
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { ZU_ERGAENZEN_TEXT } from "../../../lib/dokument/objekt.js";
// L'heure d'un contrôle se LIT avec le lecteur de la maison — `tsLabel` :
// fuseau de Berlin, année portée, heure seule le jour même. Un formateur écrit
// ici ferait une deuxième vérité sur la même minute (et `LeitstandBelege` dit
// déjà « ✓ geprüft · tsLabel(...) » avec celui-là).
import { tsLabel, clean } from "../../../lib/format.js"; import { berlinDatum } from "../../../lib/dates.js";   // audit 11.11
import {
  CHECKLISTE_VORLAGE_VERSION, CHECKLISTE_QUELLE, checklisteVorlageAnzeige,
  KEIN_MATERIAL_GEPLANT, ABGLEICH, PERSONAL_STATUS, ENTFAELLT, AUFTRAG,
  postfachDerGruppe, checklisteEntwurf, checklisteAbgleich, gabaritDatum, verbrauchIndexFuer,
  abgleichProjektText, zeitraumUeberlappungen,
} from "../../../lib/checkliste.js";
import { zeitraumWaehlen, zeitraumTage, zeitraumKennung } from "../../../lib/dokument/zeitraumKette.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { OK_OHNE_AKTE } from "../punktFolge.js"; import { AKTEN_LESEFEHLER, AKTEN_LAEDT } from "../aktenAbfrage.js";
// La borne du téléphone est celle de la maison (430 px, charte 4B point 3) et
// elle n'a qu'un seul fabricant — celui que `SchichtDetail` emploie déjà. Une
// seconde définition divergerait au premier réglage.
import { istTelefon } from "../../einsatzsteuerung/zusatz.js";

/** La largeur est LUE, pas supposée — la maison a déjà payé un clic hors
 *  écran pour avoir supposé. Hors navigateur (bancs) elle vaut 0 et la mise
 *  en page reste celle du bureau. */
function fensterBreite() {
  try {
    return (typeof window !== "undefined" && window && Number(window.innerWidth)) || 0;
  } catch { return 0; }
}

/** Un statut se lit dans sa pastille, jamais dans la couleur d'un bouton
 *  (charte 4B point 6 — le faux vert du pictogramme a été mesuré une fois). */
const ABGLEICH_CHIP = {
  ok: "green", ohne_akte: "amber", mehrdeutig: "red",
};
const ABGLEICH_TEXT = {
  ok: "Akte zugeordnet",
  ohne_akte: "Noch keine Akte für diese Baustelle",
  mehrdeutig: "Mehrdeutig: mehrere Akten betroffen",
};
/** « AAAA-MM-JJ » → « JJ.MM.AAAA », comme le reste de la fiche. */
const tagText = (t) => (t ? String(t).split("-").reverse().join(".") : "");
/** « AAAA-MM-JJ » → « JJ.MM. » : le choix des chaînes reste court. */
const kurzTag = (t) => (t ? String(t).split("-").slice(1).reverse().join(".") + "." : "");

/** R35 · 27.10.2026 (Inhaber) — LE ZEITRAUM DE CETTE CHECKLISTE.
 *  « on doit pouvoir mettre le temps, le Zeitraum de cette checklist-là. »
 *  Par défaut, les jours réellement travaillés. Qui écrit pose von/bis ;
 *  l'écran ne fait que CHOISIR (il n'écrit rien) : la Checkliste du Zeitraum
 *  naît par le geste du dépôt, et la porte le trace au Verlauf. Chaque
 *  Zeitraum déjà rangé se rouvre d'un clic. Un recouvrement avertit, il ne
 *  bloque pas. */
function ZeitraumWahl({ bund, zeitraum, ketten, darf, onZeitraum }) {
  const gearbeitet = bund.gearbeitet ? zeitraumTage({ von: bund.gearbeitet.von.toISOString(), bis: bund.gearbeitet.bis.toISOString() }) : null;
  const aktuell = zeitraumTage(zeitraum) || gearbeitet;
  const [von, setVon] = useState(aktuell ? aktuell.von : "");
  const [bis, setBis] = useState(aktuell ? aktuell.bis : "");
  const eigen = zeitraumKennung(zeitraum);
  const ueber = aktuell ? zeitraumUeberlappungen(ketten, zeitraum, aktuell) : [];
  const gewaehlt = zeitraumWaehlen(von, bis);
  const uebernehmen = () => {
    if (!gewaehlt || !onZeitraum) return;
    const standard = gearbeitet && gewaehlt.von === gearbeitet.von && gewaehlt.bis === gearbeitet.bis;
    onZeitraum(standard ? null : gewaehlt);
  };
  return (
    <div className="ckl-sek" data-anker="checkliste.zeitraum">
      <h4 className="ckl-h4">{tt("Zeitraum dieser Checkliste")}</h4>
      <div className="ckl-zeile">
        <span className={"wchip " + (eigen ? "blue" : "slate")}>
          {eigen ? tt("Gewählter Zeitraum") : tt("Einsatztage laut Plan")}
        </span>
        {aktuell && <span className="ckl-zeitraum">{tagText(aktuell.von)} – {tagText(aktuell.bis)}</span>}
      </div>
      {Array.isArray(ketten) && ketten.length > 0 && (
        <div className="ckl-zeile" role="group" aria-label={tt("Checklisten dieser Baustelle")}>
          {ketten.map((k) => (
            <button key={k.kennung || "standard"} type="button" data-anker="checkliste.zeitraum-kette"
              className={"chip-pick" + (k.kennung === eigen ? " on" : "")}
              aria-pressed={k.kennung === eigen ? "true" : "false"}
              onClick={() => onZeitraum && onZeitraum(k.gewaehlt ? zeitraumWaehlen(k.tage.von, k.tage.bis) : null)}>
              {/* R35 · 28.10.2026 (Koordinator) : « Standard · 26.10.–03.11. », « 01.11.–07.11. » */}
              {k.gewaehlt ? "" : `${tt("Standard")} · `}
              {k.tage ? `${kurzTag(k.tage.von)}–${kurzTag(k.tage.bis)}` : tt("Ohne Zeitraum")}
            </button>
          ))}
        </div>
      )}
      {darf && onZeitraum && (
        <div className="ckl-zeile" data-anker="checkliste.zeitraum-setzen">
          <label className="ckl-paar">{tt("von")} <DatumFeld value={von} onChange={(e) => setVon(e.target.value)} aria-label={tt("Zeitraum von")} data-anker="checkliste.zeitraum-von" /></label>
          <label className="ckl-paar">{tt("bis")} <DatumFeld value={bis} onChange={(e) => setBis(e.target.value)} aria-label={tt("Zeitraum bis")} data-anker="checkliste.zeitraum-bis" /></label>
          <button type="button" className="ckl-akt-btn" disabled={!gewaehlt} data-anker="checkliste.zeitraum-uebernehmen"
            title={gewaehlt ? tt("Diesen Zeitraum für die Checkliste übernehmen.") : tt("Der Zeitraum braucht ein Von- und ein Bis-Datum, das Bis nicht vor dem Von.")}
            onClick={uebernehmen}>{tt("Zeitraum übernehmen")}</button>
          {eigen && (
            <button type="button" className="chip-pick" data-anker="checkliste.zeitraum-standard"
              onClick={() => onZeitraum(null)}>{tt("Einsatztage laut Plan")}</button>
          )}
        </div>
      )}
      {darf && onZeitraum && !gewaehlt && (von || bis) && (
        <div className="ckl-hinweis ckl-warn" role="alert">{tt("Der Zeitraum braucht ein Von- und ein Bis-Datum, das Bis nicht vor dem Von.")}</div>
      )}
      {ueber.length > 0 && (
        <div className="ckl-hinweis ckl-warn" role="status" data-anker="checkliste.zeitraum-ueberlappung">
          {tt("Dieser Zeitraum überschneidet sich mit einer anderen Checkliste dieser Baustelle — erlaubt, bitte prüfen:")}
          <div className="ckl-nummern">{ueber.map((k) => `${tagText(k.tage.von)} – ${tagText(k.tage.bis)}`).join(" · ")}</div>
        </div>
      )}
    </div>
  );
}
/** QUELLE SECTION S'APPLIQUE (Wortlaut 246) — dit dans sa pastille, jamais
 *  dans la couleur d'un bouton (charte 4B point 6). Inconnu est ambre et
 *  contradictoire est rouge : ni l'un ni l'autre ne remplit une section. */
const AUFTRAG_CHIP = { josan: "green", fremd: "blue", unbekannt: "amber", gemischt: "red" };
const AUFTRAG_TEXT = {
  josan: "Auftrag von JOSAN",
  fremd: "Auftrag einer Fremdfirma",
  unbekannt: "Eigentum der Maßnahme unbekannt",
  gemischt: "Eigentum der Maßnahme widersprüchlich",
};
// 30.09.2026 · Wortlaut 254 — la marque se pose aussi au Baustellenkasten du
// Wochenplan, pour tout le chantier : le bandeau dit les deux endroits.
const AUFTRAG_HINWEIS = {
  josan: "Abschnitt A wird aus dem Wochenplan ausgefüllt; Abschnitt B entfällt.",
  fremd: "Abschnitt B wird aus dem Wochenplan ausgefüllt; Abschnitt A entfällt.",
  unbekannt: "Im Baustellenkasten des Wochenplans festlegen, ob der Auftrag von JOSAN oder von einer Fremdfirma ist. Die Festlegung gilt für alle Tage; erst dann füllt die Checkliste Abschnitt A oder B.",
  gemischt: "An einigen importierten Tagen dieser A-Nummer ist die Maßnahme von JOSAN, an anderen von einer Fremdfirma. Im Baustellenkasten des Wochenplans für alle Tage festlegen.",
};
const STATUS_CHIP = {
  durchgefuehrt: "green", nicht_durchgefuehrt: "red",
  geplant_unbestaetigt: "amber", offen: "slate",
};

/** La valeur d'une cellule, ou le mot que le PDF imprimera. L'écran et le
 *  papier disent le MÊME mot : deux vocabulaires pour un seul manque feraient
 *  deux vérités sur la même feuille.
 *
 *  29.09.2026 · Wortlaut 246 — deux mots de plus, et les mêmes que la feuille :
 *  « entfällt » pour la section qui ne s'applique pas (atténué, jamais un
 *  manque), et le GRAS pour ce que le plan apporte (le SOLL, le personnel) —
 *  jamais pour un « zu ergänzen » : un manque en gras se lirait comme un fait. */
function Wert({ v, fett = false }) {
  const vide = v == null || v === "";
  const entf = v === ENTFAELLT;
  // Les classes restent DANS `className` : le banc de la charte ne lit que là
  // ce qu'un écran pose, et une classe calculée ailleurs y serait morte.
  return (
    <span className={"ckl-w" + (vide ? " ckl-offen" : entf ? " ckl-entf" : fett ? " ckl-fett" : "")}>
      {vide ? tt(ZU_ERGAENZEN_TEXT) : entf ? tt(ENTFAELLT) : String(v)}
    </span>
  );
}

/** LA CASE OK D'UNE LIGNE. Note 29 du Wortlaut, amendée le 22.10.2026 sur la
 *  parole de Proprietaire : « oui, la personne qui a contrôlé peut cocher elle-même
 *  dans l'app avec son nom et l'heure ».
 *
 *  L'ÉTAT NE VIENT QUE DES CONTRÔLES POSÉS (`pruefungen`), jamais d'un défaut :
 *  sans contrôle posé, la case est vide comme le carré du papier. Le clic ne
 *  fait qu'UN GESTE rendu à l'appelant ; l'écran n'écrit pas, et il ne prend
 *  pas l'heure non plus — nom, heure et rôle sont ceux que la porte a écrits.
 *  Sans le droit d'écrire, la case redevient l'image qu'elle était : c'est ce
 *  que voit une lecture seule, et ce qui part au papier. */
function OkKasten({ nr, schluessel, ok = null }) {
  // LA CLÉ, PAS LE NUMÉRO. `nr` est ce que l'œil lit (« A.4.3 ») ; `schluessel`
  // est ce sous quoi le contrôle se range. Pour les lignes de matériel les
  // deux diffèrent : le numéro est une POSITION dans le plan, et une coche
  // rangée dessus migrerait sur un autre article au premier changement de
  // plan. Les seize points des sections 1 à 3 n'ont pas de clé propre — leur
  // numéro vient d'une table fixe, il EST stable, d'où le repli.
  const p = (ok && ok.pruefungen && ok.pruefungen[schluessel || nr]) || null;
  const geprueft = !!(p && p.geprueft);
  const darf = !!(ok && ok.darfSchreiben && ok.onPunktGeprueft);
  // Qui a contrôlé, quand, à quel titre : trois faits LUS, aucun fabriqué.
  const wer = p
    ? [clean(p.geprueftVon), p.geprueftAm ? tsLabel(p.geprueftAm) : "", clean(p.rolle)]
      .filter(Boolean).join(" · ")
    : "";
  // UNE REPRISE GARDE SA TRACE : décocher n'efface ni le passage de celui qui
  // avait coché, ni celui de qui l'a reprise.
  const zurueck = !geprueft && p && (p.zurueckVon || p.zurueckAm)
    ? [clean(p.zurueckVon), p.zurueckAm ? tsLabel(p.zurueckAm) : ""].filter(Boolean).join(" · ")
    : "";
  const spur = geprueft
    ? <span className="ckl-ok-wer">{wer}</span>
    : zurueck
      ? <span className="ckl-ok-wer ckl-ok-zurueck">{tt("Zurückgenommen")} · {zurueck}</span>
      : null;

  if (!darf) {
    return (
      <>
        {geprueft
          ? <span className="ckl-box ckl-box-ok" role="img" aria-label={tt("Geprüft")}>✓</span>
          : <span className="ckl-box" role="img" aria-label={tt("Nicht geprüft")} />}
        {spur}
      </>
    );
  }
  // R35 C2 : SANS AKTE, rien ne s'enregistre — la case ne promet pas un
  // geste qui partirait au néant : ce n'est plus un bouton, c'est la case
  // vide, désactivée, qui dit pourquoi (et la phrase se lit au-dessus).
  if (!ok.akteDa) {
    return (
      <span className="ckl-box" role="img" aria-disabled="true"
        aria-label={tt("Nicht geprüft") + " · " + nr + " — " + tt(ok.ohneAkteWort || OK_OHNE_AKTE)} title={tt(ok.ohneAkteWort || OK_OHNE_AKTE)} />
    );
  }
  return (
    <>
      <button type="button" className="ckl-box-btn" data-anker={"checkliste.ok." + nr}
        aria-pressed={geprueft}
        aria-label={(geprueft ? tt("Geprüft") : tt("Nicht geprüft")) + " · " + nr}
        title={geprueft
          ? tt("Prüfung zurücknehmen — der Eintrag bleibt sichtbar")
          : tt("Ich habe diesen Punkt vor Ort geprüft")}
        onClick={() => ok.geste(() => ok.onPunktGeprueft(schluessel || nr, !geprueft))}>
        <span className={"ckl-box" + (geprueft ? " ckl-box-ok" : "")} aria-hidden="true">
          {geprueft ? "✓" : ""}
        </span>
      </button>
      {spur}
    </>
  );
}

/** Un tableau de lignes de contrôle. La colonne OK est une colonne de CASES :
 *  vides tant que personne n'a contrôlé, cochées PAR LA PERSONNE qui a
 *  contrôlé — jamais par l'écran (`OkKasten` juste au-dessus).
 *
 *  30.09.2026 · Wortlaut 254 — le matériel varie avec le plan, et une table
 *  peut donc n'avoir aucune ligne. Elle ne s'affiche pas en en-tête muet : elle
 *  dit pourquoi elle est vide (`leer`), avec la même phrase que la liste
 *  « zu ergänzen ». */
function Kontrolltabelle({ titel, zeilen, wertLabel, mitSollIst = false, leer = "", ok = null }) {
  if (!zeilen.length) {
    return (
      <div className="ckl-block">
        <h4 className="ckl-h4">{tt(titel)}</h4>
        <div className="ckl-hinweis">{tt(leer || KEIN_MATERIAL_GEPLANT)}</div>
      </div>
    );
  }
  return (
    <div className="ckl-block">
      <h4 className="ckl-h4">{tt(titel)}</h4>
      <div className="ckl-tab-wrap">
        <table className="ckl-tab">
          <thead>
            <tr>
              <th scope="col">{tt("Position")}</th>
              <th scope="col">{tt(mitSollIst ? "Material" : "Bezeichnung")}</th>
              {mitSollIst
                ? (<><th scope="col" className="ckl-num">{tt("SOLL")}</th>
                  <th scope="col" className="ckl-num">{tt("IST")}</th></>)
                : <th scope="col">{tt(wertLabel)}</th>}
              <th scope="col" className="ckl-ok-sp">{tt("OK")}</th>
            </tr>
          </thead>
          <tbody>
            {zeilen.map((z) => (
              <tr key={z.nr}>
                <td className="ckl-nr">{z.nr}</td>
                <td>{tt(mitSollIst ? z.material : z.position)}</td>
                {mitSollIst
                  ? (<><td className="ckl-num"><Wert v={z.soll} fett /></td>
                    <td className="ckl-num"><Wert v={z.ist} /></td></>)
                  : <td><Wert v={z.angabe}
                    fett={Array.isArray(z.hervorheben) && z.hervorheben.includes("angabe")} /></td>}
                <td className="ckl-ok-sp"><OkKasten nr={z.nr} schluessel={z.schluessel} ok={ok} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function Checkliste({
  weeks = [], gruppe = null, aktenRegister = null, aktenGefallen = false, projekte = null,
  quellen = null, dokumente = null, darfSchreiben = false, pruefungen = null, material = null,
  ketten = null, darfZeitraum = false, onZeitraum,
  onAkteAnlegen, onAkteWaehlen, onEntwurfSpeichern, onDokumentOeffnen, onSchliessen, onPunktGeprueft,
}) {
  const [zeigeAlles, setZeigeAlles] = useState(false);
  const [fehler, setFehler] = useState(""); const [waehlen, setWaehlen] = useState("");   // A3-lib-08 : le dossier armé par un premier clic — hook REMONTÉ ici (il était après le retour anticipé `if (!gruppe || !entwurf)` : React refuse un hook conditionnel)

  const abgleich = useMemo(
    () => (gruppe ? checklisteAbgleich(aktenRegister, gruppe, projekte) : null),
    [aktenRegister, gruppe, projekte]);
  const bund = useMemo(() => (gruppe ? postfachDerGruppe(weeks, gruppe, quellen) : null),
    [weeks, gruppe, quellen]);
  const entwurf = useMemo(
    () => (bund ? checklisteEntwurf(bund, { akte: abgleich && abgleich.akte ? abgleich.akte.nummer : null, verbrauchIndex: material ? verbrauchIndexFuer(bund, weeks, material) : null }) : null),
    [bund, abgleich, material, weeks]);

  const telefon = istTelefon(fensterBreite());

  if (!gruppe || !entwurf) {
    return (
      <section className="ckl" aria-label={tt("Baustellen-Checkliste")} data-anker="checkliste.schirm">
        <div className="empty ckl-leer" data-anker="checkliste.leer">
          {tt("Keine Baustelle gewählt. Die Checkliste gehört zu einer Akte, nicht zu einer Kalenderwoche — wählen Sie die Baustelle im Register.")}
        </div>
      </section>
    );
  }

  const pflicht = entwurf.zuErgaenzen.filter((z) => z.pflicht);
  const offen = entwurf.zuErgaenzen.filter((z) => !z.pflicht);
  const istOffen = entwurf.zuErgaenzen.some((z) => z.feld === "ist");
  // La largeur MESURÉE sert à quelque chose de réel : sur un téléphone de
  // chantier, la liste des manques s'ouvre à deux entrées plutôt que quatre.
  // Une classe `ckl-telefon` posée « au cas où », sans règle en face, aurait
  // été une classe morte — et le banc de la charte les refuse.
  const gezeigt = zeigeAlles ? offen : offen.slice(0, telefon ? 2 : 4);
  const kette = Array.isArray(dokumente) ? dokumente : null;
  const geschrieben = kette ? kette.filter((d) => d && d.zustand === "unterschrieben") : null;

  const geste = (fn) => {
    setFehler("");
    try { fn(); } catch (e) { setFehler(klartextBreit(tt(e && e.message ? e.message : "Unbekannter Fehler"))); }
  };

  // LA COLONNE OK, D'UN SEUL TENANT. Les huit tables la reçoivent identique :
  // une seconde définition divergerait au premier réglage, et c'est une seule
  // autorité qui décide ici qui peut cocher.
  const akteDa = !!(abgleich.akte && abgleich.akte.nummer);   // R35 C2 : sans Akte, aucune coche ne s'enregistre
  const registerDa = aktenRegister != null;   // P1 23.12 : un registre pas lu (ou tombé) n'est pas « keine Akte »
  const ohneAkteWort = registerDa ? OK_OHNE_AKTE : aktenGefallen ? AKTEN_LESEFEHLER : AKTEN_LAEDT;
  const okSpalte = { pruefungen, darfSchreiben, onPunktGeprueft, geste, akteDa, ohneAkteWort };

  return (
    <section className="ckl" aria-label={tt("Baustellen-Checkliste")} data-anker="checkliste.schirm">
      <header className="ckl-kopf" data-anker="checkliste.kopf">
        <div className="ckl-kopf-t">
          <h3>{tt("Baustellen-Checkliste")}</h3>
          <div className="ckl-kopf-sub">
            {entwurf.felder.baustelle ? entwurf.felder.baustelle.wert : tt("Ohne Namen")}
            {/* L'A-Nummer EST l'identité de la Checkliste (Wortlaut 246). */}
            {entwurf.anr ? ` · ${entwurf.anr}` : ""}
            {" · "}
            {/* LA VERSION SUIVIE, en toutes lettres. */}
            {/* AUD-D18-005 (04.11.2026) : la référence du formulaire, pas « TEMPLATE_LEER » ; la source suivie reste dite (info-bulle). */}
            <span title={`${CHECKLISTE_VORLAGE_VERSION} · ${CHECKLISTE_QUELLE}`}>{tt("Vorlage")} {checklisteVorlageAnzeige()}</span>
          </div>
        </div>
        {onSchliessen && (
          <button className="ckl-x" aria-label={tt("Schließen")} title={tt("Schließen")}
            data-anker="checkliste.schliessen" onClick={() => onSchliessen()}>✕</button>
        )}
      </header>

      {fehler && <div className="ckl-fehler" role="alert" data-anker="checkliste.fehler">{fehler}</div>}

      {/* ---------------- UN SEUL DOSSIER, ET SON RAPPROCHEMENT ---------------- */}
      <div className="ckl-sek" data-anker="checkliste.abgleich">
        <div className="ckl-zeile">
          {registerDa
            ? <span className={"wchip " + (ABGLEICH_CHIP[abgleich.stand] || "slate")}>{tt(ABGLEICH_TEXT[abgleich.stand] || abgleich.stand)}</span>
            : <span className={"wchip " + (aktenGefallen ? "red" : "slate")}>{tt(ohneAkteWort)}</span>}
          {abgleich.akte && <span className="ckl-akte">{abgleich.akte.nummer}</span>}
          {/* R35 : la Projekt-Nr de la Baustelle (Akte, puis plan) ; un vrai projet passe devant. */}
          {abgleichProjektText(abgleich) && (
            <span className="wchip slate" data-anker="checkliste.projekt">
              {tt("Projekt-Nr.")} {abgleichProjektText(abgleich)}
            </span>
          )}
          <span className="wchip slate">
            {(bund.wochen.length === 1
              ? tt("1 Kalenderwoche")
              : `${bund.wochen.length} ${tt("Kalenderwochen")}`)}
          </span>
          {bund.zeitraum && (
            <span className="ckl-zeitraum">
              {gabaritDatum(bund.zeitraum.von)} – {gabaritDatum(bund.zeitraum.bis)}
            </span>
          )}
        </div>

        {abgleich.stand === ABGLEICH.MEHRDEUTIG && (
          <div className="ckl-hinweis ckl-warn" role="alert">
            {/* A3-lib-08 (13.11) : le geste qui tranche — un bouton par dossier, confirmé par un second clic (aucune fenêtre système). */}
            {darfSchreiben && onAkteWaehlen && abgleich.nummern.map((nr) => (
              <button key={nr} className="ckl-akt-btn" type="button"
                onClick={() => (waehlen === nr ? geste(() => { setWaehlen(""); onAkteWaehlen(gruppe, nr); }) : setWaehlen(nr))}>
                {waehlen === nr ? `${tt("Wirklich diese Akte nehmen?")} ${nr}` : `${tt("Diese Akte nehmen")}: ${nr}`}
              </button>))}
            {tt("Diese Baustelle berührt mehrere Akten. Es wird nichts zusammengeführt: ein Mensch entscheidet.")}
            <div className="ckl-nummern">{abgleich.nummern.join(" · ")}</div>
          </div>
        )}
        {registerDa && abgleich.stand === ABGLEICH.OHNE_AKTE && darfSchreiben && onAkteAnlegen && (
          <button className="ckl-akt-btn" type="button" data-anker="checkliste.akte-anlegen"
            title={tt("Akte anlegen und Entwurf erzeugen")}
            onClick={() => geste(() => onAkteAnlegen(gruppe))}>
            {tt("Akte anlegen und Entwurf erzeugen")}
          </button>
        )}
        {!akteDa && darfSchreiben && onPunktGeprueft && (
          <div className="ckl-hinweis ckl-warn" role="note" data-anker="checkliste.ok-ohne-akte">
            {tt(ohneAkteWort)}
          </div>
        )}

        {/* Les graphies du nom restent visibles, jamais fondues en silence. */}
        {bund.namen.length > 1 && (
          <div className="ckl-hinweis">
            {tt("Weitere Schreibweisen dieses Namens im Plan:")} {bund.namen.slice(1).join(" · ")}
          </div>
        )}
        {/* R35 · 27.10.2026 (Inhaber, Vorlage a) : le bandeau « Zwei Vorlagen … »
            est retiré — la Vorlage est le PDF que l'app remplit, le DOCX
            n'est plus suivi. La version suivie reste dite en tête. */}
      </div>

      <ZeitraumWahl key={(gruppe.nurAnr || "") + "|" + (zeitraumKennung(gruppe.zeitraum) || "standard")} /* M10-B3 : par A-Nummer — sinon B gardait les dates de A */ bund={bund} zeitraum={gruppe.zeitraum || null}
        ketten={ketten} darf={darfZeitraum} onZeitraum={onZeitraum} />

      {/* ---------------- QUELLE SECTION S'APPLIQUE (Wortlaut 246) ----------------
          « si le auftrag est de josan tu remplis le A … si le auftrag est d'une
          fremdfirma c'est le B ». La marque vient du Schicht-Detail ; sans
          elle, aucune section ne se remplit — et le bandeau dit où trancher. */}
      <div className="ckl-sek" data-anker="checkliste.auftrag">
        <div className="ckl-zeile ckl-auftrag">
          <span className={"wchip " + (AUFTRAG_CHIP[entwurf.auftrag] || "slate")}>
            {tt(AUFTRAG_TEXT[entwurf.auftrag] || entwurf.auftrag)}
          </span>
          {entwurf.auftrag === AUFTRAG.FREMD && (
            <span className="ckl-fett">{entwurf.firma || tt("Fremdfirma nicht benannt")}</span>
          )}
        </div>
        <div className={"ckl-hinweis" + (entwurf.sektion ? "" : " ckl-warn")}>
          {tt(AUFTRAG_HINWEIS[entwurf.auftrag] || "")}
        </div>
        {entwurf.andereAnrs.length > 0 && (
          <div className="ckl-hinweis">
            {tt("Weitere A-Nummern dieser Baustelle haben ihre eigene Checkliste:")} {entwurf.andereAnrs.join(" · ")}
          </div>
        )}
      </div>

      {/* ---------------- L'EN-TÊTE DE LA FICHE ---------------- */}
      <div className="ckl-sek" data-anker="checkliste.listenkopf">
        <h4 className="ckl-h4">{tt("Kopf der Liste")}</h4>
        <dl className="ckl-gitter">
          {[["akte", "AKTE"], ["zeitraum", "Zeitraum"], ["auftraggeber", "Auftraggeber / Auftrag"],
            ["funktionAnzahl", "Funktion & Anzahl (max.)"]].map(([f, label]) => (
            <div className="ckl-paar" key={f}>
              <dt>{tt(label)}</dt>
              <dd><Wert v={entwurf.felder[f] ? entwurf.felder[f].wert : null} /></dd>
            </div>
          ))}
        </dl>
        {entwurf.fnMax.unbekannte.length > 0 && (
          <div className="ckl-hinweis ckl-warn">
            {tt("Kürzel der Disposition ohne Funktionscode — sie stehen roh da und werden nicht geraten:")}
            {" " + entwurf.fnMax.unbekannte.join(" · ")}
          </div>
        )}
      </div>

      {/* ---------------- SECTION A ---------------- */}
      <div className="ckl-sek" data-anker="checkliste.teil-a">
        <h4 className="ckl-h4 ckl-bandeau">{tt("A  Von Josan GmbH zu erledigen")}</h4>
        {entwurf.sektion === "B" && (
          <div className="ckl-hinweis">{tt("Abschnitt A entfällt: der Auftrag ist von einer Fremdfirma.")}</div>
        )}
        {!entwurf.sektion && (
          <div className="ckl-hinweis ckl-warn">
            {tt("Abschnitt A bleibt offen, bis das Eigentum der Maßnahme im Baustellenkasten festgelegt ist.")}
          </div>
        )}
        <Kontrolltabelle titel="A.1 Leistungsumfang" zeilen={entwurf.tabellen.a1} wertLabel="Angabe"  ok={okSpalte} />
        <Kontrolltabelle titel="A.2 Personal" zeilen={entwurf.tabellen.a2} wertLabel="Angabe"  ok={okSpalte} />
        <Kontrolltabelle titel="A.3 Dokumentation" zeilen={entwurf.tabellen.a3} wertLabel="Nr. / Stand"  ok={okSpalte} />
        {/* Une ligne par article planifié, son SOLL = la quantité du plan (Wortlaut 254). */}
        <Kontrolltabelle titel="A.4 Material" zeilen={entwurf.tabellen.a4} mitSollIst leer={KEIN_MATERIAL_GEPLANT}  ok={okSpalte} />
      </div>

      {/* ---------------- SECTION B ---------------- */}
      <div className="ckl-sek" data-anker="checkliste.teil-b">
        <h4 className="ckl-h4 ckl-bandeau">{tt("B  Von fremden Baufirmen")}</h4>
        {entwurf.sektion === "A" && (
          <div className="ckl-hinweis">{tt("Abschnitt B entfällt: der Auftrag ist von JOSAN.")}</div>
        )}
        {!entwurf.sektion && (
          <div className="ckl-hinweis ckl-warn">
            {tt("Abschnitt B bleibt offen, bis das Eigentum der Maßnahme im Baustellenkasten festgelegt ist.")}
          </div>
        )}
        <Kontrolltabelle titel="B.1 Leistungsumfang" zeilen={entwurf.tabellen.b1} wertLabel="Angabe"  ok={okSpalte} />
        <Kontrolltabelle titel="B.2 Personal" zeilen={entwurf.tabellen.b2} wertLabel="Angabe"  ok={okSpalte} />
        <Kontrolltabelle titel="B.3 Dokumentation" zeilen={entwurf.tabellen.b3} wertLabel="Nr. / Stand"  ok={okSpalte} />
        <Kontrolltabelle titel="B.4 Material" zeilen={entwurf.tabellen.b4} mitSollIst leer={KEIN_MATERIAL_GEPLANT}  ok={okSpalte} />
      </div>

      {/* POURQUOI « IST » EST VIDE — dit seulement quand une ligne l'est encore
          (Audit 14-M4) : depuis R34 la colonne se remplit du Verbrauch confirmé. */}
      {istOffen && (
        <div className="ckl-hinweis ckl-warn">
          {tt("Für dieses Material ist noch kein bestätigter Verbrauch erfasst. Eine Lagerausgabe ist kein Verbrauch.")}
        </div>
      )}
      <div className="ckl-hinweis">
        {/* Le compte de CETTE feuille : ses lignes de matériel suivent le plan. */}
        {`${tt("Kein OK-Kästchen wird von der App gesetzt.")} (${entwurf.okKaesten}) `}
        {/* Wortlaut 260 : on signe au document déposé, chacun sa zone, dans l'app ou sur le papier. */}
        {tt("OK bezeugt eine Prüfung vor Ort. Unterschrieben wird am abgelegten Dokument: jede Person ihre eigene Zone, in der App oder auf dem Papier.")}
      </div>

      {/* ---------------- PAGE 2 : PERSONAL-ANLAGE ---------------- */}
      <div className="ckl-sek" data-anker="checkliste.personal">
        <h4 className="ckl-h4 ckl-bandeau">{tt("Personal-Anlage")}</h4>
        {entwurf.personal.length === 0 ? (
          <div className="empty ckl-leer">
            {tt("Keine Zeile in der Anlage. A.2.1 verweist auf „Personal-Anlage“ — solange sie leer ist, zeigt der Verweis auf nichts und die Liste geht nicht hinaus.")}
          </div>
        ) : (
          <div className="ckl-tab-wrap">
            <table className="ckl-tab">
              <thead>
                <tr>
                  <th scope="col">{tt("Funktion")}</th>
                  <th scope="col">{tt("Mitarbeiter")}</th>
                  <th scope="col">{entwurf.jahr ? `${tt("Einsatzdatum")} ${entwurf.jahr}` : tt("Einsatzdatum")}</th>
                  <th scope="col">{tt("Uhrzeit")}</th>
                  <th scope="col" className="ckl-num">{tt("Anz.")}</th>
                  <th scope="col">{tt("Status")}</th>
                </tr>
              </thead>
              <tbody>
                {entwurf.personal.map((p, i) => (
                  <tr key={`${p.mitarbeiter}|${p.uhrzeit}|${p.status}|${i}`}>
                    {/* `data-lbl` : au téléphone la ligne devient une carte, et
                        une cellule sans son en-tête dit son nom elle-même. */}
                    <td data-lbl={tt("Funktion")}>
                      <span className="ckl-fett">{p.funktion}</span>
                      {p.unbekannteFunktion && <span className="wchip amber ckl-mini">{tt("Kürzel roh")}</span>}
                    </td>
                    <td className="ckl-fett" data-lbl={tt("Mitarbeiter")}>{p.mitarbeiter}</td>
                    <td data-lbl={tt("Einsatzdatum")}>{p.einsatzdatum}</td>
                    <td data-lbl={tt("Uhrzeit")}>{p.uhrzeit}</td>
                    <td className="ckl-num" data-lbl={tt("Anz.")}>{p.anz}</td>
                    <td data-lbl={tt("Status")}>
                      <span className={"wchip " + (STATUS_CHIP[p.status] || "slate")}>
                        {tt(p.statusLabel)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {entwurf.personal.some((p) => p.status === PERSONAL_STATUS.GEPLANT_UNBESTAETIGT) && (
          <div className="ckl-hinweis">
            {tt("Geplante, noch nicht bestätigte Zeilen sind als solche markiert — eine Planung ist kein Einsatz.")}
          </div>
        )}
      </div>

      {/* ---------------- CE QUE LA MAISON NE SAIT PAS ---------------- */}
      <div className="ckl-sek" data-anker="checkliste.offen">
        <h4 className="ckl-h4">{tt("Noch zu ergänzen")}</h4>
        {pflicht.length === 0 && offen.length === 0 ? (
          <div className="empty ckl-leer">
            {tt("Nichts offen — alle Angaben dieser Vorlage sind belegt.")}
          </div>
        ) : (
          <ul className="ckl-liste">
            {pflicht.map((z, i) => (
              <li key={`p${i}`} className="ckl-pflicht">
                <span className="ckl-e-label">{tt("Pflicht")} · {tt(z.label)}</span>
                <span className="ckl-e-grund">{tt(z.grund)}</span>
              </li>
            ))}
            {gezeigt.map((z, i) => (
              <li key={`o${i}`}>
                <span className="ckl-e-label">{tt(z.label)}</span>
                <span className="ckl-e-grund">{tt(z.grund)}</span>
              </li>
            ))}
          </ul>
        )}
        {offen.length > gezeigt.length && (
          <button className="ckl-mehr" type="button" data-anker="checkliste.alle-anzeigen"
            title={tt("Alle anzeigen")} onClick={() => setZeigeAlles(true)}>
            {`${tt("Alle anzeigen")} (${offen.length})`}
          </button>
        )}
        {pflicht.length > 0 && (
          <div className="ckl-hinweis ckl-warn">
            {tt("Solange Pflichtangaben fehlen, geht das Dokument nicht hinaus.")}
          </div>
        )}
      </div>

      {/* ---------------- LES VERSIONS DÉJÀ SORTIES ---------------- */}
      <div className="ckl-sek" data-anker="checkliste.versionen">
        <h4 className="ckl-h4">{tt("Versionen dieser Checkliste")}{kette && kette.length ? ` (${kette.length})` : ""}</h4>
        {kette === null ? (
          <div className="empty ckl-leer">
            {/* `null` (jamais lu) et `[]` (lu, rien) ne disent pas la même chose. */}
            {tt("Die Dokumente dieser Akte wurden nicht geladen.")}
          </div>
        ) : kette.length === 0 ? (
          <div className="empty ckl-leer">
            {tt("Noch keine Version dieser Liste ist herausgegangen.")}
          </div>
        ) : (
          <ul className="ckl-versionen">
            {kette.map((d) => (
              <li key={d.id}>
                <button className="ckl-v-btn" type="button" data-anker="checkliste.version-oeffnen"
                  title={tt("Diese Version öffnen")}
                  onClick={() => geste(() => onDokumentOeffnen && onDokumentOeffnen(d))}>
                  <span className="ckl-v-nr">{tt("Version")} {d.version}</span>
                  <span className="wchip slate">{tt(d.zustand)}</span>
                  {d.geaendertAm && <span className="ckl-v-zeit">{berlinDatum(d.geaendertAm)}</span>}{/* audit 11.11 : « 04.11.2026 », jour de Berlin — pas l'ISO en UTC */}
                </button>
              </li>
            ))}
          </ul>
        )}
        {geschrieben && geschrieben.length > 0 && (
          <div className="ckl-hinweis ckl-info" tabIndex={0} role="note"
            data-info={tt("Eine unterschriebene Version wird nie überschrieben: eine Änderung entsteht als neue, verkettete Version.")}>
            {tt("Eine unterschriebene Version wird nie überschrieben: eine Änderung entsteht als neue, verkettete Version.")}
          </div>
        )}
      </div>

      {/* ---------------- LE GESTE ---------------- */}
      {darfSchreiben && onEntwurfSpeichern && abgleich.stand !== ABGLEICH.MEHRDEUTIG && (
        <div className="ckl-akt" data-anker="checkliste.aktionen">
          <button className="ckl-akt-btn" type="button" data-anker="checkliste.entwurf-speichern" disabled={!registerDa}
            title={!registerDa ? tt(ohneAkteWort) : kette && kette.length
              ? tt("Neue Version aus dem aktuellen Plan erzeugen")
              : tt("Entwurf in das Baustellen-Postfach legen")}
            onClick={() => geste(() => onEntwurfSpeichern(entwurf, abgleich.akte || null))}>
            {kette && kette.length
              ? tt("Neue Version aus dem aktuellen Plan erzeugen")
              : tt("Entwurf in das Baustellen-Postfach legen")}
          </button>
          <span className="ckl-klein ckl-info" tabIndex={0} role="note"
            data-info={tt("Der Entwurf rechnet sich mit dem Plan neu; eine herausgegangene Version bleibt, wie sie war.")}>
            {tt("Der Entwurf rechnet sich mit dem Plan neu; eine herausgegangene Version bleibt, wie sie war.")}
          </span>
        </div>
      )}
    </section>
  );
}
