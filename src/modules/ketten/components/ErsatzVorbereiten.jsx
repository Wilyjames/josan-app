// ============================================================
//  « ERSATZ VORBEREITEN » — LE SEUL ÉCRAN NEUF DE LA MISSION S3.
//
//  Concept concret v1 (Wortlaut 274), §6 : « Karim signale son absence pour la
//  nuit du 2 octobre à Kandel. L'Einsatzleiter ouvre “Ersatz vorbereiten”. »
//  Concept « entreprise vivante » v1, §10 : « Avant le “oui”, le profil voit les
//  étapes, les effets, les autorisations nécessaires et les actions
//  irréversibles. »
//
//  ────────────────────────────────────────────────────────────────────
//  CE QUE CET ÉCRAN NE FAIT PAS. Il n'exécute rien de lui-même. Il MONTRE, et
//  il appelle les gestes que l'hôte lui passe (`onStart`, `onSchrittAusfuehren`,
//  `onSchrittZurueckziehen`, `onJa`). Sans le geste, AUCUN bouton n'est posé :
//  un bouton sans effet mesurable est un faux vert (S38).
//
//  AUCUNE CLASSE NEUVE : `kf-liste`, `kf-item`, `kf-item-h`, `kf-item-t`,
//  `kf-chip`, `kf-item-g`, `kf-lt-akt`, `btn-ghost`, `btn-prim` — toutes déjà
//  au gabarit.
//
//  ────────────────────────────────────────────────────────────────────
//  LES TROIS PIÈGES MESURÉS LE 01.10, ET LEUR FORME ICI.
//
//  ① AUCUNE PHRASE INTERPOLÉE. Les codes deviennent des phrases par
//     `wortlaut.js`, et `tt()` les traduit. Les NOMBRES et les NOMS vivent dans
//     leur propre élément, à côté de la phrase, jamais dedans — `tt()` coupe sur
//     la chaîne entière, donc une phrase qui porte un chiffre n'a d'entrée dans
//     aucune des six langues.
//
//  ② AUCUN ORDRE LU SUR L'HORLOGE. Le rang d'un oui s'affiche tel que la porte
//     l'a posé ; rien ici ne compare deux dates pour en déduire un ordre.
//
//  ③ TOUT CE QUI EST MONTRÉ DIT SA SOURCE. « nicht verfügbar », « im Plan,
//     noch nicht bestätigt » : chaque pastille est suivie de sa source, et une
//     source non lue a sa propre phrase — « nicht bewertet », jamais un faux
//     « frei » et jamais un faux reproche.
//
//  LE STATUT EST DANS SA PASTILLE, jamais dans un pictogramme de bouton (le
//  « faux vert du pictogramme » a déjà coûté une revue).
// ============================================================
import KundeFrage from "./KundeFrage1224.jsx"; import { KUNDE } from "../naechster1224.js"; import { tt } from "../../../i18n.js"; import { SchrittZurueckziehen } from "./KetteSteuerung.jsx"; import ErsatzWeiter, { GewaehltHier } from "./ErsatzWeiter1223.jsx";
import { DROLE_LABEL } from "../../../lib/roles.js"; import { gleicherName } from "../../../lib/format.js";
import { OHNE_TUER } from "../../../lib/ketten/kette.js"; import { MELDUNG_TUER_WORT, MELDUNG_WIRKUNG_WORT, meldungTuer } from "../../../lib/audit/meldung1226.js";
// `KETTEN_SCHRITT_ANKER` n'est PAS importé ici, et c'est voulu : le juge du
// registre des écrans lit les SOURCES et ne sait pas interpoler une constante.
// L'ancre d'étape se pose donc en LITTÉRAL (`"kette.schritt-" + s.code`), et
// c'est le banc de rendu qui croise le littéral contre la constante — un
// préfixe changé d'un côté rougit l'autre.
import { KETTEN_KANDIDAT_ANKER } from "../anker.js"; import { RUHE_WORT } from "../ersatzRuhe1223.js";
import {
  KETTE_GESTARTET, SCHRITT_WORT, WIRKUNG_WORT, UNUMKEHRBAR_WORT, STAND_WORT, KETTE_STAND_WORT, STAND_FARBE,
  SICHTBAR_WORT, SICHTBAR_FARBE, VERFUEGBAR_WORT, VERFUEGBAR_FARBE,
  QUELLE_WORT, QUELLE_UNGELESEN, SCHIRM_WORT, fehlerText, TUER_WORT, BEREICH_WORT, GESPERRT_WORT, VORBEDINGUNG_WORT,
} from "../wortlaut.js";

/** Le mot d'un code, ou le code lui-même quand la table ne le connaît pas. Un
 *  code nu à l'écran est laid et HONNÊTE : il dit qu'un mot manque, au lieu de
 *  faire passer un code pour une phrase traduite. */
const wort = (tabelle, code) => (code && tabelle[code] ? tt(tabelle[code]) : (code || ""));

/** D'OÙ ON LE SAIT. `null` est une source non lue, et elle a sa phrase. */
const quelle = (q) => (q ? tt(QUELLE_WORT[q] || QUELLE_WORT.plan) : tt(QUELLE_UNGELESEN));

/**
 *  @param {object} p
 *  @param {object|null} p.kontext   `{ abwesender, ersatz, baustelle, datum, funktion }`
 *  @param {object|null} p.vorschau  ce que `kettenRepository.vorschau` rend.
 *  @param {object|null} p.kandidaten ce que `kandidatenLage` rend : `{ kandidaten,
 *                                   gelesen, gesperrt, nachgereiht }`. `kandidaten`
 *                                   à `null` = NON ÉVALUÉ, jamais « personne ».
 *  @param {object|null} p.kette     le dossier, quand il est déjà ouvert.
 *  @param {object|null} p.dossier   ce que `dossierStand` rend.
 *  @param {((name:string)=>void)|null} p.onErsatzWaehlen
 *  @param {(()=>void)|null} p.onStart                le bouton unique.
 *  @param {((code:string)=>void)|null} p.onJa         le oui d'une étape.
 *  @param {((code:string)=>void)|null} p.onSchrittAusfuehren
 *  @param {((code:string)=>void)|null} p.onSchrittZurueckziehen
 */
export default function ErsatzVorbereiten({
  kontext = null, vorschau = null, kandidaten = null, kette = null, dossier = null,
  onErsatzWaehlen = null, onStart = null, onJa = null,
  onSchrittAusfuehren = null, onSchrittZurueckziehen = null, onKunde = null,
  // 02.10.2026 · le titre de la chaîne montrée, quand ce n est pas l absence.
  titel = null, weiter = null, laeuft = false, ns = false /* ketten:naechster_schritt_1224 */,   // A1 23.12 : un geste s'enregistre → les boutons se grisent (l'hôte ignorait le clic sans un mot)
}) {
  const ktx = kontext && typeof kontext === "object" ? kontext : null;
  const schritte = (vorschau && Array.isArray(vorschau.schritte)) ? vorschau.schritte : [];
  const zaehler = (kette && kette.zaehler) || null;
  const standVon = (code) => {
    const s = kette && Array.isArray(kette.schritte)
      ? kette.schritte.find((x) => x && x.code === code) : null;
    return s || null;
  };
  const kern = schritte.find((s) => s && s.kern), kernStand = kern && standVon(kern.code), kernJa = !!(kernStand && (kernStand.freigabe || kernStand.stand === "erledigt"));   // A1 23.12 : le oui du noyau est inscrit → « … und Kette starten » n'a plus rien à faire
  const gewaehlt = (k) => !!(kette && ktx && ktx.ersatz && gleicherName(k.name, ktx.ersatz)); return (
    <div className="kf-liste" data-anker="kette.vorschau" data-testid="kette-ersatz-vorbereiten">

      {/* ── L'EN-TÊTE. L'absent, le chantier et la date sont des DONNÉES, pas
          une phrase : chacun dans son élément. ── */}
      <div className="kf-item blau" data-anker="kette.kopf">
        <div className="kf-item-h">
          <b className="kf-item-t">{tt(titel || SCHIRM_WORT.titel)}</b>
          {!!zaehler && (
            <span className={"kf-chip " + ((zaehler.fehlgeschlagen.anzahl || zaehler.stand === "abgebrochen") ? "rot"
              : zaehler.blockiert.anzahl ? "blau"
                : zaehler.stand === "erledigt" ? "gruen" : "orange")}>{/* FAUTE-A2-partiels-18 (13.11) : une chaîne interrompue est ROUGE */}
              {kernJa && zaehler.stand === "vorbereitet" ? tt(KETTE_GESTARTET) : tt(KETTE_STAND_WORT[zaehler.stand] || STAND_WORT[zaehler.stand] || zaehler.stand)}{/* FAUTE-A2-partiels-18 : le mot de la chaîne, pas son code */}
            </span>)}
        </div>
        {!!ktx && (
          <div className="kf-item-g">
            {[ktx.abwesender, ktx.baustelle, datumAnzeige(ktx.datum), ktx.funktion]
              .filter(Boolean).join(" · ")}
          </div>)}
        {/* ④ LE REMPLAÇANT NON CONFIRMÉ RESTE VISIBLE COMME TEL, et l'écran dit
            d'où il le sait. */}
        {!!(dossier && dossier.sichtbarkeit) && (
          <div className="kf-item-h" data-anker="kette.sichtbarkeit">
            <span className="kf-item-t">{ktx ? ktx.ersatz : ""}</span>
            <span className={"kf-chip " + (SICHTBAR_FARBE[dossier.sichtbarkeit.code] || "blau")}>
              {tt(SICHTBAR_WORT[dossier.sichtbarkeit.code] || dossier.sichtbarkeit.code)}
            </span>
          </div>)}
        {!!(dossier && dossier.sichtbarkeit) && (
          <div className="kf-item-g">{quelle(dossier.sichtbarkeit.quelle)}</div>)}
      </div>{weiter || (!!(onErsatzWaehlen || onStart) && <ErsatzWeiter ersatz={ktx ? ktx.ersatz : ""} kette={kette} schritte={schritte} kernJa={kernJa} />)}

      {/* ── LES CANDIDATS ET LEUR « WARUM ». `null` n'est pas `[]` : une source
          non lue se dit, et ne se montre jamais comme « personne ». ── */}
      {kandidaten && kandidaten.kandidaten === null && (
        <div className="kf-item blau" data-anker="kette.kandidaten-nicht-bewertet">
          <div className="kf-item-g">{tt(SCHIRM_WORT.nichtBewertet)}</div>
        </div>)}

      {!!(kandidaten && Array.isArray(kandidaten.kandidaten)) && (
        <div data-anker="kette.kandidaten">
          <div className="kf-item blau">
            <div className="kf-item-h"><b className="kf-item-t">{tt(SCHIRM_WORT.kandidaten)}</b></div>
          </div>
          {!kandidaten.kandidaten.length && (
            <div className="kf-item blau">
              <div className="kf-item-g">{tt(SCHIRM_WORT.keineKandidaten)}</div>
            </div>)}
          {kandidaten.kandidaten.map((k) => (
            <div key={k.name} className={"kf-item " + (k.arbzg && k.arbzg.length ? "orange" : VERFUEGBAR_FARBE[k.verfuegbarkeit] || "blau")}
              data-anker={KETTEN_KANDIDAT_ANKER + k.rang}>
              <div className="kf-item-h">
                <b className="kf-item-t">{k.name}</b>
                {/* ③ LA PASTILLE, PUIS SA SOURCE. */}
                <span className={"kf-chip " + (VERFUEGBAR_FARBE[k.verfuegbarkeit] || "blau")}>
                  {tt(VERFUEGBAR_WORT[k.verfuegbarkeit] || k.verfuegbarkeit)}
                </span>{gewaehlt(k) && <span className="kf-chip gruen" data-anker="kette.kandidat-gewaehlt">{tt("gewählt")}</span>}
              </div>
              <div className="kf-item-g">{k.verfuegbarkeit === "frei" ? tt(SCHIRM_WORT.freiOhneMeldung) : quelle(k.quelle)}</div>{!!(k.arbzg && k.arbzg.length) && (<div className="kf-item-g" data-anker="kette.kandidat-ruhe">⚠ {k.arbzg.map((r) => tt(RUHE_WORT[r] || r)).join(" · ")}</div>)}
              {/* LE RANG DU TITRE SE DIT : depuis le n°409, personne ne
                  disparaît de la liste, donc l'écran doit nommer pourquoi un
                  nom se trouve derrière les autres. */}
              {!!k.nachgereiht && (
                <div className="kf-item-g">{tt(SCHIRM_WORT.nachgereiht)}</div>)}
              {!!onErsatzWaehlen && (
                <div className="kf-lt-akt no-print" style={{ marginTop: 6 }}>
                  {gewaehlt(k) ? (kernJa ? null : <GewaehltHier />) : <button className="btn-ghost sm" disabled={laeuft} onClick={() => onErsatzWaehlen(k.name)}>
                    {tt(SCHIRM_WORT.waehlen)}
                  </button>}
                </div>)}
            </div>))}
        </div>)}

      {/* ── CE QUE LA PORTE A ÉCARTÉ, AVEC SES MOTIFS. « niemand frei » ne doit
          jamais être indiscernable de « il n'y a personne » (n°325). Le compte
          est un NOMBRE dans son élément, pas un chiffre dans une phrase. ── */}
      {!!(kandidaten && kandidaten.gesperrt && kandidaten.gesperrt.anzahl) && (
        <div className="kf-item blau" data-anker="kette.gesperrt">
          <div className="kf-item-h">
            <b className="kf-item-t">{tt(SCHIRM_WORT.gesperrt)}</b>
            <span className="kf-chip blau">{kandidaten.gesperrt.anzahl}</span>
          </div>
          {Object.entries(kandidaten.gesperrt.nachCode || {}).map(([code, n]) => (
            <div key={code} className="kf-item-g">{wort(GESPERRT_WORT, code)} · {n}</div>))}
        </div>)}

      {/* ── LA PRÉVISUALISATION : LES ÉTAPES, LEURS EFFETS, LES DROITS, LES
          IRRÉVERSIBLES. Rien n'est posé par ce bloc. ── */}
      {!!schritte.length && (
        <div data-anker="kette.schritte">
          <div className="kf-item blau">
            <div className="kf-item-h"><b className="kf-item-t">{tt(SCHIRM_WORT.vorschau)}</b></div>
          </div>
          {schritte.map((s) => {
            const st = standVon(s.code);
            const stand = st ? st.stand : "offen";
            return (
              <div key={s.code} className={"kf-item " + (STAND_FARBE[stand] || "grau")}
                data-anker={"kette.schritt-" + s.code}>
                <div className="kf-item-h">
                  {/* LE NUMÉRO EST UNE DONNÉE, dans son propre élément. */}
                  <b className="kf-item-t">{s.nr} · {wort(SCHRITT_WORT, s.label)}</b>
                  <span className={"kf-chip " + (STAND_FARBE[stand] || "grau")}>
                    {tt(ns && stand === "zu_genehmigen" && st.freigabe ? "freigegeben, noch nicht ausgeführt" : STAND_WORT[stand] || stand)}
                  </span>
                </div>
                <div className="kf-item-g">{meldungTuer(s) ? tt(MELDUNG_WIRKUNG_WORT) : wort(WIRKUNG_WORT, s.wirkung)}</div>
                {/* LA PORTE ET LE DOMAINE : l'autorisation nécessaire, nommée. */}
                <div className="kf-item-g">
                  {tt(SCHIRM_WORT.tor)}: {wort(TUER_WORT, s.tor)} · {wort(BEREICH_WORT, s.bereich)}
                  {s.darf === false ? " · " + tt(SCHIRM_WORT.ohneRecht) : ""}
                </div>
                {!!s.zielTor && (
                  <div className="kf-item-g">
                    {/* 07.10.2026 · clause 385 — LA PORTE QUI MANQUE SE DIT :
                        traduite et marquée, jamais confondue avec une porte. */}
                    {tt(SCHIRM_WORT.zielTor)}: {meldungTuer(s) ? tt(MELDUNG_TUER_WORT) : s.zielTor === OHNE_TUER
                      ? <span className="kf-chip orange" data-anker="kette.ohne-tuer" title={tt(OHNE_TUER)}>{tt("außerhalb der App")}</span>
                      : wort(TUER_WORT, s.zielTor)}
                    {/* 02.10.2026 · le NOM du profil, pas son code (« unterkunft »
                        s affichait tel quel), et chacun des porteurs. */}
                    {s.traeger ? " · " + tt(SCHIRM_WORT.traeger) + ": "
                      + [s.traeger, ...(s.mitTraeger || [])].map((r) => tt(DROLE_LABEL[r] || r)).join(", ") : ""}
                  </div>)}
                {/* CE QUI NE SE DÉFAIT PAS, DIT AVANT LE OUI. */}
                {!s.umkehrbar && !!s.grundOhneUmkehr && (
                  <div className="kf-item-g">{wort(UNUMKEHRBAR_WORT, s.grundOhneUmkehr)}</div>)}
                {!!s.zielUnumkehrbar && (
                  <div className="kf-item-g">{wort(UNUMKEHRBAR_WORT, s.zielUnumkehrbar)}</div>)}
                {/* LE OUI, AVEC SON AUTEUR ET SON RANG — jamais un ordre déduit
                    de l'heure. */}
                {!!(st && st.freigabe) && (
                  <div className="kf-item-g" title={"#" + st.freigabe.rang}>
                    {tt(SCHIRM_WORT.freigegebenVon)}: {st.freigabe.von}
                    {st.freigabe.rolle ? " · " + tt(DROLE_LABEL[st.freigabe.rolle] || st.freigabe.rolle) : ""}

                  </div>)}
                {/* LE MOTIF D'UN REFUS OU D'UN ÉCHEC. Il vient de la porte,
                    déjà en allemand et déjà traduisible ; l'écran ne le
                    reformule pas. */}
                {!!(st && st.refus && fehlerText(st.refus)) && (
                  <div className="kf-item-g">{tt(fehlerText(st.refus))}</div>)}
                {!!(st && st.refus && Array.isArray(st.refus.ungelesen) && st.refus.ungelesen.length) && (
                  <div className="kf-item-g">
                    {tt(SCHIRM_WORT.vorbedingung)}: {st.refus.ungelesen.map((c) => wort(VORBEDINGUNG_WORT, c)).join(" · ")}
                  </div>)}
                {/* LES GESTES. Aucun n'est posé sans son effet (S38), et
                    « Zurückziehen » n'apparaît que là où la porte est
                    réellement réversible (§10). */}
                {s.code === KUNDE && kette ? <KundeFrage stand={st} planDa={(standVon("plan_ersetzen") || {}).stand === "erledigt"} laeuft={laeuft} onAntwort={ns ? null : onKunde} /> : null}
                <div className="kf-lt-akt no-print" style={{ marginTop: 6 }}>
                  {!!onJa && !(st && st.freigabe) && s.code !== KUNDE && (
                    <button className="btn-ghost sm" disabled={laeuft} onClick={() => onJa(s.code)}>
                      {tt(SCHIRM_WORT.jaGeben)}
                    </button>)}
                  {/* K3/fn-kette : l'étape EN ÉCHEC se reprend par « Schritt wiederholen » (KetteSteuerung, porte schrittWiederholen), pas ici. */}
                  {!!onSchrittAusfuehren && !!(st && st.freigabe) && s.code !== KUNDE && stand !== "erledigt" && stand !== "fehlgeschlagen" && (
                    <button className="btn-ghost sm" disabled={laeuft} onClick={() => onSchrittAusfuehren(s.code)}>
                      {tt(stand === "fehlgeschlagen" || stand === "blockiert"
                        ? SCHIRM_WORT.wiederholen : SCHIRM_WORT.ausfuehren)}
                    </button>)}
                  {!!onSchrittZurueckziehen && stand === "erledigt" && s.umkehrbar && (
                    // D-2 (revue 11.11, TRANCHÉ) : la question et le motif obligatoire, comme « Kette abbrechen ».
                    <SchrittZurueckziehen key={"zurueck-" + s.code} code={s.code} laeuft={laeuft} onZurueckziehen={onSchrittZurueckziehen} />
                  )}
                </div>
              </div>);
          })}
        </div>)}

      {/* ── LES IRRÉVERSIBLES, RÉUNIS. Le §10 veut qu'ils se voient d'un coup,
          pas seulement ligne à ligne. ── */}
      {!!(vorschau && Array.isArray(vorschau.unumkehrbar) && vorschau.unumkehrbar.length) && (
        <div className="kf-item orange" data-anker="kette.unumkehrbar">
          <div className="kf-item-h">
            <b className="kf-item-t">{tt(SCHIRM_WORT.unumkehrbar)}</b>
            <span className="kf-chip orange">{vorschau.unumkehrbar.length}</span>
          </div>
          {vorschau.unumkehrbar.map((code) => {
            const s = schritte.find((x) => x.code === code);
            if (!s) return null;
            return (
              <div key={code} className="kf-item-g">
                {wort(SCHRITT_WORT, s.label)}
                {" — "}
                {wort(UNUMKEHRBAR_WORT, s.zielUnumkehrbar || s.grundOhneUmkehr)}
              </div>);
          })}
        </div>)}

      {/* ── LES ÉTAPES QUI GARDENT LEUR PROPRE OUI (§16 non tranché). ── */}
      {!!(vorschau && vorschau.sammel && Array.isArray(vorschau.sammel.eigenesJa)
        && vorschau.sammel.eigenesJa.length) && (
        <div className="kf-item blau" data-anker="kette.eigenes-ja">
          <div className="kf-item-h">
            <b className="kf-item-t">{tt(SCHIRM_WORT.eigenesJa)}</b>
            <span className="kf-chip blau">{vorschau.sammel.eigenesJa.length}</span>
          </div>
          {vorschau.sammel.eigenesJa.map((code) => {
            const s = schritte.find((x) => x.code === code);
            return s ? (
              <div key={code} className="kf-item-g">{wort(SCHRITT_WORT, s.label)}{s.hand && s.hand.grund ? <span data-testid="kette-eine-hand" title={Number.isInteger(s.hand.stufe) ? `${tt("Stufe")} ${s.hand.stufe}` : undefined} style={{ display: "block", marginTop: 3, fontStyle: "normal", fontSize: "var(--fs-xs, .78rem)", fontWeight: 400, lineHeight: 1.4, color: "var(--tx-muted)" }}>{tt(s.hand.grund)}</span> : null}</div>) : null;   /* Z1 fix 4 : pourquoi l'étape attend son oui (AUS : `hand` absent, la ligne d'hier) */
          })}
        </div>)}

      {/* ── LE BOUTON, MOT POUR MOT COMME LE §6 L'ÉCRIT. Il n'exécute rien : il
          inscrit le oui. Et la phrase en dessous dit exactement ce que ce oui
          couvre — sans quoi l'Einsatzleiter croirait avoir autorisé six gestes
          en cliquant une fois. ── */}
      {!!onStart && !schritte.length && <div className="kf-item blau"><div className="kf-item-g">{tt(SCHIRM_WORT.nichtBewertet)}</div></div>}
      {!!onStart && !!schritte.length && !kernJa && (   /* revue 11.11 : pas de oui sans les étapes vues (§10) */
        <div className="kf-item" data-anker="kette.start">
          <div className="kf-lt-akt no-print">
            <button className="btn-prim" disabled={laeuft} onClick={onStart}>
              {tt(SCHIRM_WORT.start)}
            </button>
          </div>
          <div className="kf-item-g">{tt(SCHIRM_WORT.startHinweis)}</div>
        </div>)}

      {/* ── L'ÉTAT APRÈS EXÉCUTION, PAR ÉTAT. Les quatre que le §10 demande à
          l'écran de distinguer, chacun avec son NOMBRE dans son élément. ── */}
      {!!zaehler && (
        <div className="kf-item blau" data-anker="kette.stand">
          <div className="kf-item-h"><b className="kf-item-t">{tt(SCHIRM_WORT.stand)}</b></div>
          {["erledigt", "fehlgeschlagen", "blockiert", "zu_genehmigen"].map((st) => (
            <div key={st} className="kf-item-h">
              <span className="kf-item-t">{tt(ns && st === "zu_genehmigen" ? "freigegeben, noch nicht ausgeführt" : STAND_WORT[st])}</span>
              <span className={"kf-chip " + (STAND_FARBE[st] || "grau")}>{zaehler[st].anzahl}</span>
            </div>))}
        </div>)}

      {/* ── LA CLÔTURE DU DOSSIER. « Le dossier se termine lorsque les
          conditions annoncées sont réellement satisfaites » (§6) : jamais par
          le oui, et jamais parce qu'un geste a été posé. ── */}
      {!!(dossier && dossier.abschluss) && (
        <div className={"kf-item " + (dossier.abschluss.fertig ? "gruen" : "blau")}
          data-anker="kette.dossier">
          <div className="kf-item-g">
            {tt(dossier.abschluss.fertig ? SCHIRM_WORT.dossierFertig : SCHIRM_WORT.dossierOffen)}
          </div>
          {/* CE QUI N'A PAS ÉTÉ LU se dit à part de ce qui n'est pas satisfait :
              les confondre ferait reprocher à quelqu'un un silence de source. */}
          {!!dossier.abschluss.ungelesen.length && (
            <div className="kf-item-g">
              {tt(SCHIRM_WORT.nichtBewertet)} {dossier.abschluss.ungelesen.map((c) => {
                const s = schritte.find((x) => x.code === c);
                return s ? wort(SCHRITT_WORT, s.label) : c;
              }).join(" · ")}
            </div>)}
        </div>)}
    </div>);
}
// AUD-D06-G2-006 (04.11.2026) : la date du dossier est ISO (clef de la chaîne) ; l'écran la dit en allemand. EN FIN DE FICHIER : les lignes du haut sont citées par numéro (ANKER-LECTEUR-KONTROLLE, :193).
function datumAnzeige(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : iso; }
