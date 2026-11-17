// ============================================================
//  KastenAuftrag — LE KUNDE, LA VORLAGE ET LES NUMÉROS DU DONNEUR D'ORDRE.
//
//  01.10.2026 · Wortlaut 293 · Proprietaire : « Nummer der auftragsgeber , materiel
//  der baustelle , teamdes tages doivent etre prise dan le baustellekaste ( la
//  ou on einplannen...pas etre ecrit une deuxieme fois dans schichtsdetail) »,
//  puis, le même jour : « c est la bas [au Schicht-Detail] que tu devais mettre
//  les infos complementaires..la tu as surcharge l entete ».
//
//  CE QU IL EST. Le bloc des informations COMPLÉMENTAIRES du Nachweis, monté
//  dans le Schicht-Detail (section « Auftrag und Nachweis »). Ce que le plan du
//  Kasten porte déjà se LIT et ne se ressaisit pas : le Kunde et l'A-Nummer.
//  La Vorlage se déduit du Kunde (Wortlaut 257) et ne se choisit à la main que
//  quand le nom ne la donne pas. Les autres numéros se saisissent ici, une
//  fois, et valent pour tous les jours du chantier (`block.nachweis`).
//
//  LA FORME. Une grille : deux colonnes au bureau, une sous 600 px, cibles de
//  44 px au pouce. L'étiquette au-dessus de la valeur. L'explication « Wozu /
//  Landet auf » de chaque champ vit derrière une ⓘ (infobulle au survol et au
//  focus), et reste lue par le lecteur d'écran.
//
//  CE QU IL N EST PAS. Il n'écrit rien : il rend le Nachweis NEUF par
//  `onNachweisAendern`, et c'est l'hôte qui passe la porte (`setNachweis`).
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useState } from "react"; import { lnVorbereitetNurAufWunsch } from "../../../lib/lnPapier.js";   // HOTFIX LN-PAPIER 12.11 : la case « LN vorbereitet » n'existe que sous AN
import { tt } from "../../../i18n.js";
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx";
import {
  VORLAGEN, AUFTRAGNEHMER, KOPF_FELDER, nachweisNormalisieren, vorlageSetzen, kopfSetzen,
  feldErklaerung,
} from "../../../lib/nachweis.js";
import { KOPF_LABEL, vorlageDesKastens, kundeWahlVon, SONSTIGES_AUCH_MIT_TYP_SCHALTER } from "../kastenAuftrag.js"; import { schalterAn } from "../../../data/backendFlag.js";
import { lnwTypAusName } from "../../../lib/kunden.js";

/** 01.10.2026 · Proprietaire : « on doit pouvoir mettre nous meme le kunde...(
 *  Infrago , Fwd , Fsg ou sonstiges et nous meme on entre...) ». Les trois
 *  Kunden qui ont leur gabarit, et le nom écrit quand aucune fiche des
 *  Stammdaten ne porte déjà ce gabarit. */
const KUNDE_WAHL = Object.freeze([
  { typ: "InfraGO", name: "DB InfraGO AG" },
  { typ: "FWD", name: "FWD" },
  { typ: "FSG", name: "FSG" },
]);
const SONSTIGES = "sonstiges";

/** « Wozu » et « Landet auf » d'un champ, derrière une ⓘ. Le texte vit dans
 *  `lib/nachweis.js` ; il est dans l'infobulle ET dans le DOM (lecteur
 *  d'écran), jamais seulement dans une couleur. */
function Erklaerung({ feld }) {
  const e = feldErklaerung(feld);
  if (!e) return null;
  const text = tt("Wozu") + ": " + tt(e.wozu) + "\n" + tt("Landet auf") + ": " + tt(e.landet);
  return (
    <span className="kauf-info" data-anker={"kasten-auftrag.erkl." + feld} tabIndex={0} title={text}
      aria-label={text}>ⓘ<span className="kauf-sr"><span>{tt("Wozu")}: {tt(e.wozu)}</span><span>{tt("Landet auf")}: {tt(e.landet)}</span></span></span>
  );
}

/** Une case de la grille : l'étiquette (avec son ⓘ) au-dessus, la valeur dessous. */
function Feld({ anker, label, erkl, breit = false, children }) {
  return (
    <div className={"kauf-feld" + (breit ? " breit" : "")} data-anker={anker}>
      <div className="kauf-lbl"><span>{label}</span>{erkl ? <Erklaerung feld={erkl} /> : null}</div>
      <div className="kauf-wert">{children}</div>
    </div>
  );
}

export default function KastenAuftrag({
  nachweis = null,
  // Les Kunden et les A-Nummern du plan, tels que le Kasten les écrit.
  planKunden = [], planAnrs = [],
  kundeAkte = null, nurLesen = false, onNachweisAendern,
  // 01.10.2026 · Proprietaire : « il doit avoir l espace pour le Anummer ». Quand
  // l'hôte passe cette porte, l'A-Nummer se SAISIT ici, et elle s'écrit dans
  // le jour du plan (`day.anr`) : une seule valeur, celle que le Kasten, la
  // Checkliste et le Nachweis lisent déjà, jamais une copie qui divergerait.
  onAnrAendern,
  // Le Kunde du JOUR se choisit ici et s'écrit dans le plan (`day.kunde`).
  // `kundenNamen` : les noms des Kunden-Stammdaten, pour écrire le nom que la
  // maison emploie déjà (« FWD GmbH » plutôt que « FWD » s'il existe).
  onKundeAendern, kundenNamen = [],
  // L'adresse du Kasten : proposée en filigrane du champ « Ort / Strecke »,
  // jamais écrite à la place de ce que le donneur d'ordre appelle son lieu.
  planOrt = "",
  // Au Schicht-Detail le bloc vit DANS une section qui porte déjà son titre :
  // il se rend alors sans son propre repli ni son en-tête.
  eingebettet = false,
}) {
  const [fehler, setFehler] = useState("");
  // « Sonstiges » ouvert à la main, avant que le nom soit tapé.
  const [sonstOffen, setSonstOffen] = useState(false);
  const n = nachweisNormalisieren(nachweis) || {};
  const lesen = nurLesen === true || typeof onNachweisAendern !== "function";
  // 16.10.2026 · BUGS-947 S124-2 — DEUX RAISONS DE NE PAS POUVOIR ECRIRE, UN
  // SEUL MOTIF AFFICHE. `lesen` est vrai AUSSI quand l'appelant ne passe pas
  // `onNachweisAendern` (le Schicht-Detail en lecture, un écran de
  // consultation) — et l'info-bulle affirmait alors « Dieser Monat ist
  // abgeschlossen », ce qui est faux et envoie chercher une réouverture de
  // mois qui n'a rien à voir. Le mois clos ne se dit que quand c'est lui.
  // « Nur lesen » est un libellé que la maison porte déjà dans ses cinq
  // langues : aucun texte neuf n'entre par ce défaut.
  const lesenGrund = nurLesen === true ? "Dieser Monat ist abgeschlossen" : "Nur lesen";
  const kunden = [...new Set((planKunden || []).map((k) => String(k || "").trim()).filter(Boolean))];
  const anrs = [...new Set((planAnrs || []).map((a) => String(a || "").trim()).filter(Boolean))];
  const v = vorlageDesKastens(n, kunden[0] || "", kundeAkte);

  const aendern = (fn) => {
    if (lesen) return;
    setFehler("");
    try { onNachweisAendern(fn()); } catch (e) { setFehler(klartextBreit(tt(e && e.message ? e.message : "Unbekannter Fehler"))); }
  };
  const felder = KOPF_FELDER.filter((f) => f !== "anr");
  // Le choix courant : le gabarit que le NOM donne, sinon « Sonstiges » dès
  // qu'un nom existe (ou que la personne vient de l'ouvrir), sinon rien.
  const typAusName = lnwTypAusName(kunden[0] || "");
  const kundeWahl = kundeWahlVon({ typAusName, kundenAnzahl: kunden.length, sonstOffen, sonstiges: SONSTIGES, an: (() => { try { return schalterAn(SONSTIGES_AUCH_MIT_TYP_SCHALTER) === true; } catch { return false; } })() });   // 17.11 : sous kasten:sonstiges_auch_mit_typ, le clic « Sonstiges » l'emporte sur le type du nom
  const kundeSetzen = (wert) => {
    if (lesen || typeof onKundeAendern !== "function") return;
    setFehler("");
    try { onKundeAendern(String(wert || "").trim()); }
    catch (e) { setFehler(klartextBreit(tt(e && e.message ? e.message : "Unbekannter Fehler"))); }
  };
  const nameFuer = (k) => (kundenNamen || []).find((nm) => lnwTypAusName(nm) === k.typ) || k.name;
  const kundeWaehlbar = !lesen && typeof onKundeAendern === "function";
  const gefuellt = felder.filter((f) => (n.kopf || {})[f]).length;

  const koerper = (
    <div className="kauf-b">
      <div className="kauf-grid">
        <Feld anker="kasten-auftrag.kunde" label={tt("Kunde")} breit={kundeWaehlbar}>
          {kundeWaehlbar ? (
            <>
              <div className="bei-seg" role="group" aria-label={tt("Kunde")}>
                {KUNDE_WAHL.map((k) => (
                  <button key={k.typ} data-anker={"kasten-auftrag.kunde." + k.typ} type="button"
                    className={"bei-seg-b" + (kundeWahl === k.typ ? " on" : "")}
                    aria-pressed={kundeWahl === k.typ ? "true" : "false"}
                    title={tt("Kunde wählen: die Vorlage des Leistungsnachweises folgt ihm")}
                    onClick={() => { setSonstOffen(false); kundeSetzen(nameFuer(k)); }}>{k.typ}</button>
                ))}
                <button data-anker="kasten-auftrag.kunde.sonstiges" type="button"
                  className={"bei-seg-b" + (kundeWahl === SONSTIGES ? " on" : "")}
                  aria-pressed={kundeWahl === SONSTIGES ? "true" : "false"}
                  title={tt("Anderer Kunde: Name eintragen und die Vorlage selbst zuordnen")}
                  // 16.10.2026 · BUGS-947 S124-1 — OUVRIR LE CHAMP N'EFFACE PLUS
                  // LE CLIENT. Un clic sur « Sonstiges » appelait `kundeSetzen("")`
                  // sur-le-champ quand le nom enregistré correspondait à un type
                  // connu : le nom du client était effacé AVANT qu'on ait tapé
                  // quoi que ce soit, et un clic par erreur suffisait — avec lui
                  // partait la Vorlage déduite du nom. Le champ s'ouvre, vide ;
                  // l'écriture reste au `onCommit` de `GeduldigesFeld`, qui est
                  // le seul geste où quelqu'un a vraiment dit quelque chose.
                  onClick={() => setSonstOffen(true)}>{tt("Sonstiges")}</button>
              </div>
              {kundeWahl === SONSTIGES && (
                <GeduldigesFeld className="inp kauf-kunde-f" aria-label={tt("Name des Kunden")}
                  placeholder={tt("Name des Kunden")} ankerName="kasten-auftrag.kunde.name"
                  value={typAusName ? "" : (kunden[0] || "")} onCommit={(wert) => kundeSetzen(wert)} />
              )}
            </>
          ) : kunden.length
            ? <><span className="kauf-plan">{kunden.join(", ")}</span><span className="wchip slate">{tt("aus dem Plan")}</span></>
            : <span className="kauf-leer">{tt("Im Plan ist für diese Baustelle noch kein Kunde eingetragen.")}</span>}
        </Feld>
        <Feld anker="kasten-auftrag.anr" label={tt(KOPF_LABEL.anr)} erkl="anr">
          {!lesen && typeof onAnrAendern === "function"
            ? <GeduldigesFeld className="inp" aria-label={tt(KOPF_LABEL.anr)} placeholder={tt("zu ergänzen")}
              ankerName="kasten-auftrag.anr.f" value={anrs[0] || ""}
              onCommit={(wert) => { setFehler(""); try { onAnrAendern(String(wert || "").trim()); } catch (e) { setFehler(klartextBreit(tt(e && e.message ? e.message : "Unbekannter Fehler"))); } }} />
            : anrs.length
            ? <><span className="kauf-plan">{anrs.join(", ")}</span><span className="wchip slate">{tt("aus dem Plan")}</span></>
            : <span className="kauf-leer">{tt("Im Plan ist keine A-Nummer eingetragen.")}</span>}
        </Feld>

        {/* LA VORLAGE (Wortlaut 257). Les trois restent VISIBLES : déduites du
            Kunde, elles sont grisées AVEC leur motif (S38), la source est
            nommée, et un choix fait à la main contre le nom ne disparaît pas
            en silence. */}
        <Feld anker="kasten-auftrag.vorlage" label={tt("Vorlage")} erkl="vorlage" breit>
          <div className="bei-seg" role="group" aria-label={tt("Vorlage")}>
            {VORLAGEN.map((x) => (
              <button key={x} data-anker={"kasten-auftrag.vorlage." + x} type="button"
                className={"bei-seg-b" + (v.vorlage === x ? " on" : "")}
                aria-pressed={v.vorlage === x ? "true" : "false"} disabled={lesen || !!v.abgeleitet.typ}
                title={lesen ? tt(lesenGrund)
                  : v.abgeleitet.typ ? tt("Vorlage nach Kunde festgelegt") : tt("Vorlage wählen")}
                onClick={() => aendern(() => vorlageSetzen(n, { vorlage: v.vorlage === x ? "" : x }))}>{x}</button>
            ))}
          </div>
          {v.abgeleitet.typ &&
            <span className={"wchip " + (v.abgeleitet.quelle === "name" ? "amber" : "blue")}
              data-anker="kasten-auftrag.vorlage-quelle" data-quelle={v.abgeleitet.quelle || ""}
              title={v.abgeleitet.quelle === "name"
                ? tt("Vorlage aus dem Namen des Kunden abgeleitet — in den Kundenstammdaten bestätigen")
                : tt("Vorlage in den Kundenstammdaten gewählt")}>
              {v.abgeleitet.typ} · {v.abgeleitet.quelle === "name" ? tt("aus dem Kundennamen") : tt("aus den Kundenstammdaten")}
            </span>}
          {v.abgeleitet.typ && v.vonHand && v.vonHand !== v.abgeleitet.typ &&
            <span className="kauf-mini" data-anker="kasten-auftrag.vorlage-vonhand">
              {tt("Von Hand gewählt, doch der Kundenname entscheidet")}: {v.vonHand}
            </span>}
          <span className="kauf-mini" data-anker="kasten-auftrag.auftragnehmer">
            {tt("Auftragnehmer")}: {v.vorlage ? AUFTRAGNEHMER[v.vorlage] : tt("zu ergänzen")}
          </span>
        </Feld>

        {felder.map((f) => (
          <Feld key={f} anker={"kasten-auftrag.kopf." + f} label={tt(KOPF_LABEL[f])} erkl={f}>
            {lesen
              ? <span className={(n.kopf || {})[f] ? "kauf-plan" : "kauf-leer"}>{(n.kopf || {})[f] || tt("zu ergänzen")}</span>
              : <GeduldigesFeld className="inp" aria-label={tt(KOPF_LABEL[f])}
                placeholder={f === "ort" && String(planOrt || "").trim() ? String(planOrt).trim() : tt("zu ergänzen")}
                ankerName={"kasten-auftrag.kopf." + f} value={(n.kopf || {})[f] || ""}
                onCommit={(wert) => aendern(() => kopfSetzen(n, f, wert))} />}
          </Feld>
        ))}{/* HOTFIX LN-PAPIER 12.11 (propriétaire) : le LN « vorbereitet » de l'app se COMMANDE ici, dès le départ ; sans la case, le papier fait foi (lu sous AN de ln:vorbereitet_nur_auf_wunsch, dokument/planFolger.js) */}{lnVorbereitetNurAufWunsch() && <Feld anker="kasten-auftrag.ln-vorbereitet" label={tt("LN vorbereitet (App)")}>{lesen ? <span className={n.vorbereitet === true ? "kauf-plan" : "kauf-leer"}>{n.vorbereitet === true ? tt("Ja") : tt("Nein — Papier")}</span> : <label className="kauf-mini"><input type="checkbox" data-anker="kasten-auftrag.ln-vorbereitet.wahl" checked={n.vorbereitet === true} onChange={(ev) => { const an = !!ev.target.checked; aendern(() => { const neu = { ...(n || {}) }; if (an) neu.vorbereitet = true; else delete neu.vorbereitet; return neu; }); }} /> {tt("Die App bereitet den Leistungsnachweis vor (sonst gilt der Papier-LN)")}</label>}</Feld>}
      </div>
      {fehler && <div className="bei-fehler" role="alert" data-anker="kasten-auftrag.fehler">{fehler}</div>}
    </div>
  );

  if (eingebettet) {
    return <div className="kauf kauf-eingebettet" data-anker="kasten-auftrag">{koerper}</div>;
  }
  return (
    <details className="kauf" data-anker="kasten-auftrag" open={!v.vorlage || anrs.length === 0}>
      <summary className="bei-kopf kauf-kopf">
        <span className="bei-titel">{tt("Auftrag und Nachweis")}</span>
        <span className={"wchip " + (v.vorlage ? "slate" : "amber")} data-anker="kasten-auftrag.vorlage-stand">
          {v.vorlage ? v.vorlage : tt("Vorlage fehlt")}
        </span>
        <span className="wchip slate" data-anker="kasten-auftrag.nummern-stand">
          {tt("Nummern")} {gefuellt}/{felder.length}
        </span>
        <span className="kauf-pfeil" aria-hidden="true">▾</span>
      </summary>
      {koerper}
    </details>
  );
}
