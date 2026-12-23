// ============================================================
//  LnwBearbeiten — 30.09.2026 · Wortlaut 263 ② : LE LEISTUNGSNACHWEIS
//  VORBEREITET SE CORRIGE À LA MAIN, AVANT L'ENVOI.
//
//  CE QUE PROPRIETAIRE A DIT : « apres le leistungsnachweis soit vorbeireiten dans
//  l application , le Leistungsnachweismanager avant l envoie au Sakra ( ou a
//  qui de droit ) peut le modifier manuellement ou l ajuster selon la realite
//  sur le terrain », et « le leistungsnachweis manager peut modifier
//  manuellement toutes les infos » (30.09.2026, vers 17h40).
//
//  TOUTES : les champs de tête, les champs de gestion de chaque feuille, et
//  CHAQUE CELLULE de chaque feuille — heure, pause, lettre de fonction,
//  remarque, colonnes de matériel — plus la table du matériel de la Baustelle.
//
//  ============================================================
//  CE QUE CET ÉCRAN NE FAIT PAS.
//
//  · IL N'ÉCRIT RIEN LUI-MÊME. Il compose un LOT de modifications et le rend à
//    son hôte (`onKorrigieren`), qui passe la porte `dokumentAblage.korrigieren`.
//    Tant que « Änderungen speichern » n'est pas pressé, le document du magasin
//    n'a pas bougé d'un octet — et « Verwerfen » le dit.
//  · IL NE DEVINE AUCUNE RÈGLE. Ce qui se corrige et ce qui ne se corrige pas
//    vient de `lib/dokument/korrektur.js`, la MÊME source que la porte : une
//    case que l'écran offrirait et que la porte refuserait serait un geste
//    mort, et l'inverse un droit invisible.
//  · IL NE PRÉREMPLIT JAMAIS UN CHAMP AVEC « zu ergänzen ». Le mot du manque
//    est un mot d'affichage : dans un champ de saisie, il PARTIRAIT dans le
//    document. Un champ inconnu est donc vide, et son manque se dit à côté.
//  · IL NE FABRIQUE PAS UN BLANC EN SILENCE. Vider une case qui portait une
//    valeur, c'est DIRE qu'il n'y a rien à écrire là : la case s'imprime
//    blanche (et non « zu ergänzen »), l'écran le montre par sa pastille, et
//    le chemin de retour existe — « Auf „zu ergänzen" zurücksetzen ».
//
//  UN BOUTON QUI REFUSERAIT DIT D'ABORD POURQUOI (S38) : « speichern » sans
//  une seule modification porte son motif dans son `title`, et une colonne que
//  le bureau du donneur d'ordre remplit porte le sien à la place du champ.
//
//  CHARTE 4B : classes déclarées dans `src/styles.js` (préfixe `.lnwb-`),
//  aucune couleur en dur, aucun `!important`, une colonne sous 430 px, cibles
//  de 44 px, mode sombre complet. Chaque texte passe par `tt()` (cinq langues).
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js"; import { frage } from "../../../lib/frage.js"; import { schliessenMitFrage } from "../lnwSchliessen.js";
import { clean } from "../../../lib/format.js";
import { ZU_ERGAENZEN_TEXT } from "../../../lib/dokument/objekt.js";
import {
  korrekturPlan, KORREKTUR_ART, LN_MANAGER_HERKUNFT,
} from "../../../lib/dokument/korrektur.js";

/** La clé d'une modification en attente. Une cellule est désignée par sa
 *  table, son rang et sa colonne — jamais par sa position à l'écran. */
const zelleSchluessel = (tabelle, zeile, feld) => `z|${tabelle}|${zeile}|${feld}`;
const feldSchluessel = (feld) => `f|${feld}`;

export default function LnwBearbeiten({
  dokument, gabarit, akteur = "",
  // onKorrigieren(id, aenderungen) → { refus } | { geaendert: n }
  onKorrigieren, onFertig, toast,
}) {
  const [laeuft, setLaeuft] = useState(false);
  const [refusText, setRefusText] = useState("");
  /** Les modifications EN ATTENTE, par clé : { art, …, wert }. Rien de plus :
   *  ce qui n'est pas ici n'a pas été touché, et ne sera pas écrit. */
  const [entwurf, setEntwurf] = useState(() => new Map());

  const plan = useMemo(() => korrekturPlan(gabarit, dokument), [gabarit, dokument]);

  if (!dokument || !gabarit) return null;

  // Un refus de la règle pure s'affiche TEL QUEL, avec son motif — jamais un
  // panneau vide (« un refus exige son motif », 09.08).
  if (plan.refus) {
    return (
      <section className="lnwb lnwb-zu" data-anker="lnw-bearbeiten.gesperrt" data-testid="lnw-bearbeiten-gesperrt">
        <h4>{tt("Leistungsnachweis bearbeiten")}</h4>
        <p className="lnwb-warn" role="alert">{tt(plan.refus.text)}</p>
        {onFertig &&
          <button type="button" className="btn-ghost" data-anker="lnw-bearbeiten.schliessen"
            onClick={() => onFertig()}>{tt("Schließen")}</button>}
      </section>
    );
  }

  const offeneZahl = entwurf.size;

  const setzen = (schluessel, eintrag) => setEntwurf((alt) => {
    const neu = new Map(alt);
    if (eintrag === undefined) neu.delete(schluessel); else neu.set(schluessel, eintrag);
    return neu;
  });

  /** La valeur AFFICHÉE d'un champ : ce qui est en attente, sinon ce que le
   *  document porte. Jamais « zu ergänzen » — voir l'en-tête. */
  const feldWert = (f) => {
    const e = entwurf.get(feldSchluessel(f.feld));
    if (e) return e.wert === null ? "" : String(e.wert);
    return f.wert;
  };
  const zelleWert = (t, z, c) => {
    const e = entwurf.get(zelleSchluessel(t, z.zeile, c.feld));
    if (e) return e.wert === null ? "" : String(e.wert);
    const zelle = z.zellen.find((x) => x.feld === c.feld);
    return zelle ? zelle.wert : "";
  };

  const feldAendern = (f, v) => {
    const alt = f.wert;
    const neu = String(v);
    setzen(feldSchluessel(f.feld), neu === alt ? undefined : { art: KORREKTUR_ART.FELD, feld: f.feld, wert: neu });
  };
  const zelleAendern = (t, z, c, v) => {
    const zelle = z.zellen.find((x) => x.feld === c.feld) || null;
    const alt = zelle ? zelle.wert : "";
    const neu = String(v);
    const s = zelleSchluessel(t, z.zeile, c.feld);
    setzen(s, neu === alt ? undefined
      : { art: KORREKTUR_ART.ZELLE, tabelle: t, zeile: z.zeile, feld: c.feld, wert: neu });
  };
  /** LE CHEMIN DE RETOUR d'une correction : la case redevient INCONNUE, donc
   *  « zu ergänzen ». Elle ne retrouve pas la valeur du plan — celle-là s'est
   *  effacée quand la correction l'a remplacée —, et le libellé le dit. */
  //  16.10.2026 · BUGS-947 S156-6 / S156-7 — ↺ SUR UNE CASE QUI N'A JAMAIS
  //  RIEN SU ENLEVE LA CORRECTION, IL N'EN ECRIT PAS UNE.
  //
  //  Le bouton s'affiche aussi quand la case est INCONNUE mais qu'une
  //  correction en attente la remplit (`entwurf.has(...)`) : c'est le chemin
  //  normal pour effacer ce qu'on vient de taper. Il rangeait alors
  //  `{wert: null}` dans le brouillon — « rends cette case inconnue » — alors
  //  qu'elle l'etait deja. Le brouillon gardait donc une entree, `offeneZahl`
  //  restait a 1, le bouton « speichern » restait vivant, et l'enregistrement
  //  ecrivait une correction qui ne change rien : une ligne de journal et une
  //  revision de document pour un geste annule. On n'ecrit `null` que s'il y
  //  a vraiment une valeur a retirer.
  const zurueckAufUnbekannt = (t, z, c) => {
    const zelle = z.zellen.find((x) => x.feld === c.feld) || null;
    setzen(zelleSchluessel(t, z.zeile, c.feld), zelle && zelle.bekannt
      ? { art: KORREKTUR_ART.ZELLE, tabelle: t, zeile: z.zeile, feld: c.feld, wert: null }
      : undefined);
  };
  const feldZurueckAufUnbekannt = (f) =>
    setzen(feldSchluessel(f.feld), f.bekannt
      ? { art: KORREKTUR_ART.FELD, feld: f.feld, wert: null } : undefined);

  const speichern = async () => {
    if (!offeneZahl || typeof onKorrigieren !== "function") return;
    setLaeuft(true);
    try {
      const r = await onKorrigieren(dokument.id, [...entwurf.values()], { von: akteur });
      if (r && r.refus) { setRefusText(r.refus.text || ""); return; }
      setRefusText("");
      setEntwurf(new Map());
      toast && toast(`${tt("Von Hand korrigiert")} · ${(r && r.geaendert) || 0} ${tt("Angaben")}`);
      if (onFertig) onFertig();
    } catch (e) {
      toast && toast(tt((e && e.message) || "Aktion fehlgeschlagen"), "err");
    } finally { setLaeuft(false); }
  };

  /** La pastille d'origine d'une valeur déjà rangée : le plan, ou la main du
   *  Leistungsnachweis-Manager. Elle ne se devine pas — elle est écrite sur la
   *  valeur (`herkunft`), et une valeur sans origine n'en affiche aucune. */
  const herkunftChip = (h) => (h === LN_MANAGER_HERKUNFT
    ? <span className="wchip blue">{tt("von Hand")}</span>
    : null);

  const gruppen = [];
  for (const f of plan.felder) {
    const letzte = gruppen[gruppen.length - 1];
    if (letzte && letzte.titel === f.abschnitt) letzte.felder.push(f);
    else gruppen.push({ titel: f.abschnitt, felder: [f] });
  }

  return (
    <section className="lnwb" data-anker="lnw-bearbeiten" data-testid="lnw-bearbeiten">
      <div className="lnwb-kopf">
        <h4>{tt("Leistungsnachweis bearbeiten")}</h4>
        <span className="wchip amber">{`${offeneZahl} ${tt("offene Änderungen")}`}</span>
      </div>
      <p className="lnwb-hinweis">
        {tt("Alle Angaben lassen sich von Hand an die Wirklichkeit auf der Baustelle anpassen. Jede geänderte Angabe trägt ihre Herkunft: von Hand, durch den Leistungsnachweis-Manager.")}
      </p>
      <p className="lnwb-hinweis">
        {tt("Ein leeres Feld, das vorher eine Angabe trug, heißt: hier steht nichts. Die Zelle bleibt dann auf dem Blatt weiß und zeigt nicht „zu ergänzen“.")}
      </p>

      {refusText &&
        <div className="lnwb-refus" role="alert" data-testid="lnwb-refus" data-anker="lnw-bearbeiten.refus">{tt(refusText)}</div>}

      {gruppen.map((g, gi) => (
        <div className="lnwb-gruppe" key={"g-" + gi}>
          {g.titel && <h5>{tt(g.titel)}</h5>}
          <div className="lnwb-felder">
            {g.felder.map((f) => (
              <label className="lnwb-feld" key={"f-" + f.feld}>
                <span className="lnwb-label">
                  {tt(f.label)}
                  {!f.bekannt && !entwurf.has(feldSchluessel(f.feld)) &&
                    <span className="wchip amber">{tt(ZU_ERGAENZEN_TEXT)}</span>}
                  {herkunftChip(f.herkunft)}
                </span>
                <span className="lnwb-eingabe">
                  <input className="inp" type="text" value={feldWert(f)} disabled={laeuft}
                    aria-label={tt(f.label)} placeholder={tt(ZU_ERGAENZEN_TEXT)}
                    data-anker="lnw-bearbeiten.feld"
                    onChange={(e) => feldAendern(f, e.target.value)} />
                  {(f.bekannt || entwurf.has(feldSchluessel(f.feld))) &&
                    <button aria-label={tt("Diese Angabe wieder auf „zu ergänzen“ setzen — die ursprüngliche Angabe aus dem Plan kehrt damit nicht zurück.")} type="button" className="btn-ghost lnwb-zurueck" disabled={laeuft}
                      data-anker="lnw-bearbeiten.feld-zuruecksetzen"
                      title={tt("Diese Angabe wieder auf „zu ergänzen“ setzen — die ursprüngliche Angabe aus dem Plan kehrt damit nicht zurück.")}
                      onClick={() => feldZurueckAufUnbekannt(f)}>↺</button>}
                </span>
              </label>
            ))}
          </div>
        </div>
      ))}

      {plan.tabellen.map((t, ti) => (
        <details className="lnwb-tab" key={"t-" + t.tabelle} open={ti === 0}>
          <summary data-anker="lnw-bearbeiten.tabelle-oeffnen">
            {tt(t.titel) || t.tabelle}
            {t.zeilen === null
              ? <span className="wchip amber">{tt(ZU_ERGAENZEN_TEXT)}</span>
              : <span className="wchip slate">{`${t.zeilen.length} ${tt("Zeilen")}`}</span>}
          </summary>
          {/* `null` (jamais alimentée) et `[]` (alimentée, vide) ne disent pas
              la même chose — l'écran non plus (n°450). */}
          {t.zeilen === null &&
            <p className="lnwb-leer">{tt("Diese Tabelle wurde nie befüllt — es gibt hier nichts zu korrigieren.")}</p>}
          {t.zeilen !== null && !t.zeilen.length &&
            <p className="lnwb-leer">{tt("Keine Zeilen")}</p>}
          {t.zeilen !== null && t.zeilen.map((z) => (
            <div className={"lnwb-zeile" + (z.leer ? " lnwb-zeile-leer" : "")} key={"z-" + t.tabelle + "-" + z.zeile}
              data-anker="lnw-bearbeiten.zeile">
              <div className="lnwb-z-kopf">
                <b>{`${tt("Zeile")} ${z.zeile + 1}`}</b>
                {z.leer && <span className="wchip slate">{tt("Leerzeile des Vordrucks")}</span>}
              </div>
              {z.leer &&
                <p className="lnwb-leer">
                  {tt("Nach jedem Tag steht eine Leerzeile. Sie gehört zum Vordruck und bleibt leer.")}</p>}
              {!z.leer &&
                <div className="lnwb-felder">
                  {t.spalten.map((c) => {
                    const zelle = z.zellen.find((x) => x.feld === c.feld) || null;
                    const s = zelleSchluessel(t.tabelle, z.zeile, c.feld);
                    // S38 — une colonne que le bureau du donneur d'ordre
                    // remplit, ou que le salarié signe de sa main, n'est pas
                    // un champ grisé : elle porte son MOTIF à la place.
                    if (c.frei) {
                      return (
                        <div className="lnwb-feld lnwb-gesperrt" key={"c-" + c.feld}>
                          <span className="lnwb-label">{tt(c.label)}</span>
                          <span className="lnwb-grund">{tt(c.grund)}</span>
                        </div>
                      );
                    }
                    return (
                      <label className="lnwb-feld" key={"c-" + c.feld}>
                        <span className="lnwb-label">
                          {tt(c.label)}
                          {zelle && zelle.frei && !entwurf.has(s) &&
                            <span className="wchip slate">{tt("leer gelassen")}</span>}
                          {zelle && !zelle.bekannt && !zelle.frei && !entwurf.has(s) &&
                            <span className="wchip amber">{tt(ZU_ERGAENZEN_TEXT)}</span>}
                          {zelle && herkunftChip(zelle.herkunft)}
                        </span>
                        <span className="lnwb-eingabe">
                          <input className="inp" type="text" value={zelleWert(t.tabelle, z, c)} disabled={laeuft}
                            aria-label={`${tt(c.label)} · ${tt("Zeile")} ${z.zeile + 1}`}
                            placeholder={tt(ZU_ERGAENZEN_TEXT)}
                            data-anker="lnw-bearbeiten.zelle"
                            onChange={(e) => zelleAendern(t.tabelle, z, c, e.target.value)} />
                          {zelle && (zelle.bekannt || zelle.frei || entwurf.has(s)) &&
                            <button aria-label={tt("Diese Zelle wieder auf „zu ergänzen“ setzen — die ursprüngliche Angabe aus dem Plan kehrt damit nicht zurück.")} type="button" className="btn-ghost lnwb-zurueck" disabled={laeuft}
                              data-anker="lnw-bearbeiten.zelle-zuruecksetzen"
                              title={tt("Diese Zelle wieder auf „zu ergänzen“ setzen — die ursprüngliche Angabe aus dem Plan kehrt damit nicht zurück.")}
                              onClick={() => zurueckAufUnbekannt(t.tabelle, z, c)}>↺</button>}
                        </span>
                      </label>
                    );
                  })}
                </div>}
            </div>
          ))}
        </details>
      ))}

      <div className="lnwb-akt">
        <button type="button" className="btn-prim" disabled={laeuft || !offeneZahl || typeof onKorrigieren !== "function"}
          data-anker="lnw-bearbeiten.speichern" data-testid="lnwb-speichern"
          title={laeuft ? tt("Wird gespeichert …")
            : typeof onKorrigieren !== "function" ? tt("Dieser Bildschirm darf hier nichts schreiben.")
              : !offeneZahl ? tt("Noch nichts geändert — es gibt nichts zu speichern.")
                : tt("Die geänderten Angaben in das Dokument schreiben.")}
          onClick={speichern}>
          {tt("Änderungen speichern")}{offeneZahl ? ` (${offeneZahl})` : ""}</button>
        <button type="button" className="btn-ghost" disabled={laeuft || !offeneZahl}
          data-anker="lnw-bearbeiten.verwerfen"
          title={offeneZahl ? tt("Die offenen Änderungen verwerfen — das Dokument bleibt, wie es ist.")
            : tt("Noch nichts geändert — es gibt nichts zu verwerfen.")}
          onClick={() => { setEntwurf(new Map()); setRefusText(""); }}>
          {tt("Verwerfen")}</button>
        {onFertig &&
          <button type="button" className="btn-ghost" disabled={laeuft}
            data-anker="lnw-bearbeiten.schliessen"
            title={offeneZahl ? tt("Es sind noch Änderungen offen — sie werden nicht gespeichert.") : tt("Schließen")}
            onClick={() => schliessenMitFrage(offeneZahl, frage, onFertig)}>{tt("Schließen")}</button>}
      </div>
      <p className="lnwb-leer">
        {clean(akteur) ? `${tt("Korrigiert von")} ${clean(akteur)}` : tt("Jede Änderung wird im Verlauf festgehalten.")}
      </p>
    </section>
  );
}
