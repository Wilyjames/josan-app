// ============================================================
//  Repository Lohn — réglages v2 einstellbar (PLAN-V2 §7-P7, Wortlaut §24).
//
//  Sidecar state:lohnkonfig {
//    ausfallBezahltZuschlaege, nurBestaetigt, rundung, zielStundenWoche
//  }
//
//  Les CONDITIONS de calcul (Stundensätze par Funktion, Zuschlag-Sätze,
//  Pausenregeln, Feiertage) restent dans stammdaten (app = source unique) :
//  l'écran Konditionen les édite via setStammdaten — les MÊMES valeurs
//  alimentent le Lohn-Monat v1, buildGeld (Statistiker) et ce module. Ce
//  repository ne porte QUE les réglages propres au calcul automatique v2.
//
//  Backends (comme statistik/verwaltung) :
//    'kv'     → sidecar en mémoire/localStorage — mode DÉMO = banc de recette.
//    'tables' → miroir best-effort (app_config) non consommé tant que la
//               bascule tables n'est pas câblée.
// ============================================================
import { sGet, sSet, DEMO, dualSchreiben, seriellesRepository } from "../../lib/storage.js";
import { setAusfallBezahltZuschlaege } from "../../lib/lohn.js";
// « Le témoin de la règle de paie part avant le fait » — second bord
// (02.09.2026, agents) : doctrine n°158, une écriture sans logEreignis est une
// faute. Le témoin du n°226 vivait dans UN écran ; il vit maintenant à la
// PORTE, celle que tout appelant traverse.
// 03.09.2026 — REJEU (nicht-tests-b) : `verlaufAkteur` entre ici pour que la
// PERSONNE de la session passe avant le nom de la porte (voir konfigSetzen).
import { logEreignis, verlaufAkteur } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { monthKey, berlinDatum } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";
import { tt } from "../../i18n.js";
import { LOHN_KONFIG_DEF, normLohnKonfig } from "./logic.js";
import { LOHN_KLAERUNG_KEY, LOHN_KLAERUNG_QK } from "./klaerung.js";
// 04.09.2026 — LA FREIGABE PAR SALARIÉ (S24/S40) : voir le bloc de `freigeben`.
import { lohnRolleFehler } from "./rechte.js";
import { notificationsRepository } from "../notifications/repository.js";
import { abschlussRepository } from "../abschluss/repository.js";
// 05.09.2026 · S24 — LE PAPIER PÉRIMÉ ARRÊTE L'ARGENT. La règle documentaire
// vit dans verwaltung/logic.js et y RESTE : la porte l'appelle, elle ne la
// recopie pas (même refus de duplication que `darfEingeplantWerden`).
import { maPlanbar, funktionenVon, PRUEF_LABEL } from "../verwaltung/logic.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";

export const LOHN_KONFIG_KEY = "state:lohnkonfig";

export function lohnBackend() {
  if (DEMO) return "kv";
  try {
    // Le drapeau LOCAL de recette est purgé au démarrage (backendFlag.js) :
    // on ne le consulte plus ici, sinon la purge ne protégerait pas ce module.
  } catch { /* localStorage indisponible */ }
  return "kv";
}

// ============================================================
//  Backend KV — sidecar state:lohnkonfig
// ============================================================
const kv = {
  async konfig() {
    return normLohnKonfig(await sGet(LOHN_KONFIG_KEY, null));
  },
  async konfigSetzen(patch) {
    const alt = normLohnKonfig(await sGet(LOHN_KONFIG_KEY, null));
    const neu = normLohnKonfig({ ...alt, ...(patch || {}) });
    await sSet(LOHN_KONFIG_KEY, neu);
    return neu;
  },
};

// ============================================================
//  Backend TABLES — miroir best-effort (app_config), le KV reste le
//  modèle de lecture (comme statistik/verwaltung/kraftstoff).
// ============================================================
async function tUpsertConfig(neu) {
  try {
    const m = await import("../../supabase.js");
    const { error } = await m.supabase.from("app_config")
      .upsert({ key: "lohn_konfig", value: neu }, { onConflict: "key" });
    if (error) throw new Error(error.message);
  } catch (e) { console.error("[lohn] tables app_config", e); }
}

// ============================================================
//  Façade
// ============================================================
/** n°233 — la case « Ausfall (bezahlt): Zuschläge einrechnen » change la PAIE,
 *  et pas seulement à l'écran du Lohn : le Nachweis, le DATEV, le bandeau de
 *  coût du plan et la Statistik calculent tous par `lohnVoll`, qui n'a pas la
 *  Konfig en main. On la lui donne ICI, à la source — même procédé que
 *  `setDurchfuehrung` pour le constat et `setPausenregel` pour la pause : à
 *  chaque lecture ET à chaque écriture, pour qu'un changement de case porte
 *  immédiatement, sans attendre un rafraîchissement (et même en démo, où le
 *  temps réel est coupé). */
const anwenden = (k) => {
  try { setAusfallBezahltZuschlaege(k && k.ausfallBezahltZuschlaege); }
  catch { /* hors app */ }
  return k;
};

// ============================================================
//  04.09.2026 — LA FREIGABE DU LOHN, PAR SALARIÉ ET PAR MOIS (S24, S40).
//
//  CE QUI ÉTAIT MESURÉ : `freigegebenVon` / `freigabeTs` n'étaient écrits que
//  par la GRAINE DE DÉMO (seedeDemoLohn, plus bas) et par la Klärung, qui parle
//  d'un CAS, pas d'un homme. Le mot « Lohn-Freigabe » vivait à l'écran (« Lohn-
//  Freigabe gesperrt », « Lohn-Freigabe wartet auf Klärung ») sans qu'aucune
//  porte ne puisse la DONNER : personne ne pouvait dire « la paie d'août de cet
//  homme est arrêtée », et donc personne ne pouvait dire non plus qu'elle ne
//  l'était pas. Le mois se fermait en bloc ou pas du tout.
//
//  CE QUE LA FREIGABE VERROUILLE. Une fois la ligne libérée, les heures et le
//  taux de CET homme sur CE mois ne se modifient plus « en passant » :
//  `freigabeSperre({monat, mitarbeiterId})` rend la phrase du refus, et les
//  portes de la paie la posent avant d'écrire. Le verrou se lève par une
//  REPRISE MOTIVÉE — jamais en silence, jamais par effacement.
//
//  LA RÈGLE DE LA MAISON, mot pour mot (Wilfrid, 04.09) :
//   · un rôle habilité — domaine « lohn » (`rechte.js`, surcharge comprise) ;
//   · un MOTIF obligatoire à la reprise ;
//   · une ligne de Verlauf avant/après avec le motif (doctrine n°158) ;
//   · la CLOCHE au Mitarbeiter — c'est SON salaire ;
//   · le VERROU DU MOIS CLOS : libérer ou reprendre après la photo du mois
//     rouvrirait les chiffres par la bande. On refuse en NOMMANT la sortie.
//
//  RIEN N'EST EFFACÉ : une Freigabe reprise garde qui l'avait donnée et quand
//  (`freigegebenVon`, `freigabeTs`), et nomme la reprise à côté.
// ============================================================
export const LOHN_FREIGABE_KEY = "state:lohnfreigabe";
export const LOHN_FREIGABE_QK = ["lohn", "freigabe"];
export const FREIGEGEBEN = "freigegeben";
export const ZURUECKGENOMMEN = "zurückgenommen";

/** La clé d'une ligne : un homme, un mois. Deux Freigaben du même homme sur
 *  deux mois sont deux faits ; deux clics sur le même mois, un seul. */
export const freigabeSchluessel = (monat, mitarbeiterId) =>
  `${clean(monat)}|${clean(mitarbeiterId)}`;

/** Lecture PURE (l'écran l'utilise sur la liste qu'il a déjà) : cet homme
 *  est-il libéré sur ce mois ? */
export const istFreigegeben = (liste, monat, mitarbeiterId) => {
  const f = (liste || {})[freigabeSchluessel(monat, mitarbeiterId)];
  return !!(f && f.status === FREIGEGEBEN);
};

// ============================================================
//  05.09.2026 · S24 — « UNE FREIGABE ACCORDÉE AVEC LE CADENAS AFFICHÉ »
//  ÉTAIT POSSIBLE : LE BANDEAU PROMETTAIT, LA PORTE NE TENAIT RIEN.
//
//  CE QUI ÉTAIT MESURÉ. Le Lohn-Monat affiche depuis longtemps, au-dessus de
//  son tableau, « 🔒 Lohn-Freigabe gesperrt (Dokumente fehlen/abgelaufen/nicht
//  kontrolliert) … erst wenn die Verwaltung das Dossier schließt, wird der
//  Lohn freigegeben » (LohnBereich.jsx). Le bouton « 💶 Lohn freigeben » par
//  ligne, né la veille (04.09, S24/S40), et `freigeben` ci-dessous ne lisaient
//  NI les documents NI ce bandeau : le rôle, le mois clos, la double Freigabe,
//  rien d'autre. La maison avait pourtant déjà tranché — le Lohn-Monat HÉRITÉ
//  (legacy/App.jsx, audit 06.08 · JOSAN-P1-047) refuse la case « abgerechnet »
//  d'un homme bloqué, en NOMMANT le document. La porte neuve a oublié la garde
//  que l'ancienne avait : troisième famille du dépôt — un correctif qui n'a pas
//  franchi la porte du fichier voisin.
//
//  CAHIER §12 (Bloc 4.5), mot pour mot : « document manquant, expiré, invalide
//  ou non vérifié → ni planification, NI LIBÉRATION DU SALAIRE ». Un texte
//  rouge n'est pas un verrou.
//
//  CE QUE LA GARDE NE FAIT PAS : elle ne retire aucun euro et ne touche pas au
//  calcul du mois — les heures restent dues, le Brutto reste lisible. Elle
//  interdit LE GESTE par lequel l'argent part en Lohnbuchhaltung, tant que le
//  dossier n'est pas fermé. Et REPRENDRE une Freigabe reste toujours permis :
//  retirer une libération n'est pas en accorder une (même règle qu'au Lohn-Monat
//  hérité).
// ============================================================

/** Le motif d'UN document, tel que le refus le nomme — le type, puis son
 *  état, et la DATE quand il est périmé (doctrine S35 : « le motif dit le
 *  type ET depuis quand »). */
export const lohnSperrGrundText = (g) => {
  const typ = clean(g && g.typName) || tt("Dokument");
  if (g && g.fehlt) return `${typ} (${tt("fehlt")})`;
  // Le mot du contrôle vient de `PRUEF_LABEL`, comme partout ailleurs
  // (VerwaltungBereich.jsx l.130) : « ungueltig » est un CODE, pas une phrase.
  if (g && g.pruef) return `${typ} (${tt(PRUEF_LABEL[g.pruef] || g.pruef)})`;
  const bis = g && g.ablaufAm ? " " + berlinDatum(g.ablaufAm) : "";
  return `${typ} (${tt("abgelaufen")}${bis})`;
};

/** LA PHRASE DU REFUS — elle nomme l'homme ET le document. Une phrase muette
 *  (« gesperrt » tout court) ne vaut rien : la sonde `jugeRefusFreigabe`
 *  (scripts/v10/schirm/proben/_lohn-urteil.mjs) la juge sur ces deux noms. */
export const lohnDokumentSperrText = (name, gruende) =>
  `${tt("Lohn-Freigabe gesperrt")}: ${clean(name)} — ${(gruende || []).map(lohnSperrGrundText).join(", ")}`;

const freigabeSpur = (aktion, rec, extra = {}) =>
  logEreignis({ domaene: "lohn", aktion, akteur: extra.akteur,
    ref: freigabeSchluessel(rec.monat, rec.mitarbeiterId),
    vorher: extra.vorher, nachher: rec.status, grund: extra.grund,
    details: { monat: rec.monat, mitarbeiterId: rec.mitarbeiterId, name: rec.name || null,
      ...extra.details } });

const freigabeMelde = async (n) => {
  try { await notificationsRepository.sende(n); }
  catch (e) { console.warn("[lohn-freigabe]", e); }
};

const freigabeInvalidiere = () => {
  try { queryClient.invalidateQueries({ queryKey: LOHN_FREIGABE_QK }); }
  catch { /* hors React */ }
};

// ============================================================
//  05.09.2026 · S07 — LA CLEF DU STUNDENZETTEL REMIS.
//  Un homme, un mois, et le DOCUMENT (Baustelle ou Büro) : le n°143 en tient
//  DEUX pour le même mois quand quelqu'un fait les deux, et ils ne doivent
//  pas se confondre — ni au journal, ni dans la cloche.
// ============================================================
export const NACHWEIS_ERZEUGT_PRAEFIX = "nachweis-erzeugt:";
export const nachweisSchluessel = (monat, mitarbeiterId, bereich = null) =>
  `${clean(monat)}|${clean(mitarbeiterId)}${clean(bereich) ? "|" + clean(bereich) : ""}`;

const monatZu = async (monat) => {
  if (!clean(monat)) return null;
  const zu = await abschlussRepository.istGeschlossen(clean(monat));
  return zu
    ? `${tt("Der Monat")} ${clean(monat)} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}`
    : null;
};

const _lohnRepositoryRoh = {
  async konfig() { return anwenden(await kv.konfig()); },

  /** Toutes les lignes de Freigabe (objet clé → rec). */
  async freigaben() {
    const l = await sGet(LOHN_FREIGABE_KEY, {});
    return l && typeof l === "object" && !Array.isArray(l) ? l : {};
  },

  /** LE VERROU, tel que les portes de la paie le posent : la phrase du refus,
   *  ou `null` quand rien ne s'y oppose. C'est la SEULE autorité — un second
   *  test écrit ailleurs finirait par dire autre chose (`buero.js#eintragen`
   *  et `#bearbeiten` la posent avant d'écrire une heure). */
  async freigabeSperre({ monat, mitarbeiterId }) {
    const alle = await _lohnRepositoryRoh.freigaben();
    const f = alle[freigabeSchluessel(monat, mitarbeiterId)] || null;
    if (!f || f.status !== FREIGEGEBEN) return null;
    return `${tt("Der Lohn ist freigegeben")} (${clean(monat)}) — ${tt("erst Freigabe zurücknehmen (mit Grund)")}`;
  },

  /** LE VERROU DOCUMENTAIRE (S24) — la phrase du refus, ou `null`.
   *
   *  `stammdaten` vient de l'appelant quand il l'a (l'écran l'a toujours,
   *  même modèle que `dokumentRegelSetzen`) ; sinon la porte le lit elle-même
   *  au magasin : une garde qui s'endort quand personne ne lui passe le
   *  fichier n'est pas une garde. Un homme INCONNU des Stammdaten (ligne
   *  orpheline, n°S34) ne se juge pas — on ne lui invente pas un dossier.
   *
   *  Elle ne JETTE jamais : la lecture des documents est faillible (hors
   *  ligne, 401), et un magasin muet ne doit pas rendre la paie impossible.
   *  Il rend la paie NON BLOQUÉE — le bandeau, lui, reste rouge à l'écran. */
  async dokumentSperre({ mitarbeiterId, stammdaten = null, jetzt = null } = {}) {
    const id = clean(mitarbeiterId);
    if (!id) return null;
    let sd = stammdaten;
    try { if (!sd) sd = await sGet(STAMMDATEN_KEY, null); }
    catch { sd = null; }
    const ma = ((sd && sd.mitarbeiter) || []).find((m) => m && (m.id === id || m.maId === id));
    if (!ma) return null;
    let vw;
    try {
      const { verwaltungRepository } = await import("../verwaltung/repository.js");
      vw = await verwaltungRepository.uebersicht();
    } catch (e) { console.warn("[lohn-freigabe] Dokumente unlesbar", e); return null; }
    const docs = ((vw && vw.maDokumente) || [])
      .filter((d) => d && d.mitarbeiterId === ma.id && !d.deletedAt);
    const p = maPlanbar(docs, (vw && vw.dokumentTypen) || [],
      funktionenVon(ma, vw && vw.maFunktionen), jetzt || new Date(), sd);
    if (!p || p.planbar) return null;
    return lohnDokumentSperrText(ma.name || id, p.gruende);
  },

  /** LIBÉRER la paie d'un homme sur un mois. */
  async freigeben({ monat, mitarbeiterId, name = null, akteur, drole = null, schreibRechte = null,
    stammdaten = null }) {
    const rf = lohnRolleFehler("lohn", drole, schreibRechte);
    if (rf) throw new Error(rf);
    if (!clean(monat)) throw new Error(tt("Monat ist Pflicht"));
    if (!clean(mitarbeiterId)) throw new Error(tt("Mitarbeiter ist Pflicht"));
    const mz = await monatZu(monat);
    if (mz) throw new Error(mz);
    // Cahier §12 (Bloc 4.5) : « … NI LIBÉRATION DU SALAIRE ». Après le mois
    // clos, avant l'écriture : le geste refusé ne laisse aucune trace de
    // Freigabe, aucune cloche, aucun euro parti.
    const ds = await _lohnRepositoryRoh.dokumentSperre({ mitarbeiterId, stammdaten });
    if (ds) throw new Error(ds);
    const alle = await _lohnRepositoryRoh.freigaben();
    const k = freigabeSchluessel(monat, mitarbeiterId);
    const alt = alle[k] || null;
    if (alt && alt.status === FREIGEGEBEN) throw new Error(tt("Der Lohn ist bereits freigegeben"));
    const rec = {
      monat: clean(monat), mitarbeiterId: clean(mitarbeiterId),
      name: clean(name) || (alt && alt.name) || "",
      status: FREIGEGEBEN,
      freigegebenVon: clean(akteur) || tt("Lohnbuchhaltung"),
      freigabeTs: new Date().toISOString(),
      // Une reprise PASSÉE reste au dossier : la ligne raconte son histoire.
      freigabeZurueckVon: (alt && alt.freigabeZurueckVon) || null,
      freigabeZurueckTs: (alt && alt.freigabeZurueckTs) || null,
      freigabeZurueckGrund: (alt && alt.freigabeZurueckGrund) || null,
    };
    await sSet(LOHN_FREIGABE_KEY, { ...alle, [k]: rec });
    await freigabeSpur("lohn_freigegeben", rec,
      { akteur: rec.freigegebenVon, vorher: (alt && alt.status) || "offen" });
    // La cloche part au MITARBEITER : c'est son salaire qu'on arrête.
    // `id` déterministe — libérer deux fois le même mois ne sonne pas deux fois.
    await freigabeMelde({ an: "ma:" + rec.mitarbeiterId, typ: "lohn_freigabe",
      prioritaet: "wichtig", id: `lohn-freigabe:${k}`,
      titel: tt("Lohn freigegeben"), text: `${rec.monat} — ${rec.freigegebenVon}`,
      ziel: { tab: "stunden" } });
    freigabeInvalidiere();
    return rec;
  },

  /** REPRENDRE une Freigabe — motif obligatoire, le verrou tombe. */
  async freigabeZuruecknehmen({ monat, mitarbeiterId, grund, akteur, drole = null, schreibRechte = null }) {
    const rf = lohnRolleFehler("lohn", drole, schreibRechte);
    if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error(tt("Grund ist Pflicht"));
    const alle = await _lohnRepositoryRoh.freigaben();
    const k = freigabeSchluessel(monat, mitarbeiterId);
    const alt = alle[k] || null;
    if (!alt || alt.status !== FREIGEGEBEN) throw new Error(tt("Dieser Lohn ist nicht freigegeben"));
    const mz = await monatZu(monat);
    if (mz) throw new Error(mz);
    const rec = { ...alt, status: ZURUECKGENOMMEN,
      freigabeZurueckVon: clean(akteur) || tt("Lohnbuchhaltung"),
      freigabeZurueckTs: new Date().toISOString(),
      freigabeZurueckGrund: clean(grund) };
    await sSet(LOHN_FREIGABE_KEY, { ...alle, [k]: rec });
    await freigabeSpur("lohn_freigabe_zurueckgenommen", rec,
      { akteur: rec.freigabeZurueckVon, vorher: FREIGEGEBEN, grund: rec.freigabeZurueckGrund,
        details: { freigegebenVon: alt.freigegebenVon || null, freigabeTs: alt.freigabeTs || null } });
    await freigabeMelde({ an: "ma:" + rec.mitarbeiterId, typ: "lohn_freigabe",
      prioritaet: "wichtig", id: `lohn-freigabe-zurueck:${k}`,
      titel: tt("Lohn-Freigabe zurückgenommen"), text: `${rec.monat} — ${rec.freigabeZurueckGrund}`,
      ziel: { tab: "stunden" } });
    freigabeInvalidiere();
    return rec;
  },
  // La ligne de Verlauf part APRÈS l'écriture, jamais avant : un témoin ne
  // parle pas d'un fait qui n'a pas eu lieu (hors ligne, quota plein, 401 au
  // miroir app_config). Et elle ne défait pas une écriture déjà vraie.
  async konfigSetzen(patch, akteur) {
    const alt = await kv.konfig();
    const neu = anwenden(await kv.konfigSetzen(patch));
    if (dualSchreiben()) await tUpsertConfig(neu);
    const geaendert = Object.keys(patch || {}).filter((k) => alt[k] !== neu[k]);
    if (geaendert.length) {
      const je = (o) => JSON.stringify(Object.fromEntries(geaendert.map((k) => [k, o[k]])));
      try {
        // 03.09.2026 — REJEU (nicht-tests-b), DÉFAUT MESURÉ PUIS RÉPARÉ.
        // Rejoué par le GESTE (LohnBereich.setKonfig → hooks.js:27 →
        // cette porte, qui ne passe AUCUN `akteur`), session ouverte au nom
        // d'une personne : la ligne disait « akteur: Lohnbüro, rolle:
        // Administrator » — un SERVICE dans la colonne « qui », le rôle de la
        // personne dans l'autre. La ligne se contredisait elle-même, et le
        // n°159 (« la personne d'abord ; un rôle passé par l'appelant ne la
        // remplace pas ») est déjà écrit dans `logEreignis` : ce repli-ci le
        // COURT-CIRCUITAIT, puisqu'un texte non vide gagne avant que le
        // journal n'ait pu regarder la session.
        // RÉPARATION MINIMALE, qui ne tranche RIEN à la place de Wilfrid :
        // l'ordre seul change — la personne de la session passe devant le nom
        // de la porte, qui reste le dernier recours. Le banc voisin
        // `agenten-lohnkern-konfig-spur.test.js` (« sans acteur nommé, le
        // témoin nomme quand même la porte ») joue SANS session : il lit
        // toujours « Lohnbüro », il reste vert et n'a pas été touché.
        // Preuve : agenten-nachspiel-lohn-konfig-akteur.test.js ①②③.
        await logEreignis({ domaene: "lohn", aktion: "lohn_konfig_geaendert",
          akteur: akteur || (verlaufAkteur() || {}).name || "Lohnbüro", ref: LOHN_KONFIG_KEY,
          vorher: je(alt), nachher: je(neu), details: { regeln: geaendert } });
      } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    }
    return neu;
  },

  // ============================================================
  //  05.09.2026 · S07 « Stundenzettel und AZK » — LE DOCUMENT OFFICIEL
  //  PARTAIT SANS TRACE ET SANS UN MOT.
  //
  //  MESURÉ DANS LE CODE, à la seule porte qui produit le Stundenzettel :
  //  `NachweisTab` → `nachweisPdfErzeugen(n, …)` → `doc.save(name)`. Le PDF
  //  tombe dans les téléchargements du Lohnbüro, et c'est TOUT :
  //   · aucune ligne de Verlauf — alors que le tableau d'impact de S07
  //     l'exige nommément (« 1 ligne par PDF généré · domaine `lohn` ») et
  //     que la doctrine n°158 l'exige de tout acte. Le document qui prouve
  //     les heures d'un homme sortait de la maison sans que rien ne dise qui
  //     l'avait fait, pour qui, ni quel mois ;
  //   · aucune cloche — l'homme ne sait pas que sa feuille est prête. S07 :
  //     « 7 cloches, une par homme · Stundenzettel September bereit, dans la
  //     langue de chacun ».
  //
  //  CE QUE CETTE PORTE NE FAIT PAS. Elle ne fabrique aucun PDF (jsPDF vit
  //  dans le navigateur, `nachweisPdf.js` reste l'unique autorité) et elle ne
  //  DÉPOSE rien dans la Personalakte : ce dépôt-là exige un Dokumenttyp
  //  « Stundenzettel » et une décision sur l'étagère où le document d'argent
  //  d'un homme se range — la maison tranche, pas ce module (rendu en `offen`).
  //  Elle enregistre le FAIT, et elle prévient l'intéressé.
  //
  //  BORD (2) DU SCÉNARIO — « génération relancée (double clic) : 7 fichiers,
  //  pas 14 ». L'`id` de la cloche est DÉTERMINISTE (`monat|maId|bereich`) :
  //  regénérer REMPLACE l'avis, il ne s'empile pas. La ligne de Verlauf, elle,
  //  s'écrit à chaque fois — un second document remis EST un second acte, et
  //  un journal append-only ne se dédoublonne pas (n°158).
  //
  //  Best-effort des deux côtés : ni la trace ni la cloche ne défont un PDF
  //  déjà remis (n°119 — le témoin part APRÈS le fait, son échec n'annule pas
  //  le fait). Aucune garde de rôle n'entre ici : imprimer sa feuille d'heures
  //  est déjà ce que l'écran autorise, et refuser ici retirerait en silence un
  //  bouton qui marche aujourd'hui.
  // ============================================================
  async nachweisErzeugt({ monat, mitarbeiterId, name = null, bereich = null,
    datei = null, akteur = null } = {}) {
    const m = clean(monat);
    const id = clean(mitarbeiterId);
    if (!m) throw new Error(tt("Monat ist Pflicht"));
    if (!id) throw new Error(tt("Mitarbeiter ist Pflicht"));
    const b = clean(bereich) || null;
    const schluessel = nachweisSchluessel(m, id, b);
    try {
      await logEreignis({ domaene: "lohn", aktion: "nachweis_erzeugt",
        akteur: akteur || undefined, ref: schluessel,
        vorher: null, nachher: clean(datei) || m,
        details: { monat: m, mitarbeiterId: id, name: clean(name) || null,
          bereich: b, datei: clean(datei) || null } });
    } catch (e) { console.warn("[lohn-nachweis] Spur", e); }
    await freigabeMelde({
      an: "ma:" + id, typ: "nachweis_erzeugt", prioritaet: "info",
      id: NACHWEIS_ERZEUGT_PRAEFIX + schluessel,
      titel: "Stundenzettel bereit",
      // Retombée allemande plate (push, exports) — et les MORCEAUX à côté,
      // pour que Marek la lise en polonais et Hasan en turc (n°163). Le mois
      // reste un CHIFFRE : il ne se traduit pas, il se recopie.
      text: `Stundenzettel ${m} bereit`,
      textTeile: [{ t: "Stundenzettel" }, { v: m },
        ...(b === "buero" ? [{ v: "· Büro" }] : b === "baustelle" ? [{ v: "· Baustelle" }] : []),
        { t: "bereit" }],
      ziel: { tab: "stunden" },
    });
    return { schluessel, monat: m, mitarbeiterId: id, bereich: b };
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const lohnRepository = seriellesRepository(LOHN_KONFIG_KEY, _lohnRepositoryRoh);

// ============================================================
//  Seed DÉMO — banc de recette. La configuration par défaut suffit
//  (Ausfall bezahlt OHNE Zuschläge = règle §2.7, calcul sur toutes les
//  heures zählenden). On matérialise la clé pour que l'écran Konditionen
//  montre des valeurs explicites en démo.
// ============================================================
export function seedeDemoLohn(jetztD = new Date()) {
  sSet(LOHN_KONFIG_KEY, { ...LOHN_KONFIG_DEF });
  // Bloc 27b (audit démo) : la LOHN-KLÄRUNG doit se VOIR dans la démo —
  // sans cas seedés, la section « Klärungen des Lohnbüros » (Durchführung)
  // et l'onglet Klärung restaient invisibles au banc de recette (n°89).
  // Trois cas = trois moments du circuit : question en route (visible chez
  // l'Einsatzleitung), réponse revenue, cas libéré (l'historique).
  const vor = (h) => new Date(jetztD.getTime() - h * 3600000).toISOString();
  const monat = monthKey(new Date(jetztD));
  sSet(LOHN_KLAERUNG_KEY, [
    { id: "lk-frage", name: "Mesut Akbas", monat, schicht: "Speyer Bf · Di",
      grund: "Ausfallschicht — Entscheidung bezahlt/unbezahlt offen",
      status: "Frage gesendet",
      frage: "Ausfall am Dienstag: bezahlt oder unbezahlt? Kunde hat erst vor Ort abgesagt.",
      frageTs: vor(3), antwort: null, antwortVon: null, antwortTs: null,
      entscheidung: null, geklaertVon: null, geklaertTs: null,
      freigegebenVon: null, freigabeTs: null,
      von: "Lohnbüro (Demo)", createdAt: vor(4) },
    { id: "lk-antwort", name: "Franck Nami", monat, schicht: "Karlsruhe Gbf · Mo",
      grund: "Schicht nicht bestätigt — zählt noch nicht",
      status: "Antwort erhalten",
      frage: "Franck war laut Sakra vor Ort — Bestätigung nachtragen?",
      frageTs: vor(30),
      antwort: "Ja, war da — WhatsApp-Rückmeldung liegt vor, wird validiert.",
      antwortVon: "Einsatzleitung (Demo)", antwortTs: vor(26),
      entscheidung: null, geklaertVon: null, geklaertTs: null,
      freigegebenVon: null, freigabeTs: null,
      von: "Lohnbüro (Demo)", createdAt: vor(31) },
    { id: "lk-frei", name: "Teddy Noumsi", monat, schicht: "Homburg · Fr",
      grund: "Nachtzuschlag strittig (Schichtende 06:10)",
      status: "für Lohn freigegeben",
      frage: "Zählt der Freitag als Nachtschicht?",
      frageTs: vor(80),
      antwort: "Ja — Schicht lief bis 06:10, Nachtanteil gilt.",
      antwortVon: "Einsatzleitung (Demo)", antwortTs: vor(78),
      entscheidung: "Nachtzuschlag wird gezahlt (Schichtende nach 06:00).",
      geklaertVon: "Lohnbüro (Demo)", geklaertTs: vor(50),
      freigegebenVon: "Lohnbüro (Demo)", freigabeTs: vor(49),
      von: "Lohnbüro (Demo)", createdAt: vor(81) },
  ]);
  try {
    queryClient.invalidateQueries({ queryKey: ["lohn"] });
    queryClient.invalidateQueries({ queryKey: LOHN_KLAERUNG_QK });
  } catch { /* hors React */ }
}
