// ============================================================
//  Repository dateien (P6, PLAN-V2 §2.9). Deux sidecars NEUFS, jamais les
//  clés v1 :
//    · state:dateien_status  — suivi du cycle de vie par fichier
//                              { [dateiId]: { status, ts, bearbeiter } }.
//    · state:baustellenfotos — photos de chantier par Baustellenkasten
//                              { [baustelleKey]: [{ id, fileId, name, note, ts, von }] }.
//
//  Backend 'kv' (défaut + démo en mémoire) ; le backend 'tables' (dateien.status
//  + Storage) arrivera avec la bascule read_from=tables — même façade.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { logEreignis } from "../../lib/verlauf.js";
import { clean } from "../../lib/format.js";
import { demoPreviewDataUrl } from "../../lib/files.js";
import { darfSchreiben, DROLE_LABEL } from "../../lib/roles.js";
import { notificationsRepository, postfachEingangNotif } from "../notifications/repository.js";
import { queryClient } from "../../data/queryClient.js";

export const DATEIEN_BEREICH = "dateien";
// ------------------------------------------------------------
//  03.09.2026, R21 (défaut ④) — LA PORTE D'ÉCRITURE LIT ENFIN LA MATRICE.
//
//  Le domaine `dateien` existe depuis ce matin dans `lib/roles.js` ; sans
//  lecteur, il ne serait qu'une ligne de tableau. Les trois portes qui
//  écrivent ce magasin le consultent donc — quand l'appelant DIT son profil.
//
//  POURQUOI « quand il le dit » : `bearbStatusSetzen` (Datencenter) et les
//  hooks n'ont jamais porté de `drole`, et refuser un appelant muet fermerait
//  aujourd'hui des écrans qui marchent — c'est-à-dire remplacer un défaut de
//  droit par une panne. L'appelant qui NOMME son profil est jugé ; celui qui
//  se tait passe, exactement comme hier. Le refus est SILENCIEUX et n'écrit
//  rien, comme les deux refus voisins de ce fichier (n°250 ⑥).
// ------------------------------------------------------------
const darfDateien = (drole, overrides) =>
  !clean(drole) || darfSchreiben(DATEIEN_BEREICH, clean(drole), overrides);

export const DATEIEN_STATUS_KEY = "state:dateien_status";
export const BAUSTELLENFOTOS_KEY = "state:baustellenfotos";
export const STATUS_QK = ["dateien", "status"];
export const FOTOS_QK = ["dateien", "fotos"];

// n°250 — LES DEUX RACINES SONT ÉCRITES EN TOUTES LETTRES ICI. Le garde-fou
// `interaktion.invalidation-clefs` LIT les sources : une clé passée par
// variable lui est invisible, et l'écran attendrait alors les 15 s du balayage
// aveugle sans que rien ne le dise (n°39 : « immédiatement »). Depuis que le
// Datencenter délègue son écriture ici, ce fichier est le SEUL endroit qui
// invalide `["dateien", …]` — donc le seul où le littéral peut vivre.
// `STATUS_QK`/`FOTOS_QK` restent la forme lue par les hooks ; le banc n250 ⑯
// vérifie que les deux formes ne divergent jamais.
function invalidateStatus() {
  try { queryClient.invalidateQueries({ queryKey: ["dateien", "status"] }); } catch { /* hors React */ }
}
function invalidateFotos() {
  try { queryClient.invalidateQueries({ queryKey: ["dateien", "fotos"] }); } catch { /* hors React */ }
}

const _dateienRepositoryRoh = {
  // ---- Suivi de statut (overlay) ----
  async statusList() { return sGet(DATEIEN_STATUS_KEY, {}); },

  /** Fixe le statut de suivi d'un fichier (neu/in_bearbeitung/bearbeitet/
   *  archiviert/geloescht). Idempotent, borné à l'overlay — ne touche PAS le
   *  binaire ni la source (« löschen » = soft-delete réversible). */
  async statusSetzen(dateiId, status, bearbeiter = "", drole = "") {
    if (!dateiId || !status) return;
    if (!darfDateien(drole)) return;   // R21 ④ — la matrice, pas un mode d'affichage
    const S = await sGet(DATEIEN_STATUS_KEY, {});
    const vorher = (S[dateiId] && S[dateiId].status) || null;
    const neu = { ...S, [dateiId]: { status, ts: new Date().toISOString(), bearbeiter } };
    await sSet(DATEIEN_STATUS_KEY, neu);
    invalidateStatus();
    // 03.09.2026 — n°158, dette des écritures muettes (banc SPUR A13, qui la
    // nomme « dateien.statusSetzen »). Ce statut n'est PAS décoratif :
    // « geloescht » retire la pièce de l'Eingang (soft-delete réversible),
    // « archiviert » la sort du travail courant, et le Datencenter écrit par
    // CETTE porte depuis le n°250 (`bearbStatusSetzen` délègue ici). Le voisin
    // `fotoLoeschen` nomme son auteur depuis le 02.09 ; celle-ci ne disait
    // toujours personne — la moitié muette du même magasin.
    // Q20 : reposer le MÊME statut ne décide rien (double-clic, F5) — on ne
    // journalise pas un no-op ; le magasin, lui, reste idempotent.
    if (vorher !== status) {
      try {
        await logEreignis({ domaene: "dateien", aktion: "datei_status_" + status,
          akteur: clean(bearbeiter) || null, ref: dateiId,
          vorher, nachher: status, details: { dateiId, status } });
      } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    }
    return neu;
  },

  /** Restaure un fichier soft-deleted / archivé → « neu ». */
  async wiederherstellen(dateiId, bearbeiter = "", drole = "") {
    return this.statusSetzen(dateiId, "neu", bearbeiter, drole);
  },

  // ------------------------------------------------------------
  //  03.09.2026 — K-1727 : LA PORTE QUE LA CASCADE N'AVAIT PAS.
  //
  //  MESURÉ (banc messung-k1727) : quand une Baustelle est supprimée, son
  //  Postfach part bien (`state:baustellenfotos`, cascade §IV réparée) mais
  //  l'OVERLAY DE SUIVI du même fichier survit — `state:dateien_status`
  //  garde « bearbeitet · Julia Frank » pour une photo qui n'existe plus.
  //  CAUSE : les clefs de cet overlay sont des `foto:<id>` / `tankbeleg:<id>`
  //  / un dateiId nu, JAMAIS des `tag|bi` ; `remapPipeKey` (lib/
  //  baustelleCascade.js) ne les reconnaît donc pas et les laisse passer
  //  telles quelles, et leur VALEUR ({status, ts, bearbeiter}) ne nomme aucun
  //  chantier, donc `hatBaustellenFeld` ne les voit pas non plus.
  //
  //  LA CASCADE NE PEUT PAS DEVINER : seule la liste des fichiers qui
  //  partent le sait. Voici donc l'adresse à appeler, du côté qui possède le
  //  magasin — même forme que `mitarbeiterEntfernt` chez les Anträge : UN
  //  geste nommé, idempotent, tracé (n°158), que le voisin appelle avec ce
  //  qu'il a sous la main.
  //  Elle accepte les trois formes qui circulent : `foto:<id>`,
  //  `tankbeleg:<id>` ou l'id nu — et retire aussi les préfixées quand on ne
  //  lui donne que l'id, parce que c'est exactement ce que la cascade a en
  //  main (les entrées de `state:baustellenfotos`).
  //  LA CASCADE DE LA BAUSTELLE, elle, s'est réparée le même soir chez elle
  //  (lib/baustelleCascade.js : `collectRefIds` ramasse les identifiants des
  //  objets retirés, pas seulement leurs binaires). Cette porte reste utile
  //  aux AUTRES chemins par lesquels un fichier s'en va — le Postfach, une
  //  suppression à la pièce — qui n'avaient, eux non plus, rien à appeler.
  // ------------------------------------------------------------
  async statusEntfernen(dateiIds, { wer = "", grund = "" } = {}) {
    const liste = (Array.isArray(dateiIds) ? dateiIds : [dateiIds])
      .map((x) => clean(x && typeof x === "object" ? (x.id || x.fileId) : x)).filter(Boolean);
    if (!liste.length) return null;
    // Les trois adresses possibles du MÊME fichier.
    const treffer = new Set();
    for (const id of liste) { treffer.add(id); treffer.add("foto:" + id); treffer.add("tankbeleg:" + id); }
    const S = await sGet(DATEIEN_STATUS_KEY, {});
    const weg = Object.keys(S).filter((k) => treffer.has(k));
    if (!weg.length) return S;                 // idempotent : rien à retirer
    const neu = { ...S };
    for (const k of weg) delete neu[k];
    await sSet(DATEIEN_STATUS_KEY, neu);
    invalidateStatus();
    // n°158 — un suivi qui disparaît est une décision, pas un détail : elle
    // porte son auteur et son motif, comme la suppression qui l'a causée.
    try {
      await logEreignis({ domaene: "dateien", aktion: "datei_status_entfernt",
        akteur: clean(wer) || null, ref: weg.join(","),
        vorher: weg.map((k) => (S[k] && S[k].status) || "").join(","), nachher: null,
        details: { dateien: weg, grund: clean(grund) || null } });
    } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    return neu;
  },

  // ---- Photos de chantier ----
  async fotosList() { return sGet(BAUSTELLENFOTOS_KEY, {}); },

  async fotoHinzufuegen(baustelleKey, foto, drole = "") {
    if (!baustelleKey || !foto || !foto.fileId) return;
    if (!darfDateien(drole)) return;   // R21 ④ — la matrice, pas un mode d'affichage
    const S = await sGet(BAUSTELLENFOTOS_KEY, {});
    const alte = S[baustelleKey] || [];
    // « Le double clic dépose DEUX fois la même photo » (A6, 02.09.2026,
    // agents). L'id était TIRÉ AU SORT (`Math.random()`), donc deux appels
    // identiques faisaient deux lignes pour UN seul binaire : le dossier
    // montrait deux fois « Gleisbereich (vorher) », même auteur, même seconde,
    // et le §12.2 comptait deux « foto vorhanden » pour une seule photo.
    // Le binaire porte déjà son identité — `fileId` : l'id en dérive, et le
    // rejeu retrouve donc LE MÊME exemplaire au lieu d'en forger un jumeau.
    // R21 A6 : « UN exemplaire ou deux versions NOMMÉES, jamais un écrasement
    // muet » — le dépôt d'origine garde son heure et son auteur, rien n'est
    // effacé ; seuls le nom et la note (ce que l'écran vient de saisir) sont
    // remis à jour.
    const id = foto.id || ("foto-" + String(foto.fileId));
    const alt = alte.find((f) => f && (f.id === id || f.fileId === foto.fileId));
    const eintrag = {
      id: alt ? alt.id : id,
      fileId: foto.fileId, name: foto.name || "Foto", note: foto.note || "",
      von: alt ? alt.von : (foto.von || ""),
      ts: alt ? alt.ts : (foto.ts || new Date().toISOString()),
    };
    const liste = alt ? alte.map((f) => (f.id === alt.id ? { ...f, ...eintrag } : f))
      : [...alte, eintrag];
    const neu = { ...S, [baustelleKey]: liste };
    await sSet(BAUSTELLENFOTOS_KEY, neu);
    invalidateFotos();
    // 03.09.2026 — n°158, dette des écritures muettes (banc SPUR). Le RETRAIT
    // d'une photo nomme son auteur depuis le 02.09 ; le DÉPÔT, lui, écrivait
    // le dossier de chantier sans une ligne au journal — l'autre moitié de la
    // même paire. R21 A6 : « UN exemplaire ou deux versions NOMMÉES » — la
    // seconde version se journalise donc SOUS SON NOM (`foto_aktualisiert`),
    // avec ce qu'elle remplace.
    // Q20 : le rejeu strictement identique (le double-clic de l'A6) ne décide
    // rien — le magasin est idempotent, le journal aussi.
    const unveraendert = !!alt && (alt.name || "") === eintrag.name
      && (alt.note || "") === eintrag.note;
    if (!unveraendert) {
      const zeile = (f) => (f ? [f.name || "Foto", f.note || ""].filter(Boolean).join(" · ") : null);
      try {
        await logEreignis({ domaene: "dateien",
          aktion: alt ? "foto_aktualisiert" : "foto_hinzugefuegt",
          akteur: clean(eintrag.von) || null, ref: eintrag.id,
          vorher: zeile(alt), nachher: zeile(eintrag),
          dateien: [eintrag.fileId],
          details: { baustelleKey, fileId: eintrag.fileId, name: eintrag.name,
            note: eintrag.note, anzahl: liste.length } });
      } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    }
    // ------------------------------------------------------------
    //  03.09.2026, R21 (défaut ⑤) — L'OSMOSE DE L'ENTRÉE 36 DÉPASSE ENFIN
    //  LE CACHE. `invalidateFotos()` ci-dessus rafraîchit l'écran DÉJÀ
    //  OUVERT ; il ne prévient personne. La pièce qui ENTRE fait désormais
    //  sonner la cloche de l'Einsatzleitung du chantier.
    //  UNE CLOCHE PAR PIÈCE, JAMAIS DEUX, sur deux garde-fous :
    //   · seul un DÉPÔT NEUF sonne (`!alt`) — la seconde version nommée de
    //     l'A6 est un fait du dossier, pas une arrivée ;
    //   · l'id est dérivé de la pièce, donc un rejeu strictement identique
    //     retrouve la cloche d'origine avec sa date (garde de `sende`).
    //  Best-effort, comme la trace : une cloche muette ne défait pas un
    //  dépôt déjà vrai.
    // ------------------------------------------------------------
    if (!alt) {
      try {
        const meldung = postfachEingangNotif({ baustelleKey, fileId: eintrag.fileId,
          name: eintrag.name, von: eintrag.von || DROLE_LABEL[clean(drole)] || "" });
        if (meldung) await notificationsRepository.sende(meldung);
      } catch (e) { console.warn("[dateien] Postfach-Eingang Benachrichtigung", e); }
    }
    return neu;
  },

  /** Retire UNE photo du dossier d'un Kasten. `wer` = qui retire (R21 A13 :
   *  « qui a déposé, qui a classé, QUI A SUPPRIMÉ »). */
  async fotoLoeschen(baustelleKey, fotoId, wer = "", drole = "") {
    // « Retirer une photo ÉCRIT une clé fantôme dans state:baustellenfotos »
    // (02.09.2026, agents). Sans Kasten choisi, l'écran appelle
    // `fotoLoeschen(undefined, id)` (BaustellenPostfach.jsx:584) et le magasin
    // recevait `{ "undefined": [] }` — un dossier de chantier inexistant, qui
    // partait ensuite au Backup (lib/backup.js:16). La porte voisine refuse
    // déjà en silence (`fotoHinzufuegen` l.61, banc n250 ⑥ : « les refus sont
    // SILENCIEUX et n'écrivent rien ») : les deux portes du magasin disent
    // maintenant la même chose.
    if (!baustelleKey || !fotoId) return;
    if (!darfDateien(drole)) return;   // R21 ④ — la matrice, pas un mode d'affichage
    const S = await sGet(BAUSTELLENFOTOS_KEY, {});
    const alte = S[baustelleKey] || [];
    const weg = alte.find((f) => f && f.id === fotoId) || null;
    // Rien n'a été retiré ⇒ rien n'est écrit : une écriture sans objet créait
    // un dossier vide pour un Kasten qui n'a jamais eu de photo.
    if (!weg) return S;
    const liste = alte.filter((f) => f.id !== fotoId);
    const neu = { ...S, [baustelleKey]: liste };
    await sSet(BAUSTELLENFOTOS_KEY, neu);
    invalidateFotos();
    // n°158 : une écriture sans témoin est une faute. Le dépôt portait son
    // auteur (`von`) et son heure (`ts`) ; le RETRAIT ne disait personne —
    // quand une photo de chantier disparaissait, plus rien dans l'application
    // ne nommait qui l'avait retirée (R21 A13, Q37 ; Wilfrid : « bug franc,
    // réparer comme la recommandation de la page des 59 »).
    await logEreignis({ domaene: "dateien", aktion: "foto_geloescht",
      akteur: clean(wer) || null, ref: fotoId,
      vorher: `${weg.name || "Foto"} · ${weg.von || "—"}`, nachher: null,
      details: { baustelleKey, fileId: weg.fileId || null, name: weg.name || "", ts: weg.ts || null } });
    // ------------------------------------------------------------
    //  04.09.2026 — LA PORTE ÉCRITE QUE PERSONNE N'APPELAIT.
    //  Audit SZENARIEN, « fonctions sans écran » (`statusEntfernen`,
    //  repository.js:125) : ZÉRO appelant applicatif — et son propre
    //  commentaire, dix lignes plus haut, l'annonçait déjà : « cette porte
    //  reste utile aux AUTRES chemins par lesquels un fichier s'en va — le
    //  Postfach, une suppression à la pièce — qui n'avaient, eux non plus,
    //  rien à appeler ». Le Postfach est l'un de ces chemins, et il ne
    //  l'appelait pas.
    //  EFFET MESURÉ : le 🗑 de `BaustellenPostfach.jsx` retirait la photo de
    //  `state:baustellenfotos` et LAISSAIT « bearbeitet · Julia Frank » dans
    //  `state:dateien_status` — un suivi de traitement qui survit à la pièce
    //  qu'il suit, comptée par le badge du Datencenter, pour un fichier que
    //  plus personne ne peut ouvrir. On appelle l'adresse déjà écrite, avec
    //  les deux formes qui circulent (l'id nu et le `foto:<id>` que
    //  `statusEntfernen` déduit lui-même). Best-effort : l'overlay est un
    //  sidecar, il ne fait pas échouer un retrait déjà vrai.
    // ------------------------------------------------------------
    try { await this.statusEntfernen([fotoId, weg.fileId].filter(Boolean),
      { wer, grund: "Foto aus dem Baustellen-Postfach entfernt" }); }
    catch (err) { console.warn("[dateien] Status der entfernten Foto", err); }
    return neu;
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const dateienRepository = seriellesRepository(DATEIEN_STATUS_KEY, _dateienRepositoryRoh, { nurLesen: ["statusList", "fotosList"] });

// ============================================================
//  Seed DÉMO — remplit l'Eingang de plusieurs domaines et le Postfach d'une
//  Baustelle (photos). Idempotent (flag `demo` / clés stables). Les fichiers
//  LN & Tankbelege sont déjà seedés par leurs modules (ln, kraftstoff) ; ici
//  on ajoute les Baustellen-Fotos + quelques statuts de suivi pour montrer le
//  cycle neu → in_bearbeitung → bearbeitet.
//
//  `weeks` : les semaines de la démo (data.weeks) — on accroche les photos à
//  la 2ᵉ semaine (celle ouverte par défaut), bloc 0 (Kaiserslautern Hbf), qui
//  porte déjà un LN akzeptiert avec fichier (LN+RE) → Postfach « rempli ».
// ============================================================
async function seedFile(id, name, label = name, untertitel = "Baustellen-Foto", art = "foto") {
  const cur = await sGet("file:" + id, null);
  // Met aussi à niveau les anciens fichiers de démo invisibles (1×1 px).
  if (cur && String(cur.data || "").length > 500) return;
  await sSet("file:" + id, { name, type: "image/svg+xml", data: demoPreviewDataUrl(label, untertitel, art) });
}

export async function seedeDemoDateien(weeks = []) {
  // Krankmeldung (AU) de la démo — le binaire référencé par l'antrag demo2
  // (state:antraege, fileId=au-demo-mesut) → Eingang de la Verwaltung.
  await seedFile("au-demo-mesut", "AU_Mesut_Akbas.pdf", "Arbeitsunfähigkeitsbescheinigung", "Mitarbeiter-Dokument", "dokument");
  if (!weeks || !weeks.length) return;
  const w = weeks[weeks.length > 1 ? 1 : 0]; // 2ᵉ semaine (ouverte par défaut)
  if (!w || !w.tag) return;
  const baustelleKey = `${w.tag}|0`; // bloc 0 = Kaiserslautern Hbf (LN akzeptiert)

  // 1) Baustellen-Fotos du dossier (Postfach « rempli »).
  const fotos = await sGet(BAUSTELLENFOTOS_KEY, {});
  if (!(fotos[baustelleKey] || []).some((f) => f.demo)) {
    await seedFile("foto-demo-1", "Baustelle_Gleis_vorher.jpg", "Gleisbereich (vorher)");
    await seedFile("foto-demo-2", "Absperrung_montiert.jpg", "Absperrung montiert");
    await seedFile("foto-demo-3", "Materiallieferung.jpg", "Materiallieferung");
    const liste = [
      { id: "foto-demo-1", fileId: "foto-demo-1", name: "Gleisbereich (vorher)", note: "Zustand bei Ankunft", von: "Daniel Hebinger", ts: new Date(Date.now() - 3 * 3600000).toISOString(), demo: true },
      { id: "foto-demo-2", fileId: "foto-demo-2", name: "Absperrung montiert", note: "Sicherung Ostseite", von: "Teddy Noumsi", ts: new Date(Date.now() - 2 * 3600000).toISOString(), demo: true },
      { id: "foto-demo-3", fileId: "foto-demo-3", name: "Materiallieferung", note: "Anlieferung 07:30", von: "Daniel Hebinger", ts: new Date(Date.now() - 1 * 3600000).toISOString(), demo: true },
    ];
    await sSet(BAUSTELLENFOTOS_KEY, { ...fotos, [baustelleKey]: [...(fotos[baustelleKey] || []), ...liste] });
    invalidateFotos();
  }

  // 2) Statuts de suivi : montrer les 3 états dans l'Eingang.
  //    · le Tankbeleg de démo (seedé par kraftstoff) → in_bearbeitung
  //    · le LN akzeptiert avec fichier → bearbeitet (déjà dérivé, on l'ancre)
  const status = await sGet(DATEIEN_STATUS_KEY, {});
  if (!status.__demo) {
    const fuelreq = await sGet("state:fuelreq", null);
    const belegMitDatei = ((fuelreq && fuelreq.belege) || []).find((b) => b && b.dateiId);
    const neu = { ...status, __demo: true };
    if (belegMitDatei) neu["tankbeleg:" + belegMitDatei.id] = { status: "in_bearbeitung", ts: new Date().toISOString(), bearbeiter: "Kraftstoff" };
    neu["foto:foto-demo-1"] = { status: "bearbeitet", ts: new Date().toISOString(), bearbeiter: "Einsatzleitung" };
    await sSet(DATEIEN_STATUS_KEY, neu);
    invalidateStatus();
  }
}
