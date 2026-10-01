// ============================================================
//  NachweisPanel — L ECRAN DE LA PLANIFICATION DOCUMENTAIRE.
//
//  29.09.2026, mission S1 de la phase S (clause 231 du Wortlaut ; la
//  specification est celle des trois manuels Cockpit, clause 230). Il vit
//  DANS le Schicht-Detail, dont il est la moitie documentaire : « le
//  Schicht-Detail est la source de tous les documents ».
//
//  CE QU IL REPARE. Celui qui remplissait une case du plan ne savait pas ce
//  qu'elle allait imprimer. La commande de materiel de la Baustelle, les
//  numeros du donneur d'ordre, la Sakra du jour et la lettre du gabarit
//  n'etaient nulle part ; quand ils existaient, rien ne disait ou ils
//  atterrissaient. CHAQUE champ porte donc ici son explication en deux
//  lignes — « Wozu » et « Landet auf » — et l'ecran se termine par l'apercu
//  « So steht es auf dem Nachweis », qui montre la ligne de la Sakra telle
//  que le moteur l'ecrira.
//
//  CE QU IL N EST PAS. Il n'ecrit rien. Aucun repository n'est importe : le
//  composant rend la forme NEUVE a son appelant (`onNachweisAendern`,
//  `onLnwAendern`, `onPersonAendern`), et c'est l'integrateur qui passe la
//  porte. Un ecran ne detient pas le droit d'ecrire — meme regle que
//  `SchichtDetail`, son hote.
//
//  L APERCU N EST PAS LE MOTEUR. Les fonctions `vorschau*` de
//  `lib/nachweis.js` sont PURES et montrent ce que le moteur du
//  Leistungsnachweis (mission L1) ecrira. Quand L1 aura livre
//  `lib/lnwMaterial.js`, elles delegueront et leur corps disparaitra ; cet
//  ecran ne changera pas d'une ligne, parce qu'il ne connait que leurs noms.
//
//  LE RENDU EST UNE EXIGENCE (clause 228). Jetons de P0 uniquement, aucune
//  couleur en dur : `.card`, `.field`, `.chip-pick`, `.wchip`, `.tbl` dans
//  son `.tbl-wrap`, `.empty` avec son `.empty-grund`. Sous 430 px tout passe
//  en une colonne, les cibles font 44 px et rien ne defile en travers. Les
//  styles de ce fichier vivent dans le bloc nomme `== ANKER-S1-NACHWEIS ==`
//  de `src/styles.js`, jamais dans les jetons de P0.
//
//  LES ANCRES. Chaque zone et chaque geste porte un `data-anker` stable,
//  pour que la recette du registre des 191 pages (F7) vise une feuille et
//  non une position. Elles sont listees dans le rapport de la mission.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
// Wortlaut 257 : la regle du gabarit vit dans `lib/kunden.js` et LnwVorbereitung
// la cite deja. Ce panneau la CITE lui aussi, il ne la recopie pas.
import { rollenCodeFuer, lnwTypFuerKunde } from "../../../lib/kunden.js";
import { gleicherName } from "../../../lib/format.js";
// 30.09.2026 · P5 — les deux champs de la maison : la date qui s'affiche
// comme la maison l'écrit, et la saisie qui attend avant d'écrire.
import DatumFeld from "../../../components/DatumFeld.jsx";
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx";
import {
  VORLAGE, VORLAGEN, AUFTRAGNEHMER, MATERIAL_MODUS, MATERIAL_MODI, MATERIAL_STATI,
  KOPF_FELDER, ARTIKEL_KATALOG, artikelVon, spaltenVorlage,
  nachweisNormalisieren, lnwTagNormalisieren, materialZeileNormalisieren,
  vorlageSetzen, kopfSetzen, materialSetzen, materialEntfernen, materialStatusSetzen,
  sakraSetzen, gemeldetSetzen, bemerkungLnwSetzen, lnwBuchstabeSetzen,
  sakraVorschlag, buchstabeFuer, zahlSchreiben,
  vorschauStatusAmTag, vorschauSakraZeile, feldErklaerung,
} from "../../../lib/nachweis.js";

/** Le libelle allemand d'un champ du Kopf. Il passe par `tt()` a l'usage :
 *  cette table ne fait que nommer, elle ne traduit pas. */
const KOPF_LABEL = {
  anr: "A-Nummer (Baumaßnahme)", ort: "Ort / Strecke", sapIh: "SAP / IH-Nummer",
  interneNr: "interne Nr. / Objektnr.", aar: "AAR-Nummer", bahnstelle: "Bahnstelle",
  rahmenkostenstelle: "Rahmenkostenstelle",
};
const MODUS_LABEL = {
  [MATERIAL_MODUS.AUFENTHALT]: "Aufenthalt", [MATERIAL_MODUS.TAEGLICH]: "täglich auf und ab",
};

/** Le champ qui n'est pas rempli DIT qu'il ne l'est pas. Un tiret muet
 *  laisserait croire que la question ne se pose pas (charte 4B, point 4). */
const ZU_ERGAENZEN = "zu ergänzen";

/**
 *  L EXPLICATION D UN CHAMP, en deux lignes. « Wozu » dit a quoi il sert,
 *  « Landet auf » dit OU il atterrit sur le document — c'est ce qui manquait
 *  le plus. Les deux textes vivent en allemand dans `lib/nachweis.js` et
 *  passent ici par `tt()`, donc les cinq langues.
 *
 *  Un champ SANS explication n'en recoit pas une generique : rien ne
 *  s'affiche, et cela se voit. Une phrase creuse cacherait le manque.
 */
function Erklaerung({ feld }) {
  const e = feldErklaerung(feld);
  if (!e) return null;
  return (
    <span className="field-hilfe nw-erkl" data-anker={"nw-erkl-" + feld}>
      <span className="nw-erkl-wozu">{tt("Wozu")}: {tt(e.wozu)}</span>
      <span className="nw-erkl-landet">{tt("Landet auf")}: {tt(e.landet)}</span>
    </span>
  );
}

/** Une section repliable. `<details>` est natif : il se replie sans un octet
 *  de JavaScript, il s'ouvre au clavier, et le lecteur d'ecran l'annonce.
 *  `offen` dit seulement l'etat de DEPART — ensuite c'est le navigateur qui
 *  tient l'etat, et personne ne le lui reprend a chaque rendu. */
function Sektion({ anker, titel, zahl, offen = false, children }) {
  return (
    <details className="card nw-sek" data-anker={anker} open={offen}>
      <summary className="card-kopf nw-sek-kopf">
        <span className="nw-sek-t">{tt(titel)}</span>
        {zahl ? <span className="n">{zahl}</span> : null}
      </summary>
      <div className="nw-sek-b">{children}</div>
    </details>
  );
}

export default function NachweisPanel({
  // Le Nachweis du KASTEN (`block.nachweis`) et le volet documentaire du JOUR
  // (`day.z.lnw`). Les deux peuvent etre absents : absent se lit « zu
  // ergänzen », jamais un gabarit ni une Sakra supposes.
  nachweis = null, lnw = null,
  // Le jour, par sa DATE ISO. L'INDEX du jour dans la semaine n'est PAS pris :
  // ce panneau ne parle qu'au document, et un formulaire ne connait ni lundi
  // ni mardi, il connait le 17.06.2026. Sans la date, le statut du materiel ne
  // se calcule pas, et l'apercu le DIT au lieu de supposer.
  datum = "", wochentag = "",
  // Les heures de la Schicht, pour la pause du formulaire (30 min jusqu'a
  // 10 h, 60 au-dela). Absentes, la pause reste « nicht gemessen ».
  von = "", bis = "",
  // Les personnes du jour : `{ index, id, name, funktion, personalnummer,
  // lnwBuchstabe }`. `index` est la position de la ligne dans `block.pers`,
  // celle que `onPersonAendern` recevra.
  personen = [],
  // La fiche Kunden-Stammdaten (C4), pour la lettre du gabarit. Absente, la
  // lettre reste ouverte et son motif est nomme.
  kunde = null,
  nurLesen = false,
  onNachweisAendern, onLnwAendern, onPersonAendern,
}) {
  // Le refus a SON champ. `SchichtDetail` a deja paye, le 29.09, ce que coute
  // un champ d'erreur partage : « annuler la copie » effacait un refus qui
  // n'avait rien a voir avec elle.
  const [fehler, setFehler] = useState("");
  const [neueZeile, setNeueZeile] = useState({ artikel: "", menge: "", von: "", bis: "", modus: "" });
  // Wortlaut 262 : la ligne dont les statuts du jour sont dépliés (-1 : aucune).
  const [statusOffen, setStatusOffen] = useState(-1);

  const lesen = nurLesen === true;
  const n = nachweisNormalisieren(nachweis) || {};
  const l = lnwTagNormalisieren(lnw) || {};
  const material = Array.isArray(n.material) ? n.material : [];

  // ------------------------------------------------------------
  //  Wortlaut 257 (30.09.2026) — LE NOM DU KUNDE NOMME SON GABARIT.
  //
  //  Wilfrid : « quand c est infrago c est infrago leistungsnachweis , quand
  //  c est fwd c est fwd leistungsnachweis....quand c est fsg c est fasg
  //  leistungsnachweis.. pour le reste on doit pouvoir choisir entre 3 pour
  //  l instant ». La regle est `lnwTypFuerKunde` (lib/kunden.js), et
  //  `LnwVorbereitung` la cite deja. CE panneau est l AUTRE endroit ou le
  //  gabarit se pose : tant qu il ne la citait pas, on pouvait y choisir FWD
  //  pour un chantier InfraGO, et les deux ecrans se contredisaient sur le
  //  meme Kasten.
  //
  //  D OU VIENT LE NOM. Le champ « Kunde der Baustelle » de ce panneau
  //  d abord, sinon la fiche que l hote a trouvee pour le jour. La fiche ne
  //  sert a deduire que si elle parle du MEME client que le champ : sinon un
  //  nom fraichement tape se verrait imposer le gabarit du precedent.
  //
  //  DEDUIT = VERROUILLE, ET DIT. Les trois pastilles restent VISIBLES (on
  //  voit ce que le gabarit n est pas), elles sont grisees AVEC leur motif
  //  (S38), et une pastille nomme la source, du nom ou de la fiche. Un choix
  //  fait a la main avant la clause ne DISPARAIT pas en silence : il est
  //  nomme a cote, et la regle dit qui l emporte.
  //
  //  RIEN N EST ECRIT. La deduction est une lecture, pas une decision prise a
  //  la place de quelqu un : le magasin garde ce qu un humain y a mis.
  // ------------------------------------------------------------
  const kundenName = String(n.kunde || "").trim() || String((kunde && kunde.name) || "").trim();
  const kundenAkte = kunde && kundenName && gleicherName(kunde.name, kundenName) ? kunde : null;
  const abgeleitet = lnwTypFuerKunde(kundenAkte || (kundenName ? { name: kundenName } : null));
  const vorlageVonHand = n.vorlage || "";
  const vorlage = abgeleitet.typ || vorlageVonHand;
  const spalten = spaltenVorlage(vorlage);

  // Les gestes sortent d'ici sous forme NEUVE ; rien d'autre ne quitte ce
  // fichier. Une porte qui refuse leve, et le message est MONTRE, pas avale.
  const nwAendern = (fn) => {
    if (lesen || typeof onNachweisAendern !== "function") return;
    setFehler("");
    try { onNachweisAendern(fn()); } catch (e) { setFehler(tt(e && e.message ? e.message : "Unbekannter Fehler")); }
  };
  const lnwAendern = (fn) => {
    if (lesen || typeof onLnwAendern !== "function") return;
    setFehler("");
    try { onLnwAendern(fn()); } catch (e) { setFehler(tt(e && e.message ? e.message : "Unbekannter Fehler")); }
  };

  // La Sakra POSEE, sinon celle qu'on PROPOSE — et les deux ne se confondent
  // pas a l'ecran : la proposition porte sa pastille « Vorschlag », parce
  // qu'un inconnu montre comme un fait est le defaut n°450.
  const vorschlag = sakraVorschlag(personen);
  const sakraId = l.sakra || "";
  const sakraPerson = personen.find((p) => String(p.id || p.name) === sakraId) || null;
  const sakraName = sakraPerson ? (sakraPerson.name || "") : sakraId;

  const zeile = vorschauSakraZeile({
    /* Wortlaut 257 — L'APERÇU LIT LE MÊME GABARIT QUE L'EN-TÊTE. Les colonnes
       du `<thead>` viennent de `spalten`, celles de la ligne viennent d'ici :
       si l'un lisait le gabarit déduit et l'autre celui du magasin, la ligne
       ne tomberait plus sous ses propres titres. Une seule valeur les tient. */
    nachweis: vorlage === (n.vorlage || "") ? n : { ...n, vorlage },
    lnwTag: l, tag: datum, sakraName, wochentag,
    buchstabe: sakraPerson
      ? buchstabeFuer({
        ueberschrieben: sakraPerson.lnwBuchstabe,
        vomKunden: kunde ? (rollenCodeFuer(kunde, sakraPerson.funktion).code || "") : "",
      }).buchstabe
      : "", von, bis,
  });

  return (
    <section className="nw" data-anker="nw" aria-label={tt("Nachweis dieser Schicht")}>
      {fehler && <div className="field-fehler nw-fehler" role="alert" data-anker="nw-fehler">{fehler}</div>}

      {/* ---------------- KUNDE & VORLAGE ---------------- */}
      <Sektion anker="nw-kunde" titel="Kunde & Vorlage" offen zahl={vorlage ? tt(vorlage) : tt(ZU_ERGAENZEN)}>
        <label className="field" data-anker="nw-kunde-f">
          <span className="lbl">{tt("Kunde der Baustelle")}</span>
          {/* 30.09.2026 · P5 (Wortlaut 249) — LA SAISIE N'ÉCRIT PLUS À CHAQUE
              LETTRE. Ce champ appelait la porte à chaque frappe : « Musterbau »
              faisait neuf écritures, dont huit d'un nom inachevé, et chacune
              pouvait se heurter au refus du mois clos. `GeduldigesFeld` garde
              la frappe et ne remet la valeur qu'une fois, quand la personne a
              fini. Ce que la valeur vaut ne change pas d'un caractère. */}
          {lesen
            ? <span className="nw-wert">{n.kunde || tt(ZU_ERGAENZEN)}</span>
            : <GeduldigesFeld className="inp" value={n.kunde || ""} placeholder={tt(ZU_ERGAENZEN)}
              aria-label={tt("Kunde der Baustelle")} ankerName="nw-kunde-f"
              onCommit={(v) => nwAendern(() => vorlageSetzen(n, { kunde: v }))} />}
          <Erklaerung feld="kunde" />
        </label>

        <div className="field" data-anker="nw-vorlage-f">
          <span className="lbl">{tt("Vorlage")}</span>
          <div className="nw-wahl">
            {VORLAGEN.map((v) => (
              <button key={v} type="button" className={"chip-pick" + (vorlage === v ? " on" : "")}
                data-anker={"nw-vorlage-" + v} disabled={lesen || !!abgeleitet.typ}
                aria-pressed={vorlage === v ? "true" : "false"}
                /* Wortlaut 257 : grisé, il dit LEQUEL des deux motifs le grise
                   (S38). Un bouton muet renvoie chercher un réglage qui
                   n'existe pas. */
                title={lesen ? tt("Dieser Monat ist abgeschlossen")
                  : abgeleitet.typ ? tt("Vorlage nach Kunde festgelegt")
                    : tt("Vorlage wählen")}
                onClick={() => nwAendern(() => vorlageSetzen(n, { vorlage: vorlage === v ? "" : v }))}>
                {v}
              </button>
            ))}
          </div>
          {/* Wortlaut 257 — D'OÙ VIENT LE GABARIT. Déduit du nom, il porte la
              pastille ambre et le titre nomme la règle ; posé sur la fiche du
              Kunde, il porte la bleue. Les mots sont ceux de
              `LnwVorbereitung` : deux écrans qui disent la même chose la
              disent avec les mêmes mots. */}
          {abgeleitet.typ &&
            <span className={"wchip " + (abgeleitet.quelle === "name" ? "amber" : "blue")}
              data-anker="nw-vorlage-quelle" data-quelle={abgeleitet.quelle || ""}
              title={abgeleitet.quelle === "name"
                ? tt("Vorlage aus dem Namen des Kunden abgeleitet — in den Kundenstammdaten bestätigen")
                : tt("Vorlage in den Kundenstammdaten gewählt")}>
              {/* Le NOM du gabarit, pas son libellé long : « InfraGO »,
                  « FWD » et « FSG » sont les mêmes mots dans les cinq
                  langues, et ce sont ceux que portent les trois pastilles
                  juste au-dessus. */}
              {abgeleitet.typ}
              {abgeleitet.quelle === "name"
                ? <> · {tt("aus dem Kundennamen")}</>
                : <> · {tt("aus den Kundenstammdaten")}</>}
            </span>}
          {/* Un choix fait à la main AVANT la clause ne s'efface pas en
              silence : il se lit, et la règle dit qui l'emporte. */}
          {abgeleitet.typ && vorlageVonHand && vorlageVonHand !== abgeleitet.typ &&
            <span className="nw-folge" data-anker="nw-vorlage-vonhand">
              {tt("Von Hand gewählt, doch der Kundenname entscheidet")}: {vorlageVonHand}
            </span>}
          {/* L Auftragnehmer n'est PAS un reglage : les trois manuels l'ecrivent
              en toutes lettres. On le MONTRE pour que personne ne le cherche. */}
          <span className="nw-folge" data-anker="nw-auftragnehmer">
            {tt("Auftragnehmer")}: {vorlage ? AUFTRAGNEHMER[vorlage] : tt(ZU_ERGAENZEN)}
            {vorlage === VORLAGE.INFRAGO ? " · " + tt("Auftraggeber") + ": DB Infrago AG" : ""}
          </span>
          <Erklaerung feld="vorlage" />
        </div>
      </Sektion>

      {/* ---------------- NUMMERN DES AUFTRAGGEBERS ---------------- */}
      <Sektion anker="nw-kopf" titel="Nummern des Auftraggebers"
        zahl={String(KOPF_FELDER.filter((f) => (n.kopf || {})[f]).length) + "/" + String(KOPF_FELDER.length)}>
        {KOPF_FELDER.map((f) => (
          <label key={f} className="field" data-anker={"nw-kopf-" + f}>
            <span className="lbl">{tt(KOPF_LABEL[f])}</span>
            {lesen
              ? <span className="nw-wert">{(n.kopf || {})[f] || tt(ZU_ERGAENZEN)}</span>
              : <GeduldigesFeld className="inp" value={(n.kopf || {})[f] || ""} placeholder={tt(ZU_ERGAENZEN)}
                aria-label={tt(KOPF_LABEL[f])} ankerName={"nw-kopf-" + f}
                onCommit={(v) => nwAendern(() => kopfSetzen(n, f, v))} />}
            <Erklaerung feld={f} />
          </label>
        ))}
        {/* « BÜNDELMASSNAHME ZU » A QUITTÉ CET ÉCRAN (clause 239, 29.09 :
            « le numero bundesmaßnahme zu n est pas important. tu enleve ca »).
            La case existe sur le gabarit FWD et elle reste VIDE : le moteur ne
            l'écrit jamais, et elle ne se compte plus parmi les numéros du
            donneur d'ordre. Les numéros déjà saisis se relisent encore
            (`kopfNormalisieren`) — effacer ce que quelqu'un a tapé serait pire
            que de ne pas l'imprimer — mais plus personne n'est invité à en
            ajouter. */}
      </Sektion>

      {/* ---------------- MATERIAL DER BAUSTELLE ---------------- */}
      <Sektion anker="nw-material" titel="Material der Baustelle" zahl={String(material.length)}>
        {material.length === 0 && (
          <div className="empty" data-anker="nw-material-leer">
            {tt("Für diese Baustelle ist kein Material bestellt.")}
            <span className="empty-grund">
              {tt("Ohne Bestellung bleiben die Materialspalten des Nachweises leer — sie werden nie geraten.")}
            </span>
          </div>
        )}
        {material.length > 0 && (
          <div className="tbl-wrap nw-mat-wrap">
            <table className="tbl nw-mat" data-anker="nw-material-tbl">
              <thead>
                <tr>
                  <th>{tt("Material")}</th>
                  <th className="num">{tt("Menge")}</th>
                  <th>{tt("Zeitraum")}</th>
                  <th>{tt("Art")}</th>
                  <th>{tt("Heute")}</th>
                  {!lesen && <th aria-label={tt("Entfernen")}></th>}
                </tr>
              </thead>
              <tbody>
                {material.map((m, i) => {
                  const art = artikelVon(m.artikel);
                  const st = vorschauStatusAmTag(m, datum);
                  const gesetzt = (m.statusProTag && datum && m.statusProTag[datum]) || "";
                  const spalteId = art && vorlage
                    ? art.spalte[vorlage === VORLAGE.FSG ? VORLAGE.FWD : vorlage] : null;
                  return (
                    <tr key={i} data-anker={"nw-material-z" + i}>
                      <td>
                        <span className="nw-art">{art ? art.kuerzel : (m.artikel || tt(ZU_ERGAENZEN))}</span>
                        {/* Ce qui n'a pas de colonne le DIT ici, pas au moment de
                            l'impression : « Material ohne Spalte steht nur in der
                            Bemerkung » (les trois manuels). */}
                        <span className="nw-mini">
                          {vorlage
                            ? (spalteId
                              ? tt("Spalte") + ": " + (spalten.find((s) => s.id === spalteId) || {}).kopf
                              : tt("nur in der Bemerkung"))
                            : tt("Vorlage fehlt")}
                        </span>
                        {/* UNE QUESTION OUVERTE SE MONTRE, elle ne dort pas
                            dans un commentaire. Celle de « GS/SR » est close
                            (clause 233 : la colonne est GSM-R), et aucun
                            article ne porte plus de `offen` aujourd'hui — mais
                            la porte reste, parce que le prochain matériel dont
                            le sens est douteux devra se voir, pas se deviner. */}
                        {art && art.offen && (
                          <span className="nw-offen nw-mini" data-anker={"nw-material-offen" + i}>
                            {tt(art.offen)}
                          </span>
                        )}
                      </td>
                      <td className="num">
                        {m.menge == null ? tt(ZU_ERGAENZEN) : zahlSchreiben(m.menge) + (m.einheit === "m" ? " m" : m.einheit === "h" ? " h" : "")}
                      </td>
                      <td>{m.von && m.bis ? m.von + " → " + m.bis : <span className="nw-offen">{tt(ZU_ERGAENZEN)}</span>}</td>
                      <td>{m.modus ? tt(MODUS_LABEL[m.modus]) : <span className="nw-offen">{tt(ZU_ERGAENZEN)}</span>}</td>
                      <td>
                        {/* Le STATUT se lit dans sa pastille, jamais dans un bouton
                            (charte 4B.6). Absent, il dit POURQUOI. */}
                        {st
                          ? <span className={"wchip " + (st === "Abbau" ? "amber" : st === "Aufbau" ? "blue" : "slate")}
                              title={gesetzt ? tt("von der Einsatzleitung gesetzt") : tt("automatisch (aus dem Zeitraum)")}>{st}{gesetzt ? " ✎" : ""}</span>
                          : <span className="wchip slate" title={tt("Ohne Datum, Zeitraum und Art lässt sich der Status nicht bestimmen")}>
                            {tt("nicht bestimmbar")}</span>}
                        {/* Wortlaut 262 (30.09) : « lorsqu on programme ces materiaux on doit
                            pouvoir mettre le statut du materiel et cela doit ressortir dans les
                            LN ». Le statut se POSE ici, pour le jour affiché ; posé, il prime
                            sur la déduction ; le même chip reappuyé le retire. */}
                        {!lesen && datum && (
                          <button type="button" className="linkbtn nw-status-oeffnen"
                            data-anker={"nw-material-status" + i + "-oeffnen"}
                            aria-expanded={statusOffen === i ? "true" : "false"}
                            title={statusOffen === i ? tt("Statuswahl schließen") : tt("Status für diesen Tag setzen: er schlägt den aus dem Zeitraum abgeleiteten Status")}
                            onClick={() => setStatusOffen(statusOffen === i ? -1 : i)}>
                            {statusOffen === i ? tt("Statuswahl schließen") : tt("Status setzen")}</button>
                        )}
                        {!lesen && datum && statusOffen === i && (
                          <div className="chips nw-status-chips" data-anker={"nw-material-status" + i}>
                            {MATERIAL_STATI.map((s) => (
                              <button key={s} type="button"
                                className={"chip-pick" + (gesetzt === s ? " on" : "")}
                                data-anker={"nw-material-status" + i + "-" + s.replace(/s+/g, "_")}
                                aria-pressed={gesetzt === s ? "true" : "false"}
                                title={tt("Status für diesen Tag setzen: er schlägt den aus dem Zeitraum abgeleiteten Status")}
                                onClick={() => nwAendern(() => materialStatusSetzen(n, i, datum, gesetzt === s ? "" : s))}>{s}</button>
                            ))}
                            <Erklaerung feld="status" />
                          </div>
                        )}
                      </td>
                      {!lesen && (
                        <td>
                          <button type="button" className="btn-danger nw-weg" data-anker={"nw-material-weg" + i}
                            title={tt("Diese Materialzeile entfernen")}
                            onClick={() => nwAendern(() => materialEntfernen(n, i))}>✕</button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!lesen && (
          <div className="nw-neu" data-anker="nw-material-neu">
            <label className="field">
              <span className="lbl">{tt("Material")}</span>
              <select className="inp" value={neueZeile.artikel} aria-label={tt("Material")}
                data-anker="nw-material-neu-artikel"
                onChange={(e) => setNeueZeile((z) => ({ ...z, artikel: e.target.value }))}>
                <option value="">{tt("bitte wählen")}</option>
                {ARTIKEL_KATALOG.map((a) => (
                  <option key={a.id} value={a.id}>{a.kuerzel} · {a.name}</option>
                ))}
              </select>
              <Erklaerung feld="artikel" />
            </label>
            <label className="field">
              <span className="lbl">{tt("Menge")}</span>
              <input className="inp num" inputMode="decimal" value={neueZeile.menge}
                aria-label={tt("Menge")} data-anker="nw-material-neu-menge" placeholder={tt(ZU_ERGAENZEN)}
                onChange={(e) => setNeueZeile((z) => ({ ...z, menge: e.target.value }))} />
              <Erklaerung feld="menge" />
            </label>
            {/* 30.09.2026 · P5 — LA DATE PASSE PAR LE CHAMP DE LA MAISON.
                Ces deux champs étaient des `input type="date"` nus : l'ouvrier
                y lit « tt.mm.jjjj », le gabarit du navigateur, et non la date
                telle que la maison l'écrit. `DatumFeld` pose le calque
                d'affichage par-dessus l'input natif et rend l'événement
                d'origine INTACT — la valeur qui remonte reste l'ISO. */}
            <label className="field">
              <span className="lbl">{tt("von")}</span>
              <DatumFeld className="inp" value={neueZeile.von} aria-label={tt("von")}
                data-anker="nw-material-neu-von"
                onChange={(e) => setNeueZeile((z) => ({ ...z, von: e.target.value }))} />
            </label>
            <label className="field">
              <span className="lbl">{tt("bis")}</span>
              <DatumFeld className="inp" value={neueZeile.bis} aria-label={tt("bis")}
                data-anker="nw-material-neu-bis"
                onChange={(e) => setNeueZeile((z) => ({ ...z, bis: e.target.value }))} />
              <Erklaerung feld="zeitraum" />
            </label>
            <div className="field">
              <span className="lbl">{tt("Art")}</span>
              <div className="nw-wahl">
                {MATERIAL_MODI.map((md) => (
                  <button key={md} type="button" data-anker={"nw-material-neu-" + md}
                    className={"chip-pick" + (neueZeile.modus === md ? " on" : "")}
                    aria-pressed={neueZeile.modus === md ? "true" : "false"}
                    onClick={() => setNeueZeile((z) => ({ ...z, modus: z.modus === md ? "" : md }))}>
                    {tt(MODUS_LABEL[md])}
                  </button>
                ))}
              </div>
              <Erklaerung feld="modus" />
            </div>
            <div className="aktionen-unten nw-neu-akt">
              {/* LE REFUS DIT SON MOTIF, avant le clic. Une ligne sans article ni
                  quantite ne dit rien ; on ne l'enregistre donc pas en silence. */}
              <button type="button" className="btn-prim" data-anker="nw-material-add"
                disabled={!materialZeileNormalisieren(neueZeile)}
                title={materialZeileNormalisieren(neueZeile) ? "" : tt("Ohne Material und ohne Menge gibt es nichts zu speichern")}
                onClick={() => {
                  nwAendern(() => materialSetzen(n, -1, neueZeile));
                  setNeueZeile({ artikel: "", menge: "", von: "", bis: "", modus: "" });
                }}>{tt("Material hinzufügen")}</button>
            </div>
          </div>
        )}
      </Sektion>

      {/* ---------------- TEAM DES TAGES ---------------- */}
      <Sektion anker="nw-team" titel="Team des Tages" zahl={String(personen.length)}>
        {personen.length === 0 && (
          <div className="empty" data-anker="nw-team-leer">
            {tt("Für diesen Tag ist niemand eingeteilt.")}
            <span className="empty-grund">{tt("Ohne Team hat der Nachweis dieses Tages keine Zeile.")}</span>
          </div>
        )}
        {personen.length > 0 && (
          <div className="tbl-wrap">
            <table className="tbl nw-team-tbl" data-anker="nw-team-tbl">
              <thead>
                <tr>
                  <th>{tt("Mitarbeiter")}</th>
                  <th>{tt("Sakra")}</th>
                  <th>{tt("Buchstabe")}</th>
                  <th>{tt("Personalnummer")}</th>
                </tr>
              </thead>
              <tbody>
                {personen.map((p, i) => {
                  const pid = String(p.id || p.name || "");
                  const istSakra = pid && pid === sakraId;
                  // ============================================================
                  //  LA PLACE A L ECRAN ET LA PLACE DANS LE MAGASIN SONT DEUX
                  //  CHOSES, ET CE DEFAUT L A PROUVE.
                  //
                  //  Mesure du 29.09 par l'audit de rendu hors ligne
                  //  (`audit-schirm-rendu`) : le monde VT2609 passe des lignes
                  //  de personnel SANS `index`, et l'ecran ecrivait alors
                  //  `data-anker="nw-team-zundefined"` — quarante-cinq fois le
                  //  mot « undefined » dans le HTML. Une recette du registre
                  //  qui aurait vise cette ancre aurait vise du vide.
                  //
                  //  L ANCRE prend donc la place DANS LA LISTE (`i`) : elle est
                  //  d'affichage, elle est toujours definie, et elle ne ment
                  //  sur rien.
                  //
                  //  L ECRITURE, elle, exige la place dans `block.pers`
                  //  (`p.index`). Sans elle, on ne sait pas QUELLE ligne
                  //  corriger — et ecrire sur la place d'affichage poserait la
                  //  lettre d'une personne sur la ligne d'une autre. Le champ
                  //  se FERME donc, et il dit pourquoi. C'est la seule reponse
                  //  juste : un garde-fou qui aurait rabattu `p.index` sur `i`
                  //  aurait cache le manque et ecrit faux en silence.
                  // ============================================================
                  const schreibPlatz = Number.isInteger(p.index) ? p.index : null;
                  const vomKunden = kunde ? rollenCodeFuer(kunde, p.funktion) : null;
                  const b = buchstabeFuer({
                    ueberschrieben: p.lnwBuchstabe,
                    vomKunden: vomKunden ? (vomKunden.code || "") : "",
                    grund: vomKunden && vomKunden.refus ? (vomKunden.refus.grund || vomKunden.refus.text) : "",
                  });
                  return (
                    <tr key={pid || "z" + i} data-anker={"nw-team-z" + i}>
                      <td>
                        <span className="nw-name">{p.name || tt(ZU_ERGAENZEN)}</span>
                        <span className="nw-mini">{p.funktion || tt(ZU_ERGAENZEN)}</span>
                      </td>
                      <td>
                        {/* Un geste se mesure par son EFFET dans le magasin :
                            ce bouton pose `lnw.sakra`, et la pastille voisine le
                            relit. Le bouton, lui, ne dit aucun statut. */}
                        <button type="button" data-anker={"nw-sakra-" + i}
                          className={"chip-pick" + (istSakra ? " on" : "")}
                          aria-pressed={istSakra ? "true" : "false"} disabled={lesen || !pid}
                          title={!pid ? tt("Diese Zeile hat keinen Namen") : lesen ? tt("Dieser Monat ist abgeschlossen") : tt("Diese Person als Sakra des Tages setzen")}
                          onClick={() => lnwAendern(() => sakraSetzen(lnw, istSakra ? "" : pid))}>
                          {istSakra ? tt("Sakra") : tt("wählen")}
                        </button>
                        {!istSakra && vorschlag && String(vorschlag.id || vorschlag.name) === pid && !sakraId && (
                          <span className="wchip slate nw-vorschlag" title={tt("Noch niemand hat entschieden — dies ist nur ein Vorschlag")}>
                            {tt("Vorschlag")}
                          </span>
                        )}
                      </td>
                      <td>
                        {lesen
                          ? <span className="nw-wert">{b.buchstabe || tt(ZU_ERGAENZEN)}</span>
                          : <input className="inp nw-buchstabe" maxLength={1} value={p.lnwBuchstabe || ""}
                            data-anker={"nw-buchstabe-" + i}
                            aria-label={tt("Buchstabe")} placeholder={b.buchstabe || tt(ZU_ERGAENZEN)}
                            disabled={schreibPlatz === null}
                            title={schreibPlatz === null ? tt("Diese Zeile hat keine Position im Wochenplan — der Buchstabe wüsste nicht, wohin") : ""}
                            onChange={(e) => {
                              if (typeof onPersonAendern !== "function" || lesen || schreibPlatz === null) return;
                              setFehler("");
                              onPersonAendern(schreibPlatz, lnwBuchstabeSetzen(p, e.target.value));
                            }} />}
                        <span className="nw-mini">
                          {b.buchstabe
                            ? (b.quelle === "schicht" ? tt("für diesen Tag gesetzt") : tt("aus der Tabelle des Kunden"))
                            : <span className="nw-offen" title={tt(b.grund)}>{tt(b.grund)}</span>}
                        </span>
                      </td>
                      <td>
                        {/* LECTURE SEULE, et c'est une regle : la Personalnummer vit
                            dans le profil. L'ecrire ici en ferait une deuxieme
                            verite, qui divergerait au premier profil corrige. */}
                        <span className="nw-wert">{p.personalnummer || tt(ZU_ERGAENZEN)}</span>
                        <Erklaerung feld="personalnummer" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Sektion>

      {/* ---------------- MELDUNG DER SAKRA ---------------- */}
      <Sektion anker="nw-meldung" titel="Meldung der Sakra"
        zahl={String((l.gemeldet || []).length)}>
        {material.length === 0
          ? (
            <div className="empty" data-anker="nw-meldung-leer">
              {tt("Ohne bestellte Materialien gibt es nichts zu melden.")}
              <span className="empty-grund">{tt("Erst die Bestellung der Baustelle, dann die Meldung des Tages.")}</span>
            </div>
          )
          : material.map((m, i) => {
            const art = artikelVon(m.artikel);
            const kuerzel = art ? art.kuerzel : (m.artikel || "");
            const g = (l.gemeldet || []).find((x) => x.artikel === m.artikel);
            return (
              <label key={i} className="field nw-meld-z" data-anker={"nw-meldung-" + i}>
                <span className="lbl">{kuerzel} · {tt("bestellt")} {m.menge == null ? tt(ZU_ERGAENZEN) : zahlSchreiben(m.menge)}</span>
                {lesen
                  ? <span className="nw-wert">{g ? zahlSchreiben(g.menge) : tt("nicht gemeldet")}</span>
                  : <GeduldigesFeld className="inp num" inputMode="decimal"
                    data-anker={"nw-meldung-f" + i} ankerName={"nw-meldung-f" + i}
                    value={g && g.menge != null ? zahlSchreiben(g.menge) : ""}
                    aria-label={tt("Gemeldete Menge")} placeholder={tt("nicht gemeldet")}
                    onCommit={(v) => lnwAendern(() => gemeldetSetzen(lnw, m.artikel, v))} />}
                <Erklaerung feld="gemeldet" />
              </label>
            );
          })}
        <label className="field" data-anker="nw-meldung-bem">
          <span className="lbl">{tt("Bemerkung für den Nachweis")}</span>
          {lesen
            ? <span className="nw-wert">{l.bemerkung || tt(ZU_ERGAENZEN)}</span>
            : <GeduldigesFeld className="inp" mehrzeilig rows={2} value={l.bemerkung || ""}
              aria-label={tt("Bemerkung für den Nachweis")} placeholder={tt(ZU_ERGAENZEN)}
              data-anker="nw-meldung-bem-f" ankerName="nw-meldung-bem-f"
              onCommit={(v) => lnwAendern(() => bemerkungLnwSetzen(lnw, v))} />}
          <Erklaerung feld="bemerkung" />
        </label>
      </Sektion>

      {/* ---------------- SO STEHT ES AUF DEM NACHWEIS ---------------- */}
      <Sektion anker="nw-vorschau" titel="So steht es auf dem Nachweis" offen
        zahl={zeile.offen.length ? String(zeile.offen.length) : ""}>
        {/* CE QUI MANQUE SE DIT AVANT CE QU ON MONTRE. Un apercu qui montrerait
            une belle ligne sans dire qu'il n'a ni gabarit ni periode serait un
            faux vert : il commenterait le desastre au lieu de le nommer. */}
        {zeile.offen.length > 0 && (
          <ul className="nw-offen-liste" data-anker="nw-vorschau-offen">
            {zeile.offen.map((o, i) => (
              <li key={i} className="nw-offen">
                <span className="wchip amber">{tt(ZU_ERGAENZEN)}</span>
                <span>{tt(o.grund)}{o.artikel ? " (" + o.artikel + ")" : ""}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="nw-kopf-vor" data-anker="nw-vorschau-kopf">
          <span><b>{tt("Vorlage")}</b>: {zeile.vorlage || tt(ZU_ERGAENZEN)}</span>
          <span><b>{tt("Auftragnehmer")}</b>: {zeile.auftragnehmer || tt(ZU_ERGAENZEN)}</span>
          <span><b>{tt("Auftraggeber")}</b>: {zeile.auftraggeber || tt(ZU_ERGAENZEN)}</span>
        </div>
        <div className="tbl-wrap">
          <table className="tbl nw-vor" data-anker="nw-vorschau-tbl">
            <thead>
              <tr>
                <th>{tt("Mitarbeiter")}</th>
                <th>{tt("Datum")}</th>
                <th>{tt("Tag")}</th>
                <th>{tt("von")}</th>
                <th>{tt("bis")}</th>
                <th className="num">{tt("Pause")}</th>
                <th>{tt("Buchstabe")}</th>
                {spalten.map((s) => <th key={s.id} className="num">{s.kopf}</th>)}
                <th>{tt("Bemerkungen")}</th>
              </tr>
            </thead>
            <tbody>
              <tr data-anker="nw-vorschau-sakra">
                <td>{zeile.name || <span className="nw-offen">{tt(ZU_ERGAENZEN)}</span>}</td>
                <td>{zeile.datum ? zeile.datum + "." : <span className="nw-offen">{tt(ZU_ERGAENZEN)}</span>}</td>
                <td>{zeile.tag || ""}</td>
                <td>{zeile.von || <span className="nw-offen">{tt(ZU_ERGAENZEN)}</span>}</td>
                <td>{zeile.bis || <span className="nw-offen">{tt(ZU_ERGAENZEN)}</span>}</td>
                {/* `null` n'est pas `0` : une pause qu'on n'a pas pu calculer dit
                    « nicht gemessen », elle n'annonce pas zero minute. */}
                <td className="num">{zeile.pause == null ? tt("nicht gemessen") : String(zeile.pause)}</td>
                <td>{zeile.buchstabe || <span className="nw-offen">{tt(ZU_ERGAENZEN)}</span>}</td>
                {zeile.spalten.map((s) => (
                  <td key={s.id} className="num" data-anker={"nw-vorschau-sp-" + s.id}>
                    {s.wert == null ? "" : zahlSchreiben(s.wert)}
                  </td>
                ))}
                <td className="nw-bem" data-anker="nw-vorschau-bemerkung">{zeile.bemerkung}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="field-hilfe nw-hinweis" data-anker="nw-vorschau-hinweis">
          {tt("Nachweis-Nr., Unterschriften und die Spalten des Büros bleiben leer: sie werden nie vom System gefüllt.")}
        </p>
      </Sektion>
    </section>
  );
}

