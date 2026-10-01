// ============================================================
//  M1 · 30.09.2026 — L'HÔTE DU DOCUMENT CHEZ LE MITARBEITER.
//  Wortlaut 260 ; Wortlaut 263 ④⑤⑥ ; concept clause 219 §5 n°16.
//
//  LE FAIT QU'IL CORRIGE. « Chaque signataire (Einsatzleitung, SA, Lagerist,
//  Sakra) signe depuis son propre compte … le client peut signer sur
//  l'appareil du Sakra » (260). Les trois documents portaient déjà leurs zones
//  signables, et `DokumentAnsicht` offrait déjà le pad — mais le SEUL hôte qui
//  lui passait ses deux fils (`unterschriftPruefen`, `onUnterschreiben`) était
//  celui de la Disposition. Côté Mitarbeiter, RIEN : la SA, la Sakra n'avaient
//  aucun écran pour ouvrir un document qui les concerne, donc aucune zone
//  « sa », « sakra » ou « auftraggeber » ne se signait jamais. La règle était
//  juste, et rien ne l'appelait [[declencheur-manquant]].
//
//  CE QUE CET HÔTE EST, ET CE QU'IL N'EST PAS. Il est un FIL, pas un second
//  écran de document : la feuille, les zones, le pad, l'aperçu PDF et le
//  retour au manager vivent dans `DokumentAnsicht`, un seul et même écran pour
//  toute la maison. En écrire un deuxième pour le téléphone ferait deux
//  vérités pour une seule feuille, et la seconde divergerait au premier
//  renommage de zone.
//
//  CE QU'IL NE DONNE PAS. `darfSchreiben={false}`, toujours : un Mitarbeiter
//  ne réécrit pas un document, ne le versionne pas, ne change pas son état. Il
//  le lit, il le sort (PDF, WhatsApp), il SIGNE sa zone, et il le rend au
//  Leistungsnachweis-Manager. Rien de plus, et la porte rejuge chacun de ces
//  gestes de son côté.
//
//  `nurLesen` — LA VUE EMPRUNTÉE REGARDE, ELLE N'AGIT PAS. Quand un autre
//  profil regarde la journée d'un Mitarbeiter, les deux fils de la signature
//  ne sont PAS passés : personne ne signe à la place de quelqu'un (260), et
//  une zone qui s'ouvrirait sous les doigts d'un visiteur serait exactement
//  cela.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { tt } from "../i18n.js";
import { clean } from "../lib/format.js";
import { dokumentAblage, DOKUMENTE_QK } from "../lib/dokument/ablage.js";
import { versionsKette } from "../lib/dokument/objekt.js";
import { gabaritFuerDokument } from "../lib/dokument/gabarite.js";
import { messeDokumentPdf, dokumentPdfDatenUrl } from "../lib/dokument/pdf.js";
import { pdfAnsehen, pdfHerunterladen, pdfTeilen, linkOeffnen } from "../lib/dokument/geraet.js";
import { dokumentBetreff, teilenText, whatsappLink, versandSperre } from "../lib/dokument/teilen.js";
import { darfZoneUnterschreiben } from "../lib/dokument/unterschrift.js";
import { einsaetzeDesDokuments } from "../lib/sakra-mappe.js";
import DokumentAnsicht from "../modules/dateien/components/DokumentAnsicht.jsx";

/** L'état vide de la maison : ce qui manque, POURQUOI, et le geste qui sort
 *  de là. Les trois pièces, jamais une phrase seule (P2). */
function Leer({ anker, text, grund, onSchliessen }) {
  return (
    <div data-anker="ma-dokument">
      <div className="empty" data-anker={anker}>
        {tt(text)}
        {grund ? <span className="empty-grund">{tt(grund)}</span> : null}
        {typeof onSchliessen === "function"
          ? <button type="button" className="btn-ghost empty-tat"
            data-anker="ma-dokument-zurueck" onClick={onSchliessen}>{tt("Zurück")}</button>
          : null}
      </div>
    </div>
  );
}

export default function MaDokument({
  id = "", dokumente = null, data = null, person = null,
  nurLesen = false, toast = null, onOeffnen = null, onSchliessen = null,
}) {
  const qc = useQueryClient();
  const [laeuft, setLaeuft] = useState(false);

  // `null` = PAS ENCORE LU ; `[]` = lu et vide. La distinction est tout le
  // n°450 : « ce document n'existe plus » affirmé sur une lecture qui n'a pas
  // eu lieu est un inconnu montré comme un fait.
  const alle = Array.isArray(dokumente) ? dokumente : null;

  const dokument = useMemo(
    () => (alle === null ? null : alle.find((d) => d && d.id === clean(id)) || null),
    [alle, id]);
  const kette = useMemo(
    () => (alle === null || !dokument ? [] : versionsKette(alle, dokument.wurzel || dokument.id)),
    [alle, dokument]);
  // Le gabarit se RECONSTRUIT par le modèle du document (`gabarite.js`) : un
  // champ `dokument.gabarit` n'existe sur aucun document rangé.
  const gabarit = useMemo(() => (dokument ? gabaritFuerDokument(dokument) : null), [dokument]);
  // Les Schichten du document : c'est sur elles que se juge la zone d'une SA
  // ou d'une Sakra (Wortlaut 245 : le nom EFFECTIF de la ligne). `null` quand
  // le plan n'a pas été lu — et une zone de fonction se refuse alors, elle ne
  // s'ouvre pas « faute de preuve du contraire ».
  const einsaetze = useMemo(
    () => (dokument ? einsaetzeDesDokuments(data, dokument) : null), [data, dokument]);

  // 01.10.2026 · concept LN digital §3.4 — L'OUVERTURE CONSTATEE DANS L'APP :
  // un fait, pas une deduction. L'effet vit ici, avant les retours anticipes,
  // parce qu'un hook pose apres un `return` ne se joue pas a chaque rendu. Et
  // la vue EMPRUNTEE n'ouvre rien : y inscrire le nom du Mitarbeiter alors que
  // c'est un autre qui regarde serait un fait faux, ecrit par l'app elle-meme.
  const dokId = dokument && dokument.id ? dokument.id : null;
  useEffect(() => {
    if (!dokId || nurLesen) return;
    dokumentAblage.geoeffnet(dokId, { von: clean(person && person.name), maId: (person && person.id) || null });
  }, [dokId, nurLesen, person]);

  const sag = (t) => { if (typeof toast === "function" && t) toast(t); };
  const frisch = () => qc.invalidateQueries({ queryKey: DOKUMENTE_QK });

  if (alle === null) return (
    <Leer anker="ma-dokument-ungelesen"
      text="Wird geladen — noch nichts gelesen."
      grund="Die Dokumentenablage antwortet noch. Nichts ist leer — es ist nur noch nichts gelesen."
      onSchliessen={onSchliessen} />);
  if (!dokument) return (
    <Leer anker="ma-dokument-weg"
      text="Dieses Dokument gibt es nicht mehr."
      grund="Es wurde entfernt, oder die Kette wurde durch eine neue Version ersetzt."
      onSchliessen={onSchliessen} />);
  if (!gabarit) return (
    <Leer anker="ma-dokument-ohne-vorlage"
      text="Für dieses Dokument ist keine Vorlage hinterlegt."
      grund="Ohne Vorlage lässt es sich weder anzeigen noch als PDF ausgeben."
      onSchliessen={onSchliessen} />);

  // La pièce se fabrique à la volée, dans l'appareil : elle n'écrit rien.
  const pdfErzeugen = async () => {
    const plan = await messeDokumentPdf(gabarit, dokument);
    const datei = await dokumentPdfDatenUrl(gabarit, dokument, { plan });
    return { plan, datei };
  };

  // Wortlaut 258 — LA PIÈCE VUE EST LA PIÈCE TÉLÉCHARGÉE, OCTET POUR OCTET :
  // `pdfAnsehen` rend un `herunterladen()` qui descend CETTE pièce-là. jsPDF
  // date chaque fabrication ; deux tirages ne donnent jamais les mêmes octets.
  const ansehenGeste = async () => {
    const { plan, datei } = await pdfErzeugen();
    const r = await pdfAnsehen(datei);
    return { ...r, plan };
  };
  const herunterladenGeste = async () => {
    const { plan, datei } = await pdfErzeugen();
    await pdfHerunterladen(datei);
    return { plan };
  };
  const teilenGeste = async (_id, { tel = "" } = {}) => {
    const sperre = versandSperre(dokument);
    if (sperre) return { refus: sperre };
    const { datei } = await pdfErzeugen();
    const r = await pdfTeilen(datei, {
      titel: dokumentBetreff(dokument, gabarit),
      text: teilenText(dokument, gabarit, { mitDatei: true }),
    });
    if (r.art === "nicht_moeglich") {
      // Sans fenêtre de partage : la pièce descend, et WhatsApp s'ouvre avec
      // un message qui dit qu'elle suit à part.
      await pdfHerunterladen(datei);
      linkOeffnen(whatsappLink(teilenText(dokument, gabarit, { mitDatei: false }), tel));
      return { art: "wa_link" };
    }
    // LE CONSTAT D'UN PARTAGE NE SE CONSIGNE PAS ICI. `dokumentAblage.geteilt`
    // appartient au domaine « dokument-senden » (Wortlaut 251/252), qu'un
    // Mitarbeiter ne porte pas : l'appeler ferait une écriture refusée à
    // chaque partage, et le refus se lirait comme un échec du partage.
    return r;
  };

  // Wortlaut 263 ⑥ — LE LN SIGNÉ REVIENT AU MANAGER. La porte existe depuis
  // L2 (18d4b99d) : elle tire le PDF signé, le range, et sonne chez les
  // profils qui tiennent la vue « ln ». Elle n'a AUCUN domaine de la matrice,
  // et c'est voulu : celui qui rend le document est celui qui l'a reçu.
  // §3.2 — le terrain signale un ecart, sans toucher une cellule.
  const korrekturAnfordernGeste = async (id2, o = {}) =>
    dokumentAblage.korrekturAnfordern(id2, { von: clean(person && person.name), art: "feld", gabarit, ...o });
  const zurueckAnManagerGeste = async (dokId) => {
    if (laeuft) return null;
    setLaeuft(true);
    try {
      const r = await dokumentAblage.anManagerZurueck(dokId, gabarit,
        { von: clean(person && person.name) || null });
      frisch();
      if (r && r.refus) sag(r.refus.text);
      return r;
    } finally { setLaeuft(false); }
  };

  // Wortlaut 260 — LES DEUX FILS DE LA SIGNATURE, et ils ne sont passés QUE
  // pour la personne elle-même. Le droit suit la ZONE : il se juge avant le
  // clic (pour que la zone dise pourquoi elle refuse), puis la porte le rejuge
  // au moment du geste. Aucun domaine de la matrice.
  const unterschriftFaeden = nurLesen ? {} : {
    unterschriftPruefen: (zone, o) =>
      darfZoneUnterschreiben(zone, person, dokument, einsaetze || [], o),
    onUnterschreiben: async (dokId, { zone, bild, kundenName = "" } = {}) => {
      const r = await dokumentAblage.unterschreiben(dokId, gabarit, {
        zone, bild, person, kundenName, einsaetze: einsaetze || [],
      });
      frisch();
      return r;
    },
  };

  return (
    <div data-anker="ma-dokument" data-dokument={dokument.id}>
      <DokumentAnsicht
        dokument={dokument} kette={kette} gabarit={gabarit}
        /* Un Mitarbeiter ne réécrit pas un document : ni champ, ni version, ni
           état. Ces trois-là ne sont pas « oubliés », ils sont refusés. */
        darfSchreiben={false} darfSenden={false} empfaenger={null}
        akteur={clean(person && person.name)} toast={toast}
        /* Un clic sur une version l'OUVRE — il n'en crée pas une neuve. */
        onVersion={typeof onOeffnen === "function" ? onOeffnen : undefined}
        /* Wortlaut 258 : on VOIT la feuille avant de la télécharger. */
        onAnsehen={ansehenGeste}
        onHerunterladen={herunterladenGeste}
        onTeilen={teilenGeste}
        /* Wortlaut 263 ⑥ : le receveur rend le LN SIGNÉ au manager. */
        onZurueckAnManager={nurLesen ? undefined : zurueckAnManagerGeste}
        /* §3.2 — le terrain signale un ecart, sans toucher une cellule. */
        onKorrekturAnfordern={nurLesen ? undefined : korrekturAnfordernGeste}
        einsaetze={einsaetze || null}
        /* Wortlaut 260 : les deux fils de la signature, et rien en vue
           empruntée — personne ne signe à la place de quelqu'un. */
        {...unterschriftFaeden}
        onSchliessen={onSchliessen}
      />
    </div>
  );
}
