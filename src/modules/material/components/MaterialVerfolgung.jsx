// ============================================================
//  MaterialVerfolgung — suivi QR professionnel (Lager ↔ Baustelle).
//  Sous-onglets (mobile-first) :
//    · Übersicht   — KPIs + Rückgaben offen (avec conversation au dernier
//                    détenteur en cas de non-retour) ;
//    · Vorschläge  — le radar propose, on accepte / refuse ;
//    · Journal     — historique de tous les mouvements (filtrable) ;
//    · Artikel     — grille QR, Ausgeben / Zurücknehmen, étiquettes.
//  Accès : Admin, Teamleiter, Chef, Einsatzplaner, Material-Manager.
// ============================================================
import "../../gemeinsam/reiterAlle1225.css"; import Papierkorb1224 from "./Papierkorb1224.jsx"; import { KORB_SATZ, papierkorbAn } from "../papierkorb1224.js"; import WartetAufNetz from "../../../components/WartetAufNetz.jsx"; import { stammFehlt } from "../../../lib/quellenGelesen1223.js"; import { nichtAllesGeladen, oderLuecke, leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { useCallback, useEffect, useMemo, useRef, useState } from "react"; import { useAutomatikDarf } from "../../../lib/automatikTor.js"; import ModulKopf from "../../gemeinsam/ModulKopf.jsx"; import VerlustMelden from "./VerlustMelden.jsx";   /* H-MAT-VERLUST (12.11) */ import ModulBereiche from "../../gemeinsam/ModulBereiche.jsx"; import { enteteVueAn, useModulBandMelden } from "../../gemeinsam/enteteModell.js";   /* n°1058-a · ui:entete_alle_1123 */ import { bereichVonSeg } from "../../gemeinsam/modulBereiche.js"; import { MATQR_BEREICHE, MATQR_REITER_LABEL } from "../matBereiche.js"; import { secIkone, zeichen } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import VerbundenKnopf from "../../smart/components/VerbundenKnopf.jsx"; import FilterSuche from "../../suche/FilterSuche.jsx";   // §17.20 : la barre de recherche de la maison (décision « a » de A, 09.11)
import { tt } from "../../../i18n.js"; import MaterialZwillingPanel from "../../zwillingRegler/verhalten/MaterialZwilling.jsx"; /* Z1 F5b (13.12) : Rückgaben am Baustellenende, clé zwilling:modul_verhalten_1213 (AUS : rien) */ import { uebergabeWort } from "../ausgabeArtWort.js"; import { keinFalscherNullAn } from "../../../lib/keinFalscherNull.js"; import NichtGelesenZustand from "../../../components/NichtGelesenZustand.jsx"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js";   // HOTFIX ausgabe-art (Inhaber 13.11.) : Persönlich / Abgelegt + Ort im Verlauf
import { frage } from "../../../lib/frage.js"; import Hinweis from "../../../components/Hinweis.jsx";   // MOBIL-B (30.11.2026) · P2-5 : le `title` au tap et au focus
// 04.09.2026, R7 — la matrice d'écriture, lue par l'écran (comme
// UnterkunftHaeuser.jsx depuis la ronde 13) : le démenti d'une décision de
// Rückgabe appartient au domaine `material`, pas à qui a le menu.
import { darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js"; import { baustellenQrAn } from "../baustellenQr.js"; import { QrDoppelte, QrCodeAendern, QrVerlauf } from "./MaterialQrCodes.jsx"; import { bsQrTokenAusText, BS_QR_AUS } from "../baustellenQrLogik.js";   // Meldung 11 : Ausgabe-QR je Baustelle
import { C } from "../../../styles.js";
import { clean } from "../../../lib/format.js";
import { berlinDatum, berlinZeit, berlinTag, heuteIso } from "../../../lib/dates.js"; import { abschlussRepository } from "../../abschluss/repository.js";
import { aktiveBaustellenNamen } from "../../../lib/woche.js";
import { getFile, prepFile, saveFile } from "../../../lib/files.js"; import { dateiFuerAnsicht } from "../../../lib/dateiGemerkt.js";   // 18.11 lenteur : pièce AFFICHÉE au montage (perf:datei_ansicht_merken, AUS = getFile tel quel)
import ContactActions from "../../../components/ContactActions.jsx";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { QrCode, druckeQrEtiketten } from "../../../components/QrCode.jsx";
// §6.4 — le retour par exception : la logique est pure et testée.
import { rueckgabeAusnahme, AUSNAHME_ARTEN, AUSNAHME_WORT } from "../bestandslage.js"; import { sammelTransferFehlt } from "../baustellenSicht.js";   // 11.11 · revue §17.16 : la lacune du transfert se nomme là où la maison garde ses planificateurs purs
import { matDeepLink } from "../../../lib/qr.js"; import { artikelNameOder, einheitZusatz } from "../materialName.js";   // §17.23 : le mot d'unité qui s'ajoute à un nombre, une seule autorité
import {
  offeneRueckgaben, verfolgungKennzahlen, artikelStand, matArtikelCode, matEinheitCode, matKategorieLabel,
  matKategorieIcon, materialVorschlaege, positionsTraeger, materialWochenBericht,
  qrEinheiten, etikettenAnzahl, geplanteAusgabe, MAT_LAGER, artikelLager, matLagerIcon,
  echtzeitUebersicht, echtzeitHistorie, MAT_STATUS, normName, geplanteNamenAuf, fehlgeschlageneKandidaten, uebergabeNochUnterwegs,
  // 05.09.2026 · S33 (KONF2, 2ᵉ passe) : la condition du chip « 🚪 Empfänger
  // entfernt » vivait en clair ici — elle est devenue une autorité du module,
  // pour qu'un banc mesure CE QUE L'ÉCRAN LIT et non une copie de la règle.
  empfaengerEntferntAuf, stornoStand,
  // n°314 : les boîtes qui PROMETTENT un retour lisent la même autorité que
  // la porte qui le plafonne — jamais la quantité de l'écriture d'origine.
  uebergabeUnterwegsMenge, mengeZahl,
  // 05.09.2026 · S42 (confirmation) — les boîtes qui PROMETTENT un retour AU
  // LAGER lisent la même autorité que les portes qui, depuis ce matin, ne le
  // font plus pour un transfert.
  transferQuelle,
  stornoReichweite, matCodeMehrdeutig, scanTreffer, ueberfaelligGrundLabel, matQrKennung, matDeepZiel, MAT_QR_ERSETZT, materialVerlauf,
} from "../logic.js";
import MaterialAktionSheet from "./MaterialAktionSheet.jsx";
import MaterialScan from "./MaterialScan.jsx";
import MaterialVorschlaege from "./MaterialVorschlaege.jsx";
import MaterialBaustellen from "./MaterialBaustellen.jsx"; import KopfWocheMaterial from "./KopfWocheMaterial.jsx"; import KopfWocheZeile from "../../kraftstoff/components/KopfWocheZeile.jsx"; import { kopfWocheVon, useWochenFilter } from "../../kraftstoff/kopfWoche1225.js"; import { periodenKey } from "../../kraftstoff/logic.js"; import { echtzeitOrdnen, echtzeitAnfang, ECHTZEIT_SCHRITT } from "../echtzeitOrdnung.js";
import { zustandWort } from "../baustelleArtikelweise.js"; import { einheitenAufBaustelle } from "../baustellenSicht.js";
import KpiKachel from "../../../components/KpiKachel.jsx"; import ZahlFeld from "../../../components/ZahlFeld.jsx";   // 11.11 · revue c-material : « 5,5 » d'un article au mètre devenait 55 dans un champ numérique natif (AUD-D09-301)
import { verfolgungKpiKacheln, mengeKachel, einheitenWort } from "../verfolgungKpis.js"; import { useBerlinJetzt } from "../hooks.js";
import { lesbar } from "../../../lib/farbeLesbar.js"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { MATERIAL_KEY } from "../repository.js";   // T28 (12.11) : la panne n'est pas « rien »
import { transferGrauAn, ttTransfer } from "../transferGrau.js";   // MT-08 (R33), sous clé AUS
import { folgeFuer, folgeTun } from "../../zwillingFolgen/folge.js"; import FolgenTor from "../../zwillingFolgen/FolgenTor.jsx";   // A4 25.12 : die Folge vor jeder Geste
import { wacheAussetzen } from "../fehlschlagWache.js";   // MT-03 · E2 : la veille des 14 j sous clé AUS
import { rueckgabeZeile, vorschlaegeWort, vorschlagZahlWort } from "../verfolgungWorte.js";   // MT-05 · P064-06 ; 22.11 : « 🤖 1 Vorschlag » au singulier

// Bloc 2 (mission 48) : « Dans le scan du matériel, le Verlauf ne doit jamais
// afficher uniquement le nom de la Baustelle. Chaque entrée doit avoir une
// date complète. » — date COMPLÈTE (avec année) + heure, fuseau Europe/Berlin.
const zeit = (iso) => berlinDatum(iso);
const zeitLang = (iso) => berlinZeit(iso);

// r3638 · K1-BAU-MATUX : die Kachel ist die gemeinsame KpiKachel (Untertitel, öffnet ihr Ziel).
const Kpi = KpiKachel;

function PruefFoto({ fileId, name, onLoaded, onOpen }) {
  // Aperçu INTÉGRÉ (DateiVorschau) — un lien direct vers une data:-URL est
  // bloqué par les navigateurs modernes (onglet vide) → jamais de target=_blank ici.
  // undefined = en chargement · null = introuvable/illisible → on DÉBLOQUE quand
  // même la décision (sinon la Rückgabe resterait coincée en Prüfung pour toujours).
  const [datei, setDatei] = useState(() => (fileId ? undefined : null));
  const [fehler, setFehler] = useState(false);
  useEffect(() => { let aktiv = true;
    if (!fileId) return undefined;
    dateiFuerAnsicht(fileId).then((f) => { if (aktiv) setDatei(f && f.data ? f : null); })
      .catch(() => { if (aktiv) setDatei(null); });
    return () => { aktiv = false; }; }, [fileId]);
  useEffect(() => { if (datei === null || fehler) onLoaded && onLoaded(); }, [datei, fehler, onLoaded]);
  // 05.09.2026, ronde PREMIUM — un contenu de forme CONNUE se charge en
  // squelette : le rectangle dit « une photo arrive ici », l'oeil sait déjà
  // où regarder. Le mot ne change pas, il reste sous la forme.
  if (datei === undefined) return <div className="hint mat-laedt">{tt("Foto wird geladen …")}</div>;
  if (datei === null || fehler) return <div className="warnrow">{zeichen("⚠")} <span>{tt("Foto nicht verfügbar — Entscheidung trotzdem möglich.")}</span></div>;
  return <button type="button" className="mat-foto-btn" title={tt("Foto groß öffnen")}
    onClick={() => onOpen && onOpen({ ...datei, name: datei.name || name })}>
    <img src={datei.data} alt={name || tt("Rückgabe-Foto")} className="mat-pruef-foto"
      onLoad={onLoaded} onError={() => setFehler(true)} /></button>;
}

const nurKW = (l, tag, key) => (key ? l.filter((x) => tag(x) && periodenKey(tag(x), "woche") === key) : l), LEER_KW = "In dieser Woche nichts. „Alle Wochen zeigen“ zeigt den Rest.";
export default function MaterialVerfolgung({ mat, weeks = [], mitarbeiter = [], wer, toast, openId: openIdRoh, openEinheit=null, onOpenConsumed,
  admin = false, darfStorno = false, onPlanMengeAendern, // 04.09 (13 h) : darfStorno = darfSchreiben("material", drole) — le storno n est plus reserve a admin
  // 04.09.2026, R7 — le rôle, pour les gestes NEUFS de cet écran (la révision
  // d'une décision de Rückgabe). Le défaut « material » garde le
  // comportement d'aujourd'hui pour les appelants qui ne le passent pas
  // encore : App.jsx ouvre déjà cet écran aux seuls MATERIAL_SCHREIBT.
  drole = "material", startTab = "uebersicht", eingebettet = false, week = null }) {   /* 03.11.2026 : eingebettet = im Reiter « QR-Verfolgung » des Moduls Material — dort trägt der Material-Kopf, hier keiner */
  const darfIchSchreiben = darfSchreiben("material", drole, schreibRechteAktuell());   /* 11-K1 : la surcharge Stammdaten, comme darfStorno */ const transferGrau = transferGrauAn(), transferAus = !darfIchSchreiben, transferZeigen = darfIchSchreiben || transferGrau;   /* MT-08 (R33) : sous la clé, « ⇄ Transferieren » se grise et dit pourquoi au lieu de disparaître ; AUS = l'écran d'aujourd'hui */ const bsDeep = bsQrTokenAusText(openIdRoh), openId = bsDeep ? null : openIdRoh; useEffect(() => { if (!bsDeep) return; queueMicrotask(() => { toast && toast(tt(baustellenQrAn() ? "Baustellen-QR-Code — die Ausgabe je Baustelle bucht der Mitarbeiter unter „Mein Material“" : BS_QR_AUS), "warn"); onOpenConsumed && onOpenConsumed(); }); }, [bsDeep]); // eslint-disable-line react-hooks/exhaustive-deps -- Meldung 11 : un QR de Baustelle n'est pas un article
  const inventar = useMemo(() => mat.inventar || [], [mat.inventar]); const lfMat = useLeseFehler(MATERIAL_KEY), mqFehler = !!mat.fehler || (!!lfMat && !inventar.length), mqLeer = keinFalscherNullAn() && (mat.gelesen === false || mqFehler);   // N4 (13.12, fix:kein_falscher_null_1213) : inventaire non lu ou en cours = aucun chiffre, l'écran le dit
  const bewegungen = useMemo(() => mat.bewegungen || [], [mat.bewegungen]);
  const rueckgaben = useMemo(() => mat.rueckgaben || [], [mat.rueckgaben]);
  // ============================================================
  //  05.09.2026 · S42, PASSAGE DE CONFIRMATION — LA FEUILLE PROMETTAIT LE
  //  COMPTOIR, LA PORTE ÉCRIVAIT LE CHANTIER.
  //
  //  Ce matin, S42 a appris aux portes qu'un TRANSFERT part d'une Baustelle et
  //  non du comptoir : le reliquat d'une réception partielle, le refus, et le
  //  Fehlschlag « nicht angekommen » ne « reviennent » plus au Lager — ils
  //  retournent EN LITIGE sur la Baustelle SOURCE, au nom de celui qui les y
  //  portait, en « Ausgabe in Prüfung ». LES ÉCRANS N'ONT PAS SUIVI : quatre
  //  phrases de cet écran-ci promettaient encore, mot pour mot, « das Material
  //  kehrt ins Lager zurück » — le titre du bouton ⚠ du Fehlschlag, la
  //  feuille de confirmation qu'il ouvre, le toast qui suit le clic, et les
  //  deux feuilles de ✎ Doch abgelehnt / ✎ Teilannahme. Un magasinier qui lit
  //  cette feuille attend la marchandise au comptoir : elle n'y arrivera
  //  jamais, et rien à l'écran ne lui dit où elle est.
  //
  //  Pour une sortie DU LAGER, ces phrases restent VRAIES (Bloc 21) et ne
  //  bougent pas d'une lettre : `transferQuelle` rend "" et l'ancienne phrase
  //  sort telle quelle. Elle ne rend un nom que pour un transfert.
  //
  //  AUCUNE PHRASE NEUVE : la vérité se compose de clefs DÉJÀ traduites dans
  //  les six langues (« Transfer », « Ausgabe in Prüfung », « Quelle ») — le
  //  garde `src/__tests__/i18n.coverage.test.js` exige les cinq traductions de
  //  toute clef `tt()` neuve, et `src/i18n.auto.js` n'est pas à moi.
  // ============================================================
  const wohinStrittig = (b) => {
    const von = transferQuelle(b, bewegungen);
    if (!von) return "";
    return `⚠ ${tt("Transfer")}: ${von} → ${clean(b && b.baustelle) || "—"}`
      + `\n${tt("Ausgabe in Prüfung")} · ${tt("Quelle")}: ${von}`;
  };
  const wf = useWochenFilter(kopfWocheVon(week)), wfKey = wf.an ? wf.kopf.key : "";   /* 25.12 (Chef) : die Woche oben, eingebettet in Material ; Salden bleiben ganz */
  const alleP = useMemo(() => rueckgaben.filter((r) => r.status === "pruefung").sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))), [rueckgaben]), offenePruefungen = nurKW(alleP, (r) => r.createdAt, wfKey);
  // ============================================================
  //  04.09.2026, constructeur R7 — L'ONGLET NE MONTRAIT QUE CE QUI ATTEND
  //  (ronde-6-offen n°7 : « l onglet Prufung ne liste que `pruefung` […]
  //  un refus errone laisse un homme debiteur »).
  //
  //  Une décision prise quittait l'écran pour toujours : ni relecture, ni
  //  retour. Les vingt dernières restent donc VISIBLES, avec le nom de qui
  //  a décidé et son motif — c'est là, et seulement là, qu'on peut se
  //  démentir. La liste est bornée : cet onglet sert à décider, pas à
  //  archiver (le Journal, lui, garde tout).
  // ============================================================
  const entschiedeneRueckgaben = useMemo(() => nurKW(rueckgaben, (r) => r.pruefTs || r.createdAt, wfKey)
    .filter((r) => r.status === "akzeptiert" || r.status === "abgelehnt")
    .sort((a, b) => String(b.pruefTs || b.createdAt).localeCompare(String(a.pruefTs || a.createdAt)))
    .slice(0, 20), [rueckgaben, wfKey]);
  const baustellen = useMemo(() => aktiveBaustellenNamen(weeks), [weeks]);
  // Bloc 18 : l'aperçu Echtzeit — recalculé à chaque invalidation (QR + plan).
  // n°257 : les Rückgaben en Prüfung font partie du statut réel d'une position
  // — sans elles, `materialPlanStatus` ne peut pas le dire.
  const echtzeit = useMemo(() => echtzeitUebersicht({ inventar, bewegungen, weeks, rueckgaben }),
    [inventar, bewegungen, weeks, rueckgaben]);
  const [echtzeitStatus, setEchtzeitStatus] = useState(""), [echtzeitBis, setEchtzeitBis] = useState(echtzeitAnfang);   // A4 23.12 : le réel d'abord, puis « Weitere zeigen »
  const echtzeitZeilen = useMemo(() => nurKW((echtzeitStatus === "storniert" || echtzeitStatus === "fehlgeschlagen") ? echtzeitHistorie({ inventar, bewegungen }) : echtzeitOrdnen(echtzeit, heuteIso()), (r) => r.datum, wfKey)
    .filter((r) => !echtzeitStatus || r.status === echtzeitStatus), [echtzeit, echtzeitStatus, inventar, bewegungen, wfKey]);
  // Bloc 22 : « le matériel retourne AUTOMATIQUEMENT au Lager » — une
  // Übergabe jamais répondue depuis 14 jours est verbuchée fehlgeschlagen
  // (retour documenté, l'Ausgabe reste visible). Une seule fois par id.
  const fehlschlagGebucht = useRef(new Set()); const qrRufe = useRef(new Map()); const automatik = useAutomatikDarf(); // 23.12.2026 : app_config pas lue = la clé de la veille ne retient plus, la veille attend · 27.10.2026 · audit n°7 — les envois en vol du réglage QR (`qrKategorieRuf`)
  useEffect(() => {
    // MT-03 · E2 : la veille écrit au nom du « System ». Sous sa clé (fehlschlagWache.js, AUS),
    // seul un rôle qui a le droit d'écrire le Material la déclenche (un Teamleiter en lecture seule n'écrit
    // plus le Fehlschlag). AUS = l'écran d'aujourd'hui ; retirer un droit ne se fait pas sans interrupteur.
    if (!automatik) return; if (wacheAussetzen(darfIchSchreiben)) return;
    for (const b of fehlgeschlageneKandidaten(bewegungen, new Date(), 14)) {
      if (fehlschlagGebucht.current.has(b.id)) continue;
      fehlschlagGebucht.current.add(b.id);
      // BUGS-947 · S172-7 — LE JOURNAL NE PROMET PLUS LE LADENTISCH.
      // Le motif ecrit « automatisch zurück ins Lager ». Depuis S42, la porte
      // laisse la marchandise d'un TRANSFERT echoue sur sa Baustelle SOURCE,
      // elle ne la ramene PAS au comptoir : la phrase du journal etait donc
      // fausse pour tous les transferts. Un mot neutre dit ce qui est
      // vraiment constate, et la porte dit elle-meme ou va la marchandise.
      mat.fehlschlagVerbuchen(b.id, "System (automatisch)",
        b.vonBaustelle || b.quelle === "transfer"
          ? "Übergabe seit 14 Tagen nicht bestätigt — automatisch als fehlgeschlagen verbucht"
          : "Übergabe seit 14 Tagen nicht bestätigt — automatisch zurück ins Lager")
        // Doctrine B : un refus ne s'avale pas. L'id était marqué AVANT l'appel
        // et le `catch` vide effaçait la preuve : mois clos, collision
        // d'écriture ou session expirée, et la décision que la maison présente
        // comme automatique n'avait jamais lieu — en silence, plus jamais
        // représentée tant que l'écran restait monté. L'id ressort du registre
        // pour que la veille le reprenne, et le motif de la porte se voit.
        .catch((err) => {
          fehlschlagGebucht.current.delete(b.id);
          // Le nom de l'écriture et son échec sont deux clefs déjà traduites
          // dans les cinq langues ; le motif de la porte suit en clair.
          toast && toast(`${tt("Fehlschlag-Rückbuchung")} ${tt("fehlgeschlagen")}: ${err.message}`, "err");
        });
    }
  }, [bewegungen, automatik]); // eslint-disable-line react-hooks/exhaustive-deps

  // Bloc 20 : qui est PLANIFIÉ sur une Baustelle — le destinataire normal
  // du transfert ; un autre nom exige un Grund.
  // 05.09.2026 · S33 (KONF2) : la lecture était écrite en clair ICI et ne
  // regardait que le TEXTE de la cellule. Elle est passée à `logic.js`
  // (`geplanteNamenAuf`, motif complet au-dessus de la fonction) : la cellule
  // porte un `maId`, et c'est lui qui nomme l'homme — sinon un planifié
  // retombe dans « Andere », et l'Ausgabe part sans `empfaengerId`.
  const geplanteAuf = (bs) => geplanteNamenAuf(weeks, bs, mitarbeiter);

  // ============================================================
  //  14.08 · DÉFAUT n°143 — LE TRANSFERT ÉTAIT ENFERMÉ DANS UN RAPPORT.
  //
  //  Relevé par Proprietaire : « c'est une faute, pourquoi c'est à Bericht ? »
  //  Le seul geste qui déplace physiquement du matériel d'un chantier à
  //  l'autre vivait sous « BERICHT JE BAUSTELLE (für Teamleitung &
  //  Geschäftsführung) » — un écran de LECTURE pour la direction — sous un
  //  « ⇄ » de deux pixels, sans libellé, collé à une puce de comptage.
  //
  //  La preuve que c'était une faute : Proprietaire lui-même, qui a conçu l'app,
  //  cherchait l'Umbuchung dans « Bedarf aus der Historie ». Quand le
  //  propriétaire ne trouve pas sa propre fonction, elle est au mauvais endroit.
  //
  //  Le formulaire est donc EXTRAIT ici et rendu AUX DEUX endroits : dans le
  //  rapport (on ne casse pas l'habitude de qui l'y trouvait) et surtout dans
  //  la liste opérationnelle « Material draußen », à côté de « ↩ Zurücknehmen »
  //  et « ✕ Ausgabe stornieren ». C'est là qu'on cherche : après « le faire
  //  revenir » et « annuler la sortie », la troisième option d'un matériel
  //  dehors est « l'envoyer ailleurs ».
  // ============================================================
  const transferFormular = (baustelle, artikelId = null) => {
    if (!transfer || transfer.von !== baustelle) return null;
    if (artikelId != null && transfer.artikelId !== artikelId) return null;
    // Bloc 20 : les planifiés de la Ziel-Baustelle d'abord — un autre
    // destinataire exige un Grund.
    const geplant = geplanteAuf(transfer.nach);
    const istGeplant = geplant.some((n) => normName(n) === normName(transfer.empfaenger));
    const senden = async (fo = null) => {
          if (transferBusy) return;
          setTransferBusy(true);
          try {
            let fotoId = null;
            if (transfer.foto) { fotoId = "mattr-" + Date.now(); await saveFile(fotoId, transfer.foto); }
            const ma = mitarbeiter.find((m) => normName(m.name) === normName(transfer.empfaenger));
            await mat.transferBuchen({ artikelId: transfer.artikelId, vonBaustelle: transfer.von,
              nachBaustelle: transfer.nach, menge: transfer.menge, wer, grund: transfer.grund,
              empfaenger: transfer.empfaenger, empfaengerId: (ma && ma.id) || null,
              zustand: transfer.zustand, fotoId, fotoName: transfer.foto ? transfer.foto.name : null,
              empfaengerGeplant: istGeplant, abweichungGrund: transfer.abwGrund,
              gueltigeBaustellen: baustellen });
            folgeTun(fo); setTransfer(null);
            toast && toast(tt("Transferiert ✓ — Empfänger, Zustand, Grund und Beleg stehen im Journal."));
          } catch (err) { toast && toast(tt(err.message), "err"); }
          finally { setTransferBusy(false); }
        };
    return (
      <div className="kf-lt-akt no-print" style={{ marginTop: 6, gap: 6, flexWrap: "wrap" }}>
        <span className="fns b">⇄ {transfer.artikel} · {transfer.von} →</span>
        {/* ============================================================
            04.09.2026, audit des champs (B, territoire 3, l.170-193) — LA BARRE
            DE TRANSFERT. Six champs sans étiquette, six largeurs en px
            réinventées (160/80/180/130/180/200) : le placeholder servait de nom
            et disparaissait à la frappe. Chaque champ porte maintenant son
            `<label class="lbl">` et une largeur NOMMÉE de la maison (R8).
            Le `<select>` d'état prend `w-kurz` (20ch) plutôt que le `w-text`
            de l'audit des champs : un select natif ne fait pas d'ellipse, et
            20ch tient « gata de utilizare » (ro, 17) — c'est la réponse au
            point 3 de l'audit des cadres, sans largeur en px.
            ============================================================ */}
        <label className="lbl">{tt("Ziel-Baustelle")}
          <input className="inp w-kurz" list="mat-transfer-ziele"
            placeholder={tt("Ziel-Baustelle")} value={transfer.nach}
            onChange={(e) => setTransfer({ ...transfer, nach: e.target.value, empfaenger: "" })} /></label>
        <datalist id="mat-transfer-ziele">{baustellen.map((b) => <option key={b} value={b} />)}</datalist>
        <label className="lbl">{tt("Menge")}
          <ZahlFeld className="inp w-menge" min="1" max={transfer.max}
            value={transfer.menge} onChange={(e) => setTransfer({ ...transfer, menge: e.target.value })} /></label>
        <label className="lbl">{tt("Empfänger")}
        <JosanWahl className="inp w-kurz" value={transfer.empfaenger}
          onChange={(e) => setTransfer({ ...transfer, empfaenger: e.target.value })}>
          <option value="">{tt("— Empfänger (Pflicht) —")}</option>
          {geplant.length > 0 && <><option value="__gruppe_geplant" disabled>{tt("Auf der Ziel-Baustelle eingeplant")}</option>
            {geplant.map((n) => <option key={n} value={n}>✓ {n}</option>)}</>}
          <option value="__gruppe_andere" disabled>{tt("Andere (Grund Pflicht)")}</option>
            {mitarbeiter.filter((m) => !geplant.some((n) => normName(n) === normName(m.name)))
              .map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
        </JosanWahl></label>
        <label className="lbl">{tt("Zustand")}
        <JosanWahl className="inp w-kurz" value={transfer.zustand}
          onChange={(e) => setTransfer({ ...transfer, zustand: e.target.value })}>
          <option value="einsatzbereit">{tt("einsatzbereit")}</option>
          <option value="defekt">{tt("defekt")}</option>
        </JosanWahl></label>
        <label className="lbl">{tt("Grund (Pflicht)")}
          <input className="inp w-text" placeholder={tt("Grund (Pflicht)")}
            value={transfer.grund} onChange={(e) => setTransfer({ ...transfer, grund: e.target.value })} /></label>
        {transfer.empfaenger && !istGeplant &&
          <label className="lbl">{tt("Warum NICHT ein Eingeplanter? (Pflicht)")}
            <input className="inp w-text"
              placeholder={tt("Warum NICHT ein Eingeplanter? (Pflicht)")}
              value={transfer.abwGrund} onChange={(e) => setTransfer({ ...transfer, abwGrund: e.target.value })} /></label>}
        <input type="file" accept="image/*,application/pdf" className="inp w-kurz"
          onChange={async (e) => { const f = e.target.files && e.target.files[0]; e.target.value = "";
            if (!f) return;
            try { setTransfer((t) => ({ ...t, foto: null, _laedt: true }));
              const pf = await prepFile(f, 1600); setTransfer((t) => ({ ...t, foto: pf, _laedt: false })); }
            // BUGS-947 · S172-8 — `_laedt` ne restait plus arme apres un echec :
            // le bouton serait reste ferme pour toujours sans un mot.
            catch (err) { setTransfer((t) => (t ? { ...t, _laedt: false } : t));
              toast && toast(err.message, "err"); } }} />
        {/* BUGS-947 · S172-8 — UN SEUL TRANSFERT PAR CLIC, ET JAMAIS SANS SA
            PIECE. Le bouton n'avait aucun drapeau d'occupation : un double
            clic appelait `transferBuchen` DEUX fois et transferait la
            marchandise deux fois. Et il n'etait pas ferme pendant que la
            photo se preparait (`_laedt`), donc on pouvait envoyer le
            transfert SANS son beleg. */}
        {transfer.nach && transfer.empfaenger ? <FolgenTor geste="haus" folge={folgeFuer("mat_transfer", { artikelId: transfer.artikelId, baustelle: transfer.von, nach: transfer.nach, menge: transfer.menge, person: transfer.empfaenger }, "Transferieren")} onTun={(fo) => (transferBusy || transfer._laedt || !clean(transfer.grund) || (!istGeplant && !clean(transfer.abwGrund)) ? false : (senden(fo), true))} /> : null}
        <button className="btn-prim" disabled={!!transferBusy || !!transfer._laedt}
          onClick={() => senden()}>{tt("Transferieren")}</button>
        <button className="btn-ghost sm" onClick={() => setTransfer(null)}>{tt("Abbrechen")}</button>
      </div>);
  };

  const jetzt = useBerlinJetzt();   /* 11.11 · revue : l'heure est une dépendance (hooks.js, S174-7) — sans elle « überfällig » gèle dans une session ouverte toute la journée */ const offen = useMemo(() => offeneRueckgaben(inventar, bewegungen, weeks, jetzt, rueckgaben), [inventar, bewegungen, weeks, rueckgaben, jetzt]);
  const artikelWelt = useCallback(() => ({ materialVerlauf: materialVerlauf(weeks, { inventar, bewegungen, rueckgaben }) }), [weeks, inventar, bewegungen, rueckgaben]);   // « Verbunden » d'un article : calculé à l'ouverture
  const kz = useMemo(() => verfolgungKennzahlen(inventar, bewegungen, weeks, jetzt, rueckgaben), [inventar, bewegungen, weeks, rueckgaben, jetzt]);
  const vorschlaege = useMemo(() => materialVorschlaege(inventar, bewegungen, weeks, { entscheidungen: mat.vorschlagEntscheidungen, rueckgaben }),
    [inventar, bewegungen, weeks, mat.vorschlagEntscheidungen, rueckgaben]);

  // 04.09.2026, R7 — l'onglet d'ouverture est un PARAMÈTRE, comme l'est déjà
  // le deep-link `openId` (il force « artikel », l.255). L'appelant qui sait
  // où il envoie l'utilisateur le dit ; le défaut ne change pas.
  const [tab, setTab] = useState(startTab);
  // r3638 · K1-BAU-MATUX — der Sprung einer Kachel : zur Liste der offenen
  // Positionen, oder Filter der Liste je Baustelle (MaterialBaustellen setzt ihn).
  const offenRef = useRef(null);
  const [bstSprung, setBstSprung] = useState(null);
  const kpiSprung = (z) => {
    if (!z) return;
    setTab("uebersicht");
    if (z.status) { setBstSprung((alt) => ({ status: z.status, n: ((alt && alt.n) || 0) + 1 })); return; }
    const el = offenRef.current;
    if (el) { try { el.scrollIntoView({ behavior: "smooth", block: "start" }); el.focus({ preventScroll: true }); } catch { /* alter Browser */ } }
  };
  const [aktiv, setAktiv] = useState(null);
  const [aktivEinheit, setAktivEinheit] = useState(null);
  const [vorschlagAktion, setVorschlagAktion] = useState(null);
  // Cahier §8 (Bloc 4.1) : transfert Baustelle → Baustelle, deux noms + motif.
  const [transfer, setTransfer] = useState(null);
  // BUGS-947 · S172-8 — le drapeau d'occupation du bouton « Transferieren » :
  // un clic, un transfert. Il vit ici, avec l'etat du formulaire.
  const [transferBusy, setTransferBusy] = useState(false);
  const [scan, setScan] = useState(false);
  const [suche, setSuche] = useState("");
  const [lager, setLager] = useState("baustelle"); // 2 Lager : baustelle | buero
  const [druckArt, setDruckArt] = useState("alle");
  const [druckWert, setDruckWert] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [gepruefteUploads, setGepruefteUploads] = useState(() => new Set());
  // 09.08 : le refus d'une Rückgabe se motive DANS l'écran, et le motif est
  // obligatoire. Avant, c'était un window.prompt « (optional) » : fenêtre
  // système illisible sur un téléphone, annulable d'un geste, et facultative.
  // Le salarié voyait son retour refusé sans savoir pourquoi — et il gardait
  // le matériel sur les bras. Trois modules, trois politiques : le Kraftstoff
  // exige le motif, la Lohnbuchhaltung l'exige, le Material le suggérait.
  const [ablOffen, setAblOffen] = useState(null);   // id de la Rückgabe
  const [ablGrund, setAblGrund] = useState("");
  const [vorschau, setVorschau] = useState(null); // { name, type, data } → DateiVorschau

  useEffect(() => {
    if (!openId || !inventar.length) return;
    const ziel = matDeepZiel(openId, inventar), a = ziel.artikel;   // K4-QR-NEU : un QR renouvelé rend l'ancien caduc
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      if (a) { setAktivEinheit(openEinheit); setAktiv(a); setTab("artikel"); }
      else toast && toast(tt(ziel.ersetzt ? MAT_QR_ERSETZT : "Artikel nicht gefunden (QR veraltet?)"), "warn");
      onOpenConsumed && onOpenConsumed();
    });
    return () => { cancelled = true; };
  }, [openId, openEinheit, inventar, toast, onOpenConsumed]);

  const artById = useMemo(() => new Map(inventar.map((a) => [a.id, a])), [inventar]);
  const maByName = (name) => (mitarbeiter || []).find((m) => clean(m.name).toLowerCase() === clean(name).toLowerCase()) || null;

  const q = clean(suche).toLowerCase();
  // n°300 — TROISIÈME SURFACE DE LA MÊME FAMILLE, ET C'EST CELLE QUI IMPRIME.
  // Le champ dit « Artikel / Code suchen … » ; le code que cet écran-ci vient
  // de poser sous le QR est « M-XXXXXX-002 », et il n'y répondait pas. Même
  // autorité de lecture que le scan, jamais une deuxième règle de chaîne.
  // La carte, elle, garde le code d'ARTICLE : elle produit les étiquettes
  // Nr. 1–N, la nommer d'après une seule unité la ferait mentir.
  const gescannt = useMemo(() => scanTreffer(suche, inventar), [suche, inventar]);
  const liste = useMemo(() => inventar
    .filter((a) => artikelLager(a) === lager)
    .map((a) => ({ a, st: artikelStand(a, bewegungen), code: matArtikelCode(a) }))
    .filter(({ a, code }) => !q || gescannt.ids.has(a.id)
      || `${a.name} ${code} ${matKategorieLabel(a.kategorie)}`.toLowerCase().includes(q))
    .sort((x, y) => (y.st.draussen - x.st.draussen) || String(x.a.name).localeCompare(String(y.a.name))),
    [inventar, bewegungen, q, lager, gescannt]);

  // 04.09.2026, constructeur B — LE FILTRE DES AUSGABEN PLANIFIÉES.
  // Le Lager prépare le matériel d'un chantier qui commence lundi
  // (`geplantFuer`). Sans filtre, ces pièces se noient dans les trois cents
  // lignes du journal et personne ne sait ce qui est PRÊT mais pas parti.
  const [nurGeplant, setNurGeplant] = useState(false);
  const journal = useMemo(() => {
    const alle = nurKW([...bewegungen], (b) => b.ts, wfKey).sort((a, b) => String(b.ts).localeCompare(String(a.ts)));
    return (nurGeplant ? alle.filter((b) => !!b.geplantFuer) : alle).slice(0, 300);
  }, [bewegungen, nurGeplant, wfKey]);
  const geplanteAnzahl = useMemo(() => bewegungen.filter((b) => !!b.geplantFuer).length, [bewegungen]);
  const berichtAlle = useMemo(() => materialWochenBericht(inventar, bewegungen), [inventar, bewegungen]), imBericht = wfKey ? new Set(nurKW(bewegungen, (b) => b.ts, wfKey).map((b) => clean(b.baustelle) || "—")) : null, bericht = imBericht ? berichtAlle.filter((g) => imBericht.has(g.baustelle)) : berichtAlle;   // andere Woche : die Baustellen mit Bewegung in dieser Woche, ihre Zahlen bleiben die ganzen

  const kategorien = useMemo(() => [...new Set(inventar.map((a) => a.kategorie).filter(Boolean))].sort(), [inventar]);
  const gruppen = useMemo(() => [...new Set(inventar.map((a) => clean(a.gruppe)).filter(Boolean))].sort(), [inventar]);
  // n°289 — LA SÉLECTION ET CE QU'ELLE PRODUIT SE CALCULENT UNE SEULE FOIS.
  // Le bouton et l'impression lisaient deux choses différentes : le bouton
  // comptait les ARTICLES, l'impression fabriquait des ÉTIQUETTES. Les deux
  // interrogent désormais la même règle du module (`etikettenAnzahl`), donc
  // un bouton ne peut plus promettre une planche que la porte n'ouvrira pas.
  const druckAuswahl = useMemo(() => {
    // Impression groupée scopée au Lager actif (Baustellen / Büro-Inventar).
    let sel = inventar.filter((a) => artikelLager(a) === lager);
    if (druckArt === "kategorie") sel = sel.filter((a) => a.kategorie === druckWert);
    if (druckArt === "gruppe") sel = sel.filter((a) => clean(a.gruppe) === clean(druckWert));
    return sel;
  }, [inventar, lager, druckArt, druckWert]);
  const druckEtiketten = useMemo(() => etikettenAnzahl(druckAuswahl, mat.qrEinzelKategorien), [druckAuswahl, mat.qrEinzelKategorien]);
  const druckGesperrt = !inventar.length || (druckArt !== "alle" && !druckWert);
  const etikettenListe = (auswahl) => auswahl.flatMap((a) => qrEinheiten(a, mat.qrEinzelKategorien).map((nr) => ({
    value: matDeepLink(a.id, undefined, nr, matQrKennung(a)), name: a.name + (nr ? ` ${nr}` : ""),
    code: matEinheitCode(a, nr),
    sub: `${a.gruppe || matKategorieLabel(a.kategorie)} · ${matKategorieLabel(a.kategorie)}`, badge: matKategorieIcon(a.kategorie),
  })));
  const etikettenDrucken = (einzeln = null) => {
    const auswahl = einzeln ? [einzeln] : druckAuswahl;
    if (!auswahl.length) return toast && toast(tt("Keine Artikel für diese Auswahl"), "warn");
    const labels = etikettenListe(auswahl);
    // Le titre de la planche imprimée portait la CLÉ de catégorie (« atws »),
    // pas son libellé — mesuré à l'écran le 20.08 sur la même fenêtre vide.
    const wertLabel = druckArt === "kategorie" ? tt(matKategorieLabel(druckWert)) : druckWert;
    // La porte rend son motif ; l'écran le montre au lieu de se taire.
    const fehler = druckeQrEtiketten(labels,
      { titel: `Material-Etiketten · ${einzeln ? einzeln.name : (wertLabel || tt("Alle"))}` });
    if (fehler) toast && toast(tt(fehler), "warn");
  };

  // Storno d'une Ausgabe déjà faite (Wortlaut 23.07 : chantier storniert ou
  // matériel jamais abgeholt) : Rückbuchung immédiate de la menge encore
  // dehors (moins ce qui est déjà in Prüfung), motif obligatoire → Journal.
  const ausgabeStornieren = async (o) => {
    // n°261 — LA PORTÉE SE DIT AVANT LE GESTE, PAS APRÈS.
    // Cette ligne AGRÈGE : le geste ferme TOUTES les Ausgaben encore dehors de
    // la position, et la ligne ne nomme que le DERNIER porteur. Mesuré en
    // production : « FINALTEST Funkgerät · 3 · T12-B » a storné DEUX remises,
    // dont les 2 pièces de Mitarbeiter 71 — nom que la boîte ne montrait
    // nulle part. La cible est désormais calculée AVANT (`stornoReichweite`,
    // règle du module) et ÉCRITE dans la boîte, remise par remise.
    const reich = stornoReichweite(bewegungen, o);
    const offenJetzt = reich.menge;
    if (!(offenJetzt > 0)) return toast && toast(tt("Alles bereits in Prüfung — zuerst dort entscheiden."), "warn");
    // Le refus « rien à storner » vient AVANT la question : on ne fait pas
    // taper un motif pour un geste qui ne se produira pas.
    if (!reich.ausgaben.length) return toast && toast(tt("Keine offene Ausgabe zu dieser Position."), "warn");
    const einheit = (artById.get(o.artikelId) || {}).einheit || tt("Stück");
    // Deux fenêtres système pour un seul geste — le motif PUIS la confirmation.
    // Une seule boîte : le motif y est obligatoire (le bouton reste fermé tant
    // qu'il manque), et ce qu'on va faire est écrit au-dessus.
    const fo = folgeFuer("mat_storno", { artikelId: o.artikelId, menge: offenJetzt, baustelle: o.baustelle }, "Stornieren");
    const a = await frage({ folgen: fo,
      titel: tt("Ganze Position stornieren?"),
      text: `${o.name} · ${offenJetzt} ${einheit} · ${o.baustelle}`,
      details: "⚠ " + tt("Betrifft die GANZE Position — nicht nur eine Übergabe")
        + `\n${reich.ausgaben.length}× ${tt("Ausgabe")}:\n`
        + reich.ausgaben.map((b) => `• ${zeitLang(b.ts)} · ${b.menge || 0} · ${b.empfaenger || "—"}`).join("\n")
        + "\n→ " + tt("zurück ins Lager (sofort, ohne Prüfung)"),
      // 04.09.2026 (règle 1) — audit A2-33 : la portée était écrite, mais rien
      // n'exigeait un geste VOLONTAIRE pour un Storno qui ferme plusieurs
      // remises d'un coup. `wort` le demande. Pas de mot d'irréversible : le
      // Storno se relève (« ↺ Storno aufheben », ronde 7).
      gefahr: true,
      wort: tt("STORNIEREN"),
      eingabe: { label: "Grund (Pflicht — z. B. Baustelle storniert, nicht abgeholt)", pflicht: true },
      okLabel: tt("Stornieren"),
    });
    if (!a.ok) return;
    const grund = a.text;
    // n°147 : APPELER L'ACTION MÉTIER. Ce bouton écrivait à la main une
    // `rueckgabe` générique : le stock revenait, mais l'Ausgabe d'origine
    // n'était JAMAIS marquée `storniert`, rien ne reliait le retour à ce
    // qu'il annulait (`quelle: "storno"`, `stornoVon`), l'audit
    // `ausgabe_storniert` et son Ereignis ne partaient pas, et le geste
    // n'était plus idempotent. `ausgabeStornieren` fait les cinq.
    // Une ligne de cette liste AGRÈGE (clé artikel|baustelle) : il faut donc
    // choisir QUELLE Ausgabe on storne — et ce choix se paie.
    // Première version : la PLUS ANCIENNE d'abord. Faux, et mesuré comme tel
    // en production : `!b.storniert && !b.fehlgeschlagen` ne veut PAS dire
    // « encore dehors ». Les retours sont des écritures compensatoires
    // séparées — toute Ausgabe jamais faite satisfait ce filtre. Le geste a
    // donc marqué un transfert du TEST 42 (09:04, 4 pièces) en lui collant le
    // motif tapé pour un tout autre matériel sorti à 10:38.
    // Les PLUS RÉCENTES d'abord : ce sont elles qui ont réellement déposé ce
    // qui est dehors maintenant. Le repository plafonne chaque appel à
    // `draussen` et refuse quand il ne reste rien — donc on s'arrête sur les
    // écritures du jour et on ne remonte jamais dans l'histoire.
    // La cible est relue MAINTENANT : ce qui a été annoncé l'a été à la
    // lecture, ce qui s'exécute part de l'état du magasin à la seconde du oui.
    const ziele = stornoReichweite(bewegungen, o).kandidaten;
    let rest = offenJetzt;
    try {
      for (const b of ziele) {
        if (rest <= 0) break;
        // BUGS-947 · S176-8 — la porte juge le droit elle aussi, desormais ;
        // l'ecran lui donne le role, comme pour les quatre gestes de l'ARGENT.
        const r = await mat.ausgabeStornieren(b.id, wer, grund, { rolle: drole });
        rest -= Number((r && r.rueck && r.rueck.menge) || 0);
      }
      // BUGS-947 · S173-1 et S173-2 — LE TOAST NE PROMET QUE CE QUI A EU LIEU.
      // Le succes s'affichait quoi qu'il reste apres la boucle. Deux chemins y
      // menaient : une liste de cibles vide ou trop courte, et un etat du
      // magasin qui a change entre la boite et le oui (la cible est relue
      // MAINTENANT, c'est voulu). Le magasinier lisait « tout est rentre » et
      // une partie etait encore dehors. On dit lequel des deux cas.
      // Les deux libelles sont DEJA traduits dans les cinq langues
      // (« Nur teilweise … » vit a l'ecran du Mitarbeiter, « erneut prüfen »
      // dans le registre) : on les reutilise plutot que d'ajouter une cle
      // neuve a `i18n.js`, qui n'appartient pas a ce lot.
      if (!ziele.length || rest > 0)
        toast && toast("◐ " + tt("Nur teilweise …") + " · " + tt("erneut prüfen"), "warn");
      else { toast && toast("✓ " + tt("Ausgabe storniert — Material zurück im Lager")); folgeTun(fo); }
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const journalLoeschen = async (b) => {
    const fo = folgeFuer("mat_buchung_weg", { artikelId: b.artikelId, bewegungId: b.id }, "Löschen");
    const a = await frage({ folgen: fo,
      titel: tt("Diese Verlaufszeile wirklich löschen?"),
      text: `${artikelNameOder(artById.get(b.artikelId), b.artikelId)} · ${b.menge}${einheitZusatz(artById.get(b.artikelId))} · ${b.baustelle || "—"}`,
      // 04.09.2026 (règle 1) — audit A2-31 : le motif était obligatoire, mais
      // AUCUNE phrase ne disait ce qu'on perd. Une ligne du Journal est la
      // preuve d'un mouvement de stock : elle ne revient pas.
      details: tt("Die Bewegung verschwindet aus dem Verlauf; der Bestand bleibt, wie er jetzt ist.")
        + " " + tt("Dieser Schritt ist unwiderruflich."),
      gefahr: true, okLabel: tt("Ja, Verlaufszeile löschen"),
      eingabe: { label: "Grund der Löschung (wird mit Ihrem Namen protokolliert)", pflicht: true },
    });
    if (!a.ok) return;
    // BUGS-947 · S173-3 — UN REFUS SE VOIT. L'attente n'avait aucun `catch` :
    // une suppression refusee (droit, mois clos, collision) ne produisait
    // qu'une promesse rejetee dans la console, et l'ecran se taisait — le
    // magasinier croyait la ligne partie.
    try {
      await mat.bewegungLoeschen(b.id, wer, a.text);
      toast && toast(tt("Verlaufszeile gelöscht und protokolliert")); folgeTun(fo);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const journalLeeren = async () => {
    // Remise à zéro d'un tableau de bord entier : motif obligatoire ET mot.
    const a = await frage({
      titel: tt("Material-Dashboard wirklich vollständig zurücksetzen?"),
      // 04.09.2026 (règle 1) — audit A2-32 : le `details` ne disait que ce qui
      // RESTE. Ce qui PART — tout l'historique des mouvements, la preuve de
      // chaque sortie et de chaque retour — n'était nommé nulle part.
      details: tt("Der gesamte Bewegungsverlauf (Ausgaben, Rückgaben, Verluste) wird gelöscht.")
        + " " + tt("Inventar und QR-Einstellungen bleiben erhalten.")
        + " " + (papierkorbAn() ? tt(KORB_SATZ) : tt("Dieser Schritt ist unwiderruflich.")),
      gefahr: true,
      eingabe: { label: "Grund für das Zurücksetzen (Pflicht)", pflicht: true },
      wort: tt("ZURÜCKSETZEN"), okLabel: tt("Zurücksetzen"),
    });
    if (!a.ok) return;
    // BUGS-947 · S173-4 — meme silence sur la remise a zero du tableau, et
    // c'est le geste le plus large de l'ecran.
    try {
      await mat.bewegungenLeeren(wer, a.text);
      toast && toast(tt("Material-Dashboard zurückgesetzt und protokolliert"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  // ============================================================
  //  §6.4 — LE RETOUR PAR EXCEPTION. « Tout est revenu », puis seulement
  //  ce qui cloche. Un magasinier qui doit cocher quarante lignes n'en
  //  coche aucune ; il en coche deux quand ce sont les deux qui posent
  //  problème.
  //
  //  Ne se BOOKE que ce qui est réellement rentré. Ce qui manque reste
  //  ouvert — c'est la vérité — et le motif part avec le mouvement.
  // ============================================================
  const [sammelOrt, setSammelOrt] = useState(null);
  const [sammelAus, setSammelAus] = useState({});   // artikelId → { art, menge }
  const [sammelBusy, setSammelBusy] = useState(false);
  const sammelPositionen = useMemo(() => offen
    .filter((o) => !sammelOrt || o.baustelle === sammelOrt)
    .map((o) => ({ id: o.artikelId, artikelId: o.artikelId, name: o.name,
      menge: Math.max(0, (o.menge || 0) - (o.inPruefung || 0)), baustelle: o.baustelle }))
    .filter((p) => p.menge > 0), [offen, sammelOrt]);
  const sammelErgebnis = useMemo(() => rueckgabeAusnahme(sammelPositionen,
    Object.entries(sammelAus).filter(([, a]) => a && a.art)
      .map(([id, a]) => ({ id, art: a.art, menge: a.menge === "" ? null : +a.menge }))),
  [sammelPositionen, sammelAus]);

  // §6.4 « transfer » — le matériel ne rentre pas : il part ailleurs. La
  // seule écriture honnête est celle de `transferBuchen` (retour de A PUIS
  // sortie vers B), et elle exige un destinataire nommé. On ne peut donc
  // pas le cocher comme les autres : la case demande d'abord OÙ et À QUI.
  const transferUnvollstaendig = sammelErgebnis.zeilen
    .map((z) => ({ ...z, fehlt: sammelTransferFehlt(z, sammelAus[z.id] || {}, geplanteAuf) }))
    .filter((x) => x.fehlt);   /* 11.11 · revue §17.16 — la lacune se NOMME (fonction hoistée en fin de fichier) */

  const sammelFo = sammelOrt && sammelErgebnis.zeilen.some((z) => z.zurueck > 0) ? folgeFuer("mat_sammel", { positionen: sammelErgebnis.zeilen.filter((z) => z.zurueck > 0).map((z) => ({ artikelId: z.artikelId, baustelle: z.baustelle, menge: z.zurueck })) }, "Buchen") : null;
  const sammelBuchen = async (fo = null) => {
    if (!sammelPositionen.length) return;
    if (transferUnvollstaendig.length) {
      toast && toast(tt(transferUnvollstaendig[0].fehlt), "warn");
      return;
    }
    setSammelBusy(true);
    let gebucht = 0, offenGeblieben = 0;
    try {
      for (const z of sammelErgebnis.zeilen) {
        const gruende = z.ausnahmen.map((a) => `${a.menge} ${a.wort}`).join(", ");
        // ce qui part sur une autre Baustelle : deux écritures, un destinataire
        const transfer = z.ausnahmen.find((a) => a.art === "transfer");
        if (transfer) {
          const cfg = sammelAus[z.id] || {};
          const ziel = clean(cfg.ziel);
          const empf = clean(cfg.empfaenger);
          const ma = mitarbeiter.find((m) => normName(m.name) === normName(empf));
          const geplantDort = geplanteAuf(ziel);
          const istDortGeplant = geplantDort.some((n) => normName(n) === normName(empf));
          await mat.transferBuchen({ artikelId: z.artikelId, vonBaustelle: z.baustelle,
            nachBaustelle: ziel, menge: transfer.menge, wer,
            grund: clean(cfg.grund) || tt("Sammel-Rückgabe: Material bleibt im Einsatz"),
            empfaenger: empf, empfaengerId: (ma && ma.id) || null, zustand: "einsatzbereit",
            empfaengerGeplant: istDortGeplant,
            // 11.11 · revue §17.16 : le motif d'une entorse au plan ne s'invente PAS.
            abweichungGrund: istDortGeplant ? "" : clean(cfg.abwGrund),
            gueltigeBaustellen: baustellen });
          gebucht += 1;
        }
        // ce qui est intact — 30.10.2026 · K1-MATERIAL : une unité QR rentre COMME unité (einheitNr), sinon son registre la dit dehors pour toujours
        const nrFrei = einheitenAufBaustelle(z.artikelId, z.baustelle, bewegungen);
        const zurueckBuchen = async (menge, zustand, notiz) => {
          let rest = menge;
          while (rest >= 1 && nrFrei.length) { await mat.bewegungBuchen({ artikelId: z.artikelId, typ: "rueckgabe", baustelle: z.baustelle, menge: 1, einheitNr: nrFrei.shift(), wer, zustand, notiz }); rest -= 1; }
          if (rest > 0) await mat.bewegungBuchen({ artikelId: z.artikelId, typ: "rueckgabe", baustelle: z.baustelle, menge: rest, wer, zustand, notiz });
        };
        if (z.zurueck > 0) {
          await zurueckBuchen(z.zurueck, "einsatzbereit", tt("Sammel-Rückgabe") + (gruende ? " — " + gruende : ""));
          gebucht += 1;
        }
        // ce qui revient cassé revient quand même
        const defekt = z.ausnahmen.find((a) => a.art === "defekt");
        if (defekt) {
          await zurueckBuchen(defekt.menge, "defekt", tt("Sammel-Rückgabe — defekt") + (defekt.notiz ? " · " + defekt.notiz : ""));
          gebucht += 1;
        }
        // ce qui n'est pas revenu N'EST PAS revenu : la position reste
        // ouverte. Un transfert, lui, est bel et bien tranché — il ne compte
        // pas comme « resté ouvert ».
        if (z.ausnahmen.some((a) => a.art !== "defekt" && a.art !== "transfer")) offenGeblieben += 1;
      }
      toast && toast("✓ " + gebucht + " " + tt("Rückgabe(n) gebucht")
        + (offenGeblieben ? " — " + offenGeblieben + " " + tt(offenGeblieben === 1 ? "Position bleibt offen" : "Positionen bleiben offen") : ""));
      setSammelOrt(null); setSammelAus({}); folgeTun(fo);
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setSammelBusy(false);
  };

  const rueckFolge = (r, status) => folgeFuer(status === "akzeptiert" ? "mat_rueckgabe" : "mat_rueckgabe_nein", { artikelId: r.artikelId, baustelle: r.baustelle, menge: r.menge, person: r.maName, zustand: r.zustand, einheitNr: r.einheitNr ?? null }, status === "akzeptiert" ? "Freigeben" : "Ablehnen");
  const pruefen = async (r, status, grund = "", fo = null) => {
    const notiz = status === "abgelehnt" ? grund : "";
    setBusyId(r.id);
    try {
      await mat.rueckgabeEntscheiden({ id: r.id, status, wer, notiz, rolle: drole });
      toast && toast(status === "akzeptiert" ? tt("Rückgabe freigegeben — Bestand aktualisiert") : tt("Rückgabe abgelehnt")); folgeTun(fo);
      setAblOffen(null); setAblGrund("");
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusyId(null);
  };
  // 04.09.2026, R7 — LE DÉMENTI. La décision de Rückgabe est la seule qui
  // DÉCHARGE (ou laisse débiteur) un homme : elle reste révisable, avec un
  // motif Pflicht posé par la boîte de la maison (n°124, jamais un prompt).
  const neuEntscheiden = async (r, status) => {
    const fo = status === "akzeptiert" ? rueckFolge(r, status) : folgeFuer("mat_rueckgabe_weg", { artikelId: r.artikelId, baustelle: r.baustelle, menge: r.menge, rueckgabeId: r.id, bewegungId: r.bewegungId || null }, "Zurücknehmen");
    const a = await frage({ folgen: fo,
      titel: status === "akzeptiert"
        ? tt("Ablehnung zurücknehmen — warum? (Pflicht)")
        : tt("Freigabe zurücknehmen — warum? (Pflicht)"),
      text: rueckgabeZeile(artById.get(r.artikelId), `${r.menge}${einheitZusatz(artById.get(r.artikelId))}`, r.maName, r.baustelle),   // MT-05 · P064-06 : la boîte nomme l'ARTICLE ; §17.25 : l'unité reste collée à la quantité
      details: status === "akzeptiert"
        ? tt("Das Material wird jetzt ins Lager gebucht und der Mitarbeiter entlastet.")
        : tt("Die Rückbuchung wird entfernt — das Material bleibt dem Mitarbeiter zugeordnet."),
      eingabe: { label: tt("Grund"), pflicht: true },
      okLabel: tt("Entscheidung ändern") });
    if (!a || !a.ok || !clean(a.text)) return;
    setBusyId(r.id);
    try {
      await mat.rueckgabeNeuEntscheiden({ id: r.id, status, wer, grund: a.text, rolle: drole });
      toast && toast(status === "akzeptiert"
        ? tt("Rückgabe freigegeben — Bestand aktualisiert")
        : tt("Freigabe zurückgenommen — das Material bleibt zugeordnet")); folgeTun(fo);
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusyId(null);
  };
  // ============================================================
  //  04.09.2026, constructeur B — LES QUATRE GESTES DE L'ARGENT.
  //
  //  Chacun passe par la boîte de la maison (`frage`, jamais un prompt), NOMME
  //  l'article qu'il engage (n°314 / n°148), et porte un motif Pflicht. La
  //  porte rejuge tout derrière l'écran : le droit (`rolle`), le mois clos, le
  //  plafond du stock. L'écran ne fait qu'annoncer — il ne décide pas.
  // ============================================================
  const artName = (b) => artikelNameOder(artById.get(b.artikelId), b.artikelId);
  /** La quantité encore dehors sur la Baustelle de cette écriture. */
  const nochDraussen = (b) => {
    const stand = artikelStand(artById.get(b.artikelId), bewegungen);
    const k = Object.keys(stand.jeBaustelle).find((x) => normName(x) === normName(b.baustelle));
    return k ? stand.jeBaustelle[k] : 0;
  };
  /** Deux boîtes : le NOMBRE, puis le MOTIF. `frage` n'en porte qu'un champ —
   *  on ne mélange donc pas un chiffre et une phrase dans la même ligne. */
  const zahlUndGrund = async ({ titel, text, details, wert, grundLabel, okLabel = tt("Übernehmen"), folgen = null }) => { // 04.09, n145 : la boite nomme toujours son acte
    const m = await frage({ titel, text, details,
      eingabe: { label: tt("Menge"), pflicht: true, platzhalter: String(wert ?? "") },
      okLabel: tt("Weiter") });
    if (!m || !m.ok || !clean(m.text)) return null;
    const fo = folgen ? folgen(clean(m.text)) : null, g = await frage({ titel, text: `${text} · ${clean(m.text)}`, folgen: fo,
      eingabe: { label: grundLabel, pflicht: true }, okLabel: okLabel });
    if (!g || !g.ok || !clean(g.text)) return null;
    return { menge: clean(m.text), grund: clean(g.text), fo };
  };
  const mengeKorrigieren = async (b) => { /* BA-05 · VT2609 material-13 : le mois clos se dit AVANT la boîte — même verrou et même phrase que la porte. */ const monat = berlinTag(b.ts || "").slice(0, 7); if (monat) { let zu = false; try { zu = !!(await abschlussRepository.istGeschlossen(monat)); } catch { /* un lecteur de clôture muet ne ferme pas le mois */ } if (zu) { toast && toast(tt(`Monat ${monat} ist geschlossen — Menge korrigieren nicht mehr möglich. Erst den Monatsabschluss öffnen.`), "err"); return; } }
    const a = await zahlUndGrund({
      titel: tt("Menge dieser Buchung korrigieren"),
      text: `${artName(b)} · ${b.baustelle || "—"}`,
      details: tt("Die Buchung bleibt stehen — die alte Menge bleibt auf der Zeile lesbar, mit Name und Grund."),
      wert: b.menge, grundLabel: tt("Grund der Korrektur (Pflicht)"), folgen: (menge) => folgeFuer("mat_menge", { artikelId: b.artikelId, bewegungId: b.id, menge }, "Korrigieren"),
      okLabel: tt("Menge korrigieren") });
    if (!a) return;
    try { await mat.bewegungMengeKorrigieren(b.id, a.menge, a.grund, wer, { rolle: drole });
      toast && toast(tt("Menge korrigiert — der Bestand ist aktualisiert ✓")); folgeTun(a.fo); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const annahmeKorrigieren = async (b, annahme) => {
    if (annahme === "teilweise") {
      const a = await zahlUndGrund({
        titel: tt("Teilannahme korrigieren"),
        text: `${artName(b)} · ${b.baustelle || "—"}`,
        // S42 (confirmation) : le reliquat d'un TRANSFERT ne revient pas au
        // comptoir — la feuille dit désormais où il reste.
        details: wohinStrittig(b) || tt("Wie viel wurde wirklich angenommen? Der Rest kehrt ins Lager zurück."),
        wert: b.mengeErhalten ?? b.menge, grundLabel: tt("Grund der Korrektur (Pflicht)"), folgen: (menge) => folgeFuer("mat_menge", { artikelId: b.artikelId, bewegungId: b.id, menge }, "Korrigieren"),
        okLabel: tt("Annahme korrigieren") });
      if (!a) return;
      try { await mat.annahmeKorrigieren(b.id, { annahme, mengeErhalten: a.menge, grund: a.grund }, wer, { rolle: drole });
        toast && toast(tt("Annahme korrigiert ✓")); folgeTun(a.fo); }
      catch (e) { toast && toast(tt(e.message), "err"); }
      return;
    }
    const fo = folgeFuer("mat_menge", { artikelId: b.artikelId, bewegungId: b.id, menge: annahme === "voll" ? b.menge : 0 }, "Korrigieren"), g = await frage({ titel: tt("Annahme korrigieren"), folgen: fo,
      text: `${artName(b)} · ${b.baustelle || "—"}`,
      details: annahme === "voll"
        ? tt("Die Übergabe gilt als vollständig angenommen — eine offene Rückbuchung wird entfernt.")
        // S42 (confirmation) : un refus de TRANSFERT ne rend rien au comptoir.
        : (wohinStrittig(b) || tt("Die Übergabe gilt als abgelehnt — das Material kehrt ins Lager zurück.")),
      eingabe: { label: tt("Grund der Korrektur (Pflicht)"), pflicht: true },
      okLabel: tt("Annahme korrigieren") });
    if (!g || !g.ok || !clean(g.text)) return;
    try { await mat.annahmeKorrigieren(b.id, { annahme, grund: g.text }, wer, { rolle: drole });
      toast && toast(tt("Annahme korrigiert ✓")); folgeTun(fo); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const stornoAufheben = async (b) => {
    const fo = folgeFuer("mat_storno_auf", { artikelId: b.artikelId, menge: b.menge, baustelle: b.baustelle, person: b.empfaenger || "" }, "Aufheben"), g = await frage({ titel: tt("Storno aufheben — warum?"), folgen: fo,
      text: `${artName(b)} · ${b.baustelle || "—"}`,
      details: tt("Die Gegenbuchung wird zurückgenommen: das Material gilt wieder als auf der Baustelle. Beide Schritte bleiben im Verlauf."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Storno aufheben") });
    if (!g || !g.ok || !clean(g.text)) return;
    try { await mat.stornoAufheben(b.id, g.text, wer, { rolle: drole });
      toast && toast(tt("Storno aufgehoben — die Ausgabe gilt wieder ✓")); folgeTun(fo); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const verlustMelden = async (b, art) => {
    const draussen = nochDraussen(b);
    if (!(draussen > 0)) return toast && toast(tt("Nichts mehr draußen — bereits zurückgebucht"), "warn");
    const a = await zahlUndGrund({
      titel: art === "verlust" ? tt("Material als verloren melden") : tt("Material als beschädigt melden"),
      text: `${artName(b)} · ${b.baustelle || "—"} · ${draussen} ${tt("draußen")}`,
      // 05.09.2026, S43 — LES DEUX FEUILLES DISAIENT LA MÊME PHRASE.
      // Mesuré à l'écran : le sheet « beschädigt melden » annonçait « verlässt
      // … UND den Lagerbestand … es kommt nicht zurück », mot pour mot celui du
      // Verlust. Depuis que la porte distingue les deux (`verlustBuchen`), la
      // phrase du Schaden était devenue fausse : la pièce cassée RENTRE au
      // dépôt, marquée defekt. Chaque feuille dit maintenant ce qu'elle fait.
      details: art === "verlust"
        ? tt("Das Material verlässt die Baustelle UND den Lagerbestand — es kommt nicht zurück. Der Wert wird abgeschrieben.")
        : tt("Das Stück kommt als defekt ins Lager zurück: der Bestand bleibt, der verfügbare Bestand sinkt — es kann nicht wieder ausgegeben werden."),
      wert: draussen,
      grundLabel: art === "verlust" ? tt("Grund des Verlusts (Pflicht)") : tt("Beschreibung des Schadens (Pflicht)"),
      okLabel: tt("Weiter") });
    if (!a) return;
    // ============================================================
    //  05.09.2026, S43 — L'ÉCRAN PROPOSE LE PORTEUR (ordre de Proprietaire).
    //
    //  La perte ne nommait personne : le stock était soldé, l'homme restait
    //  comptable — ou, pire, c'est un AUTRE porteur de la même position que la
    //  répartition déchargeait (le dernier servi). La ligne SAIT à qui la
    //  remise a été faite : on le PROPOSE, on ne l'impose pas — une perte
    //  constatée à l'inventaire ne nomme personne, et le champ se vide.
    //
    //  La porte rejuge : un nom qui ne porte rien ici est refusé, une quantité
    //  supérieure à sa part aussi. L'écran annonce, il ne décide pas.
    // ============================================================
    const fo = folgeFuer(art === "verlust" ? "mat_verlust" : "mat_schaden", { artikelId: b.artikelId, menge: a.menge, baustelle: b.baustelle, person: b.empfaenger || "", einheitNr: b.einheitNr ?? null }, art === "verlust" ? "Verlust buchen" : "Schaden buchen");
    const t = await frage({ folgen: fo,
      titel: art === "verlust" ? tt("Material als verloren melden") : tt("Material als beschädigt melden"),
      text: `${artName(b)} · ${b.baustelle || "—"} · ${a.menge}${einheitZusatz(artById.get(b.artikelId))}`,
      details: tt("Wer hatte das Material? Der Name entlastet diese Person — leer lassen, wenn niemand namentlich zuständig war."),
      eingabe: { label: tt("Empfänger (optional)"), vorgabe: clean(b.empfaenger) || "" },
      okLabel: art === "verlust" ? tt("Verlust buchen") : tt("Schaden buchen") });
    if (!t || !t.ok) return;
    try { await mat.verlustBuchen({ artikelId: b.artikelId, art, baustelle: b.baustelle,
      menge: a.menge, grund: a.grund, wer, rolle: drole, einheitNr: b.einheitNr ?? null, // 27.10.2026 · audit n°8 ③ — la ligne d'une unité perd CETTE unité
      empfaenger: clean(t.text) || null,
      empfaengerId: normName(clean(t.text)) === normName(b.empfaenger) ? (b.empfaengerId || null) : null });
      folgeTun(fo); toast && toast(art === "verlust"
        ? tt("Verlust gebucht — Bestand abgeschrieben ✓")
        : tt("Schaden gebucht — Stück defekt im Lager, nicht mehr verfügbar ✓")); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  // Aperçu intégré (DateiVorschau) : les data:-URLs ne peuvent PAS être ouvertes
  // dans un nouvel onglet (bloquées par Chrome/Safari) — on affiche dans l'app.
  const dokumentOeffnen = async (fileId, name) => {
    if (!fileId) return;
    try {
      const f = await getFile(fileId);
      if (!f || !f.data) return toast && toast(tt("Datei nicht gefunden"), "err");
      setVorschau({ ...f, name: f.name || name });
    } catch { toast && toast(tt("Datei konnte nicht geöffnet werden"), "err"); }
  };

  const TABS = [
    ["uebersicht", "📊 " + tt("Übersicht")],
    ["pruefung", "✅ " + tt("Prüfung") + (alleP.length ? " (" + alleP.length + ")" : "")],
    ["vorschlaege", "🤖 " + tt("Vorschläge") + (vorschlaege.length ? " (" + vorschlaege.length + ")" : "")],
    ["bericht", "📋 " + tt("Bericht")],
    ["journal", "🕓 " + tt("Journal")],
    ["artikel", "📦 " + tt("Artikel")],
  ];

  const modell = !eingebettet && enteteVueAn("matverfolgung");   // n°1058-a : AN (écran autonome) → ni scène ni ModulBereiche ; la bande porte les 3 Bereiche. Eingebettet : Material porte la bande, rien n'est annoncé.
  useModulBandMelden("matverfolgung", modell ? { bereiche: MATQR_BEREICHE, aktiv: bereichVonSeg(MATQR_BEREICHE, tab, "ueberblick"), onWahl: setTab, zahlReiter: { pruefen: [{ seg: "pruefung", n: alleP.length }, { seg: "vorschlaege", n: vorschlaege.length }], ueberblick: [{ seg: "uebersicht", n: kz.ueberfaellig || 0 }] } } : null);
  return (
    <div data-anker="matverfolgung" className="ln-mgmt mat-verf" data-qr-zentrale={eingebettet ? undefined : "ja"} data-qr-gruppe={bereichVonSeg(MATQR_BEREICHE, tab, "ueberblick")}>{!eingebettet && <MaterialZwillingPanel mat={mat} weeks={weeks} nurRueckgaben />}<VerlustMelden weeks={weeks} toast={toast} /> {!eingebettet && !modell && <><ModulKopf anker="material-qr" ueber={tt("Material-QR")} titel="QR-Zentrale" satz={`${kz.artikelDraussen || 0} ${tt("Artikelarten draußen")} · ${mengeWortVon(kz)} · ${kz.baustellenMitMaterial || 0} ${tt("Baustellen")}${kz.ueberfaellig ? ` · ${kz.ueberfaellig} ${tt("überfällig")}` : ""}`} kennzahl={mengeRingVon(kz)} aktionen={[offenePruefungen.length > 0 && { text: `${offenePruefungen.length} ${tt(offenePruefungen.length === 1 ? "Rückgabe prüfen" : "Rückgaben prüfen")} →`, onClick: () => setTab("pruefung"), anker: "material-qr.kopf-pruefung" }, vorschlaege.length > 0 && { text: `🤖 ${vorschlaege.length} ${vorschlagZahlWort(vorschlaege.length)}`, onClick: () => setTab("vorschlaege"), art: "ghost", anker: "material-qr.kopf-vorschlaege" }]} {...(mqLeer ? { satz: tt(mqFehler ? "Inventar nicht gelesen" : "Wird geladen …"), kennzahl: { wert: "—", label: "draußen" } } : {})} /><ModulBereiche anker="material-qr" bereiche={MATQR_BEREICHE} aktiv={bereichVonSeg(MATQR_BEREICHE, tab, "ueberblick")} onWahl={setTab} reiterLabel={MATQR_REITER_LABEL} zahlen={{ pruefen: alleP.length + vorschlaege.length, ueberblick: kz.ueberfaellig || 0 }} /* G4 (P100) : la somme des n, et le clic ouvre le premier seg qui a n > 0 — « prüfen » additionne deux onglets. Sous la clé AUS, `zahlReiter` n'est pas lue. */ zahlReiter={{ pruefen: [{ seg: "pruefung", n: alleP.length }, { seg: "vorschlaege", n: vorschlaege.length }], ueberblick: [{ seg: "uebersicht", n: kz.ueberfaellig || 0 }] }} /></>}{mqLeer ? <NichtGelesenZustand fehler={mqFehler} ikone="📦" anker="material-qr.nicht-gelesen" titel={tt("Material-Inventar nicht gelesen")} grund={tt("Die Daten konnten nicht gelesen werden — was draußen, offen oder überfällig ist, wird darum nicht gezählt.")} ladeGrund={tt("Inventar, Ausgaben und Rückgaben werden gelesen.")} onErneut={eingebettet ? null : mat.refresh} /> : <>
      {/* AUD-D09-302 (04.11.2026) : plus de retours que de sorties sur un couple article/Baustelle — une anomalie à corriger, jamais un zéro silencieux (même ligne : le fichier est cité par numéro) */}{(kz.ohneAusgabe || []).length > 0 && <div className="hint rot" role="alert" data-anker="material-rueckgabe-ohne-ausgabe">{zeichen("⚠")} <b>{tt("Rückgabe ohne Ausgabe")}</b>: {kz.ohneAusgabe.map((x) => `${x.name} · ${x.baustelle}: ${String(x.menge).replace(".", ",")} ${tt("Stück")}`).join(" · ")} — {tt("mehr zurückgebucht als ausgegeben; bitte die Buchungen prüfen.")}</div>}{(kz.verbrauchOhneAusgabe || []).length > 0 && <div className="hint" data-anker="material-verbrauch-ohne-ausgabe">ⓘ <b>{tt("Verbrauch ohne Ausgabe")}</b>: {kz.verbrauchOhneAusgabe.map((x) => `${x.name} · ${x.baustelle}: ${String(x.menge).replace(".", ",")} ${tt("Stück")}`).join(" · ")}</div>}<div className="plan-toolbar no-print" style={{ flexWrap: "wrap", gap: 8 }}>
        <button className="btn-prim" data-anker="material-qr-scannen" onClick={() => setScan(true)}>{zeichen("📷")} {tt("Scannen")}</button>
        <div className="seg2 wrap">{TABS.map(([k, l]) => (
          <button key={k} className={tab === k ? "on" : ""} data-anker={"material.verfolgung-tab-" + k} data-gruppe={bereichVonSeg(MATQR_BEREICHE, k)} onClick={() => setTab(k)}>{l}</button>))}</div>
      </div>

      {eingebettet && <><KopfWocheMaterial seg={tab} week={week} /><KopfWocheZeile filter={{ uebersicht: 1, pruefung: 1, bericht: 1, journal: 1 }[tab] ? wf : null}
        n={tab === "uebersicht" ? echtzeitZeilen.length : tab === "pruefung" ? offenePruefungen.length : tab === "bericht" ? bericht.length : journal.length}
        von={tab === "uebersicht" ? echtzeit.length : tab === "pruefung" ? alleP.length : tab === "bericht" ? berichtAlle.length : bewegungen.length} /></>}
      {tab === "uebersicht" && <>
        {/* r3638 · K1-BAU-MATUX (Inhaber 01.11.) — die Kacheln sagen, was sie zählen
            (Artikelarten / Stück gesamt, mit Untertitel), und jede öffnet ihr Ziel. */}
        <div className="kpis">
          {verfolgungKpiKacheln(kz, C).map((k) => (
            <Kpi key={k.id} l={k.l} v={k.v} c={k.c} sub={k.sub} anker={"material-kpi-" + k.id}
              titel="Zur Liste" onOpen={() => kpiSprung(k.sprung)} />))}
        </div>
        {/* 30.10.2026 · Inhaber-Auftrag — die Hauptansicht gruppiert nach Baustelle: Ausgabe und Rückgabe Baustelle für Baustelle (MaterialBaustellen.jsx, baustellenSicht.js). */}
        <MaterialBaustellen sprung={bstSprung} mat={mat} inventar={inventar} bewegungen={bewegungen} rueckgaben={rueckgaben} verbrauch={mat.verbrauch} weeks={weeks} mitarbeiter={mitarbeiter} wer={wer} toast={toast} darfSchreiben={darfIchSchreiben} baustellen={baustellen} geplanteAuf={geplanteAuf} wocheVon={wf.an ? wf.kopf.montag : ""} />

        {/* ---------- Bloc 18 : L'APERÇU ECHTZEIT — huit colonnes ---------- */}
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("📡")}</span>
            <span className="sec-t">{tt("ECHTZEIT-ÜBERSICHT — MATERIAL")} ({echtzeit.length})</span>
            <span className="grow" />
            <JosanWahl className="inp sm no-print w-kurz" style={{ margin: "0 12px" }}
              value={echtzeitStatus} onChange={(e) => setEchtzeitStatus(e.target.value)}>
              <option value="">{tt("— alle Status —")}</option>
              {MAT_STATUS.filter(Boolean).map((s) => <option key={s} value={s}>{tt(s)}</option>)}
            </JosanWahl>
          </div>
          <div className="sec-b">
            <div className="hint">{tt("Jede Zeile sagt: was, wie viel, wo, für welche Baustelle, bei wem, letzte Bewegung, wann, Status — live aus QR-Bewegungen UND Einsatzplan (Mosaik).")}</div>
            {/* 04.09 (ronde responsive) — HUIT colonnes : au téléphone on n'en
                lisait que deux. `.tbl-karten` replie la ligne en carte sous
                620 px (étiquette = `data-l`), le tableau reste un tableau au
                poste de travail (la sonde a9-r11 y lit ses en-têtes). */}
            <div className="table-scroll tbl-karten" style={{ marginTop: 8 }}>
              <table className="tbl"><thead><tr>
                <th>{tt("Material")}</th><th className="r">{tt("Menge")}</th>
                <th>{tt("Standort")}</th><th>{tt("Baustelle")}</th><th>{tt("Empfänger")}</th>
                <th>{tt("Letzte Bewegung")}</th><th>{tt("Datum")}</th><th>{tt("Status")}</th>
              </tr></thead><tbody>
                {echtzeitZeilen.slice(0, echtzeitBis).map((r, i) => ( /* BA-05 · RETEST l.218 : l'histoire annulée, à part */
                  <tr key={i}>
                    <td className="b" data-l={tt("Material")}>{zeichen("📦")} {r.material}</td><td className="r tnum" data-l={tt("Menge")}>{r.menge}</td>
                    <td data-l={tt("Standort")}>{r.standort}</td><td data-l={tt("Baustelle")}>{r.baustelle}</td><td data-l={tt("Empfänger")}>{r.empfaenger}</td>
                    <td className="fns" data-l={tt("Letzte Bewegung")}>{tt(r.letzteBewegung)}</td>
                    <td className="fns" data-l={tt("Datum")}>{r.datum ? zeit(r.datum) : "—"}</td>
                    <td data-l={tt("Status")}><span className={"kf-chip " + (r.status === "im Lager" || r.status === "zurück im Lager" || r.status === "vollständig angenommen" ? "gruen"
                      : r.status === "defekt" || r.status === "abgelehnt" || r.status === "storniert" || r.status === "Ausgabe fehlgeschlagen" ? "rot"
                      : "orange")}>{tt(r.status)}</span></td>
                  </tr>))}
                {!echtzeit.length && <tr><td colSpan={8} className="fns mat-leer">{tt(leerSatz("Kein Material erfasst.", QUELLE.material))}</td></tr>}
              </tbody></table>
            </div>
            {echtzeitZeilen.length > echtzeitBis && <button type="button" className="btn-ghost sm no-print" data-anker="material.echtzeit.mehr" onClick={() => setEchtzeitBis((n) => n + ECHTZEIT_SCHRITT * 2)}>
              {tt("Weitere zeigen")} ({echtzeitBis} {tt("von")} {echtzeitZeilen.length})</button>}
          </div>
        </section>
        {/* 05.09.2026, ronde PREMIUM — cette ligne OUVRE un onglet : c'est
            une cible, pas une note. Elle portait un curseur en style en
            ligne et rien d'autre — ni rôle, ni tabulation, ni anneau de
            focus. Au clavier, elle n'existait pas. Même geste, même mot,
            même endroit : seule la porte devient atteignable. */}
        {vorschlaege.length > 0 &&
          <div className="okrow warte klickbar" role="button" tabIndex={0}
            onClick={() => setTab("vorschlaege")}
            onKeyDown={(e) => { if (e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); setTab("vorschlaege"); }}>
            🤖 <span>{vorschlaege.length} {vorschlaegeWort(vorschlaege.length)}</span></div>}

        <section className="sec" data-anker="material-rueckgaben-offen" ref={offenRef} tabIndex={-1}>
          <div className="sec-h"><span className="sec-n">{secIkone("↩")}</span>
            <span className="sec-t">{tt("RÜCKGABEN OFFEN")} ({offen.length})</span></div>
          <div className="sec-b">
            {/* Wortlaut 160 — depuis le n°305 le drapeau a DEUX causes ; le
                texte ne peut plus n'en nommer qu'une. */}
            <div className="hint">{tt("Aus dem Lager auf eine Baustelle ausgegeben und noch nicht zurück. „Überfällig“ = Einsatz laut Plan vorbei ODER letzter Stand älter als 7 Tage. Bei Nichtrückgabe direkt die Träger anschreiben, die es noch haben.")}</div>
            {/* §6.4 — le retour groupé : tout est rentré, sauf … */}
            {darfIchSchreiben && offen.length > 1 && (
              <div className="kf-lt-akt no-print" style={{ marginTop: 8, flexWrap: "wrap" }}>
                <JosanWahl className="inp sm w-text" value={sammelOrt || ""}
                  onChange={(e) => { setSammelOrt(e.target.value || null); setSammelAus({}); }}>
                  <option value="">{tt("Sammel-Rückgabe: Baustelle wählen …")}</option>
                  {[...new Set(offen.map((o) => o.baustelle).filter(Boolean))].map((b) => (
                    <option key={b} value={b}>{b}</option>))}
                </JosanWahl>
              </div>
            )}
            {sammelOrt && (
              <div className="kf-item blau" style={{ marginTop: 8 }}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{zeichen("↩")} {tt("Alles zurück von")} {sammelOrt}</b>
                  <span className="grow" />
                  <span className="kf-chip grau">{tt(sammelErgebnis.text)}</span>
                </div>
                {!sammelPositionen.length
                  ? <div className="hint">{tt("Hier ist nichts mehr zurückzubuchen — alles Offene liegt bereits in Prüfung.")}</div>
                  : <div className="hint">{tt("Alles gilt als zurück. Tragen Sie nur die Ausnahmen ein — was fehlt, defekt ist oder verweigert wurde. Was nicht zurück ist, bleibt offen: nur echte Rückgaben werden gebucht.")}</div>}
                {sammelErgebnis.zeilen.map((z) => {
                  const a = sammelAus[z.id] || {};
                  return (
                    <div key={z.id} className="kf-item-z" style={{ flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                      <span><b>{z.gesamt}</b> {z.name}</span>
                      <span className={"kf-chip " + (z.ausnahmen.length ? "orange" : "gruen")}>{tt(z.text)}</span>
                      <span className="grow" />
                      <JosanWahl className="inp sm" value={a.art || ""}
                        onChange={(e) => setSammelAus((x) => ({ ...x,
                          [z.id]: { art: e.target.value, menge: e.target.value ? (a.menge ?? "") : "" } }))}>
                        <option value="">{tt("alles zurück")}</option>
                        {AUSNAHME_ARTEN.map((k) => (
                          <option key={k} value={k}>{tt(AUSNAHME_WORT[k])}</option>))}
                      </JosanWahl>
                      {/* 04.09.2026, audit des champs (B, territoire 3, l.745-777) :
                          la Sammel-Rückgabe est le MÊME formulaire que la barre
                          de transfert plus haut, écrit une deuxième fois. Il
                          reçoit les mêmes étiquettes et les mêmes largeurs
                          nommées (R8), corrigés ensemble comme l'audit le
                          demande — pas l'un après l'autre. */}
                      {a.art && (
                        <label className="lbl">{tt("Menge")}
                          <ZahlFeld className="inp sm w-menge" min="1" max={z.gesamt}
                            placeholder={tt("alle")} value={a.menge ?? ""}
                            onChange={(e) => setSammelAus((x) => ({ ...x, [z.id]: { ...a, menge: e.target.value } }))} /></label>
                      )}
                      {/* §6.4 — un transfert n'est pas un retour : il faut dire
                          OÙ et À QUI, sinon le matériel disparaîtrait des radars. */}
                      {a.art === "transfer" && (() => {
                        const geplantDort = geplanteAuf(a.ziel || "");
                        const istDortGeplant = geplantDort.some((n) => normName(n) === normName(a.empfaenger || ""));
                        return (
                          <span style={{ display: "flex", gap: 6, flexWrap: "wrap", width: "100%", marginTop: 4 }}>
                            <label className="lbl">{tt("Ziel-Baustelle (Pflicht)")}
                              <input className="inp sm w-kurz" list="mat-sammel-ziele"
                                placeholder={tt("Ziel-Baustelle (Pflicht)")} value={a.ziel || ""}
                                onChange={(e) => setSammelAus((x) => ({ ...x, [z.id]: { ...a, ziel: e.target.value, empfaenger: "" } }))} /></label>
                            <datalist id="mat-sammel-ziele">
                              {baustellen.filter((b) => normName(b) !== normName(z.baustelle))
                                .map((b) => <option key={b} value={b} />)}</datalist>
                            <label className="lbl">{tt("Empfänger")}
                            <JosanWahl className="inp sm w-kurz" value={a.empfaenger || ""}
                              onChange={(e) => setSammelAus((x) => ({ ...x, [z.id]: { ...a, empfaenger: e.target.value } }))}>
                              <option value="">{tt("— Empfänger (Pflicht) —")}</option>
                              {geplantDort.length > 0 && <><option value="__gruppe_geplant" disabled>{tt("Auf der Ziel-Baustelle eingeplant")}</option>
                                {geplantDort.map((n) => <option key={n} value={n}>✓ {n}</option>)}</>}
                              <option value="__gruppe_andere" disabled>{tt("Andere (Grund Pflicht)")}</option>
                                {mitarbeiter.filter((m) => !geplantDort.some((n) => normName(n) === normName(m.name)))
                                  .map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
                            </JosanWahl></label>
                            {a.empfaenger && !istDortGeplant && (
                              <label className="lbl">{tt("Warum NICHT ein Eingeplanter? (Pflicht)")}
                                <input className="inp sm w-text"
                                  placeholder={tt("Warum NICHT ein Eingeplanter? (Pflicht)")}
                                  value={a.abwGrund || ""}
                                  onChange={(e) => setSammelAus((x) => ({ ...x, [z.id]: { ...a, abwGrund: e.target.value } }))} /></label>
                            )}
                            <label className="lbl">{tt("Grund des Transfers")}
                              <input className="inp sm w-text" placeholder={tt("Grund des Transfers")}
                                value={a.grund || ""}
                                onChange={(e) => setSammelAus((x) => ({ ...x, [z.id]: { ...a, grund: e.target.value } }))} /></label>
                          </span>
                        );
                      })()}
                    </div>
                  );
                })}
                {transferUnvollstaendig.length > 0 && (
                  <div className="hint" style={{ color: lesbar(C.red) }}>
                    {zeichen("⚠")} {tt(transferUnvollstaendig[0].fehlt)}
                  </div>
                )}
                {sammelFo ? <FolgenTor geste="haus" folge={sammelFo} onTun={(fo) => { if (sammelBusy || transferUnvollstaendig.length) return false; sammelBuchen(fo); return true; }} /> : null}
                <div className="kf-lt-akt no-print" style={{ marginTop: 8 }}>
                  {/* S38 (11.09.2026) — SOURCE UNIQUE : la phrase est celle du
                      `hint` rouge affiché juste au-dessus du bouton. */}
                  {sammelPositionen.length > 0 && (
                    <button className="btn-prim fp-einst-btn" data-anker="material-sammel-rueckgabe"
                      title={transferUnvollstaendig.length > 0 ? tt(transferUnvollstaendig[0].fehlt) : ""}
                      disabled={sammelBusy || transferUnvollstaendig.length > 0} onClick={() => sammelBuchen()}>
                      {sammelErgebnis.allesZurueck ? tt("Alles zurückbuchen")
                        : tt("Zurückbuchen — mit den Ausnahmen")}</button>
                  )}
                  <button className="linkbtn" onClick={() => { setSammelOrt(null); setSammelAus({}); }}>{tt("Abbrechen")}</button>
                </div>
              </div>
            )}
            {!offen.length
              ? <div className="okrow" style={{ marginTop: 8 }}>{nichtAllesGeladen() ? "" : "✓"} <span>{tt(oderLuecke("Alles zurück im Lager — nichts offen."))}</span></div>
              : <div className="kf-liste" style={{ marginTop: 10 }}>
                  {offen.map((o) => {
                    const a = artById.get(o.artikelId);
                    // n°294 — les porteurs de CE qui est dehors, pas le dernier
                    // servi : l'autorité du module (`traegerAnteile`), la même
                    // que l'aperçu et que la relance « Rückgabe fällig ».
                    // `o.menge` est le plafond parce que c'est le nombre que
                    // cette ligne affiche elle-même — parts + reste = o.menge.
                    const { traeger, ohneTraeger } = positionsTraeger(bewegungen,
                      { artikelId: o.artikelId, baustelle: o.baustelle, menge: o.menge });
                    const traegerMitMa = traeger.map((t) => ({ ...t, ma: maByName(t.name) }));
                    return (
                      <div key={o.artikelId + "|" + o.baustelle} className={"kf-item " + (o.ueberfaellig ? "rot" : "orange")}>
                        <div className="kf-item-h">
                          <b className="kf-item-t">{zeichen("📦")} {o.name}</b>
                          <span className="grow" />
                          <span className="kf-chip blau">{zeichen("🚧")} {o.baustelle}</span>
                          {o.ueberfaellig && <Hinweis className="kf-chip rot" title={tt(ueberfaelligGrundLabel(o.grund))}>{zeichen("⏰")} {tt("überfällig")}</Hinweis>}
                          {(o.inPruefung || 0) > 0 && <span className="kf-chip orange">{zeichen("⏳")} {o.inPruefung} {tt("in Prüfung")}</span>}
                          {/* 05.09.2026, S33 — « rien ne se rend tout seul ». Le
                              porteur a quitté la maison ; le matériel, lui, est
                              resté dehors. Rien n'a été rebooké : la position
                              porte la marque et attend une DÉCISION humaine
                              (Rückgabe, Fehlschlag ou Verlust).
                              KONF2, 2ᵉ passe : la règle était écrite ICI et
                              comparait la Baustelle BRUTE d'un mouvement à la
                              clef NETTOYÉE de la position — un espace de trop à
                              la saisie et le chip ne pouvait pas paraître. Elle
                              passe à l'autorité du module (`empfaengerEntferntAuf`),
                              qui nettoie les deux côtés et refuse de lire une
                              marque annulée depuis (storniert / fehlgeschlagen). */}
                          {empfaengerEntferntAuf(bewegungen, { artikelId: o.artikelId, baustelle: o.baustelle })
                            && <Hinweis className="kf-chip rot" title={tt("Der Empfänger wurde aus dem Datencenter entfernt. Nichts wurde automatisch zurückgebucht.")}>
                              {zeichen("🚪")} {tt("Empfänger entfernt")}</Hinweis>}
                          {/* 05.09.2026, S77 — LE CHANTIER A DISPARU, LE MATÉRIEL
                              EST RESTÉ. Même famille que la marque du S33 juste
                              au-dessus : rien n'a été rebooké, la position attend
                              une décision. Ce qui change ici est l'ÉCHÉANCE — le
                              tableau d'impact la chiffre (« radar 7 jours armé …
                              échéance 21.09 ») : la ligne la porte AVANT d'être en
                              retard, sinon la relance arriverait le jour où il est
                              déjà trop tard. Une fois l'échéance passée, c'est le
                              chip « überfällig » qui parle, et son titre nomme ce
                              motif-là. Les deux mots sont déjà au catalogue dans
                              les cinq langues : aucune clef neuve n'entre ici. */}
                          {o.baustelleEntfallen && !o.ueberfaellig && o.entfallenFrist
                            && <span className="kf-chip orange">
                              {zeichen("🚪")} {tt("Baustelle gelöscht")} · {tt("Frist")}: {zeit(o.entfallenFrist)}</span>}
                        </div>
                        <div className="kf-item-z" style={{ flexWrap: "wrap" }}>
                          <span><b>{o.menge}</b>{einheitZusatz(artById.get(o.artikelId))} {tt("draußen")} · {tt("seit")} {zeit(o.seit)}</span>
                          {traegerMitMa.map((t) => (
                            <span key={t.name}>{zeichen("👤")} {tt("noch bei")} <b>{t.name}</b> · {t.menge}{einheitZusatz(artById.get(o.artikelId))}</span>
                          ))}
                        </div>
                        <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap", gap: 6 }}>
                          {a && <button className="btn-ghost sm" onClick={() => { setAktiv(a); }}>{zeichen("↩")} {tt(darfIchSchreiben ? "Zurücknehmen / Details" : "Details")}</button>}
                          {/* 23.07 : le Manager peut STORNIEREN une Ausgabe déjà freigegeben
                              (chantier storniert, matériel jamais récupéré) — retour direct
                              au Lager, motif obligatoire, tracé dans le Journal. */}
                          {/* n°261 : le bouton NOMME sa portée. Son homonyme du
                              Journal (↩ Storno) ne vise qu'UNE remise ; celui-ci
                              ferme la position entière. Deux gestes de même nom
                              à deux portées, dont l'un est sans retour par la
                              Prüfung, ne se distinguaient que par l'endroit du
                              clic. */}
                          {(admin || darfStorno) && <button className="btn-ghost sm" onClick={() => ausgabeStornieren(o)} data-anker="material.material.ausgabe-stornieren" data-material-key={o.id}>✕ {tt("Ganze Position stornieren")}</button>}
                          {/* n°143 : le transfert est ICI, avec un LIBELLÉ — troisième
                              option naturelle d'un matériel dehors, après « le faire
                              revenir » et « annuler la sortie ». Il n'existait que dans
                              l'écran de rapport, sous un « ⇄ » sans texte. */}
                          {transferZeigen && <button className="btn-ghost sm" data-anker="material-transferieren" disabled={transferAus}
                        title={ttTransfer(transferAus)}
                        onClick={() => setTransfer({ artikelId: o.artikelId, artikel: o.name,
                          von: o.baustelle, max: o.menge, menge: o.menge, nach: "", grund: "",
                          empfaenger: "", zustand: "einsatzbereit", abwGrund: "", foto: null })}>
                        ⇄ {tt("Transferieren")}</button>}
                          {/* 09.08 : quand on ne PEUT pas écrire, on le dit.
                              La consigne juste au-dessus ordonne d'écrire aux
                              porteurs — et les boutons de contact
                              disparaissaient en silence dès que le porteur
                              n'avait ni téléphone ni e-mail. Le gestionnaire
                              lisait un ordre sans le moyen de l'exécuter, et
                              sans savoir pourquoi. Les deux causes possibles
                              ne se soignent pas au même endroit : elles se
                              nomment donc séparément.
                              n°294 : UN contact PAR PORTEUR, et le nom est
                              écrit sur le chip muet — un porteur injoignable
                              ne masque plus celui qu'on peut atteindre. */}
                          {traegerMitMa.map((t) => (t.ma && (t.ma.tel || t.ma.email)
                            ? <ContactActions key={t.name} name={t.ma.name} tel={t.ma.tel} mail={t.ma.email} size="sm" showLabel={false}
                              waMsg={tt("Hallo") + " " + (t.ma.name || "").split(" ")[0] + ", bitte bring „" + o.name + "“ von der Baustelle „" + o.baustelle + "“ zurück ins Lager. Danke!"} />
                            : stammFehlt(mitarbeiter) ? null : <Hinweis key={t.name} className="kf-chip orange" title={tt("Ohne Telefon oder E-Mail kann niemand angeschrieben werden — im Mitarbeiter-Stammblatt nachtragen.")}>
                                📵 {t.name} — {tt("Keine Kontaktdaten hinterlegt")}</Hinweis>))}
                          {ohneTraeger > 0 && (
                            <span className="kf-chip grau">{ohneTraeger} · {tt("Kein Träger erfasst — Ausgabe ohne Empfänger gebucht")}</span>
                          )}
                        </div>
                        {/* n°143 : le formulaire s'ouvre SOUS la ligne concernée —
                            l'article et la Baustelle sont déjà connus, on ne les
                            resaisit pas. */}
                        {transferFormular(o.baustelle, o.artikelId)}
                      </div>
                    );
                  })}
                </div>}
          </div>
        </section>
      </>}

      {tab === "vorschlaege" &&
        <MaterialVorschlaege mat={mat} weeks={weeks} mitarbeiter={mitarbeiter} wer={wer} toast={toast} darfSchreiben={darfIchSchreiben}
          onAktion={async(v)=>{const a=inventar.find((x)=>x.id===v.artikelId);if(!a)return;
            if(!await frage({titel:v.titel,gefahr:false,text:v.detail,
              details:`${tt("Baustelle")}: ${v.baustelle||"—"}\n${tt("Menge")}: ${v.menge||"—"}\n\n`
                +tt("Die Buchung erfolgt erst am Ende der geöffneten QR-Prozedur."),
              okLabel:tt("Weiter")}))return;
            setVorschlagAktion(v);setAktiv(a);setAktivEinheit(null);}} />}

      {tab === "pruefung" &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("✅")}</span>
            <span className="sec-t">{tt("RÜCKGABEN PRÜFEN")} ({offenePruefungen.length})</span></div>
          <div className="sec-b">
            <div className="hint">{tt("Foto und Menge prüfen. Erst mit „Freigeben“ wird die Rückgabe gebucht und der Bestand überall aktualisiert.")}</div>
            {!offenePruefungen.length ? (alleP.length ? <div className="hint" style={{ marginTop: 8 }}>{tt(LEER_KW)}</div> : <div className={nichtAllesGeladen(QUELLE.material) ? "hint" : "okrow"} style={{ marginTop: 8 }}>{nichtAllesGeladen(QUELLE.material) ? null : "✓ "}<span>{tt(leerSatz("Keine Rückgabe wartet auf Prüfung.", QUELLE.material))}</span></div>)
              : <div className="mat-pruef-grid" style={{ marginTop: 10 }}>{offenePruefungen.map((r) => {
                const a = artById.get(r.artikelId);
                return <article className="kf-item orange" key={r.id}>
                  <div className="mat-pruef-label">{zeichen("📸")} {tt("Vom Mitarbeiter übermittelt — vor der Entscheidung prüfen")}</div>
                  <PruefFoto fileId={r.fotoId} name={r.fotoName} onOpen={setVorschau}
                    onLoaded={()=>setGepruefteUploads((s)=>{if(s.has(r.id))return s;const n=new Set(s);n.add(r.id);return n;})} />
                  <div className="kf-item-h"><b className="kf-item-t">{zeichen("📦")} {artikelNameOder(a, r.artikelId)}</b><span className="grow"/><span className="kf-chip orange">{tt("Prüfung")}</span></div>
                  <div className="kf-item-z"><span><b>{r.menge}</b> {(a && a.einheit) || tt("Stück")}</span><span>{zeichen("👤")} {r.maName}</span><span>{zeichen("🚧")} {r.baustelle}</span><span>{zeichen("🕒")} {zeitLang(r.createdAt)}</span></div>
                  <div className="mat-pruef-details">
                    <span>{tt("Zustand bei Rückgabe")}: <b>{tt(zustandWort(r.zustand || "einsatzbereit"))}</b></span>
                    <span>{tt("Nachricht des Mitarbeiters")}: <b>{r.notiz || tt("Keine Nachricht")}</b></span>
                  </div>
                  {!gepruefteUploads.has(r.id) && <div className="hint">{tt("Foto wird geladen — Entscheidung erst nach Sichtprüfung möglich.")}</div>}
                  {/* BUGS-947 · S172-3 — LA MEME PORTE POUR LES TROIS BOUTONS.
                      « Freigeben » et « Ablehnen » PRENNENT la decision qui
                      decharge un homme du materiel qu'il porte, et ils
                      n'etaient pas tenus par `darfIchSchreiben` — alors que
                      « Entscheidung ändern », qui la REVISE, l'etait. Le
                      magasin et le serveur restent les vraies portes ; un
                      ecran qui offre un bouton que la porte refusera reste un
                      ecran qui ment (c'est la lecon des n°288 et n°394). */}
                  {darfIchSchreiben && ablOffen !== r.id && gepruefteUploads.has(r.id) && <FolgenTor geste="haus" folge={rueckFolge(r, "akzeptiert")} onTun={(fo) => { pruefen(r, "akzeptiert", "", fo); }} />}
                  {darfIchSchreiben && <div className="kf-lt-akt no-print">
                    {/* S38 (11.09.2026) — Freigeben et Ablehnen sont des DÉCISIONS.
                        SOURCE UNIQUE : la phrase est celle du `hint` déjà
                        affiché au-dessus tant que la photo n'est pas là. */}
                    <button className="btn-mini green" data-anker="material-rueckgabe-freigeben" disabled={busyId === r.id || !gepruefteUploads.has(r.id)}
                      title={gepruefteUploads.has(r.id) ? "" : tt("Foto wird geladen — Entscheidung erst nach Sichtprüfung möglich.")}
                      onClick={() => pruefen(r, "akzeptiert")}>✓ {tt("Freigeben")}</button>
                    <button className="btn-mini red" disabled={busyId === r.id || !gepruefteUploads.has(r.id)}
                      title={gepruefteUploads.has(r.id) ? "" : tt("Foto wird geladen — Entscheidung erst nach Sichtprüfung möglich.")}
                      onClick={() => { setAblOffen(ablOffen === r.id ? null : r.id); setAblGrund(""); }}>{tt("×")} {tt("Ablehnen")}</button>
                  </div>}
                  {darfIchSchreiben && ablOffen === r.id &&
                    <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap", gap: 6 }}>
                      {/* 04.09.2026, audit des champs (l.921) : l'étiquette
                          manquait ; la largeur (`flex:1 1 220px`) est juste et
                          ne bouge pas. */}
                      <label className="lbl" style={{ flex: "1 1 220px" }}>{tt("Warum wird die Rückgabe abgelehnt?")}
                        <input className="inp" data-anker="material-rueckgabe-ablehnen-grund" value={ablGrund}
                          onChange={(e) => setAblGrund(e.target.value)}
                          placeholder={tt("Warum wird die Rückgabe abgelehnt?")} /></label>
                      <FolgenTor geste="haus" folge={rueckFolge(r, "abgelehnt")} />
                      <button className="btn-mini red" data-anker="material-rueckgabe-ablehnen" disabled={busyId === r.id || !clean(ablGrund)}
                        onClick={() => pruefen(r, "abgelehnt", ablGrund)}>{tt("Ablehnung senden")}</button>
                      <button className="btn-ghost sm" disabled={busyId === r.id}
                        onClick={() => { setAblOffen(null); setAblGrund(""); }}>{tt("Abbrechen")}</button>
                      <div className="hint" style={{ flexBasis: "100%" }}>
                        {tt("Der Mitarbeiter behält das Material — ohne Grund weiß er nicht, was zu tun ist.")}</div>
                    </div>}
                </article>;
              })}</div>}

            {/* ============================================================
                04.09.2026, R7 — LES DÉCISIONS DÉJÀ PRISES, ET LEUR DÉMENTI.
                Une Rückgabe refusée laisse l'homme DÉBITEUR du matériel ;
                une Rückgabe libérée le décharge. Les deux se corrigent ici,
                avec motif obligatoire — nulle part ailleurs dans le dépôt.
                ============================================================ */}
            {entschiedeneRueckgaben.length > 0 &&
              <div style={{ marginTop: 16 }}>
                <div className="mat-pruef-label">{zeichen("🕓")} {tt("Zuletzt entschieden — Entscheidung änderbar")}</div>
                <div className="kf-liste" style={{ marginTop: 6 }}>{entschiedeneRueckgaben.map((r) => {
                  const a = artById.get(r.artikelId);
                  const frei = r.status === "akzeptiert";
                  return <div className={"kf-item " + (frei ? "gruen" : "rot")} key={"e-" + r.id}>
                    <div className="kf-item-h"><b className="kf-item-t">{zeichen("📦")} {artikelNameOder(a, r.artikelId)}</b>
                      <span className="grow" />
                      <span className={"kf-chip " + (frei ? "gruen" : "rot")}>
                        {frei ? tt("freigegeben") : tt("abgelehnt")}</span><WartetAufNetz schluessel="state:material" liste="rueckgaben" id={r.id} klasse="kf-chip orange" wort="noch nicht beim Server" /></div>
                    <div className="kf-item-z"><span><b>{r.menge}</b> {(a && a.einheit) || tt("Stück")}</span>
                      <span>{zeichen("👤")} {r.maName}</span><span>{zeichen("🚧")} {r.baustelle}</span>
                      <span>{zeichen("✅")} {r.pruefer || tt("—")}</span>
                      {r.pruefNotiz && <span>{zeichen("📝")} {r.pruefNotiz}</span>}
                      {r.ersteEntscheidung && <span className="fns">{zeichen("↩")} {tt("zuvor")}: {tt(r.ersteEntscheidung)}</span>}</div>
                    {darfIchSchreiben &&
                      <div className="kf-lt-akt no-print">
                        <button className="btn-ghost sm" disabled={busyId === r.id}
                          title={frei
                            ? tt("Die Freigabe war ein Irrtum — das Material bleibt dem Mitarbeiter zugeordnet")
                            : tt("Die Ablehnung war ein Irrtum — der Mitarbeiter wird entlastet")}
                          onClick={() => neuEntscheiden(r, frei ? "abgelehnt" : "akzeptiert")} data-anker="material.material.rueckgabe-neu-entscheiden" data-material-key={r.id}>
                          {zeichen("↩")} {tt("Entscheidung ändern")}</button>
                      </div>}
                  </div>;
                })}</div>
              </div>}
          </div>
        </section>}

      {tab === "bericht" &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("📋")}</span>
            <span className="sec-t">{tt("Bericht je Baustelle (für Teamleitung & Geschäftsführung)")} ({bericht.length})</span></div>
          <div className="sec-b">
            <div className="hint">{tt("Material je Baustelle: ausgegeben, zurückgegeben und noch offen. So ist klar, was wo ist und was ins Lager zurück muss.")}</div>
            {!bericht.length
              ? <LeerOderFehlerSchalter quelle={MATERIAL_KEY}><div className="empty"><span className="empty-ic">📋</span>{wfKey ? tt(LEER_KW) : tt(leerSatz("Noch keine Materialbewegungen erfasst.", QUELLE.material))}</div></LeerOderFehlerSchalter>
              : <div className="kf-liste" style={{ marginTop: 10 }}>
                  {bericht.map((g) => (
                    <div key={g.baustelle} className={"kf-item " + (g.offen > 0 ? "orange" : "gruen")}>
                      <div className="kf-item-h"><b className="kf-item-t">{zeichen("🚧")} {g.baustelle}</b>
                        <span className="grow" />
                        <span className="kf-chip grau" title={tt("ausgegeben")}>➡ {einheitenWort(g.einheiten && g.einheiten.ausgegeben)}</span>
                        <span className="kf-chip grau" title={tt("zurückgegeben")}>{zeichen("↩")} {einheitenWort(g.einheiten && g.einheiten.zurueck)}</span>
                        <span className={"kf-chip " + (g.offen > 0 ? "rot" : "gruen")}>{tt("offen")} {einheitenWort(g.einheiten && g.einheiten.offen)}</span>
                      </div>
                      <div className="kf-item-z" style={{ flexWrap: "wrap", gap: 4 }}>
                        {g.posten.filter((p) => p.offen > 0).map((p) => (
                          <span key={p.artikelId || p.name} className="kf-chip grau" style={{ fontSize: "var(--fs-xs)" }}>{p.name}: {p.offen}{einheitZusatz(p)}
                            {/* Cahier §8 : transfert d'une Baustelle à l'autre — deux noms + motif. */}
                            {transferZeigen && <button className="linkbtn no-print" style={{ marginLeft: 4 }} disabled={transferAus}
                              title={ttTransfer(transferAus)}
                              onClick={() => setTransfer({ artikelId: p.artikelId, artikel: p.name,
                                von: g.baustelle, max: p.offen, menge: p.offen, nach: "", grund: "",
                                empfaenger: "", zustand: "einsatzbereit", abwGrund: "", foto: null })}>⇄ {tt("Transferieren")}</button>}</span>
                        ))}
                        {!g.posten.some((p) => p.offen > 0) && <span className="fns">✓ {tt("alles zurück")}</span>}
                      </div>
                      {/* n143 : le formulaire vit maintenant dans transferFormular,
                          rendu ICI et dans la liste operationnelle Material draussen. */}
                      {transferFormular(g.baustelle)}
                    </div>
                  ))}
                </div>}
          </div>
        </section>}

      {tab === "journal" &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("🕓")}</span>
            <span className="sec-t">{tt("JOURNAL — MATERIALBEWEGUNGEN")} ({journal.length})</span>
            <span className="grow" />
            {/* 04.09.2026, constructeur B — l'écran des Ausgaben PLANIFIÉES.
                Le bouton ne se montre que s'il y a quelque chose à montrer :
                un filtre qui ne filtre rien est un bouton mort. */}
            {geplanteAnzahl > 0 && <button className={"btn-mini no-print" + (nurGeplant ? " on" : "")}
              onClick={() => setNurGeplant((v) => !v)}>
              {zeichen("📅")} {tt("Nur geplante Ausgaben")} ({geplanteAnzahl})</button>}</div>
          <div className="sec-b">
            {admin && <div className="mat-admin-danger no-print" style={{marginBottom:10}}><div className="mat-audit-row"><b>{zeichen("🔐")} {tt("Administrator-Werkzeuge")}</b><span className="grow"/>
              <button className="btn-mini red" data-anker="chefin-material-admin" onClick={journalLeeren}>{tt("Material-Dashboard zurücksetzen")}</button></div>
              <div className="fns">{tt("Jede Löschung wird mit Name, Zeitpunkt, Grund und den gelöschten Daten im Audit dokumentiert.")}</div><Papierkorb1224 art="journal" mat={mat} akteur={wer} toast={toast} /></div>}
            {!journal.length
              ? <LeerOderFehlerSchalter quelle={MATERIAL_KEY}><div className="empty"><span className="empty-ic">🕓</span>{wfKey ? tt(LEER_KW) : tt(leerSatz("Noch keine Bewegungen erfasst.", QUELLE.material))}</div></LeerOderFehlerSchalter>
              : <div className="table-scroll tbl-karten mv-journal-wrap" data-anker="material.journal.liste"><table className="tbl mv-journal">
                  <thead><tr><th>{tt("Wann")}</th><th>{tt("Aktion")}</th><th>{tt("Material")}</th>
                    <th className="r">{tt("Menge")}</th><th>{tt("Baustelle")}</th><th>{tt("Empfänger")}</th><th>{tt("Zustand / Dokumentation")}</th><th/></tr></thead>
                  <tbody>{journal.map((b) => (
                    <tr key={b.id} className={[b.storniert ? "storniert" : "", b.fehlgeschlagen ? "fehlgeschlagen" : ""].filter(Boolean).join(" ") || undefined} data-material-key={b.id} data-anker={b.austrittOffen ? "material-mitarbeiter-entfernt" : undefined}>
                      <td className="fns" data-l={tt("Wann")} style={{ whiteSpace: "nowrap" }}>{zeitLang(b.ts)}</td>
                      {/* 04.09.2026, constructeur B — les deux types NOMMÉS de
                          la perte portent leur nom dans la colonne Aktion :
                          un Verlust n'est pas une Rückgabe, et le journal ne
                          doit jamais les confondre à l'œil. */}
                      <td data-l={tt("Aktion")}>{b.typ === "verlust" ? "✖ " + tt("Verlust")
                        : b.typ === "schaden" ? "💥 " + tt("Schaden")
                        : b.typ === "rueckgabe" ? "↩ " + tt("Rückgabe") : "➡ " + tt("Ausgabe")}
                        {b.storniert && <span className="wchip red mv-storno" title={(b.storniertGrund||"")+(b.storniertVon?` · ${b.storniertVon}`:"")}>{tt("storniert")}</span>}
                        {b.fehlgeschlagen && <span className="wchip amber mv-fehl" title={(b.fehlgeschlagenGrund||"")+(b.fehlgeschlagenVon?` · ${b.fehlgeschlagenVon}`:"")}>{tt("fehlgeschlagen")}</span>}</td>
                      <td className="b" data-l={tt("Material")}>{artikelNameOder(artById.get(b.artikelId), b.artikelId)}</td>
                      <td className="r tnum" data-l={tt("Menge")}>{b.menge}</td>
                      <td className="fns" data-l={tt("Baustelle")}>{b.baustelle || "—"}</td>
                      {/* 09.08 : l'AUTEUR n'est pas le DESTINATAIRE.
                          Le repli `b.empfaenger || b.wer` affichait celui qui
                          avait saisi l'écriture dans la colonne « Empfänger ».
                          Sur une ligne de Rückgabe, `empfaenger` est null par
                          construction — le journal montrait donc l'opérateur,
                          en l'occurrence l'adresse e-mail du compte connecté,
                          dans un tableau destiné à « Teamleitung &
                          Geschäftsführung ». Faux, et une donnée personnelle
                          exposée pour rien. Un retour n'a pas de destinataire :
                          il va au Lager, et c'est ce qu'on écrit. L'auteur
                          garde sa place — dans la colonne Documentation, là où
                          il appartient. */}
                      <td className="fns" data-l={tt("Empfänger")}>{b.empfaenger || (b.typ === "rueckgabe" ? tt("Lager") : "—")}</td>
                      <td className="fns" data-l={tt("Zustand / Dokumentation")}><div className="mv-doku"><div><b>{tt(zustandWort(b.zustand || "einsatzbereit"))}</b>{b.notiz ? ` · ${b.notiz}` : ""}</div>
                        {b.wer ? <div className="mv-doku-meta">{tt("erfasst von")} {b.wer}</div> : null}
                        <div className="mv-doku-chips">
                        {b.quelle === "transfer" && <span className="wchip blue" style={{marginLeft:4}}>⇄ {tt("Transfer")}</span>}
                        {b.quelle === "storno" && <span className="wchip amber" style={{marginLeft:4}}>{tt("Storno-Rückbuchung")}</span>}
                        {/* n°148, face ② — UNE VALEUR QUE PERSONNE NE LIT.
                            `storniert`, `annahme` et `quelle` avaient chacun
                            leur marqueur ; `fehlgeschlagen` n'en avait AUCUN.
                            Une Ausgabe échouée restait donc « visible » — mais
                            visible comme une Ausgabe valide. Le Wortlaut du
                            TEST 47 demande qu'elle reste visible ; rester
                            visible sans dire ce qu'on est, ce n'est pas
                            rester, c'est tromper. */}
                        {b.quelle === "fehlschlag" && <span className="wchip amber" style={{marginLeft:4}}>{tt("Fehlschlag-Rückbuchung")}</span>}
                        {b.annahme === "teilweise" && <span className="wchip amber" style={{marginLeft:4}}>{tt("teilweise erhalten")} ({b.mengeErhalten})</span>}
                        {b.annahme === "abgelehnt" && <span className="wchip red" style={{marginLeft:4}}>{tt("Annahme abgelehnt")}</span>}
                        </div>
                        {b.quelle === "rueckgabe_pruefung" && <div className="mat-pruef-details" style={{marginTop:4}}>
                          <span>✓ {tt("Rückgabe freigegeben")}{b.freigegebenVon ? ` · ${b.freigegebenVon}` : ""}</span>
                          {b.pruefTs && <span>{zeitLang(b.pruefTs)}</span>}
                          {b.pruefNotiz && <span>{b.pruefNotiz}</span>}
                        </div>}
                        {/* 04.09.2026, constructeur B — CE QUI A ÉTÉ CORRIGÉ SE
                            VOIT. Une pièce corrigée qui ressemble à une pièce
                            de première main, c'est une pièce qui ment : la
                            Menge d'avant, la réponse d'avant et le Storno levé
                            restent lisibles sur la ligne, avec leur motif. */}
                        {b.mengeVorher != null && <span className="wchip amber" style={{marginLeft:4}}
                          title={(b.mengeKorrigiertGrund||"")+(b.mengeKorrigiertVon?` · ${b.mengeKorrigiertVon}`:"")}>
                          ✎ {tt("Menge korrigiert")} ({b.mengeVorher} → {b.menge}{einheitZusatz(artById.get(b.artikelId))})</span>}
                        {b.ersteAnnahme && <span className="wchip amber" style={{marginLeft:4}}
                          title={(b.annahmeKorrigiertGrund||"")+(b.annahmeKorrigiertVon?` · ${b.annahmeKorrigiertVon}`:"")}>
                          ✎ {tt("Annahme korrigiert")} ({tt(b.ersteAnnahme)} → {tt(b.annahme)})</span>}
                        {b.stornoAufgehobenTs && <span className="wchip blue" style={{marginLeft:4}}
                          title={(b.stornoAufgehobenGrund||"")+(b.stornoAufgehobenVon?` · ${b.stornoAufgehobenVon}`:"")}>
                          ↺ {tt("Storno aufgehoben")}</span>}
                        {b.geplantFuer && <span className="wchip blue" style={{marginLeft:4}}>{zeichen("📅")} {tt("geplant für")} {b.geplantFuer}</span>}{uebergabeWort(b) && <span className="wchip blue" style={{marginLeft:4}} data-anker="material-verlauf-uebergabe">{tt(uebergabeWort(b))}</span>}
                        {b.fotoId && <button className="linkbtn no-print" onClick={()=>dokumentOeffnen(b.fotoId, b.fotoName)}>{zeichen("📎")} {tt("Foto öffnen")}</button>}
                      </div></td>
                      {/* n°148 : cette colonne n'est plus réservée aux outils
                          🔐. Déclarer qu'une livraison n'est jamais arrivée est
                          du travail matériel ORDINAIRE — le Wortlaut du TEST 47
                          l'adresse au Material-Manager. Les gestes
                          administratifs (Storno, suppression de ligne) restent
                          gated `admin` À L'INTÉRIEUR ; seul le Fehlschlag est
                          ouvert. L'écran entier exige déjà le rôle Material. */}
                      <td className="no-print" data-l={tt("Aktionen")}>
                        {/* 04.09 (responsive, règle c) : la colonne d'actions
                            du journal porte jusqu'à SEPT boutons ; ils vivent
                            dans `.kf-lt-akt` — repli, gouttière, et 44 px de
                            haut sous 820 px. */}
                        <div className="kf-lt-akt">
                        {/* n°148, face ① — LE DÉCLENCHEUR MANQUANT.
                            `fehlschlagVerbuchen` fait tout ce qu'il faut et
                            n'était appelé QUE par la veille automatique des
                            14 jours, signée « System (automatisch) ». Un
                            Manager qui SAIT aujourd'hui que rien n'est arrivé
                            n'avait aucun moyen de l'écrire — il devait
                            attendre deux semaines, ou détourner le Storno, qui
                            affirme autre chose : « nous avons annulé », et non
                            « ça n'est pas arrivé ». Ici, par mouvement : aucune
                            ambiguïté de cible (leçon du n°147). */}
                        {/* MÊME CIBLE QUE LA VEILLE AUTOMATIQUE, au délai près
                            (`fehlgeschlageneKandidaten`, logic.js ~579). Le
                            `uebergabeArt === "depot"` n'est pas décoratif :
                            `fehlschlagVerbuchen` rembourse `zahl(alt.menge)`
                            SANS plafond `draussen` — contrairement au Storno.
                            Offrir le geste sur une sortie « direkt » déjà
                            soldée rembourserait une seconde fois et GONFLERAIT
                            le stock. Une remise déposée que personne n'a
                            répondue est, elle, réellement encore dehors. */}
                        {/* n°311 (21.08) — LA DERNIÈRE PHRASE CI-DESSUS ÉTAIT
                            FAUSSE, ET LA PRODUCTION L'A DIT. Une remise sans
                            réponse peut avoir vu sa marchandise revenir (retour
                            au comptoir, Umbuchung qui rend sur le chantier
                            source). Les TROIS boutons offerts le 21.08 portaient
                            les TROIS remises fantômes — T6-BAU-AUSFALL, T8-BAU-
                            KASKADE, T12-B — et aucune légitime : chacune aurait
                            remboursé une pièce déjà au Lager. On pose donc la
                            question du STOCK, pas celle du registre. */}
                        {/* n°314 (21.08) — LA BOÎTE ANNONÇAIT L'IDENTITÉ, PAS
                            CE QUI RENTRE. `b.menge` est la quantité de
                            l'ÉCRITURE d'origine (4) ; depuis le n°312 le geste
                            plafonne à ce qui est ENCORE dehors (2). Accolé à
                            « das Material wird ins Lager zurückgebucht », ce 4
                            se lit comme la quantité qui revient : un magasinier
                            qui attend 4 pièces au Lager en compte 2. Rien
                            n'était perdu — le stock final était juste — mais la
                            phrase, elle, était fausse.
                            LA RÈGLE EXISTAIT DÉJÀ DANS CE FICHIER : le Storno
                            de position (l. ~294, n°261) calcule sa portée AVANT
                            le geste et l'écrit dans la boîte. Ici la même
                            autorité, celle que la porte plafonne et que la carte
                            du salarié affiche (n°312) : `uebergabeUnterwegsMenge`.
                            L'écart n'est pas plafonné en silence, il est NOMMÉ
                            (« 2/4 » + la phrase), comme la ligne de journal le
                            fait déjà après coup. */}
                        {uebergabeNochUnterwegs(b, bewegungen) && darfIchSchreiben &&
                          <button className="linkbtn no-print" title={wohinStrittig(b)
                            || tt("Ausgabe als fehlgeschlagen melden — das Material kehrt ins Lager zurück, die Buchung bleibt sichtbar und markiert")}
                            data-anker="material.material.fehlschlag-verbuchen" onClick={async()=>{
                              // Relu À LA SECONDE DU CLIC, pas au rendu : entre
                              // l'affichage de la liste et le geste, une remise
                              // au comptoir peut être passée.
                              const draussen=uebergabeUnterwegsMenge(b, bewegungen);const gesamt=mengeZahl(b.menge);
                              // n°317, BALAYAGE DE FAMILLE — même forme que le
                              // Storno deux lignes plus bas. Le bouton est bien
                              // masqué au rendu (n°311), mais ce prédicat-là est
                              // VIEUX d'un rendu ; la valeur ci-dessus est relue
                              // à la seconde du clic, et c'est elle qui décide.
                              // Si elle est tombée à zéro entre-temps, la porte
                              // (repository l. ~438) refusera après le motif :
                              // on refuse donc AVANT, avec le mot de la porte.
                              if(!(draussen>0))return toast&&toast(tt("Das Material dieser Übergabe ist bereits zurück im Lager — nichts zurückzubuchen"),"warn");
                              const fo=folgeFuer(transferQuelle(b, bewegungen)?"mat_transfer":"mat_storno",{artikelId:b.artikelId,menge:draussen,baustelle:b.baustelle,nach:transferQuelle(b, bewegungen)||"",person:b.absender||""},"Melden");const a=await frage({folgen:fo,titel:tt("Warum ist die Ausgabe nicht angekommen?"),
                              // `b.artikel` n'existe pas sur un mouvement — c'est
                              // `artikelId`. La boîte affichait « · 2 · T12-C »,
                              // sans dire DE QUOI on parle. Même motif que
                              // `journalLoeschen` (l. ~317), qui le fait bien.
                              text:`${artikelNameOder(artById.get(b.artikelId), b.artikelId)} · ${draussen}${draussen<gesamt?`/${gesamt}`:""} · ${b.baustelle||"—"}`,
                              // La phrase ne parle QUE du cas dont elle parle :
                              // « une PARTIE seulement » suppose qu'il en reste
                              // une. À zéro, le nombre `0/n` dit déjà tout, et
                              // la porte refusera avec son propre motif.
                              // 05.09.2026 · S42 (confirmation) — LES DEUX PHRASES
                              // DE CETTE FEUILLE DISAIENT « ins Lager » ALORS QUE
                              // LA PORTE, DEPUIS CE MATIN, N'Y REMET RIEN quand la
                              // remise vient d'un TRANSFERT : elle repose le
                              // reliquat EN LITIGE sur la Baustelle source
                              // (`fehlschlagVerbuchen`, `zurueckAufQuelle`). Le
                              // plafond « nur diese Menge » se lit déjà dans le
                              // `text` ci-dessus (« 2/6 ») ; c'est la DESTINATION
                              // qui était fausse, et elle seule change.
                              details:wohinStrittig(b)
                                ||(tt("Das Material wird ins Lager zurückgebucht. Die Ausgabe bleibt stehen, als fehlgeschlagen markiert.")
                                +(draussen>0&&draussen<gesamt?`\n⚠ ${tt("Nur ein Teil ist noch draußen — nur diese Menge kehrt ins Lager zurück.")}`:"")),
                              eingabe:{label:tt("Grund (Pflicht)"),pflicht:true},gefahr:false,okLabel:tt("Fehlschlag melden")});
                              if(!a||!a.ok||!String(a.text).trim())return;
                              try{await mat.fehlschlagVerbuchen(b.id, wer, a.text);folgeTun(fo);
                                // S42 (confirmation) : le toast nomme la vraie
                                // destination — le comptoir, ou le litige sur A.
                                const strittigAuf=transferQuelle(b, bewegungen);
                                toast&&toast(strittigAuf
                                  ?`${tt("Nicht angekommen")} ✓ · ${tt("Ausgabe in Prüfung")}: ${strittigAuf}`
                                  :tt("Fehlschlag gebucht — Material zurück im Lager ✓"));}
                              catch(err){toast&&toast(err.message,"err");}}}>⚠ {tt("Nicht angekommen")}</button>}
                        {/* ============================================================
                            04.09.2026, constructeur R6 — LE RETOUR DU FEHLSCHLAG.

                            Audit ENTSCHEIDUNGEN-OHNE-RUECKWEG §3 : ce Fehlschlag
                            est « posable par un AUTOMATE SEUL » (la veille des 14
                            jours, l.94, signe « System (automatisch) ») et l'audit
                            le classe IRRÉVERSIBLE — aucun écran, aucune porte. Or
                            il écrit sur la ligne d'un homme que la remise a
                            ÉCHOUÉ. Un homme qui a bien reçu son matériel et n'a
                            simplement pas répondu à l'écran restait accusé.

                            Le geste est réservé à `admin` — comme le Storno juste
                            en dessous : c'est la même famille (défaire une
                            écriture comptable), donc le même rôle.
                            ============================================================ */}
                        {(admin || darfStorno) && b.typ === "ausgabe" && b.fehlgeschlagen && !b.storniert &&
                          <button className="linkbtn no-print" data-anker="material.material.fehlschlag-aufheben" title={tt("Der Fehlschlag war ein Irrtum — die Übergabe gilt wieder als unterwegs")}
                            onClick={async()=>{
                              // n°314 / n°148 : la boîte NOMME l'objet qu'elle
                              // engage — même autorité que les deux boîtes
                              // voisines, nommée ici avant l'appel pour ne pas
                              // se faire compter comme l'une d'elles.
                              const artName=artikelNameOder(artById.get(b.artikelId), b.artikelId);
                              const fo=folgeFuer("mat_storno_auf",{artikelId:b.artikelId,menge:b.menge,baustelle:b.baustelle,person:b.empfaenger||""},"Aufheben");const a=await frage({folgen:fo,titel:tt("Fehlschlag aufheben — warum?"),
                                text:`${artName} · ${b.baustelle||"—"}`,
                                details:tt("Die Gegenbuchung wird zurückgenommen: das Material gilt wieder als unterwegs. Beide Schritte bleiben im Verlauf."),
                                eingabe:{label:tt("Grund (Pflicht)"),pflicht:true},okLabel:tt("Fehlschlag aufheben")});
                              if(!a||!a.ok||!String(a.text).trim())return;
                              try{await mat.fehlschlagAufheben(b.id, wer, a.text, { rolle: drole });folgeTun(fo);toast&&toast(tt("Fehlschlag aufgehoben — die Übergabe ist wieder unterwegs ✓"));}
                              catch(err){toast&&toast(err.message,"err");}}}>↺ {tt("Fehlschlag aufheben")}</button>}
                        {/* n°314, BALAYAGE DE FAMILLE — même défaut, deux
                            lignes plus bas. `ausgabeStornieren` plafonne LUI
                            AUSSI (repository l. ~583 : `Math.min(zahl(menge),
                            draussen)`, où `draussen` est le stand de la
                            POSITION, pas la part de cette remise). L'annonce lit
                            donc exactement la même autorité que la porte, calcul
                            pour calcul — une seule règle, deux lecteurs. */}
                        {(admin || darfStorno) && b.typ === "ausgabe" && !b.storniert &&
                          <button className="linkbtn no-print" data-anker="material-storno-position" data-id={b.id} title={tt("Ausgabe stornieren — Menge kehrt ins Lager zurück, die Buchung bleibt dokumentiert")}
                            onClick={async()=>{
                              const stand=stornoStand(artikelStand(artById.get(b.artikelId), bewegungen), b, bewegungen); // 27.10.2026 · audit n°1 — le chantier vu par CETTE sortie, comme la porte
                              const k=Object.keys(stand.jeBaustelle).find((x)=>normName(x)===normName(b.baustelle));
                              const gesamt=mengeZahl(b.menge);const rueck=Math.min(gesamt, k?stand.jeBaustelle[k]:0);
                              // n°317 — LE REFUS VIENT AVANT LA QUESTION.
                              // Le plafond est déjà calculé ici, à la seconde du
                              // clic, et la porte (`repository.js` l. ~584) refuse
                              // quand il vaut 0 : « Nichts mehr draußen ». La
                              // boîte s'ouvrait quand même, le motif restait
                              // `Pflicht`, et le refus tombait APRÈS la phrase
                              // tapée. Mesuré le 21.08 sur ce Journal : 21 des
                              // 39 boutons ↩ Storno étaient morts (les paires
                              // hors « RÜCKGABEN OFFEN »). Rien n'était perdu —
                              // c'est du temps volé, et un refus qui arrive trop
                              // tard pour servir à quelque chose.
                              // MÊME MOT QUE LA PORTE : une seule règle, deux
                              // lecteurs — comme le n°314 l'a fait pour l'annonce.
                              // LE BOUTON N'EST PAS MASQUÉ, et c'est délibéré :
                              // `rueck` lit le stand de la POSITION, qui remonte
                              // dès qu'une Ausgabe repart ; un prédicat de rendu
                              // ne se relit pas au moment du geste (la leçon du
                              // n°311, et la phrase du Fehlschlag juste au-dessus).
                              // Le site de POSITION (l. ~305, n°261) tranche déjà
                              // ainsi, mot pour mot.
                              if(!(rueck>0))return toast&&toast(tt("Nichts mehr draußen — bereits zurückgebucht"),"warn");
                              // 04.09.2026 (règle 1 de Proprietaire) — audit A2-34 :
                              // « Grund des Stornos? » ne POSAIT PAS de
                              // question de confirmation ; on demandait un
                              // motif pour un geste jamais annoncé. Le titre
                              // demande maintenant si l'on est sûr, et nomme
                              // l'acte ; le motif reste obligatoire.
                              const fo=folgeFuer("mat_storno",{artikelId:b.artikelId,menge:rueck,baustelle:b.baustelle},"Stornieren");const a=await frage({folgen:fo,titel:tt("Diese Ausgabe wirklich stornieren?"),
                              // Même défaut, trouvé au balayage : ce bouton
                              // n'a JAMAIS nommé son article non plus.
                              text:`${artikelNameOder(artById.get(b.artikelId), b.artikelId)} · ${rueck}${rueck<gesamt?`/${gesamt}`:""} · ${b.baustelle||"—"}`,
                              // Mesuré à l'écran le 21.08 sur une Ausgabe dont
                              // tout était rentré : `0/4` + « une PARTIE
                              // seulement est encore dehors » — le nombre disait
                              // vrai, la phrase sur-promettait. Elle ne sort
                              // donc que lorsqu'il RESTE quelque chose.
                              details:(rueck>0&&rueck<gesamt?`⚠ ${tt("Nur ein Teil ist noch draußen — nur diese Menge kehrt ins Lager zurück.")}\n`:"")
                              // 04.09.2026 : la gravité se dit HONNÊTEMENT. Le
                              // Storno n'est pas irréversible — « ↺ Storno
                              // aufheben » vit deux boutons plus loin (ronde 7)
                              // — donc pas un mot d'irréversible ici.
                              +tt("Die Menge wird sofort ins Lager zurückgebucht. Beide Schritte bleiben im Verlauf."),
                              gefahr:true,
                              eingabe:{label:tt("Grund"),pflicht:true},okLabel:tt("Stornieren")});
                              if(!a||!a.ok||!String(a.text).trim())return;const grund=a.text;
                              try{await mat.ausgabeStornieren(b.id, wer, grund, { rolle: drole });folgeTun(fo);toast&&toast(tt("Storniert — Menge zurück im Lager ✓"));}
                              catch(err){toast&&toast(err.message,"err");}}}>↩ {tt("Storno")}</button>}
                        {/* ============================================================
                            04.09.2026, constructeur B — LES QUATRE PORTES DE
                            L'ARGENT, sur la ligne qu'elles engagent.

                            Le DROIT décide de l'affichage (`darfIchSchreiben`,
                            domaine `material`) et la porte le rejuge : un
                            bouton caché n'est pas une garde, c'est une
                            politesse. Le mois clos, lui, ne se lit qu'à la
                            porte — un mois se ferme entre le rendu et le clic.
                            ============================================================ */}
                        {darfIchSchreiben && !b.storniert && !b.fehlgeschlagen && b.einheitNr == null &&
                          <button className="linkbtn no-print" title={tt("Die gebuchte Menge war falsch — sie lässt sich korrigieren, die Buchung bleibt stehen")}
                            onClick={()=>mengeKorrigieren(b)} data-anker="material.material.bewegung-menge-korrigieren">✎ {tt("Menge")}</button>}
                        {darfIchSchreiben && b.typ === "ausgabe" && b.storniert &&
                          <button className="linkbtn no-print" title={tt("Der Storno war ein Irrtum — die Ausgabe gilt wieder")}
                            onClick={()=>stornoAufheben(b)} data-anker="material.material.storno-aufheben">↺ {tt("Storno aufheben")}</button>}
                        {darfIchSchreiben && b.typ === "ausgabe" && b.annahme && !b.storniert && <>
                          {b.annahme !== "voll" && <button className="linkbtn no-print"
                            title={tt("Die Antwort des Mitarbeiters war falsch erfasst — doch vollständig angenommen")}
                            onClick={()=>annahmeKorrigieren(b, "voll")} data-anker="material.material.annahme-korrigieren" data-wert="voll">✎ {tt("Doch voll erhalten")}</button>}
                          {b.annahme !== "abgelehnt" && <button className="linkbtn no-print"
                            title={tt("Die Antwort des Mitarbeiters war falsch erfasst — doch abgelehnt")}
                            onClick={()=>annahmeKorrigieren(b, "abgelehnt")} data-anker="material.material.annahme-korrigieren" data-wert="abgelehnt">✎ {tt("Doch abgelehnt")}</button>}
                          <button className="linkbtn no-print"
                            title={tt("Nur ein Teil wurde angenommen — die erhaltene Menge korrigieren")}
                            onClick={()=>annahmeKorrigieren(b, "teilweise")} data-anker="material.material.annahme-korrigieren" data-wert="teilweise">✎ {tt("Teilannahme")}</button>
                        </>}
                        {darfIchSchreiben && b.typ === "ausgabe" && !b.storniert && !b.fehlgeschlagen && <>
                          <button className="linkbtn no-print" data-anker="material-verlust-melden" title={tt("Das Material ist verschwunden — Bestand abschreiben, der Mitarbeiter ist entlastet")}
                            onClick={()=>verlustMelden(b, "verlust")}>✖ {tt("Verlust")}</button>
                          <button className="linkbtn no-print" data-anker="material-schaden-melden" title={tt("Das Material ist auf der Baustelle zerstört worden — Bestand abschreiben")}
                            onClick={()=>verlustMelden(b, "schaden")}>💥 {tt("Schaden")}</button>
                        </>}
                        {(admin || darfStorno) && <>{" "}<button className="linkbtn del" onClick={()=>journalLoeschen(b)} data-anker="material.material.bewegung-loeschen">🗑</button></>}
                        </div></td>
                    </tr>))}</tbody>
                </table></div>}
            {admin && mat.audit?.length>0 && <details className="hint" style={{marginTop:10}}><summary>{tt("Audit der administrativen Aktionen")} ({mat.audit.length})</summary>
              {mat.audit.slice().reverse().slice(0,80).map((a)=><div key={a.id} className="fns">{zeitLang(a.ts)} · <b>{a.wer||"—"}</b> · {a.aktion}{a.grund?` · ${a.grund}`:""}</div>)}</details>}
          </div>
        </section>}

      {tab === "artikel" && <>
        {/* 2 Lager (23.07) : Baustellen-Material et Büro/Firmen-Inventar
            (chaises, tables, ordis …) — mêmes QR, mêmes étiquettes en lot. */}
        <div className="seg2 no-print" style={{ marginBottom: 8 }}>
          {MAT_LAGER.map(([l, lb]) => {
            const n = inventar.filter((a) => artikelLager(a) === l).length;
            return <button key={l} className={lager === l ? "on" : ""} onClick={() => setLager(l)}>
              {matLagerIcon(l)} {tt(lb)} ({n})</button>;
          })}
        </div>
        <div className="plan-toolbar no-print mat-print-toolbar">
          <FilterSuche label={tt("Artikel / Code suchen")} platzhalter={tt("Artikel / Code suchen …")} wert={suche} setzen={setSuche} />{/* §17.20 : la barre de la maison — le champ a enfin un NOM (aria-label) et un « × » pour vider */}
          <JosanWahl className="inp" value={druckArt} onChange={(e) => { setDruckArt(e.target.value); setDruckWert(""); }}>
            <option value="alle">{tt("Alle Artikel")}</option><option value="kategorie">{tt("Nach Kategorie")}</option><option value="gruppe">{tt("Nach Gruppe")}</option>
          </JosanWahl>
          {druckArt !== "alle" && <JosanWahl className="inp" value={druckWert} onChange={(e) => setDruckWert(e.target.value)}>
            <option value="">{tt("Auswahl …")}</option>
            {(druckArt === "kategorie" ? kategorien : gruppen).map((x) => <option key={x} value={x}>{druckArt === "kategorie" ? tt(matKategorieLabel(x)) : x}</option>)}
          </JosanWahl>}
          {/* S38 (11.09.2026) — `druckGesperrt` couvrait DEUX refus très
              différents sous un seul gris : un lager vide, et une sélection
              pas encore faite. Chacun a maintenant sa phrase ; le troisième
              cas (« rien à imprimer ») garde celle de la pastille du n°289. */}
          <button className="btn-ghost sm" data-anker="material-etiketten-qr-einzel" onClick={() => etikettenDrucken()} disabled={druckGesperrt || !druckEtiketten}
            title={!inventar.length ? tt("Kein Artikel im Lager — nichts zu drucken")
              : (druckArt !== "alle" && !druckWert ? tt("Zuerst eine Auswahl treffen")
                : (!druckEtiketten ? tt("Keine Etiketten für diese Auswahl — nichts zu drucken") : ""))}>
            🖨 {tt("Etiketten drucken")}{druckGesperrt ? "" : ` (${druckEtiketten})`}</button>
          {/* n°289 : la porte se ferme ET dit pourquoi — quatre articles ATWS
              sélectionnés ouvraient une planche à zéro étiquette, sans un mot. */}
          {!druckGesperrt && !druckEtiketten
            && <span className="kf-chip rot">{zeichen("🚫")} {tt("Keine Etiketten für diese Auswahl — nichts zu drucken")}</span>}
        </div>
        {/* HOTFIX material-artikelweise (Inhaber 02.11.) : « le QR code c'est seulement pour les articles » — die Ausgabe-QR-Tafel je Baustelle wird nicht mehr gezeigt ; Daten und Türen bleiben. */}<QrDoppelte inventar={inventar} darf={darfIchSchreiben} NeuKnopf={QrNeuKnopf} knopfProps={{ mat, drole, toast }} />{admin && <div className="mat-qr-settings no-print"><b>◈ {tt("Individuelle QR-Codes je Kategorie")}</b>
          <div className="fns">{tt("Nur aktivierte Kategorien erhalten einen eigenen QR-Code pro physischem Stück, zum Beispiel GMSR 1 bis GMSR 6.")}</div>
          <div className="mat-qr-switches">{kategorien.map((k)=>{const on=!!mat.qrEinzelKategorien?.[k];return <label key={k} className={`mat-qr-switch ${on?"on":""}`}>
            <input type="checkbox" checked={on} onChange={(e)=>qrKategorieRuf(qrRufe,mat,k,e.target.checked,wer,toast)}/>{matKategorieIcon(k)} {tt(matKategorieLabel(k))}</label>;})}</div></div>}
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("📦")}</span>
            <span className="sec-t">{tt("ARTIKEL IM LAGER")} ({liste.length})</span></div>
          <div className="sec-b">
            {/* 05.09.2026, ronde PREMIUM — un état vide s'ÉCRIT : une forme
                (bord tireté, icône, respiration), pas une phrase perdue au
                milieu du blanc. Le mot est celui d'avant, à la lettre. */}
            {!liste.length
              ? <LeerOderFehlerSchalter quelle={MATERIAL_KEY}><div className="empty"><span className="empty-ic">📦</span>{tt(leerSatz("Noch keine Artikel im Bestand — im Tab „Bestand & Radar“ anlegen.", QUELLE.material))}</div></LeerOderFehlerSchalter>
              : <div className="mat-qr-grid">
                  {liste.map(({ a, st, code }) => (
                    <div key={a.id} className="kf-item mat-qr-karte">
                      <QrCode value={matDeepLink(a.id, undefined, null, matQrKennung(a))} size={96} badge={matKategorieIcon(a.kategorie)} />
                      <div>
                        <b>{a.name}</b>
                        <div className="fns">{code} · {matKategorieLabel(a.kategorie)}</div>
                        {/* n°287 : le code court n'est pas garanti unique. Là où
                            l'étiquette se fabrique, on DIT qu'elle est ambiguë —
                            sinon personne ne peut le corriger à la source. */}
                        {(() => { const zw = matCodeMehrdeutig(a, inventar);
                          return zw.length ? <div className="kf-chip rot">{zeichen("⚠")} {tt("Code nicht eindeutig")} · {tt("auch")}: {zw.join(" / ")}</div> : null; })()}{darfIchSchreiben && <div className="mat-qr-werkzeug"><QrNeuKnopf artikel={a} mat={mat} drole={drole} toast={toast} mehrdeutig={matCodeMehrdeutig(a, inventar).length > 0} /><QrCodeAendern artikel={a} inventar={inventar} mat={mat} drole={drole} toast={toast} /></div>}<QrVerlauf artikel={a} />
                        <div className="fns">{tt("Gruppe")}: <b>{a.gruppe || tt("Sonstiges")}</b></div>
                        <div className="fns"><b>{st.imLager}</b>{einheitZusatz(a)} {tt("im Lager")}{st.draussen ? ` · ${st.draussen}${einheitZusatz(a)} ${tt("draußen")}` : ""}</div>
                        {!!mat.qrEinzelKategorien?.[a.kategorie]&&<div className="kf-chip orange">{tt("Einzel-QR aktiv")} · {etikettenAnzahl(a,mat.qrEinzelKategorien)} {tt("Etiketten")}</div>}
                        <button className="btn-ghost sm" data-anker="material-ausgeben-direkt" data-artikel={a.id} style={{ marginTop: 4 }} onClick={() => {setAktivEinheit(null);setVorschlagAktion(null);setAktiv(a);}}>{tt(darfIchSchreiben ? "Ausgeben / Zurücknehmen" : "Details")}</button><VerbundenKnopf objekt={{ art: "artikel", id: a.id, name: a.name }} welt={artikelWelt} />
                        {/* Einzel-QR aktiv → imprime d'un coup TOUTES les étiquettes
                            individualisées de l'article (Nr. 1…N), sinon 1 étiquette.
                            n°289 : à Bestand 0 il n'y en a AUCUNE — le bouton ne
                            promet plus « Einzeletikett » pour ouvrir une page vide,
                            il se ferme et nomme son motif (loi du 09.08). */}
                        {(()=>{const n=etikettenAnzahl(a,mat.qrEinzelKategorien);
                          return <>
                            {!n && <div className="kf-chip rot">{zeichen("🚫")} {tt("Kein Bestand — keine Einzel-Etiketten")}</div>}
                            {/* S38 — SOURCE UNIQUE : la pastille 🚫 juste
                                au-dessus porte déjà cette phrase. */}
                            <button className="linkbtn" style={{ marginTop: 4 }} disabled={!n}
                              title={n ? "" : tt("Kein Bestand — keine Einzel-Etiketten")}
                              onClick={() => etikettenDrucken(a)}>
                              🖨 {n>1?`${n} ${tt("Etiketten auf einmal drucken")} (Nr. 1–${n})`:tt("Einzeletikett")}</button>
                          </>;})()}
                      </div>
                    </div>
                  ))}
                </div>}
          </div>
        </section>
      </>}

      {aktiv && (
        <MaterialAktionSheet artikel={aktiv} bewegungen={bewegungen} baustellen={baustellen} mitarbeiter={mitarbeiter}
          wer={wer} mat={mat} toast={toast} einheitNr={aktivEinheit} darfSchreiben={darfIchSchreiben}
          vorgabe={vorschlagAktion ? {...vorschlagAktion.aktion,baustelle:vorschlagAktion.baustelle,menge:vorschlagAktion.menge} : geplanteAusgabe(aktiv,weeks,bewegungen)}
          startModus={vorschlagAktion?.aktion?.typ || null} onPlanMengeAendern={onPlanMengeAendern} geplanteAuf={geplanteAuf}
          // BUGS-947 · S172-6 — LA BUCHUNG EST PASSEE, LE VORSCHLAG NE DOIT
          // PAS RESTER OUVERT EN SILENCE. Le mouvement est DEJA ecrit quand
          // cette ligne s'execute (`bereitsGebucht: true`). Si la cloture du
          // Vorschlag echoue, l'AktionSheet attrape le refus et affiche son
          // toast d'erreur — le magasinier lit « ca n'a pas marche » alors que
          // la sortie est faite, et le radar reproposera le MEME Vorschlag.
          // Deux sorties pour un seul besoin. La cloture a donc son propre
          // essai : le Vorschlag se referme toujours a l'ecran, et l'echec se
          // NOMME pour ce qu'il est — « gebucht, mais le Vorschlag reste ».
          onGebucht={vorschlagAktion ? async()=>{
            try {
              await mat.vorschlagEntscheiden({vorschlag:vorschlagAktion,status:"akzeptiert",wer,
                notiz:"QR-Prozedur vollständig durchgeführt",empfaenger:vorschlagAktion.empfaenger,bereitsGebucht:true});
            } catch (e) {
              // La buchung a eu lieu ; seul le classement du Vorschlag a
              // manque. Les trois libelles existent deja dans les cinq langues.
              toast && toast(`${tt("Gebucht")} · ${tt("Vorschlag")}: ${tt(e.message)}`, "warn");
            } finally { setVorschlagAktion(null); }
          } : null}
          onClose={() => {setAktiv(null);setAktivEinheit(null);setVorschlagAktion(null);}} />
      )}
      {scan && (
        <MaterialScan inventar={inventar} toast={toast}
          onErkannt={(id,unit) => { setScan(false); const a = inventar.find((x) => x.id === id); if (a) {setAktivEinheit(unit);setVorschlagAktion(null);setAktiv(a);} }}
          onClose={() => setScan(false)} />
      )}
      {vorschau && <DateiVorschau file={vorschau} name={vorschau.name} onClose={() => setVorschau(null)} />}
    </>}</div>
  );
}

// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°7 (QR) — UN GESTE SUR LA CASE, UNE CLEF.
//
//  La porte `qrEinzelKategorieSetzen` reconnaît un second départ du même
//  geste par la clef de l'ÉMETTEUR (Gate Sweep ① du 24.10) ; la case n'en
//  envoyait aucune et n'avait pas de verrou : un double déclenchement (double
//  tap, rebond tactile) écrivait deux décisions à l'audit et au Verlauf.
//
//  Le verrou est un REF, posé AVANT le premier await — un `useState` ne se
//  relit qu'au rendu suivant, et deux départs du même tick le voient encore
//  ouvert. Il est tenu par geste (catégorie × valeur) : un second départ du
//  même geste en vol rend le MÊME envoi ; il se relâche au retour, et le geste
//  suivant frappe sa propre clef. Un refus de la porte se dit (toast), il ne
//  s'avale pas en promesse rejetée.
// eslint-disable-next-line react-refresh/only-export-components -- vorbestehend (Basis ad11ace5f), Helfer neben dem Schirm
export function qrKategorieRuf(rufe, mat, kategorie, aktiv, wer, toast = null) {
  const schluessel = `${kategorie}:${aktiv ? 1 : 0}`;
  const offen = rufe.current.get(schluessel);
  if (offen) return offen;
  const ruf = (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID() : "qr-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
  const lauf = Promise.resolve()
    .then(() => mat.qrEinzelKategorieSetzen(kategorie, aktiv, wer, ruf))
    .catch((e) => { if (toast) toast(tt(e && e.message ? e.message : String(e)), "err"); })
    .finally(() => { rufe.current.delete(schluessel); });
  rufe.current.set(schluessel, lauf);
  return lauf;
}

// ============================================================
//  K4-QR-NEU · 30.10.2026 — LE BOUTON « NEUEN QR-CODE ERZEUGEN ».
//  Deux temps : la question (l'ancien Etikett devient caduc), puis l'envoi
//  par la porte `inventarSpeichern` avec `qrNeu` et la Kennung que l'écran
//  montre (`qrErsetzt`) : un double clic ou un second poste ne tire pas deux
//  codes. Pendant l'envoi le bouton est fermé ; un refus est dit.
// ============================================================
function QrNeuKnopf({ artikel, mat, drole, toast = null, mehrdeutig = false }) {
  const [frage, setFrage] = useState(false);
  const [busy, setBusy] = useState(false);
  const los = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const neu = await mat.inventarSpeichern({ ...artikel, rolle: drole, qrNeu: true, qrErsetzt: matQrKennung(artikel) });
      toast && toast(`${tt("Neuer QR-Code erzeugt")}: ${matArtikelCode(neu || artikel)} — ${tt("bitte das neue Etikett drucken")}`);
      setFrage(false);
    } catch (e) {
      toast && toast(tt(String((e && e.message) || "Fehler")), "err");
    } finally { setBusy(false); }
  };
  if (!frage) return (
    <button className={(mehrdeutig ? "btn-ghost sm" : "linkbtn") + " mat-qr-neu-knopf"} data-anker="material.qr-neu"
      onClick={() => setFrage(true)}>↻ {tt("Neuen QR-Code erzeugen")}</button>
  );
  return (
    <div className="kf-chip orange" role="group" data-anker="material.qr-neu-frage">
      {tt("Das alte Etikett wird ungültig. Neuen QR-Code erzeugen?")}{" "}
      <button className="btn-ghost sm" disabled={busy} data-anker="material.qr-neu-ja" onClick={los}>{tt("Ja, neu erzeugen")}</button>{" "}
      <button className="linkbtn" disabled={busy} onClick={() => setFrage(false)}>{tt("Abbrechen")}</button>
    </div>
  );
}

// ============================================================
//  11.11.2026 · BUGS-947 · S169-4/6 (fenêtre c-material), EN FIN DE FICHIER
//  POUR NE DÉPLACER AUCUNE LIGNE CITÉE (les ancres de ce fichier sont relevées
//  avec leur numéro de ligne par la table FAKTEN du Gate Sweep).
//
//  « 77 Stück » sur un parc qui tient des Meter, des Rollen et des Box était un
//  fait que personne n'a mesuré : le Kopf disait la somme de TOUTES les unités
//  et la signait du mot « Stück ». Même autorité que la tuile (`mengeKachel`,
//  verfolgungKpis.js) : la phrase dit chaque unité pour elle-même, et l'anneau
//  ne porte un nombre que là où une seule unité est dehors ; sinon il compte ce
//  qui se compte sans unité — les sortes d'articles, le premier chiffre de la
//  phrase. Deux déclarations de fonction (hoistées) : l'écran les appelle plus
//  haut sans qu'une seule ligne ne bouge au-dessus de lui.
// ============================================================
function mengeWortVon(kz) {
  const k = mengeKachel(kz || {});
  return k.teile.length ? k.teile.map((t) => `${t.menge} ${t.einheit}`).join(" · ")
    : `${(kz && kz.mengeDraussen) || 0} ${tt("Stück")}`;
}

function mengeRingVon(kz) {
  const k = mengeKachel(kz || {});
  if (k.gemischt) return { wert: (kz && kz.artikelDraussen) || 0, label: "Artikelarten draußen" };
  return { wert: k.teile.length ? k.teile[0].menge : ((kz && kz.mengeDraussen) || 0),
    label: `${k.teile.length ? k.teile[0].einheit : tt("Stück")} draußen` };
}
