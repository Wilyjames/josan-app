// ============================================================
//  MaterialVorschlaege — le RADAR propose, l'humain décide (accepter/refuser).
//  Destinataires : Einsatzplaner & Material-Manager (+ Admin/Teamleiter/Chef).
//  · rueckgabe_faellig : matériel dehors et ÜBERFÄLLIG au sens du Wortlaut 160
//    — Einsatz fini selon le plan OU dernier Stand plus vieux que 7 jours
//    (n°308 / Wortlaut 163 ②) ; le `detail` du Vorschlag DIT lequel des deux.
//    Accepter = marquer rendu ; en plus, on peut OUVRIR UNE CONVERSATION avec
//    le dernier détenteur — c'est là que la Disposition décide, ou non,
//    d'écrire à l'homme pour le cas des 7 jours (Wortlaut 163 ③).
//  · nachbestellen : sous le seuil → accepter = acté (tracé).
//  · ausgeben_geplant : le plan prévoit du matériel non sorti → accepter = Ausgabe.
//  Refuser mémorise le Vorschlag (ne réapparaît plus). Mobile-responsive.
// ============================================================
import { useMemo, useState } from "react"; import { leerSatz, nichtAllesGeladen, QUELLE } from "../../../lib/planUngelesen.js"; import { secIkone, zeichen } from "../../gemeinsam/SecIkone.jsx"; import "../wieder1225.css";
import { folgeFuer } from "../../zwillingFolgen/folge.js"; import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { clean } from "../../../lib/format.js";
import ContactActions from "../../../components/ContactActions.jsx";
import { materialVorschlaege, geplanteNamenAuf, normName } from "../logic.js";
// BUGS-947 · S178-8 — les deux portes de `bewegungBuchen` ont besoin du PLAN
// du jour : quels chantiers existent encore, et qui y est prevu. `weeks` est
// deja la ; il manquait les deux lectures. Memes autorites que l'ecran de
// suivi (`MaterialVerfolgung.jsx`), pas une seconde regle.
import { aktiveBaustellenNamen } from "../../../lib/woche.js";
// 01.10.2026 · S6 — la carte « Erfahrung » (leçons de la maison, §4) sur la
// préparation d'une sortie de matériel ; l'action ouvre la Checkliste du
// chantier par la porte de la phase C, toujours montée.
import ErfahrungAbschnitt from "../../erfahrung/components/ErfahrungAbschnitt.jsx";
import { kundeFuerBaustelle, kastenFuerBaustelle } from "../../../lib/erfahrung/lesen.js";
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js";
// r3638 · K1-BAU-MATUX — die Plan-Liste der Baustelle in jeder Karte (radarPlan.js).
import { planListeJeBaustelle, planListeFuer, REGEL_WORT } from "../radarPlan.js"; import WarumKette from "./MaterialWarumKette.jsx"; import { materialWarumAn } from "../vorschlagWarum.js"; import { mitWirkung, wirkungText } from "../vorschlagEffekt.js"; import { heuteIso } from "../../../lib/dates.js";   /* N4 ligne 208 (zwilling:material_warum_1213, AUS : rien) */ import { einheitZusatz } from "../materialName.js";   // §17.25 : le mot d'unité, une seule autorité

/** Une date ISO du radar se lit JJ.MM.AAAA ; tout le reste passe tel quel. */
const datumLesbar = (w) => (typeof w === "string" && /^\d{4}-\d{2}-\d{2}$/.test(w)) ? `${w.slice(8, 10)}.${w.slice(5, 7)}.${w.slice(0, 4)}` : w;

const TYP_META = {
  rueckgabe_faellig: { ic: "↩", farbe: "rot", label: "Rückgabe fällig" },
  nachbestellen: { ic: "🛒", farbe: "orange", label: "Nachbestellen" },
  ausgeben_geplant: { ic: "➡", farbe: "blau", label: "Geplante Materialausgabe" },
};

export default function MaterialVorschlaege({ mat, weeks = [], mitarbeiter = [], wer, toast, kompakt = false, onAktion, darfSchreiben = true }) {   // P014-4 : un profil en lecture seule lit les Vorschläge, sans les commandes de décision
  const vorschlaege = useMemo(
    () => mitWirkung(materialVorschlaege(mat.inventar, mat.bewegungen, weeks, { entscheidungen: mat.vorschlagEntscheidungen, rueckgaben: mat.rueckgaben }), { weeks, inventar: mat.inventar, bewegungen: mat.bewegungen, heute: heuteIso() }),   // N4 ligne 135 (zwilling:material_klassement_1213 ; AUS : la liste du radar telle quelle)
    [mat.inventar, mat.bewegungen, weeks, mat.vorschlagEntscheidungen, mat.rueckgaben]);

  // r3638 · K1-BAU-MATUX — EINE Rechnung für alle Karten, aus den Daten des Schirms (kein Request je Karte).
  const planListe = useMemo(() => planListeJeBaustelle(weeks, mat.inventar, mat.bewegungen), [weeks, mat.inventar, mat.bewegungen]);

  const [ablehnenId, setAblehnenId] = useState(null);
  const [motiv, setMotiv] = useState("");
  const [busy, setBusy] = useState(false);

  const maByName = (name) => (mitarbeiter || []).find((m) => clean(m.name).toLowerCase() === clean(name).toLowerCase()) || null;

  const entscheiden = async (v, status, notiz) => {
    if (status === "akzeptiert" && onAktion && (v.aktion.typ === "ausgabe" || v.aktion.typ === "rueckgabe")) {
      onAktion(v); return;
    }
    // BUGS-947 · S178-8 — LE PLAN DU JOUR, LU AVANT LA QUESTION.
    // Les deux portes de `bewegungBuchen` ont besoin de savoir quels chantiers
    // existent encore et si le receveur y est prevu. Ce chemin ne leur passait
    // ni l'un ni l'autre : une proposition nee avant la suppression d'un
    // Kasten se bookait sur un chantier que plus rien ne nomme. Memes
    // autorites que l'ecran de suivi, pas une seconde regle.
    const gueltigeBaustellen = aktiveBaustellenNamen(weeks);
    const empfaengerGeplant = clean(v.empfaenger)
      ? geplanteNamenAuf(weeks, v.baustelle, mitarbeiter)
        .some((n) => normName(n) === normName(v.empfaenger))
      : null;
    let abweichungGrund = null;
    if (status === "akzeptiert") {
      // Un receveur NON prevu sur ce chantier reste possible — la porte exige
      // alors un motif (`bewegungBuchen`, regle du Bloc 20). La boite le
      // demande donc ICI, exactement comme le formulaire de transfert le fait
      // deja : sinon la porte refuserait un geste que l'ecran a promis, et le
      // magasinier n'aurait aucun champ pour y repondre.
      const a = await frage({
        titel: v.titel, gefahr: false, text: v.detail,
        details: `${tt("Baustelle")}: ${v.baustelle || "—"}\n${tt("Menge")}: ${v.menge || "—"}\n\n`
          + tt("Erst nach Ihrer Bestätigung werden Bestand, QR-Verfolgung und Einsatzplanung aktualisiert."),
        okLabel: tt("Übernehmen"),
        ...(empfaengerGeplant === false
          ? { eingabe: { label: tt("Warum NICHT ein Eingeplanter? (Pflicht)"), pflicht: true,
            platzhalter: tt("Warum NICHT ein Eingeplanter? (Pflicht)") } }
          : {}),
      });
      if (!a || (typeof a === "object" && !a.ok)) return;
      if (empfaengerGeplant === false) {
        abweichungGrund = clean(a && a.text);
        if (!abweichungGrund) return;
      }
    }
    // 04.09.2026, DÉCISION DE LA SESSION (sur la règle 1 de Proprietaire) : une
    // décision non destructrice mais IMPORTANTE, prise d'un seul clic avec son
    // motif, reçoit aussi la question « es-tu sûr ? ». Sans le mot
    // « irréversible » : le radar reproposera. L'objet et le motif tapé sont
    // nommés dans la boîte — c'est ce que le refus emporte.
    if (status === "abgelehnt") {
      if (!await frage({ folgen: folgeFuer("mat_vorschlag_nein", { artikelId: v.artikelId, baustelle: v.baustelle || "" }, "Ablehnen"),
        titel: tt("Vorschlag wirklich ablehnen?"),
        text: v.detail || v.titel,
        details: `${tt("Baustelle")}: ${v.baustelle || "—"}\n${tt("Grund")}: ${clean(notiz) || "—"}\n\n`
          + tt("Der Vorschlag verschwindet aus der Liste; der Radar kann ihn später erneut vorschlagen."),
        gefahr: true, okLabel: tt("Ja, Vorschlag ablehnen"),
      })) return;
    }
    setBusy(true);
    try {
      await mat.vorschlagEntscheiden({ vorschlag: v, status, wer, notiz,
        empfaenger: v.empfaenger, gueltigeBaustellen, empfaengerGeplant, abweichungGrund });
      toast && toast(status === "akzeptiert" ? "✓ " + tt("Vorschlag übernommen") : tt("Vorschlag abgelehnt"));
      setAblehnenId(null); setMotiv("");
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };

  if (!vorschlaege.length) {
    return kompakt ? null : (
      <section className="sec"><div className="sec-h"><span className="sec-n">{secIkone("🤖")}</span>
        <span className="sec-t">{tt("VORSCHLÄGE DES RADARS")} (0)</span></div>
        <div className="sec-b"><div className={nichtAllesGeladen(QUELLE.material) ? "hint" : "okrow"}>{nichtAllesGeladen(QUELLE.material) ? null : "✓ "}<span>{tt(leerSatz("Keine offenen Vorschläge — alles im grünen Bereich.", QUELLE.material))}</span></div></div>
      </section>
    );
  }

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("🤖")}</span>
        <span className="sec-t">{tt("VORSCHLÄGE DES RADARS")} ({vorschlaege.length})</span></div>
      <div className="sec-b">
        {!kompakt && <div className="hint">{tt("Das Material-Radar erkennt in Echtzeit, was zu tun ist, und schlägt es vor. Einsatzplaner & Material-Manager übernehmen oder lehnen ab — abgelehnte Vorschläge kommen nicht wieder.")}</div>}
        <div className="kf-liste mat-vorschl" style={{ marginTop: 10 }}>
          {vorschlaege.map((v) => {
            const meta = TYP_META[v.typ] || { ic: "•", farbe: "grau", label: v.typ };
            const traegerMitMa = (v.traeger || []).map((t) => ({ ...t, ma: maByName(t.name) }));
            return (
              <div key={v.key} className={"kf-item mat-vorschlag-card mv-ruhig " + meta.farbe}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{meta.ic} {v.titel}</b>
                  <span className="grow" />
                  <span className={"kf-chip " + (v.prioritaet === "hoch" ? "rot" : "grau")}>{tt(meta.label)}</span>
                </div>
                {/* 06.09.2026 (03 h 05) · PROPRIETAIRE — « il faut retravailler les textes ».
                    La carte disait tout dans UNE phrase grise en italique. Les FAITS
                    (Baustelle, Menge, depuis quand, chez qui) se lisent maintenant en
                    grille — étiquette petite, valeur forte — et la phrase du radar
                    reste dessous, en texte normal. n°294 : chaque porteur garde SA part. */}
                <dl className="mv-fakten">
                  {(v.fakten || []).map(([f, w]) => (
                    <div key={f} className="mv-fakt"><dt>{tt(f)}</dt><dd>{datumLesbar(w)}</dd></div>))}
                  {/* BUGS-947 · S174-5 — DEUX PORTEURS NE PARTAGENT PAS UNE
                      CLE. `traegerAnteile` groupe par ecriture, pas par nom :
                      deux hommes du meme nom — ou deux lignes dont le nom est
                      VIDE — produisaient la meme cle React. La liste pouvait
                      alors perdre une ligne ou echanger deux porteurs au
                      re-rendu, c'est-a-dire mettre une quantite sous le
                      mauvais nom. L'id du receveur tranche (c'est ce que
                      `positionsTraeger` rend) ; le rang suit, et il est unique
                      par construction. */}
                  {(v.traeger || []).map((t, i) => (
                    <div key={`t-${t.empfaengerId ?? t.name}|${i}`} className="mv-fakt"><dt>{zeichen("👤")} {tt("Noch bei")}</dt><dd><b>{t.name}</b> · {t.menge}{einheitZusatz((mat.inventar || []).find((x) => x.id === v.artikelId))}</dd></div>))}
                </dl>
                {v.detail && <div className="mv-detail">{v.detail}</div>}{"wirkung" in v && <div className="mv-wirkung" data-anker="material-radar-wirkung" data-stunden={v.wirkung ? v.wirkung.stunden : ""} style={{ marginTop: "var(--sp-2, 8px)", fontSize: "var(--fs-md)", fontWeight: 600, color: v.wirkung && v.wirkung.schichten ? "var(--tinte)" : "var(--tx-muted)" }}>{zeichen("⏱")} {tt(wirkungText(v.wirkung))}</div>}{materialWarumAn() && <WarumKette v={v} bewegungen={mat.bewegungen} />}
                {/* r3638 · K1-BAU-MATUX (Inhaber 01.11.) — was der Plan für DIESE
                    Baustelle vorsieht : Artikel, Menge, Einheit, Regel,
                    ausgegeben / zurück. Nur vorhandene Daten (radarPlan.js). */}
                {v.baustelle && (() => {
                  const plan = planListeFuer(planListe, v.baustelle);
                  return (
                    <div className="mv-plan" data-anker="material-radar-planliste">
                      <div className="mv-plan-t">{tt("Im Plan für diese Baustelle")} <span className="sm-chip">{plan.length}</span></div>
                      {plan.length
                        ? <ul className="mv-plan-liste">
                          <li className="mv-plan-z mv-plan-kopf" aria-hidden="true">
                            <span>{tt("Artikel")}</span><span>{tt("Menge")}</span><span>{tt("Regel")}</span><span>{tt("ausgegeben / zurück")}</span></li>
                          {plan.map((r, i) => (
                            <li key={`${r.artikelId || r.name}|${i}`} className={"mv-plan-z" + (r.artikelId && r.artikelId === v.artikelId ? " hier" : "")}>
                              <span className="mv-plan-name">{r.name}{r.imBestand ? "" : ` · ${tt("nicht im Bestand")}`}</span>
                              <span className="mv-plan-menge">{`${r.menge} ${r.einheit}`}</span>
                              <span className="mv-plan-regel">{tt(REGEL_WORT[r.regel])}</span>
                              <span className="mv-plan-aus" title={tt("ausgegeben / zurück")}>{`${r.ausgegeben} / ${r.zurueck}`}</span>
                            </li>))}
                        </ul>
                        : <div className="mv-plan-leer">{tt(leerSatz("Kein Material im Plan für diese Baustelle.", QUELLE.material))}</div>}
                    </div>
                  );
                })()}
                {/* 01.10.2026 · S6 — « Le dernier chantier comparable a
                    nécessité un deuxième GSM-R » (§4) : la leçon revient quand
                    le matériel d'une Baustelle se PRÉPARE, c'est-à-dire sur la
                    proposition de sortie. Le client se lit dans le plan ;
                    inconnu, la leçon qui le demande reste « nicht prüfbar ». */}
                {v.typ === "ausgeben_geplant" && (() => {
                  const kasten = kastenFuerBaustelle(weeks, v.baustelle);
                  return (
                    <div data-anker="erfahrung.wirt">
                      <ErfahrungAbschnitt bereich="material" kompakt toast={toast}
                        kontext={{ baustelle: clean(v.baustelle) || null, material: clean(v.artikelName) || null,
                          kunde: kundeFuerBaustelle(weeks, v.baustelle) }}
                        aktionen={kasten ? { materialbedarf_pruefen: () => phaseCOeffnen({
                          schirm: PHASEC_SCHIRME.CHECKLISTE, baustelleKey: kasten }) } : null} />
                    </div>
                  );
                })()}
                {/* 14.10.2026, ANC3 — `material-vorschlaege-radar` (14 citations)
                    nomme LES TROIS commandes d'un Vorschlag : « Übernehmen »,
                    « Ablehnen » et « Ablehnen & korrigieren ». Une ancre nomme
                    UN élément (banc n°467 ④), et les trois boutons n'en font
                    qu'un : leur rangée. Elle porte le nom, et `data-id={v.key}`
                    dit DE QUEL Vorschlag — les boutons se visent en descendant.
                    Ce fichier ne portait aucune ancre sur ses commandes. */}
                <div className="kf-lt-akt mat-vorschlag-actions no-print" data-anker="material-vorschlaege-radar" data-id={v.key}>
                  {darfSchreiben && <button className="bst-ok" disabled={busy} onClick={() => entscheiden(v, "akzeptiert")}>
                    ✓ {v.aktion.typ === "rueckgabe" ? tt("Rückgabe-Prozess öffnen")
                      : v.aktion.typ === "ausgabe" ? tt("Ausgabe-Prozess öffnen")
                      : tt("Übernehmen")}{v.menge ? " · " + v.menge : ""}
                  </button>}
                  {/* Conversation avec CHAQUE porteur en cas de non-retour
                      (n°294) : un porteur sans coordonnées ne masque plus
                      celui qu'on peut atteindre. */}
                  {/* BUGS-947 · S174-5 — meme regle sur la rangee de contacts :
                      sans cle unique, le bouton d'appel d'un homme pouvait
                      etre reutilise pour un autre. */}
                  {v.typ === "rueckgabe_faellig" && traegerMitMa.map((t, i) => (t.ma && (t.ma.tel || t.ma.email)
                    ? <ContactActions key={`k-${t.empfaengerId ?? t.name}|${i}`} name={t.ma.name} tel={t.ma.tel} mail={t.ma.email} size="sm" showLabel={false}
                      waMsg={tt("Hallo") + " " + (t.ma.name || "").split(" ")[0] + ", bitte bring das Material „" + v.artikelName + "“ von der Baustelle „" + v.baustelle + "“ zurück ins Lager. Danke!"} />
                    : <span key={`k-${t.empfaengerId ?? t.name}|${i}`} className="fns">{zeichen("💬")} {tt("Kontakt zu")} {t.name} {tt("nicht hinterlegt")}</span>))}
                  {!darfSchreiben ? null : ablehnenId === v.key
                    ? <span className="mat-vorschlag-reject">
                        {/* 04.09.2026, audit des champs (l.110) : le motif d'un
                            refus mérite son étiquette ; `.mat-vorschlag-reject`
                            gère déjà la largeur. */}
                        <label className="lbl">{tt("Warum? Was korrigierst du? (Pflicht)")}
                          <input className="inp" placeholder={tt("Warum? Was korrigierst du? (Pflicht)")} value={motiv} onChange={(e) => setMotiv(e.target.value)} /></label>
                        <button className="bst-nein solid" disabled={busy || !clean(motiv)} onClick={() => entscheiden(v, "abgelehnt", motiv)}>{tt("Ablehnen & korrigieren")}</button>
                        <button className="linkbtn" onClick={() => { setAblehnenId(null); setMotiv(""); }}>{tt("Abbrechen")}</button>
                      </span>
                    : <button className="bst-nein" disabled={busy} onClick={() => { setAblehnenId(v.key); setMotiv(""); }}>✕ {tt("Ablehnen")}</button>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
