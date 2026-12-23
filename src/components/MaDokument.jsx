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
import { useEffect, useMemo, useState } from "react"; import { einmalJeTab } from "../lib/dokument/einmalJeTab.js";
import { useQueryClient } from "@tanstack/react-query";
import { tt } from "../i18n.js";
import { clean } from "../lib/format.js";
import { dokumentAblage, DOKUMENTE_QK, DOKUMENTE_KEY, praesentierteEmpreinte } from "../lib/dokument/ablage.js"; import { useEinDokument, vomServer } from "../lib/dokument/useEinDokument.js";   // EXT-28 D2 : la fiche et sa chaîne par einDokument (read_from["kvs:dokumente"] = tables), sinon le catalogue
import { ausstehendeSchreibungen, gelesenVersion, kontoAktuell } from "../lib/storage.js"; import { dokumenteFrisch } from "../lib/dokument/dokumenteFrisch.js";   // R3638 (NOTFALL Prod) : la lecture par les portes serveur compte comme fraîche — sinon chaque geste en ligne partait en file
import { versionsKette, refus } from "../lib/dokument/objekt.js";
import { useVolleVersionsKette } from "../lib/dokument/useVersionenArchiv.js";   // DOK-SCHLANK A : « Versionen » recharge ce qui a quitté la clé
import { gabaritFuerDokument } from "../lib/dokument/gabarite.js"; import { lnAuditFixAn } from "../modules/ln/auditFix1208.js"; import { lnwVarianteFuerDokument } from "../modules/ln/projektBuero.js";   // M3 AUDIT C13
import { messeDokumentPdf, dokumentPdfDatenUrl, dokumentPdfDatei } from "../lib/dokument/pdf.js"; import { gedruckterPlan } from "../lib/dokument/ueberlaufSatz.js";
import { pdfAnsehen, pdfHerunterladen, pdfTeilen, linkOeffnen } from "../lib/dokument/geraet.js";
import { dokumentBetreff, teilenText, whatsappLink, versandSperre } from "../lib/dokument/teilen.js";
import { darfZoneUnterschreiben, zonenVon } from "../lib/dokument/unterschrift.js";
import { einsaetzeDesDokuments, kontakteDerSchicht, zusatzDerSchicht } from "../lib/sakra-mappe.js";
// 08.10.2026 · Wortlaut 513 — le nom du Bauüberwacher proposé depuis le Kasten.
import { ansprechpartnerVorschlag } from "../lib/dokument/bauueberwacher.js";
import { fassungUeberholt } from "../lib/dokument/fassungStand.js"; import { lnMaWeiter, lnAktualisierungFordern, lnAktualisierungRefus } from "../lib/dokument/lnAktualisierung.js"; import { notificationsRepository } from "../modules/notifications/repository.js";
import DokumentAnsicht from "../modules/dateien/components/DokumentAnsicht.jsx";
// L5 · 01.10.2026 — le mode client (§3.5).
import {
  kundenModusPruefen, kundenModusSitzung, kundenModusMerken, kundenModusVergessen, kundenModusSchreiben,
  kundenModusGesteFehler, kundenZonen, wartetAufNetz, geraetHinweis,
} from "../lib/dokument/kundenmodus.js"; import { eigeneGesteKennung } from "../lib/dokument/eigeneGeste.js";
import KundenModus from "./KundenModus.jsx";
// L6 · 01.10.2026 — le terrain sans réseau (concept LN digital §8) : le geste
// pris hors ligne part dans la file de l'appareil, jamais à la porte, et
// l'écran dit « lokal erfasst, nicht bestätigt » avec l'heure vraie du geste.
import {
  GESTE_ART, GESTE_STATUS, GESTE_STATUS_CHIP, GESTE_ART_LABEL, UNTERWEGS_EREIGNIS,
  gesteErfassen, gesteGehtInDieFile, gestenLesen, zeitText,
} from "../lib/unterwegs-mappe.js";
import { inhaltSchluessel } from "../lib/dokument/unterwegs-sync.js"; import { sakraFaeden } from "../lib/dokument/sakraAendern.js";   // P94 (T42) : le Sakra modifie son LN en nouvelle Fassung, sous ln:sakra_aendern (AUS : {})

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
  // L5 · 01.10.2026 — la déconnexion éprouvée de l'hôte (AuthGate), sortie de
  // secours du mode client. Absente, le mode emploie `gastgeberAbmelden`.
  onAbmelden = null,
  // L6 · 01.10.2026 — ce que l'hôte a lu (`anzeigeDokumente`). Absent, la
  // décision « en file ou à la porte » se prend sur la lecture du magasin et
  // l'état du navigateur seuls.
  unterwegs = null,
}) {
  const qc = useQueryClient();
  const [laeuft, setLaeuft] = useState(false);
  // L5 · §3.5 — le mode client : `null` fermé, sinon { sitzung, zone, felder }.
  // Déclaré ICI, avant les retours anticipés : un hook posé après un `return`
  // ne se joue pas à chaque rendu.
  const [kunde, setKunde] = useState(null);
  // L6 — les gestes de CE compte qui attendent sur l'appareil. `null` = la
  // file n'est pas lisible ; `[]` = rien n'attend.
  const [lokaleGesten, setLokaleGesten] = useState(() => gestenLesen({ konto: kontoAktuell() }));
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.addEventListener !== "function") return undefined;
    const neu = () => setLokaleGesten(gestenLesen({ konto: kontoAktuell() }));
    window.addEventListener(UNTERWEGS_EREIGNIS, neu);
    return () => window.removeEventListener(UNTERWEGS_EREIGNIS, neu);
  }, []);
  const quelle = unterwegs && typeof unterwegs === "object" ? unterwegs.quelle : null;
  /** Le geste part-il dans la file de l'appareil ? Jugé AU GESTE, pas au rendu. */
  const inDieFile = () => gesteGehtInDieFile({
    quelle,
    frisch: dokumenteFrisch(),
    online: typeof navigator === "undefined" || !navigator ? true : navigator.onLine !== false,
  });

  // `null` = PAS ENCORE LU ; `[]` = lu et vide. La distinction est tout le
  // n°450 : « ce document n'existe plus » affirmé sur une lecture qui n'a pas
  // eu lieu est un inconnu montré comme un fait.
  const alle = Array.isArray(dokumente) ? dokumente : null; const ein = useEinDokument(clean(id), alle);   // EXT-28 D2 : null en kv (rien ne change)

  const dokument = useMemo(
    () => (vomServer(ein) ? ein.dokument : alle === null ? null : alle.find((d) => d && d.id === clean(id)) || null),
    [alle, id, ein]);
  const ketteRoh = useMemo(
    () => (vomServer(ein) ? ein.kette : alle === null || !dokument ? [] : versionsKette(alle, dokument.wurzel || dokument.id)),
    [alle, dokument, ein]);
  // DOK-SCHLANK A (#43 6533064417) — LA CHAÎNE ENTIÈRE, ARCHIVE COMPRISE.
  // Les versions dépassées quittent `state:dokumente` : sans ce rechargement,
  // le volet « Versionen » montrerait 1 version pour une chaîne de 71.
  // R3 (#36) : le crochet lit l'archive SANS regarder l'interrupteur — le passage du script n'en dépend pas, donc éteint, l'archive peut être pleine. Rien à ajouter ⇒ la MÊME référence, aucun re-rendu.
  const kette = useVolleVersionsKette(ketteRoh, dokument && (dokument.wurzel || dokument.id));
  // Le gabarit se RECONSTRUIT par le modèle du document (`gabarite.js`) : un
  // champ `dokument.gabarit` n'existe sur aucun document rangé.
  const gabarit = useMemo(() => (dokument ? gabaritFuerDokument(dokument, lnAuditFixAn() ? { variante: lnwVarianteFuerDokument(dokument, null) } : undefined) : null), [dokument]);   /* M3 AUDIT C13 (clé ln:audit_fix_1208) : AN, un LN Büro (lnProjekt, C14) se montre et se signe sur SON gabarit Büro, comme au bureau ; AUS = hier */ const unterschriftKennungen = useMemo(() => new Map(), []);   // K3-LN-MITTEL (Audit 13-M3) : une Kennung par geste (document, zone, trait), la même au double toucher et au nouvel essai
  // Les Schichten du document : c'est sur elles que se juge la zone d'une SA
  // ou d'une Sakra (Wortlaut 245 : le nom EFFECTIF de la ligne). `null` quand
  // le plan n'a pas été lu — et une zone de fonction se refuse alors, elle ne
  // s'ouvre pas « faute de preuve du contraire ».
  const einsaetze = useMemo(
    () => (dokument ? einsaetzeDesDokuments(data, dokument) : null), [data, dokument]);
  // 08.10.2026 · Wortlaut 452 : une version que le Wochenplan a dépassée ne se
  // signe pas, ni par le Sakra ni par le client sur son appareil. Le refus dit
  // quand et par qui le plan a changé (fassungStand.js).
  const ueberholtRoh = useMemo(
    () => (dokument ? fassungUeberholt(dokument, data && data.weeks, data ? data.stammdaten : undefined) : null), [data, dokument]); const [lnInformiert, setLnInformiert] = useState(""); const lnWeiter = () => (nurLesen ? null : lnMaWeiter({ dokument, kette, ueberholt: ueberholtRoh, pruefe: (x) => fassungUeberholt(x, data && data.weeks, data ? data.stammdaten : undefined) })); useEffect(() => { /* R35 · 28.10.2026 (c) : une version plus récente, non dépassée, s'ouvre d'elle-même — une navigation, ni écriture ni cloche */ const w = lnWeiter(); if (w && w.art === "wechseln" && typeof onOeffnen === "function") onOeffnen(w.id); }, [ueberholtRoh, kette, nurLesen]); const ueberholt = ueberholtRoh && lnInformiert ? lnAktualisierungRefus(ueberholtRoh) : ueberholtRoh; const lnMelden = () => { /* R35 (a)+(b) : AU GESTE « In der App unterschreiben » refusé (DokumentAnsicht#onGesteVerweigert) — UNE cloche (id stable), puis la phrase */ const w = lnWeiter(); if (!w || w.art !== "melden") return; lnAktualisierungFordern(w.dokument, ueberholtRoh, { person, sende: (m) => notificationsRepository.sende(m) }).then((r) => { if (r && r.refus && r.refus.informiert) { setLnInformiert(w.quelleId); sag(r.refus.text); } }); }; // eslint-disable-line react-hooks/exhaustive-deps -- lnWeiter et onOeffnen se relisent à chaque rendu ; seul un changement de version ou de plan relance le saut
  // 08.10.2026 · Wortlaut 513 — le nom proposé pour le Bauüberwacher : les
  // contacts du Zusatz et l'Ansprechpartner de la cellule du Kasten, des
  // Schichten de CE document. "" quand rien n'est connu : le champ se tape.
  const ansprechpartner = useMemo(() => {
    if (!Array.isArray(einsaetze)) return "";
    const kontakte = [];
    for (const e of einsaetze) {
      const k = kontakteDerSchicht(e, zusatzDerSchicht(data, e));
      if (k && k.gemessen && Array.isArray(k.liste)) kontakte.push(...k.liste);
    }
    const v = ansprechpartnerVorschlag({ einsaetze, kontakte });
    return v ? v.name : "";
  }, [data, einsaetze]);

  // 01.10.2026 · concept LN digital §3.4 — L'OUVERTURE CONSTATEE DANS L'APP :
  // un fait, pas une deduction. L'effet vit ici, avant les retours anticipes,
  // parce qu'un hook pose apres un `return` ne se joue pas a chaque rendu. Et
  // la vue EMPRUNTEE n'ouvre rien : y inscrire le nom du Mitarbeiter alors que
  // c'est un autre qui regarde serait un fait faux, ecrit par l'app elle-meme.
  const dokId = dokument && dokument.id ? dokument.id : null;
  // L6 — SANS LECTURE FRAÎCHE, ON N'ÉCRIT PAS AU MAGASIN. La porte relirait le
  // miroir (ou rien) et réécrirait le tableau entier sur cette base ; la règle
  // est celle de l'archive du journal (24.09) : on n'ajoute qu'à une lecture
  // fraîche. L'ouverture hors ligne n'est donc pas consignée (rapport L6, offen).
  useEffect(() => {
    if (!dokId || nurLesen) return;
    if (gesteGehtInDieFile({ quelle, frisch: dokumenteFrisch(), online: typeof navigator === "undefined" || !navigator ? true : navigator.onLine !== false })) return; if (!einmalJeTab("geoeffnet|" + dokId + "|" + (((person && (person.maId || person.id)) || clean(person && person.name)) || ""))) return;   // R3.4 : une tentative par document et par personne dans cet onglet — `person` change d'identité à chaque rendu, et un échec (statement timeout, Staging) se rejouait à chaque fois
    try { const z = dokumentAblage.geoeffnet(dokId, { von: clean(person && person.name), maId: (person && (person.maId || person.id)) || null }); if (z && typeof z.catch === "function") z.catch(() => {}); } catch { /* mod-components 8 : le constat d'ouverture est un plus — une lecture ou une écriture en panne ne laisse pas de promesse rejetée dans le journal d'erreurs */ }
  }, [dokId, nurLesen, person, quelle]);

  const sag = (t) => { if (typeof toast === "function" && t) toast(t); };
  const frisch = () => qc.invalidateQueries({ queryKey: DOKUMENTE_QK });

  // L6 — CE QUE LE GESTE EMPORTE DANS LA FILE (conception §7) : le document et
  // sa version, l'empreinte du contenu VU, celle du PDF présenté, la révision
  // de la lecture, la personne connectée, les Schichten, et l'heure de
  // l'appareil AU GESTE. La révision est celle de la copie quand l'écran
  // montre la copie : c'est sur elle que la personne a signé.
  const gesteBasis = (d, g, eins, art, gesteAm) => {
    const rev = quelle === "geraet" && unterwegs && unterwegs.mappe
      ? unterwegs.mappe.revision : (() => { const r = gelesenVersion(DOKUMENTE_KEY); return r && r.v != null ? r.v : null; })();
    return {
      art, konto: kontoAktuell(), dokumentId: d.id, wurzel: d.wurzel || d.id, version: d.version,
      inhaltSchluessel: inhaltSchluessel(d), pdfEmpreinte: praesentierteEmpreinte(d), revision: rev,
      person, einsaetze: Array.isArray(eins) ? eins : null, betreff: dokumentBetreff(d, g),
      gesteAm: clean(gesteAm) || new Date().toISOString(),
    };
  };

  // ============================================================
  //  L5 · 01.10.2026 — LE MODE CLIENT, RENDU AVANT TOUT LE RESTE.
  //
  //  Il passe AVANT les retours anticipés : une relecture du magasin pendant
  //  que le client tient le téléphone (la porte invalide la requête après la
  //  signature) peut rendre un instant `dokumente === null`, et l'écran
  //  « Wird geladen » démonterait le voile sous les doigts du client. Le mode
  //  porte donc la version PRÉSENTÉE, figée à l'ouverture (`kunde.dokument`,
  //  `kunde.gabarit`) : c'est elle que le client lit et signe, et la porte
  //  rejuge le document réel au moment du geste.
  //
  //  Aucune cloche, aucun toast pendant le mode : `sag` n'est jamais appelé
  //  d'ici. Le client ne voit que ce que le mode lui montre.
  // ============================================================
  if (kunde) {
    const k = kunde;
    const zuSakra = () => { setKunde(null); frisch(); };
    return (
      <div data-anker="ma-dokument" data-dokument={k.sitzung.dokumentId} data-kundenmodus="offen">
        <KundenModus
          sitzung={k.sitzung} dokument={dokument || k.dokument} zone={k.zone} felder={k.felder}
          onAnsehen={async () => {
            const plan = await messeDokumentPdf(k.gabarit, k.dokument);
            const datei = await dokumentPdfDatenUrl(k.gabarit, k.dokument, { plan });
            return pdfAnsehen(datei);
          }}
          onUnterschreiben={async ({ bild, kundenName, angaben, ereignisId, zeit }) => {
            // L6 — SANS RÉSEAU, la règle du mode juge d'abord (le même juge que
            // la porte), puis le geste part dans la file de l'appareil avec
            // l'identifiant et l'heure que le mode a tirés au trait. Le client
            // lit « lokal erfasst — nicht bestätigt » (la pastille de L5).
            if (inDieFile()) {
              const zonen = kundenZonen(k.gabarit);
              const zone = (zonen && zonen.find((z) => z.id === k.sitzung.zone)) || { id: k.sitzung.zone };
              const nein = kundenModusGesteFehler(k.sitzung, { dokumentId: k.sitzung.dokumentId, zone, person, ereignisId });
              if (nein) return { refus: nein };
              const r = gesteErfassen({
                ...gesteBasis(k.dokument, k.gabarit, Array.isArray(einsaetze) ? einsaetze : k.einsaetze, GESTE_ART.UNTERSCHREIBEN, zeit),
                ereignisId, zone: zone.id, zoneLabel: zone.label, bild, kundenName, angaben, kundenModus: k.sitzung,
              });
              if (r.refus) return r;
              return {
                ausstehend: true, lokal: true, wiederholung: r.wiederholung === true,
                unterschrift: { zone: zone.id, name: kundenName, zeit, geraet: geraetHinweis(k.sitzung) },
              };
            }
            // La règle du mode, puis la porte du magasin, puis la file (§8) :
            // `kundenModusSchreiben` les enchaîne, et le banc L5 la joue
            // contre la vraie porte. Les Schichten sont celles de l'ouverture
            // quand la relecture du plan est encore en vol.
            const r = await kundenModusSchreiben({
              ablage: dokumentAblage, dokumentId: k.sitzung.dokumentId, gabarit: k.gabarit,
              sitzung: k.sitzung, person, einsaetze: Array.isArray(einsaetze) ? einsaetze : k.einsaetze,
              bild, kundenName, angaben, ereignisId, zeit,
              warteschlange: ausstehendeSchreibungen, dokumenteKey: DOKUMENTE_KEY,
            });
            frisch();
            return r;
          }}
          onKorrektur={async ({ art, grund, von }) => {
            const r = await dokumentAblage.korrekturAnfordern(k.sitzung.dokumentId, {
              von, art, grund, gabarit: k.gabarit, imAuftragVon: clean(person && person.name) || null,
            });
            frisch();
            return r;
          }}
          gastgeberPruefen={async (pw) => (await import("../lib/kundenmodus-gastgeber.js")).gastgeberPruefen(pw)}
          onAbmelden={typeof onAbmelden === "function" ? onAbmelden
            : async () => { await (await import("../lib/kundenmodus-gastgeber.js")).gastgeberAbmelden(); }}
          onVerlassen={zuSakra}
        />
      </div>
    );
  }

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
      grund="Es lässt sich hier nicht anzeigen. Bitte schreib der Disposition im Team."
      onSchliessen={onSchliessen} />);

  // La pièce se fabrique à la volée, dans l'appareil : elle n'écrit rien.
  const pdfErzeugen = async () => {
    const plan = await messeDokumentPdf(gabarit, dokument);
    const a = await dokumentPdfDatei(gabarit, dokument, { plan });
    return { plan: gedruckterPlan(plan, a), datei: a.datei };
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
  // L6 — les signatures de CE document qui attendent encore sur l'appareil :
  // le retour pris sans réseau les compte, pour que la confirmation exige un
  // retour qui les couvre.
  const eigeneGesten = Array.isArray(lokaleGesten)
    ? lokaleGesten.filter((g) => g.dokumentId === dokument.id && g.status !== GESTE_STATUS.BESTAETIGT) : [];
  const zurueckAnManagerGeste = async (dokId) => {
    if (laeuft) return null;
    if (inDieFile()) {
      const wartend = eigeneGesten.filter((g) => g.art === GESTE_ART.UNTERSCHREIBEN && g.status === GESTE_STATUS.AUSSTEHEND).length;
      const r = gesteErfassen({
        ...gesteBasis(dokument, gabarit, einsaetze, GESTE_ART.ZURUECK),
        unterschriftenZahl: (Array.isArray(dokument.unterschriften) ? dokument.unterschriften.length : 0) + wartend,
      });
      if (r.refus) { sag(r.refus.text); return r; }
      return { ausstehend: true, lokal: true, geste: r.geste };
    }
    setLaeuft(true);
    try {
      const r = await dokumentAblage.anManagerZurueck(dokId, gabarit,
        { von: clean(person && person.name) || null });
      frisch();
      if (r && r.refus) sag(r.refus.text);
      return r && !r.refus ? { ...r, ausstehend: wartetAufNetz(ausstehendeSchreibungen(), DOKUMENTE_KEY) } : r;
    } finally { setLaeuft(false); }
  };

  // Wortlaut 260 — LES DEUX FILS DE LA SIGNATURE, et ils ne sont passés QUE
  // pour la personne elle-même. Le droit suit la ZONE : il se juge avant le
  // clic (pour que la zone dise pourquoi elle refuse), puis la porte le rejuge
  // au moment du geste. Aucun domaine de la matrice.
  const unterschriftFaeden = nurLesen ? {} : {
    onGesteVerweigert: () => lnMelden(), unterschriftPruefen: (zone, o) =>
      ueberholt || darfZoneUnterschreiben(zone, person, dokument, einsaetze || [], o),
    onUnterschreiben: async (dokId, { zone, bild, kundenName = "" } = {}) => {
      if (ueberholt) return { refus: ueberholt };
      // L6 — SANS RÉSEAU : le droit sur la zone se juge ici (le même juge que
      // la porte, qui le rejugera au retour du réseau), puis le geste part
      // dans la file de l'appareil. Rien n'est appliqué à la fiche locale.
      if (inDieFile()) {
        const z = zonenVon(gabarit, dokument).find((x) => x.id === clean(zone)) || null;
        const nein = darfZoneUnterschreiben(z, person, dokument, einsaetze || [], { kundenName });
        if (nein) return { refus: nein };
        const r = gesteErfassen({
          ...gesteBasis(dokument, gabarit, einsaetze, GESTE_ART.UNTERSCHREIBEN),
          zone: z.id, zoneLabel: z.label, bild, kundenName,
        });
        if (r.refus) return r;
        return { ausstehend: true, lokal: true, geste: r.geste, wiederholung: r.wiederholung === true };
      }
      const { ereignisId, zeit } = eigeneGesteKennung(unterschriftKennungen, { dokId, zone, bild });   // Audit 13-M3 : même Kennung au double toucher et au nouvel essai
      const r = await dokumentAblage.unterschreiben(dokId, gabarit, {
        zone, bild, person, kundenName, einsaetze: einsaetze || [], ereignisId, zeit, });
      frisch();
      // L6 — la règle de L5, étendue : « gespeichert » seulement quand la clé
      // des documents a quitté la file P8 (`false`) ; `true` attend le réseau.
      return r && !r.refus ? { ...r, ausstehend: wartetAufNetz(ausstehendeSchreibungen(), DOKUMENTE_KEY) } : r;
    },
    // ------------------------------------------------------------
    //  L5 · §3.5 — « BAUÜBERWACHER UNTERSCHREIBEN LASSEN ». Le geste du Sakra
    //  qui tend son téléphone. La règle (`kundenModusPruefen`) juge : une zone
    //  client existe, elle est ouverte, l'appareil est celui d'un Sakra de ces
    //  Schichten ; son refus revient à l'écran du document avec sa sortie
    //  (décision 23). `einsaetze` passe TEL QUEL : `null` (plan non lu) n'est
    //  pas `[]` (lu, personne), et la règle ne dit pas la même chose des deux.
    //  Sinon la session se fige, le verrou de l'appareil se pose, et le mode
    //  prend tout l'écran.
    // ------------------------------------------------------------
    onKundenModus: async () => {
      if (ueberholt) return { refus: ueberholt };
      const r = kundenModusPruefen({ dokument, gabarit, person, einsaetze });
      if (r.refus) return r;
      const sitzung = kundenModusSitzung({ dokument, zone: r.zone, person, am: new Date().toISOString() });
      if (!sitzung) return { refus: refus("ohne_person") };
      kundenModusMerken(sitzung);
      setKunde({ sitzung, zone: r.zone, felder: r.felder, dokument, gabarit, einsaetze });
      return { sitzung };
    },
    // ------------------------------------------------------------
    //  08.10.2026 · WORTLAUT 513 — LE MÊME MODE, SANS ÉCRAN À LUI. Le geste
    //  direct de DokumentAnsicht passe par les MÊMES juges que le mode
    //  explicite : `kundenModusPruefen` (zone client, zone ouverte, l'appareil
    //  d'une Sakra de ces Schichten), `kundenModusSitzung` (figée), le verrou
    //  de l'appareil (`kundenModusMerken` : un rechargement pendant que le
    //  Bauüberwacher tient le téléphone retombe sur le verrou, pas sur la
    //  Mappe), puis `kundenModusSchreiben` vers la porte, avec la mention
    //  « auf dem Gerät des Sakra ». À « Fertig » ou au ✕ du lecteur, le verrou
    //  part (`kundenModusVergessen`) : la sortie ne demande plus le mot de
    //  passe (décision 456 : la Sakra est à côté, le geste dure un trait, et
    //  c'est cette étape que Proprietaire a nommée trop longue). Hors ligne, le
    //  geste part dans la file de l'appareil comme dans le mode explicite.
    // ------------------------------------------------------------
    kundenDirekt: {
      ansprechpartner,
      oeffnen: async () => {
        if (ueberholt) return { refus: ueberholt };
        const r = kundenModusPruefen({ dokument, gabarit, person, einsaetze });
        if (r.refus) return r;
        const sitzung = kundenModusSitzung({ dokument, zone: r.zone, person, am: new Date().toISOString() });
        if (!sitzung) return { refus: refus("ohne_person") };
        kundenModusMerken(sitzung);
        return { sitzung, zone: r.zone, felder: r.felder };
      },
      unterschreiben: async ({ sitzung, bild, kundenName, angaben, ereignisId, zeit }) => {
        if (!sitzung) return { refus: refus("ohne_person") };
        if (inDieFile()) {
          const zonen = kundenZonen(gabarit);
          const zone = (zonen && zonen.find((z) => z.id === sitzung.zone)) || { id: sitzung.zone };
          const nein = kundenModusGesteFehler(sitzung, { dokumentId: sitzung.dokumentId, zone, person, ereignisId });
          if (nein) return { refus: nein };
          const r = gesteErfassen({
            ...gesteBasis(dokument, gabarit, einsaetze, GESTE_ART.UNTERSCHREIBEN, zeit),
            ereignisId, zone: zone.id, zoneLabel: zone.label, bild, kundenName, angaben, kundenModus: sitzung,
          });
          if (r.refus) return r;
          kundenModusVergessen();
          return { ausstehend: true, lokal: true, wiederholung: r.wiederholung === true,
            unterschrift: { zone: zone.id, name: kundenName, zeit, geraet: geraetHinweis(sitzung) } };
        }
        const r = await kundenModusSchreiben({
          ablage: dokumentAblage, dokumentId: sitzung.dokumentId, gabarit, sitzung, person,
          einsaetze: Array.isArray(einsaetze) ? einsaetze : [],
          bild, kundenName, angaben, ereignisId, zeit,
          warteschlange: ausstehendeSchreibungen, dokumenteKey: DOKUMENTE_KEY,
        });
        if (r && !r.refus) kundenModusVergessen();
        frisch();
        return r;
      },
      schliessen: () => { kundenModusVergessen(); frisch(); },
    },
  };

  return (
    <div data-anker="ma-dokument" data-dokument={dokument.id}>
      {/* L6 — §8 : « le défaut de réseau est visible avant le geste ». La
          lecture de l'appareil porte sa date ; les gestes qui attendent pour
          CE document sont nommés avec leur état et l'heure du geste. */}
      {quelle === "geraet" &&
        <p className="kmo-netz" role="status" data-anker="ma-dokument-ohne-netz">
          {tt("Kein Netz: Unterschriften werden auf diesem Gerät erfasst und übertragen, sobald Netz da ist. Bis dahin sind sie nicht bestätigt.")}
          {" · "}{tt("gelesen am")} {zeitText(unterwegs.gelesenAm) || tt("nicht bekannt")}
        </p>}
      {eigeneGesten.length > 0 &&
        <ul className="sm-liste" data-anker="ma-dokument-unterwegs">
          {eigeneGesten.map((g) => (
            <li key={g.ereignisId} data-anker="ma-dokument-unterwegs-geste" data-status={g.status}>
              <span className={`wchip ${g.status === GESTE_STATUS.AUSSTEHEND ? "amber" : "red"}`}>
                {tt(GESTE_STATUS_CHIP[g.status] || g.status)}</span>
              {` ${tt(GESTE_ART_LABEL[g.art] || g.art)}`}
              {g.zoneLabel || g.zone ? ` · ${tt(g.zoneLabel || g.zone)}` : ""}
              {` · ${tt("erfasst am")} ${zeitText(g.gesteAm) || tt("nicht bekannt")}`}
            </li>))}
        </ul>}
      <DokumentAnsicht einfach
        dokument={dokument} kette={kette} gabarit={gabarit}
        /* Un Mitarbeiter ne réécrit pas un document : ni champ, ni version, ni
           état. Ces trois-là ne sont pas « oubliés », ils sont refusés. */
        darfSchreiben={false} darfSenden={false} empfaenger={null} {...sakraFaeden({ dokument, kette, gabarit, data, person, nurLesen, onOeffnen, toast: sag })}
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
