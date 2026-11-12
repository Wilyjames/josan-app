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
import { rollenCodeFuer } from "../../../lib/kunden.js";
// 30.09.2026 · P5 — la saisie qui attend avant d'écrire.
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx";
// 01.10.2026 — la Vorlage et les libellés des numéros se lisent avec la MÊME
// règle que le Baustellenkasten, où ils se saisissent désormais.
import { vorlageDesKastens } from "../kastenAuftrag.js";
import KastenAuftrag from "./KastenAuftrag.jsx";
import {
  VORLAGE, MATERIAL_MODUS, MATERIAL_STATI, HAUS_STATI, OHNE_STATUS, statusTeile, statusUmschalten,
  artikelVon, spaltenVorlage,
  nachweisNormalisieren, lnwTagNormalisieren,
  materialEntfernen, materialStatusSetzen,
  nachweisMaterial, planStatusSetzen,
  sakraSetzen, gemeldetSetzen, bemerkungLnwSetzen, lnwBuchstabeSetzen,
  sakraVorschlag, buchstabeFuer, zahlSchreiben,
  vorschauStatusAmTag, vorschauSakraZeile, feldErklaerung, vorlageHatPersonalnummer,
} from "../../../lib/nachweis.js";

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
// Wortlaut 313 : l explication parle de LA Vorlage du Kasten, ou se tait.
function Erklaerung({ feld, vorlage = null }) {
  const e = feldErklaerung(feld, vorlage);
  if (!e) return null;
  // 01.10.2026 · Wortlaut 311 — l'explication passe derrière une ⓘ (infobulle
  // au survol et au focus, texte gardé pour le lecteur d'écran) : répétée en
  // deux lignes sous chaque ligne du tableau Team, elle noyait le contenu.
  const text = tt("Wozu") + ": " + tt(e.wozu) + "\n" + tt("Landet auf") + ": " + tt(e.landet);
  return (
    <span className="kauf-info nw-erkl" data-anker={"nw-erkl-" + feld} tabIndex={0} title={text} aria-label={text}>
      ⓘ<span className="kauf-sr"><span className="nw-erkl-wozu">{tt("Wozu")}: {tt(e.wozu)}</span><span className="nw-erkl-landet">{tt("Landet auf")}: {tt(e.landet)}</span></span>
    </span>
  );
}

/** 01.10.2026 · Wortlaut 311 — une date du plan, telle que la maison
 *  l'écrit (28.09.26), jamais l'ISO de stockage : la forme ISO se coupait
 *  après son trait d'union au téléphone (mesure de la fenêtre 2). La valeur
 *  stockée ne change pas ; seul l'affichage la traduit. */
function kurzDatum(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  return m ? m[3] + "." + m[2] + "." + m[1].slice(2) : String(iso || "");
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
  // 01.10.2026 · le propriétaire : « Nummer der auftragsgeber , materiel der baustelle
  // , teamdes tages doivent etre prise dan le baustellekaste ( la ou on
  // einplannen...pas etre ecrit une deuxieme fois dans schichtsdetail) ».
  // Ce que le Kasten porte déjà arrive ici pour être LU : le matériel planifié
  // (`materialAusPlan`, `null` quand l'hôte ne le passe pas), le Kunde,
  // l'A-Nummer et le lieu du jour.
  planMaterial = null, planKunde = "", planAnr = "", planOrt = "",
  // L'A-Nummer du JOUR se saisit au Schicht-Detail et s'écrit dans le plan.
  onAnrAendern, onKundeAendern, kundenNamen = [],
  onNachweisAendern, onLnwAendern, onPersonAendern,
}) {
  // Le refus a SON champ. `SchichtDetail` a deja paye, le 29.09, ce que coute
  // un champ d'erreur partage : « annuler la copie » effacait un refus qui
  // n'avait rien a voir avec elle.
  const [fehler, setFehler] = useState("");
  // Wortlaut 262 : la ligne dont les statuts du jour sont dépliés ("" : aucune).
  //
  // 16.10.2026 · BUGS-947 S124-4 — UN INDICE DE LISTE N'IDENTIFIE PAS UNE
  // LIGNE. C'était le rang `i` : si la liste du matériel change pendant que le
  // sélecteur est ouvert (une position retirée du Baustellenkasten, le plan
  // relu), le rang 3 désigne un AUTRE article — et `eigenerStatus`, qui est un
  // seul état partagé, part avec lui. Le mot qu'on était en train d'écrire pour
  // « Schienenprofil » se posait sur « Kleineisen ». La ligne se désigne
  // désormais par la MÊME clé que son écriture (l'article pour une ligne du
  // plan, l'indice de stockage pour une ligne saisie ici), et tout changement
  // de la liste referme le sélecteur au lieu de le déplacer.
  const [statusOffen, setStatusOffen] = useState("");
  // 01.10.2026, le propriétaire : « dans le schicht detail nous devons pouvoir ajouter
  // nous meme les statuts que nous voulons..pas seulement choisir parmis une
  // liste predefinie ». Le mot en train d etre ecrit, avant d etre pose.
  const [eigenerStatus, setEigenerStatus] = useState("");

  const lesen = nurLesen === true;
  const n = nachweisNormalisieren(nachweis) || {};
  const l = lnwTagNormalisieren(lnw) || {};
  // Le plan d'abord, puis ce qui avait été saisi ici avant le 01.10 pour un
  // article que le plan ne porte pas (`nachweisMaterial`).
  const material = planMaterial !== null
    ? nachweisMaterial(n, planMaterial)
    : (Array.isArray(n.material) ? n.material : []).map((z, i) => ({ ...z, quelle: "schicht", index: i }));
  // S124-4 : la clé d'une ligne, et c'est EXACTEMENT celle que son écriture
  // utilise — `planStatusSetzen` écrit par article, `materialStatusSetzen` par
  // indice de stockage. Deux lignes du plan qui portent le même article
  // partagent donc aussi leur sélecteur, ce qui est juste : elles partagent
  // leur statut rangé.
  const zeilenKey = (m) => (m && m.quelle === "plan"
    ? "plan|" + String((m && m.artikel) || (m && m.name) || "")
    : "schicht|" + String(m && m.index));
  // S124-4 : la ligne ouverte se RELIT a chaque rendu contre la liste du
  // moment. Si la cle n'y est plus (position retiree, plan relu), le selecteur
  // est ferme — sans effet de bord, donc sans etat a remettre a zero apres
  // coup : c'est une deduction, pas une consequence.
  const offenKey = statusOffen && material.some((m) => zeilenKey(m) === statusOffen) ? statusOffen : "";

  // 16.10.2026 · BUGS-947 S124-7 — UN ARTICLE, UN CHAMP DE MELDUNG.
  //
  // La Meldung de la Sakra se range PAR ARTICLE (`gemeldetSetzen`, lib/nachweis
  // l.551-563 : `g.findIndex(x => txt(x.artikel) === a)`), comme le statut du
  // jour (`planStatusSetzen`). Le panneau, lui, posait un champ par LIGNE du
  // plan. Deux lignes qui portent le meme article montraient donc deux champs
  // pour UNE seule valeur : on en remplissait un, l'autre affichait la meme
  // quantite, et declarer separement etait impossible — l'ecran promettait une
  // precision que le rangement n'a pas. On regroupe par article et on additionne
  // les quantites planifiees : le champ dit alors exactement ce qu'il ecrit.
  //
  // Le rangement PAR LIGNE (un article deux fois au plan, declare deux fois)
  // demanderait une cle de ligne dans `src/lib/nachweis.js`, hors de ce lot —
  // route en coordination.
  const meldungZeilen = (() => {
    const aus = [];
    const platz = new Map();
    for (const m of material) {
      const k = String((m && m.artikel) || (m && m.name) || "");
      if (platz.has(k)) {
        const z = aus[platz.get(k)];
        // Une quantite inconnue reste inconnue : elle ne devient pas zero par
        // addition. Deux lignes dont l'une est vide donnent la somme connue.
        if (m.menge != null) z.menge = (z.menge == null ? 0 : z.menge) + Number(m.menge);
        continue;
      }
      platz.set(k, aus.length);
      aus.push({ ...m, menge: m.menge == null ? null : Number(m.menge) });
    }
    return aus;
  })();

  // ------------------------------------------------------------
  //  Wortlaut 257 (30.09.2026) — LE NOM DU KUNDE NOMME SON GABARIT.
  //
  //  le propriétaire : « quand c est infrago c est infrago leistungsnachweis , quand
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
  const vk = vorlageDesKastens(n, planKunde, kunde);
  const abgeleitet = vk.abgeleitet;
  const vorlage = vk.vorlage;
  const spalten = spaltenVorlage(vorlage);
  const hatPnr = vorlageHatPersonalnummer(vorlage);
  // 01.10.2026 · le propriétaire : « le buchstabe doit etre pris de comment on remplit
  // les LN il ya tout ca en fonction des templates ». LA LETTRE SE LIT DANS LA
  // LÉGENDE DU GABARIT (`ROLLEN_MAPPING`, lib/kunden.js), par la fonction de la
  // personne. Le panneau passait la fiche des Kunden-Stammdaten, souvent
  // absente ou sans gabarit : la lettre restait « zu ergänzen ». Il passe
  // désormais le gabarit du Nachweis (déduit du Kunde, ou choisi pour un
  // « Sonstiges »), et la fiche ne garde que ses surcharges (`rollenCodes`).
  const kundeFuerCode = vorlage ? { ...(kunde || {}), name: vk.kunde || (kunde && kunde.name) || "", lnwTyp: vorlage } : kunde;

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
    nachweis: { ...n, vorlage, material },
    lnwTag: l, tag: datum, sakraName, wochentag,
    buchstabe: sakraPerson
      ? buchstabeFuer({
        ueberschrieben: sakraPerson.lnwBuchstabe,
        vomKunden: kundeFuerCode ? (rollenCodeFuer(kundeFuerCode, sakraPerson.funktion).code || "") : "",
      }).buchstabe
      : "", von, bis,
  });

  return (
    <section className="nw" data-anker="nw" aria-label={tt("Nachweis dieser Schicht")}>
      {fehler && <div className="field-fehler nw-fehler" role="alert" data-anker="nw-fehler">{fehler}</div>}

      {/* ---------------- AUFTRAG UND NACHWEIS ----------------
          01.10.2026 · Wortlaut 293 — le propriétaire : « c est la bas que tu devais
          mettre les infos complementaires..la tu as surcharge l entete ». La
          Vorlage et les numéros du donneur d'ordre sont des informations
          COMPLÉMENTAIRES : elles se saisissent ICI, au Schicht-Detail, et
          valent pour tout le Kasten (`block.nachweis`). Le Kunde et l'A-Nummer,
          eux, se LISENT dans le plan du jour et ne se ressaisissent pas. */}
      <Sektion anker="nw-kasten" titel="Auftrag und Nachweis" offen
        zahl={vorlage ? vorlage : tt(ZU_ERGAENZEN)}>
        <KastenAuftrag nachweis={nachweis} nurLesen={lesen} eingebettet
          planKunden={planKunde ? [planKunde] : (n.kunde ? [n.kunde] : [])}
          planAnrs={planAnr ? [planAnr] : (n.kopf && n.kopf.anr ? [n.kopf.anr] : [])}
          kundeAkte={kunde}
          onAnrAendern={lesen ? undefined : onAnrAendern}
          onKundeAendern={lesen ? undefined : onKundeAendern} kundenNamen={kundenNamen}
          planOrt={planOrt}
          onNachweisAendern={lesen || typeof onNachweisAendern !== "function" ? undefined : onNachweisAendern} />
        <span hidden data-anker="nw-vorlage-quelle" data-quelle={abgeleitet.quelle || ""} />
      </Sektion>

      {/* ---------------- MATERIAL DER BAUSTELLE ----------------
          01.10.2026 — LE MATÉRIEL SE LIT DANS LE PLAN DU KASTEN. Il n'y a plus
          de formulaire « Material hinzufügen » ici : le matériel se planifie
          jour par jour dans le Baustellenkasten, et la commande du Nachweis en
          découle (période, quantité). Le seul geste qui reste au jour est le
          statut (Wortlaut 262), parce qu'il ne se déduit pas toujours. */}
      <Sektion anker="nw-material" titel="Material der Baustelle" zahl={String(material.length)}>
        {material.length === 0 && (
          <div className="empty" data-anker="nw-material-leer">
            {tt("Im Baustellenkasten ist für diese Baustelle kein Material geplant.")}
            <span className="empty-grund">
              {tt("Ohne geplantes Material bleiben die Materialspalten des Nachweises leer — sie werden nie geraten.")}
            </span>
          </div>
        )}
        {material.length > 0 && (
          <div className="tbl-wrap nw-mat-wrap nw-karten">
            <table className="tbl nw-mat" data-anker="nw-material-tbl">
              <thead>
                <tr>
                  <th>{tt("Material")}</th>
                  <th className="num">{tt("Menge")}</th>
                  <th>{tt("Zeitraum")}</th>
                  <th>{tt("Heute")}</th>
                  {!lesen && <th aria-label={tt("Entfernen")}></th>}
                </tr>
              </thead>
              <tbody>
                {material.map((m, i) => {
                  const zKey = zeilenKey(m);
                  const art = artikelVon(m.artikel);
                  const st = vorschauStatusAmTag(m, datum);
                  const gesetzt = (m.statusProTag && datum && m.statusProTag[datum]) || "";
                  // Wortlaut 413 : plusieurs statuts le même jour ; une puce se pose ou se retire.
                  const gesetztTeile = statusTeile(gesetzt);
                  const ausPlan = m.quelle === "plan";
                  const spalteId = art && vorlage
                    ? art.spalte[vorlage === VORLAGE.FSG ? VORLAGE.FWD : vorlage] : null;
                  const statusSetzen = (s) => nwAendern(() => (ausPlan
                    ? planStatusSetzen(n, m.artikel, datum, s)
                    : materialStatusSetzen(n, m.index, datum, s)));
                  return (
                    <tr key={i} data-anker={"nw-material-z" + i} data-quelle={m.quelle || ""}>
                      <td>
                        <span className="nw-art">{art ? art.kuerzel : (m.name || m.artikel || tt(ZU_ERGAENZEN))}</span>
                        <span className="nw-mini">
                          {ausPlan ? tt("aus dem Plan") : tt("früher im Schicht-Detail eingetragen")}
                          {" · "}
                          {vorlage
                            ? (spalteId
                              ? tt("Spalte") + ": " + (spalten.find((x) => x.id === spalteId) || {}).kopf
                              : tt("nur in der Bemerkung"))
                            : tt("Vorlage fehlt")}
                        </span>
                        {art && art.offen && (
                          <span className="nw-offen nw-mini" data-anker={"nw-material-offen" + i}>
                            {tt(art.offen)}
                          </span>
                        )}
                      </td>
                      <td className="num" data-label={tt("Menge")}>
                        {m.menge == null ? tt(ZU_ERGAENZEN) : zahlSchreiben(m.menge) + (m.einheit === "m" ? " m" : m.einheit === "h" ? " h" : "")}
                      </td>
                      <td data-label={tt("Zeitraum")}>{m.von && m.bis ? (m.von === m.bis ? kurzDatum(m.von) : kurzDatum(m.von) + " → " + kurzDatum(m.bis)) : <span className="nw-offen">{tt(ZU_ERGAENZEN)}</span>}
                        {m.modus && !ausPlan ? <span className="nw-mini">{tt(MODUS_LABEL[m.modus])}</span> : null}</td>
                      <td data-label={tt("Heute")}>
                        {/* 01.10.2026 — TROIS ÉTATS, ET ILS NE SE DISENT PAS PAREIL.
                            Un statut POSÉ se lit tel quel, avec son crayon. Un statut
                            VOLONTAIREMENT VIDE est une décision, pas un inconnu : écrire
                            « nicht bestimmbar » au-dessus serait un mensonge d'écran.
                            Et l'inconnu reste l'inconnu, quand la date, la période ou
                            l'art manquent. */}
                        {gesetzt === OHNE_STATUS
                          ? <span className="wchip slate" data-anker={"nw-material-ohne" + i}
                              title={tt("Dieses Material steht mit seiner Menge, aber ohne Statuswort")}>
                            {tt("ohne Status")} ✎</span>
                          : st
                            ? <span className={"wchip " + (st === "Abbau" ? "amber" : st === "Aufbau" ? "blue" : "slate")}
                                title={gesetzt ? tt("von der Einsatzleitung gesetzt") : tt("automatisch (aus dem Zeitraum)")}>{st}{gesetzt ? " ✎" : ""}</span>
                            : <span className="wchip slate" title={tt("Ohne Datum, Zeitraum und Art lässt sich der Status nicht bestimmen")}>
                              {tt("nicht bestimmbar")}</span>}
                        {!lesen && datum && (
                          <button type="button" className="linkbtn nw-status-oeffnen"
                            data-anker={"nw-material-status" + i + "-oeffnen"}
                            aria-expanded={offenKey === zKey ? "true" : "false"}
                            title={offenKey === zKey ? tt("Statuswahl schließen") : tt("Status für diesen Tag setzen: er schlägt den aus dem Zeitraum abgeleiteten Status")}
                            onClick={() => { setStatusOffen(offenKey === zKey ? "" : zKey); setEigenerStatus(""); }}>
                            {offenKey === zKey ? tt("Statuswahl schließen") : tt("Status setzen")}</button>
                        )}
                        {!lesen && datum && offenKey === zKey && (
                          <div className="chips nw-status-chips" data-anker={"nw-material-status" + i}>
                            {/* Les quatre des manuels D'ABORD, puis ceux que la maison
                                a déjà écrits sur ce Nachweis : un statut employé une
                                fois se repropose, sans qu'on ait à le retaper. */}
                            {[...new Set([
                              ...MATERIAL_STATI,
                              ...HAUS_STATI,
                              ...material.flatMap((m) => Object.values((m && m.statusProTag) || {}))
                                .flatMap((x) => statusTeile(x)).filter((x) => x && x !== OHNE_STATUS),
                            ])].map((x) => (
                              <button key={x} type="button"
                                className={"chip-pick" + (gesetztTeile.includes(x) ? " on" : "")}
                                data-anker={"nw-material-status" + i + "-" + x.replace(/\s+/g, "_")}
                                aria-pressed={gesetztTeile.includes(x) ? "true" : "false"}
                                title={tt("Status für diesen Tag setzen oder abwählen: mehrere Status sind möglich, sie schlagen den aus dem Zeitraum abgeleiteten Status")}
                                onClick={() => statusSetzen(statusUmschalten(gesetzt, x))}>{x}</button>
                            ))}
                            {/* 01.10.2026, le propriétaire : « la ou on ne souhaiterais pas mettre
                                le statut on laissera vide ». Ce choix-ci n'est PAS le retrait
                                du statut : retirer rend la main à la déduction des manuels,
                                et le statut revient. Celui-ci dit que le matériel est là,
                                avec sa quantité, et sans statut. */}
                            <button type="button"
                              className={"chip-pick" + (gesetzt === OHNE_STATUS ? " on" : "")}
                              data-anker={"nw-material-status" + i + "-ohne"}
                              aria-pressed={gesetzt === OHNE_STATUS ? "true" : "false"}
                              title={tt("Dieses Material steht mit seiner Menge, aber ohne Statuswort")}
                              onClick={() => statusSetzen(gesetzt === OHNE_STATUS ? "" : OHNE_STATUS)}>
                              {tt("ohne Status")}</button>
                            {/* Et le statut que personne n'a encore écrit. */}
                            <input className="inp cell" value={eigenerStatus}
                              placeholder={tt("Eigener Status")} aria-label={tt("Eigener Status")} maxLength={40}
                              data-anker={"nw-material-status" + i + "-eigen"}
                              onChange={(e) => setEigenerStatus(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key !== "Enter" || !eigenerStatus.trim()) return;
                                e.preventDefault();
                                statusSetzen(statusUmschalten(gesetzt, eigenerStatus));
                                setEigenerStatus("");
                              }} />
                            <button type="button" className="btn-ghost"
                              disabled={!eigenerStatus.trim()}
                              data-anker={"nw-material-status" + i + "-eigen-setzen"}
                              onClick={() => { statusSetzen(statusUmschalten(gesetzt, eigenerStatus)); setEigenerStatus(""); }}>
                              {tt("Hinzufügen")}</button>
                            <Erklaerung vorlage={vorlage} feld="status" />
                          </div>
                        )}
                      </td>
                      {!lesen && (
                        <td className="nw-weg-zelle">
                          {/* Une ligne du plan se retire dans le plan du Kasten ;
                              seule une ligne saisie ici autrefois se retire ici. */}
                          {!ausPlan && (
                            <button type="button" className="btn-danger nw-weg" data-anker={"nw-material-weg" + i}
                              title={tt("Diese Materialzeile entfernen")}
                              onClick={() => nwAendern(() => materialEntfernen(n, m.index))}>✕</button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Sektion>

      {/* ---------------- TEAM DES TAGES ---------------- */}
      {/* 01.10.2026 — l'équipe VIENT du Baustellenkasten (`block.pers` du
          jour) : personne ne s'ajoute ici. Restent au jour les deux
          compléments du Nachweis, la Sakra et la lettre du gabarit. */}
      <Sektion anker="nw-team" titel="Team des Tages" zahl={String(personen.length)}>
        <p className="field-hilfe" data-anker="nw-team-hinweis">
          {tt("Das Team kommt aus dem Baustellenkasten. Hier werden nur die Sakra des Tages und der Buchstabe für den Nachweis festgelegt.")}
        </p>
        {personen.length === 0 && (
          <div className="empty" data-anker="nw-team-leer">
            {tt("Im Baustellenkasten ist für diesen Tag niemand eingeteilt.")}
            <span className="empty-grund">{tt("Ohne Team hat der Nachweis dieses Tages keine Zeile.")}</span>
          </div>
        )}
        {personen.length > 0 && (
          <div className="tbl-wrap nw-karten">
            <table className="tbl nw-team-tbl" data-anker="nw-team-tbl">
              <thead>
                <tr>
                  <th>{tt("Mitarbeiter")}</th>
                  <th>{tt("Sakra")}</th>
                  <th>{tt("Buchstabe")}</th>
                  {/* Wortlaut 313 : InfraGO n a pas de colonne Personalnummer, elle
                      ne se montre donc pas ; une Vorlage inconnue la garde (null). */}
                  {hatPnr !== false && <th>{tt("Personalnummer")} <Erklaerung feld="personalnummer" vorlage={vorlage} /></th>}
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
                  const vomKunden = kundeFuerCode ? rollenCodeFuer(kundeFuerCode, p.funktion) : null;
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
                      <td data-label={tt("Sakra")}>
                        {/* Un geste se mesure par son EFFET dans le magasin :
                            ce bouton pose `lnw.sakra`, et la pastille voisine le
                            relit. Le bouton, lui, ne dit aucun statut. */}
                        <button type="button" data-anker={"nw-sakra-" + i}
                          className={"chip-pick" + (istSakra ? " on" : "")}
                          aria-pressed={istSakra ? "true" : "false"} disabled={lesen || !pid}
                          title={!pid ? tt("Diese Zeile hat keinen Namen") : lesen ? tt("Dieser Monat ist abgeschlossen") : tt("Diese Person als Sakra des Tages setzen")}
                          onClick={() => lnwAendern(() => sakraSetzen({ lnw }, istSakra ? "" : pid))}>
                          {istSakra ? tt("Sakra") : tt("wählen")}
                        </button>
                        {!istSakra && vorschlag && String(vorschlag.id || vorschlag.name) === pid && !sakraId && (
                          <span className="wchip slate nw-vorschlag" title={tt("Noch niemand hat entschieden — dies ist nur ein Vorschlag")}>
                            {tt("Vorschlag")}
                          </span>
                        )}
                      </td>
                      <td data-label={tt("Buchstabe")}>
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
                              // 16.10.2026 · BUGS-947 S124-6 — LE REFUS DE L'HOTE A
                              // SON CHAMP, ICI AUSSI. `nwAendern` et `lnwAendern`
                              // attrapent et montrent ; ce geste-ci appelait la
                              // porte à nu. Un refus (mois clos, droit manquant,
                              // place inconnue) levait dans un gestionnaire
                              // d'événement React : rien n'apparaissait dans
                              // `fehler`, la lettre semblait prise, et seule la
                              // console le savait.
                              try {
                                onPersonAendern(schreibPlatz, { lnwBuchstabe: lnwBuchstabeSetzen(p, e.target.value).lnwBuchstabe || "" });
                              } catch (err) {
                                setFehler(tt(err && err.message ? err.message : "Unbekannter Fehler"));
                              }
                            }} />}
                        <span className="nw-mini">
                          {b.buchstabe
                            ? (b.quelle === "schicht" ? tt("für diesen Tag gesetzt") : (tt("aus der Legende der Vorlage") + (vorlage ? " " + vorlage : "")))
                            : <span className="nw-offen" title={tt(b.grund)}>{tt(b.grund)}</span>}
                        </span>
                      </td>
                      {hatPnr !== false && <td data-label={tt("Personalnummer")}>
                        {/* LECTURE SEULE, et c'est une regle : la Personalnummer vit
                            dans le profil. L'ecrire ici en ferait une deuxieme
                            verite, qui divergerait au premier profil corrige. */}
                        <span className="nw-wert">{p.personalnummer || tt(ZU_ERGAENZEN)}</span>
                      </td>}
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
              {tt("Ohne geplantes Material gibt es nichts zu melden.")}
              <span className="empty-grund">{tt("Erst das Material im Baustellenkasten planen, dann die Meldung des Tages.")}</span>
            </div>
          )
          : meldungZeilen.map((m, i) => {
            const art = artikelVon(m.artikel);
            const kuerzel = art ? art.kuerzel : (m.name || m.artikel || "");
            const g = (l.gemeldet || []).find((x) => x.artikel === m.artikel);
            return (
              <label key={i} className="field nw-meld-z" data-anker={"nw-meldung-" + i}>
                <span className="lbl">{kuerzel} · {tt("geplant")} {m.menge == null ? tt(ZU_ERGAENZEN) : zahlSchreiben(m.menge)} <Erklaerung vorlage={vorlage} feld="gemeldet" /></span>
                {lesen
                  ? <span className="nw-wert">{g ? zahlSchreiben(g.menge) : tt("nicht gemeldet")}</span>
                  : <GeduldigesFeld className="inp num" inputMode="decimal"
                    data-anker={"nw-meldung-f" + i} ankerName={"nw-meldung-f" + i}
                    value={g && g.menge != null ? zahlSchreiben(g.menge) : ""}
                    aria-label={tt("Gemeldete Menge")} placeholder={tt("nicht gemeldet")}
                    onCommit={(v) => lnwAendern(() => gemeldetSetzen({ lnw }, m.artikel, v))} />}
              </label>
            );
          })}
        <label className="field" data-anker="nw-meldung-bem">
          <span className="lbl">{tt("Bemerkung für den Nachweis")} <Erklaerung vorlage={vorlage} feld="bemerkung" /></span>
          {lesen
            ? <span className="nw-wert">{l.bemerkung || tt(ZU_ERGAENZEN)}</span>
            : <GeduldigesFeld className="inp" mehrzeilig rows={2} value={l.bemerkung || ""}
              aria-label={tt("Bemerkung für den Nachweis")} placeholder={tt(ZU_ERGAENZEN)}
              data-anker="nw-meldung-bem-f" ankerName="nw-meldung-bem-f"
              onCommit={(v) => lnwAendern(() => bemerkungLnwSetzen({ lnw }, v))} />}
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
        <div className="tbl-wrap nw-karten">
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
                <td data-label={tt("Datum")}>{zeile.datum ? zeile.datum + "." : <span className="nw-offen">{tt(ZU_ERGAENZEN)}</span>}</td>
                <td data-label={tt("Tag")}>{zeile.tag || ""}</td>
                <td data-label={tt("von")}>{zeile.von || <span className="nw-offen">{tt(ZU_ERGAENZEN)}</span>}</td>
                <td data-label={tt("bis")}>{zeile.bis || <span className="nw-offen">{tt(ZU_ERGAENZEN)}</span>}</td>
                {/* `null` n'est pas `0` : une pause qu'on n'a pas pu calculer dit
                    « nicht gemessen », elle n'annonce pas zero minute. */}
                <td className="num" data-label={tt("Pause")}>{zeile.pause == null ? tt("nicht gemessen") : String(zeile.pause)}</td>
                <td data-label={tt("Buchstabe")}>{zeile.buchstabe || <span className="nw-offen">{tt(ZU_ERGAENZEN)}</span>}</td>
                {zeile.spalten.map((s) => (
                  <td key={s.id} className="num" data-label={(spalten.find((x) => x.id === s.id) || {}).kopf || s.id}
                    data-anker={"nw-vorschau-sp-" + s.id}>
                    {s.wert == null ? "" : zahlSchreiben(s.wert)}
                  </td>
                ))}
                <td className="nw-bem" data-label={tt("Bemerkungen")} data-anker="nw-vorschau-bemerkung">{zeile.bemerkung}</td>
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

