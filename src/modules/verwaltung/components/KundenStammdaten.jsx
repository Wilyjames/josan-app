// ============================================================
//  KundenStammdaten — 29.09.2026 · update 5, écran n°7 de la section 5 du
//  concept : « LNW-Typ, version, périodicité, codes de rôle, règles
//  contractuelles des Ausfallschichten ».
//
//  UNE ENTRÉE NEUVE, RIEN DE RETIRÉ (menus sacrés, n°60). Cet écran s'ajoute
//  aux Stammdaten ; il ne remplace aucun onglet, ne renomme rien, ne fusionne
//  rien. La liste des NOMS de clients (`sd.kunden`) que le Wochenplan et
//  l'import lisent reste exactement ce qu'elle était : les FICHES vivent à
//  côté, dans `sd.kundenStammdaten`.
//
//  ============================================================
//  CE QUE CET ÉCRAN EXISTE POUR EMPÊCHER.
//
//  « Un Kunde non réglé produit une alerte de choix, jamais une supposition
//  fondée sur son nom. » Tant que personne n'a ouvert cette page et choisi un
//  LNW-Typ, aucun Leistungsnachweis ne se compose pour ce client — et c'est
//  ici, et seulement ici, que le choix se fait. La bannière du haut compte
//  les clients encore muets, pour que le manque se VOIE au lieu de se
//  découvrir au moment de tirer une feuille.
//
//  LA TABLE DES CODES MONTRE SES TREIZE LIGNES, Y COMPRIS CELLES QUI BLOQUENT.
//  Un code sans correspondance ne se cache pas : il porte sa pastille rouge et
//  son motif. Ceux dont le modèle offre un candidat INCERTAIN le montrent en
//  ambre, avec le doute écrit — et rien ne se remplit tant qu'un humain n'a
//  pas tranché. `300 SAS → O` reste refusé côté FWD, ici comme ailleurs : la
//  porte de `lib/kunden.js` refuse l'écriture, et l'écran affiche son motif.
//
//  CHARTE 4B : classes déclarées dans `src/styles.js` (préfixe `.kst-`),
//  aucune couleur en dur, aucun `!important`, une colonne sous 430 px, cibles
//  de 44 px, mode sombre complet. Chaque texte passe par `tt()`.
// ============================================================
import { useMemo, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js"; import { erstNachAntwort } from "../../ln/erstNachAntwort.js";
import { clean } from "../../../lib/format.js"; import BearbeitetGerade from "../../dispoteam/components/BearbeitetGerade.jsx";   // 11.11 · Lot E
// Les champs libres gardent le texte tapé : le magasin RENVOIE sa valeur, et
// sans cette garde l'écho différé du temps réel ramènerait une version
// antérieure aux dernières lettres — c'est le défaut du 24.07 (« les ecriture
// beugent »), et il ne dépend pas de l'écran qui l'a subi le premier.
//
// Wortlaut 249 (29.09.2026) : le `StabilesFeld` gardait bien le texte, mais la
// porte jugeait — et PARLAIT — à chaque touche. Le `GeduldigesFeld` tient la
// règle du 24.07 ET attend la fin du mot pour juger, une seule fois, en disant
// pourquoi. Il remplace ici les trois champs libres de l'écran.
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx";
import { vorschlaegeFiltern } from "../../../lib/feldVorschlaege.js";
// Le champ de date de la maison : un champ de date natif nu affiche
// « tt.mm.jjjj » à l'ouvrier (garde agenten-datumfeld).
import DatumFeld from "../../../components/DatumFeld.jsx"; import { heuteIso } from "../../../lib/dates.js";
import {
  LNW_TYPEN, LNW_TYPEN_MIT_MUSTER, LNW_TYP_LABEL, PERIODIZITAETEN, PERIODIZITAET_LABEL, lnwTypFuerKunde,
  AUSFALL_REGELN, AUSFALL_REGEL_LABEL,
  kundenStammVon, normKunde, kundeSetzen, kundeAnlegenPruefen,
  rollenTabelle, rollenCodeSetzen, offeneRollenCodes, periodizitaetFuer,
  istMusterTyp, kundeEntscheidung,
} from "../../../lib/kunden.js";

/** Une pastille par degré de sûreté. UN STATUT SE LIT DANS SA PASTILLE, jamais
 *  dans la couleur d'un bouton (charte 4B point 6). */
const chipFuer = (z) => (z.code ? "green" : z.sicherheit === "unsicher" ? "amber" : "red");

export default function KundenStammdaten({
  stammdaten, setStammdaten, darfSchreiben = false, toast,
}) {
  const [offenerName, setOffenerName] = useState("");
  const [neuerName, setNeuerName] = useState("");
  const [refusText, setRefusText] = useState("");

  const liste = useMemo(() => kundenStammVon(stammdaten) || [], [stammdaten]);
  // Les NOMS connus de la maison : ceux des fiches, plus ceux que le plan
  // emploie déjà. Un client qui figure dans un Kasten mais n'a pas de fiche
  // est précisément celui dont personne n'a réglé le modèle.
  const namen = useMemo(() => {
    const ausPlan = (stammdaten && stammdaten.kunden) || [];
    const alle = [...new Set([...ausPlan, ...liste.map((k) => k.name)].map(clean).filter(Boolean))];
    return alle.sort((a, b) => a.localeCompare(b));
  }, [stammdaten, liste]);

  // 01.10.2026 · Wortlaut 330 (sonde kunden-r1) — UN CLIENT DU PLAN SANS FICHE
  // S'OUVRE QUAND MÊME. La bannière « Ohne LNW-Typ » nomme cinq clients et
  // offre de les ouvrir ; mais un client connu du seul plan n'a AUCUNE fiche
  // rangée, `normKunde(undefined)` rendait `null`, et le clic n'ouvrait rien :
  // on ne pouvait pas choisir le type de celui qui en avait le plus besoin.
  // La fiche s'ouvre donc comme un BROUILLON au nom du client ; elle n'est
  // rangée qu'au premier champ posé, par la même porte (`kundeSetzen`).
  const fiche = useMemo(
    () => {
      const o = clean(offenerName);
      if (!o) return null;
      const gefunden = liste.find((k) => clean(k.name).toLowerCase() === o.toLowerCase());
      if (gefunden) return normKunde(gefunden);
      const imPlan = namen.find((n) => n.toLowerCase() === o.toLowerCase());
      return imPlan ? normKunde({ name: imPlan }) : null;
    },
    [liste, offenerName, namen],
  );
  // 13.11.2026 · A3-lib-07 : « réglé » se juge par la porte que le LN franchit
  // (`kundeEntscheidung`), pas par un lnwTyp non vide : une fiche « manuell »
  // reste bloquée au LN, un client réglé par son nom (kunden.js, kundeEntscheidung) ne l'est pas.
  const ungeregelt = useMemo(
    () => namen.filter((n) => !kundeEntscheidung(stammdaten, n).geregelt),
    [namen, stammdaten],
  );

  const melde = (r) => {
    if (r && r.refus) {
      setRefusText((r.refus.grund ? `${r.refus.text} — ${r.refus.grund}` : r.refus.text) || "");
      return true;
    }
    setRefusText("");
    return false;
  };

  const speichern = (naechste) => {
    const r = kundeSetzen(liste, naechste);
    if (melde(r)) return;
    if (setStammdaten) erstNachAntwort(setStammdaten({ ...(stammdaten || {}), kundenStammdaten: r.liste }), toast, `✓ ${clean(naechste.name)} · ${tt("Kundenstammdaten gespeichert")}`, "app:stammdaten");   // A1 23.12 : après la réponse du serveur
  };

  const anlegen = () => {
    const n = clean(neuerName);
    if (!n) { setRefusText("Ohne Namen lässt sich kein Kunde anlegen."); return; }   // P069-11 : plus de refus muet
    const nein = kundeAnlegenPruefen(liste, n);
    if (nein) { setRefusText(nein.text); return; }
    setNeuerName("");
    setOffenerName(n);
    speichern({ name: n });
  };

  const feldSetzen = (feld, wert) => {
    if (!fiche) return;
    speichern({ ...fiche, [feld]: wert });
  };

  const codeSetzen = (josanCode, buchstabe) => {
    if (!fiche) return;
    const r = rollenCodeSetzen(fiche, josanCode, buchstabe);
    if (melde(r)) return;
    speichern(r.kunde);
  };

  // ============================================================
  //  WORTLAUT 249 (29.09.2026) — LES TROIS CHAMPS LIBRES DE CET ÉCRAN
  //  PARLAIENT À CHAQUE TOUCHE.
  //
  //  MESURE (lecture de source, banc wortlaut-249) : `onChange` appelait
  //  `feldSetzen` / `codeSetzen`, donc `speichern`, donc un toast
  //  « ✓ Kunde · Kundenstammdaten gespeichert » PAR LETTRE — quinze bulles
  //  pour « Version 2026-3 » — et, pour la case de code, un refus réaffiché
  //  à chaque caractère.
  //
  //  LES PORTES NE BOUGENT PAS : `kundeSetzen` et `rollenCodeSetzen` jugent
  //  exactement ce qu'elles jugeaient. Elles sont seulement appelées PURES
  //  d'abord, pour rendre le motif, puis une seule fois pour écrire — à la
  //  sortie du champ, sur Entrée, ou au choix dans la liste.
  // ============================================================
  const feldUrteil = (feld, wert) => {
    if (!fiche) return "";
    const r = kundeSetzen(liste, { ...fiche, [feld]: wert });
    if (!r || !r.refus) return "";
    return r.refus.grund ? `${r.refus.text} — ${r.refus.grund}` : (r.refus.text || "");
  };
  const codeUrteil = (josanCode, buchstabe) => {
    if (!fiche) return "";
    const r = rollenCodeSetzen(fiche, josanCode, buchstabe);
    if (!r || !r.refus) return "";
    return r.refus.grund ? `${r.refus.text} — ${r.refus.grund}` : (r.refus.text || "");
  };

  const tabelle = useMemo(() => (fiche ? rollenTabelle(fiche) : []), [fiche]);
  const offeneCodes = useMemo(() => (fiche ? offeneRollenCodes(fiche) : []), [fiche]);
  const per = fiche ? periodizitaetFuer(fiche) : null;

  // LE MOTIF DU REFUS, ÉCRIT UNE FOIS. Vide quand rien ne refuse : une
  // infobulle vide écrite en dur serait un motif inventé, et le banc
  // `audit-knopf-ohne-grund` compte précisément cela.
  const ohneRecht = darfSchreiben
    ? "" : tt("Zum Ändern der Kundenstammdaten fehlt die Berechtigung für die Verwaltung.");

  return (
    <div className="kst" data-testid="kunden-stammdaten" data-anker="kunden.schirm">
      {/* 01.10.2026 · clause 311 (étalon §1.1 et §1.2) — UN TITRE, PAS DEUX.
          La section de l'hôte s'appelle déjà « KUNDEN — LNW-TYP, ROLLENCODES,
          PERIODIZITÄT » : le « Kunden » de cette carte la répétait, et sa
          phrase d'aide permanente (138 px au téléphone avec celle de l'hôte)
          repoussait la liste à 560 px du haut de l'écran. Le titre reste pour
          le lecteur d'écran, la phrase derrière une ⓘ qui s'ouvre au doigt. */}
      <div className="kst-kopf" data-anker="kunden.kopf">
        <h3 className="kst-titel kst-sr">{tt("Kunden")}</h3>
        <details className="kst-erkl">
          <summary>ⓘ {tt("Info")}</summary>
          <p className="kst-hinweis">
            {tt("Je Kunde: LNW-Typ, Musterversion, Gültig ab, Periodizität, Rollencodes und die vertragliche Regel zu Ausfallschichten.")}
          </p>
        </details>
      </div>

      {refusText && !darfSchreiben &&
        <div className="kst-refus" role="alert" data-testid="kst-refus" data-anker="kunden.refus">{tt(refusText)}</div>}

      {/* La bannière du manque. Elle compte, elle nomme, et elle ne se referme
          pas toute seule : c'est exactement l'alerte de choix du concept. */}
      {ungeregelt.length > 0 &&
        <div className="kst-warn" data-testid="kst-ungeregelt" data-anker="kunden.ungeregelt">
          <b>{tt("Ohne LNW-Typ")}: {ungeregelt.length}</b>
          <span>{tt("Für diese Kunden entsteht kein Leistungsnachweis, solange niemand einen Typ mit Vorlage wählt.")}</span>
          <div className="kst-tags">
            {ungeregelt.map((n) =>
              <button key={n} type="button" className="kst-tag" data-anker="kunden.ungeregelt-oeffnen"
                title={tt("Diesen Kunden öffnen und den LNW-Typ wählen")}
                onClick={() => setOffenerName(n)}>{n}</button>)}
          </div>
        </div>}

      <div className="kst-liste" data-testid="kst-liste" data-anker="kunden.liste">
        {namen.map((n) => {
          const f = normKunde(liste.find((k) => clean(k.name).toLowerCase() === n.toLowerCase()));
          const ded = lnwTypFuerKunde(f || { name: n });
          const typ = (f && f.lnwTyp) || ded.typ;
          return (
            <button key={n} type="button" data-anker="kunden.waehlen"
              className={"kst-zeile" + (clean(offenerName) === n ? " kst-aktiv" : "")}
              aria-pressed={clean(offenerName) === n}
              title={clean(offenerName) === n ? tt("Diesen Kunden schließen") : tt("Diesen Kunden öffnen")}
              onClick={() => setOffenerName(clean(offenerName) === n ? "" : n)}>
              <span className="kst-name">{n}</span>{f && f.sperreSeit && <span className="wchip red">{tt("gesperrt")}</span>}
              <span className={"wchip " + (typ ? (istMusterTyp(typ) ? "green" : "slate") : "amber")}
                title={ded.quelle === "name" && !(f && f.lnwTyp) ? tt("aus dem Kundennamen abgeleitet") : undefined}>
                {typ ? tt(LNW_TYP_LABEL[typ]) : tt("zu ergänzen")}{ded.quelle === "name" && !(f && f.lnwTyp) ? " ·" : ""}
              </span>
            </button>
          );
        })}
        {!namen.length && <p className="kst-leer">{tt("Noch kein Kunde in den Stammdaten.")}</p>}
      </div>

      {darfSchreiben &&
        <div className="kst-neu" data-anker="kunden.neu">
          <label className="kst-feld">
            <span>{tt("Neuer Kunde")}</span>
            {/* Wortlaut 249, seconde moitié de la phrase : « et que ca propose
                le dit nom sur sa liste deroulante ». Ce champ ne criait pas
                (sa porte est au bouton « Anlegen », pas au `onChange`) — mais
                il ne proposait rien non plus, et `kundeAnlegenPruefen` refuse
                un nom déjà pris. Voir le nom APPARAÎTRE pendant la frappe vaut
                mieux que l'apprendre après coup. */}
            <input value={neuerName} onChange={(e) => setNeuerName(e.target.value)}
              list="kst-bekannte-namen"
              placeholder={tt("Name des Auftraggebers")}
              data-anker="kunden.neu-name" data-testid="kst-neu-name" />
            <datalist id="kst-bekannte-namen">
              {vorschlaegeFiltern(namen, neuerName).map((n) => <option key={n} value={n} />)}
            </datalist>
          </label>
          <button className="btn-ghost" type="button" onClick={anlegen}
            data-anker="kunden.neu-anlegen" data-testid="kst-neu-ok"
            title={clean(neuerName) ? tt("Anlegen") : tt("Ohne Namen lässt sich kein Kunde anlegen.")}>{tt("Anlegen")}</button>
        {refusText && <div className="kst-refus" style={{ flexBasis: "100%" }} role="alert" data-testid="kst-refus" data-anker="kunden.refus">{tt(refusText)}</div>}</div>}

      {fiche &&
        <div className="kst-fiche" data-testid="kst-fiche" data-anker="kunden.fiche">
          <h4>{fiche.name}</h4><BearbeitetGerade art="kunde" id={fiche.name} ich={darfSchreiben} />

          {/* 29.09.2026 · P2 — UN CHAMP QUI REFUSE DIT POURQUOI. Les six
              contrôles de cette fiche se grisent quand le lecteur n'a pas le
              droit d'écrire les Stammdaten, et aucun ne le disait : la sonde
              de cascade a d'abord mesuré qu'un champ désactivé n'avait ici ni
              surface, ni curseur, ni opacité — il se lisait comme un champ
              ordinaire qui n'accepte simplement rien. La règle du 09.08 veut
              le motif AU POINT DE REFUS ; `ohneRecht` le porte, et il vaut la
              chaîne vide quand le droit est là, jamais une infobulle vide
              écrite en dur. */}
          <div className="kst-gitter">
            <label className="kst-feld">
              <span>{tt("LNW-Typ")}</span>
              <JosanWahl value={fiche.lnwTyp || ""} disabled={!darfSchreiben} title={ohneRecht}
                onChange={(e) => feldSetzen("lnwTyp", e.target.value)} data-anker="kunden.typ" data-testid="kst-typ">
                <option value="">{tt("zu ergänzen")}</option>
                {/* Wortlaut 257 : trois gabarits au choix, et seulement ces trois « pour
                    l instant » ; une fiche d avant qui porte encore « andere » ou
                    « manuell » garde sa valeur visible pour être corrigée. */}
                {LNW_TYPEN_MIT_MUSTER.concat(LNW_TYPEN.filter((t) => !LNW_TYPEN_MIT_MUSTER.includes(t) && t === fiche.lnwTyp))
                  .map((t) => <option key={t} value={t}>{tt(LNW_TYP_LABEL[t])}</option>)}
              </JosanWahl>
            </label>

            <label className="kst-feld">
              <span>{tt("Musterversion")}</span>
              <GeduldigesFeld value={fiche.vorlageVersion || ""} className="inp" disabled={!darfSchreiben} title={darfSchreiben ? undefined : ohneRecht}
                placeholder={tt("zu ergänzen")} data-testid="kst-version"
                data-anker="kunden.version" ankerName="kunden.version"
                pruefen={(v) => feldUrteil("vorlageVersion", v)}
                onCommit={(v) => feldSetzen("vorlageVersion", v)} />
            </label>

            <label className="kst-feld">
              <span>{tt("Gültig ab")}</span>
              <DatumFeld className="inp" value={fiche.gueltigAb || ""} disabled={!darfSchreiben} title={ohneRecht}
                onChange={(e) => feldSetzen("gueltigAb", e.target.value)} data-anker="kunden.gueltig-ab" data-testid="kst-gueltig" />
            </label>

            <label className="kst-feld">
              <span>{tt("Periodizität")}</span>
              <JosanWahl value={fiche.periodizitaet || ""} disabled={!darfSchreiben} title={ohneRecht}
                onChange={(e) => feldSetzen("periodizitaet", e.target.value)} data-anker="kunden.periode" data-testid="kst-periode">
                <option value="">{tt("Standardregel des Hauses")}</option>
                {PERIODIZITAETEN.map((p) => <option key={p} value={p}>{tt(PERIODIZITAET_LABEL[p])}</option>)}
              </JosanWahl>
            </label>{/* 26.10.2026 — Proprietaire : le LN suit les heures du Wochenplan ; l'Ist n'y entre que si on le veut. */}<label className="kst-feld"><span>{tt("Zeiten im Leistungsnachweis")}</span><JosanWahl value={fiche.lnwMitIstzeiten === true ? "ist" : ""} disabled={!darfSchreiben} title={ohneRecht} onChange={(e) => feldSetzen("lnwMitIstzeiten", e.target.value === "ist")} data-anker="kunden.lnw-istzeiten" data-testid="kst-lnw-istzeiten"><option value="">{tt("Aus dem Wochenplan (Standard)")}</option><option value="ist">{tt("Mit bestätigten Ist-Zeiten verbinden")}</option></JosanWahl></label>

            {/* LN-ZUSCHLAG 30.10.2026 (Inhaber) : la ÜZ du LNW InfraGO = heures nettes au-delà de ce seuil, par Schicht ; vide = 8 h. Règle du LN, distincte de la ÜZ de la paie. */}
            <label className="kst-feld">
              <span>{tt("ÜZ im Leistungsnachweis ab (Stunden je Schicht)")}</span>
              <GeduldigesFeld value={fiche.lnwUezAb != null ? String(fiche.lnwUezAb).replace(".", ",") : ""} className="inp" disabled={!darfSchreiben} title={darfSchreiben ? undefined : ohneRecht}
                placeholder={tt("8 (Standard)")} inputMode="decimal" data-testid="kst-lnw-uez-ab"
                pruefen={(v) => feldUrteil("lnwUezAb", v)}
                onCommit={(v) => feldSetzen("lnwUezAb", v)} />
            </label>

            <label className="kst-feld kst-breit">
              <span>{tt("Ausfallschichten laut Vertrag")}</span>
              <JosanWahl value={fiche.ausfallRegel || ""} disabled={!darfSchreiben} title={ohneRecht}
                onChange={(e) => feldSetzen("ausfallRegel", e.target.value)} data-anker="kunden.ausfall" data-testid="kst-ausfall">
                <option value="">{tt("zu ergänzen")}</option>
                {AUSFALL_REGELN.map((a) => <option key={a} value={a}>{tt(AUSFALL_REGEL_LABEL[a])}</option>)}
              </JosanWahl>
            </label>
            {/* S2 25.12.2026 — un Kunde fermé aux nouveaux projets, avec sa raison. */}
            <label className="kst-feld">
              <span>{tt("Neue Aufträge")}</span>
              <JosanWahl value={fiche.sperreSeit ? "zu" : ""} disabled={!darfSchreiben} title={ohneRecht}
                onChange={(e) => speichern({ ...fiche, sperreSeit: e.target.value ? heuteIso() : "", sperreGrund: e.target.value ? fiche.sperreGrund || "" : "" })} data-anker="kunden.sperre" data-testid="kst-sperre">
                <option value="">{tt("möglich")}</option>
                <option value="zu">{tt("gesperrt")}</option>
              </JosanWahl>
            </label>
            {fiche.sperreSeit && <label className="kst-feld kst-breit">
              <span>{tt("Grund der Sperre")}</span>
              <GeduldigesFeld value={fiche.sperreGrund || ""} className="inp" disabled={!darfSchreiben} title={darfSchreiben ? undefined : ohneRecht}
                onCommit={(v) => speichern({ ...fiche, sperreGrund: v })} />
            </label>}
          </div>

          {/* La provenance de la périodicité, dite. Sans cette ligne, la règle
              de la maison passerait pour une clause du contrat du client. */}
          {per &&
            <p className="kst-quelle" data-testid="kst-periode-quelle">
              {per.herkunft === "kunde" ? tt("Periodizität aus dem Vertrag dieses Kunden.")
                : tt("Keine Periodizität hinterlegt — es gilt die Standardregel des Hauses: 1 bis 7 Tage genau, danach je ISO-Woche.")}
            </p>}

          {!fiche.ausfallRegel &&
            <p className="kst-warn-zeile">
              {tt("Ohne vertragliche Regel bleibt jede Ausfallschicht offen und blockiert den Nachweis.")}
            </p>}

          {istMusterTyp(fiche.lnwTyp) &&
            <div className="kst-codes" data-testid="kst-codes" data-anker="kunden.codes">
              <h5>{tt("Rollencodes")} · {fiche.lnwTyp}</h5>
              {offeneCodes.length > 0 &&
                <p className="kst-warn-zeile" data-testid="kst-codes-offen">
                  {tt("Ohne Zuordnung")}: {offeneCodes.length} / {tabelle.length} — {tt("jeder davon blockiert die Fertigstellung eines Nachweises mit dieser Funktion.")}
                </p>}
              <table className="kst-tab">
                <thead>
                  <tr>
                    <th>{tt("Funktion")}</th>
                    <th>{tt("Code im Muster")}</th>
                    <th>{tt("Herkunft")}</th>
                  </tr>
                </thead>
                <tbody>
                  {tabelle.map((z) => (
                    <tr key={z.josanCode} data-testid={"kst-code-" + z.josanCode}>
                      <td>
                        <b>{z.josanCode}</b> {z.kuerzel}
                        <span className="kst-fn-name">{z.name}</span>
                      </td>
                      <td>
                        <span className={"wchip " + chipFuer(z)}>
                          {z.code || tt("zu ergänzen")}
                        </span>
                        {!z.code && z.kandidat &&
                          <span className="kst-kandidat">{tt("Kandidat")}: {z.kandidat}</span>}
                        {!z.code && z.grund && <span className="kst-grund">{tt(z.grund)}</span>}
                      </td>
                      <td>
                        {z.verboten
                          ? <span className="kst-verboten">{tt("verboten")}</span>
                          : darfSchreiben
                            ? <GeduldigesFeld className="kst-code-feld" maxLength={3}
                              value={z.quelle === "kunde" ? z.code : ""}
                              placeholder={z.quelle === "muster" ? tt("aus dem Muster") : tt("Buchstabe")}
                              data-anker="kunden.code-feld" ankerName="kunden.code-feld"
                              pruefen={(v) => codeUrteil(z.josanCode, v)}
                              onCommit={(v) => codeSetzen(z.josanCode, v)}
                              data-testid={"kst-code-feld-" + z.josanCode} />
                            /* 29.09.2026 · P2 — UN TIRET MUET N'EST PAS UNE
                               VALEUR. Sans droit d'écriture et sans source
                               connue, cette cellule écrivait « — » : le
                               lecteur ne pouvait pas distinguer « pas encore
                               réglé » de « rien à régler ». La maison a un
                               mot pour l'inconnu, et c'est celui-là. */
                            : <span className="kst-grund">{z.quelle ? tt(z.quelle === "kunde" ? "aus den Stammdaten" : "aus dem Muster") : tt("zu ergänzen")}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>}

          <label className="kst-feld kst-breit">
            <span>{tt("Bemerkung")}</span>
            <GeduldigesFeld mehrzeilig rows={2} value={fiche.bemerkung || ""} disabled={!darfSchreiben} title={darfSchreiben ? undefined : ohneRecht}
              placeholder={tt("zu ergänzen")} data-testid="kst-bemerkung"
              data-anker="kunden.bemerkung" ankerName="kunden.bemerkung"
              pruefen={(v) => feldUrteil("bemerkung", v)}
              onCommit={(v) => feldSetzen("bemerkung", v)} />
          </label>
        </div>}
    </div>
  );
}
