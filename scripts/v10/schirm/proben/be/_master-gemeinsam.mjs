// ============================================================
//  BLOC BE · MASTER · CE QUE LES QUATRE LOTS master-*.mjs PARTAGENT POUR LA
//  SEQUENCE DE FIN (23.09.2026, levee de l ordre du 13.09 par le propriétaire, pour
//  le staging SEULEMENT) : la photo A d abord, les destructeurs ensuite, la
//  restauration de A pour finir.
//
//  Ce fichier ne joue aucune ancre (be-montieren ne monte que les lots
//  `<profil>-<n>.mjs` de BE-LOSE.json ; un fichier qui commence par `_` n est
//  pas un lot). Il porte cinq choses, et chacune n existe qu ICI :
//
//   ① LA GARDE D HOTE. Toute branche ARMEE des lots master refuse de jouer
//      si la page n est pas sur le staging. Une garde ecrite quatre fois
//      derive ; ecrite une fois, elle se relit.
//   ② LE FICHIER D ETAT DE LA SEQUENCE. Le conducteur lance UN `be-lauf` par
//      etape : l environnement d un processus ne survit pas a l etape
//      suivante. Le chemin de la photo A, son empreinte, ce qu elle contient
//      et les comptes releves avant chaque restauration vivent donc dans un
//      fichier, hors depot et hors profil Chrome.
//   ③ LE CONTROLE HORS LIGNE DE LA PHOTO A, lu dans le fichier telecharge et
//      jamais dans l ecran : enveloppe, poids, binaires, septembre clos,
//      comptes du Verlauf. C est ce qui permet a une etape ULTERIEURE de dire
//      ce que la restauration doit rendre, avant qu elle ait lieu.
//   ④ LE COMPTE D UN CODE AU VERLAUF, archive depliee (sinon `.vlf-zahl` n est
//      qu un plancher), avec deux releves identiques de suite.
//   ⑤ L ATTENTE D UNE RESTAURATION PAR LE FAIT, jamais par une duree : le
//      libelle « ♻ » porte la classe `disabled` tant que la porte travaille
//      (DiagnoseView.jsx, `dg-datei-btn` + `bkBusy`), et la page se recharge
//      d elle-meme 1,2 s apres son toast.
//
//  AUCUN SECRET, AUCUNE DONNEE PERSONNELLE n entre dans le fichier d etat :
//  des comptes, des empreintes, des ids de fichier, des cles de mois. La
//  photo A, elle, porte TOUT (paie, Personalakten) : elle reste dans le
//  dossier de depot, jamais dans le depot git, et se detruit apres la
//  sequence.
// ============================================================
import { readFileSync, writeFileSync, renameSync, existsSync, mkdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { warten } from "../_vt2609-kampagne.mjs";
import { waehlen, wahlOptionenLesen } from "../_hauswahl.mjs";

// AUDIT DU 08.10.2026 (lot 1) · LE DOMAINE DU VERLAUF EST UNE JOSANWAHL.
// VerlaufView.jsx l.437 : `<JosanWahl data-anker="verlauf.filter-bereich">`,
// rang 0 « alle Bereiche », puis une ligne par domaine present dans la
// source, triee par CLEF, ecrite « <pictogramme> <libelle traduit> »
// (l.74-75). La clef n est plus lisible dans le DOM ; le PICTOGRAMME, lui,
// ne se traduit pas et nomme le domaine. Recopie de DOMAENE_IC (l.68-73) :
const VERLAUF_DOMAENE_IC = {
  planung: "🗓", material: "📦", lohn: "💶", ln: "✅", antraege: "📨", system: "⚙",
  verwaltung: "🗂️", kraftstoff: "⛽", fuhrpark: "🚐", statistik: "📊", koordination: "🎯",
  unterkunft: "🏠", fahrgemeinschaft: "🚗", chat: "💬", notation: "⭐",
  bestaetigung: "🟢", durchfuehrung: "✓", dateien: "📎", anschlaege: "📌", app: "•",
};
const VERLAUF_BEREICH = "verlauf.filter-bereich";

// ------------------------------------------------------------
//  ① LA GARDE D HOTE
// ------------------------------------------------------------
export const STAGING_HOST = "josan-app-staging.josan-cockpit.workers.dev";

/** La page est-elle sur le staging ? On lit l URL de la PAGE, pas la variable
 *  du lanceur : c est la page qui ecrit. Rend { ok, host, grund }. */
export function stagingWache(page) {
  let host = null;
  try { host = new URL(page.url()).host; } catch { host = null; }
  if (host === STAGING_HOST) return { ok: true, host };
  return { ok: false, host,
    grund: `garde d hote : la page est sur « ${host || "adresse illisible"} » et non sur ${STAGING_HOST}. `
      + "Les branches armees des lots master (destruction, restauration, invitation, bascule) ne jouent QUE sur le staging, "
      + "jamais sur josan-cockpit.de. Rien n a ete touche." };
}

// ------------------------------------------------------------
//  ② LE FICHIER D ETAT DE LA SEQUENCE
// ------------------------------------------------------------
/** Le dossier de depot de la photo A. Par defaut %TEMP%\josan-be-backup
 *  (ordre du coordinateur, 23.09). `JOSAN_BE_BACKUP_ORDNER` le deplace : si
 *  le lanceur et Chrome ne voient pas le meme %TEMP% (virtualisation du
 *  paquet MSIX, memoire « chemins virtualises »), poser
 *  JOSAN_BE_BACKUP_ORDNER=C:\Users\wilfr\JosanV10\be-backup. */
export const SICHERUNG_ORDNER = process.env.JOSAN_BE_BACKUP_ORDNER
  ? resolve(process.env.JOSAN_BE_BACKUP_ORDNER) : join(tmpdir(), "josan-be-backup");
export const STAND_DATEI = join(SICHERUNG_ORDNER, "SEQUENZ-STAND.json");
/** Le mois clos que la campagne a ferme le 04.10, et que la sequence rouvre
 *  puis rend clos par la restauration du mois. */
export const SEPT_MONAT = "2026-09";
export const SEPT_GESCHLOSSEN_AM = process.env.JOSAN_BE_SEPT_GESCHLOSSEN_AM || "2026-10-04";
/** Au-dela de cet age, une photo A ne couvre plus une destruction : le monde
 *  a pu bouger depuis, et la restauration rendrait un soir perime. */
export const SICHERUNG_MAX_STUNDEN = Number(process.env.JOSAN_BE_SICHERUNG_MAX_STUNDEN || 12);

export function standLesen() {
  try {
    if (!existsSync(STAND_DATEI)) return null;
    const s = JSON.parse(readFileSync(STAND_DATEI, "utf8"));
    return s && typeof s === "object" ? s : null;
  } catch { return null; }
}

/** Fusion au premier niveau, ecriture atomique (fichier temporaire, puis
 *  renommage) : un lauf coupe ne laisse jamais un etat a moitie ecrit. */
export function standSchreiben(patch) {
  mkdirSync(SICHERUNG_ORDNER, { recursive: true });
  const alt = standLesen() || {};
  const neu = { ...alt, ...patch, aktualisiert_am: new Date().toISOString() };
  const tmp = STAND_DATEI + ".tmp";
  writeFileSync(tmp, JSON.stringify(neu, null, 1), "utf8");
  renameSync(tmp, STAND_DATEI);
  return neu;
}

/** Ajoute une ligne au journal des etapes du fichier d etat. */
export function standSchritt(eintrag) {
  const alt = standLesen() || {};
  const schritte = Array.isArray(alt.schritte) ? alt.schritte : [];
  return standSchreiben({ schritte: [...schritte, { ...eintrag, am: new Date().toISOString() }] });
}

export const sha256Datei = (pfad) => createHash("sha256").update(readFileSync(pfad)).digest("hex");

// ------------------------------------------------------------
//  ③ LE CONTROLE HORS LIGNE DE LA PHOTO A
// ------------------------------------------------------------
/** Le poids reel d une valeur : le nombre de feuilles (copie de
 *  `inhaltsGewicht`, src/lib/backup.js). Le journal ne pese pas. */
function feuilles(v, tiefe = 0) {
  if (v == null) return 0;
  if (tiefe > 12) return 1;
  if (Array.isArray(v)) { let n = 0; for (const x of v) n += feuilles(x, tiefe + 1); return n; }
  if (typeof v === "object") { let n = 0; for (const x of Object.values(v)) n += feuilles(x, tiefe + 1); return n; }
  return 1;
}
const alsId = (x) => (x && typeof x === "object" ? String(x.id || "") : String(x == null ? "" : x));
const hatDaten = (v) => !!(v && typeof v === "object" && typeof v.data === "string" && v.data.length > 0);

/** Ce que la recherche du Verlauf compare (lib/konsequenzen.js#verlaufSuchen) :
 *  on compte hors ligne avec la MEME botte de foin que l ecran. */
const heu = (e) => [e.aktion, e.akteur, e.rolle, e.text, e.grund, e.konsequenzen, e.vorher, e.nachher,
  typeof e.ref === "string" ? e.ref : (e.ref ? JSON.stringify(e.ref) : ""),
  e.details ? JSON.stringify(e.details) : ""]
  .map((x) => String(x == null ? "" : x).replace(/\s+/g, " ").trim().toLowerCase()).join(" ");
/** 25.09.2026 — `bereich` : LE MEME FILTRE QUE L ECRAN, OU AUCUN.
 *
 *  Ce compte hors ligne est le PENDANT du compte d ecran (`codeZaehlen`) :
 *  l un dit ce que la photo portait, l autre ce que la maison porte apres le
 *  geste, et une recette les soustrait. Or il cherche par le MEME moyen —
 *  du texte, `heu(e)` — et il compte donc lui aussi la trace de cloche qui
 *  NOMME le code dans ses `details`.
 *
 *  LA REGLE EST DONC UNE REGLE DE PAIRE, et elle vaut plus que chacun des
 *  deux : les deux cotes d une soustraction se prennent de la MEME facon. Un
 *  cote filtre face a un cote qui ne l est pas rend un ecart qui n existe pas,
 *  et c est pire que le double compte d origine — celui-la, au moins, se
 *  compensait. `backup_wiederhergestellt` et son annulation sont filtres sur
 *  « system » des deux cotes depuis ce jour ; `lohn_monat_wieder_geoeffnet`
 *  ne l est d AUCUN des deux (master-4.mjs:842, 949) et le reste. */
export function logZaehlen(keys, code, { bereich = null } = {}) {
  const alle = [
    ...(Array.isArray(keys && keys["state:eventlog"]) ? keys["state:eventlog"] : []),
    ...(Array.isArray(keys && keys["state:eventlog_archiv"]) ? keys["state:eventlog_archiv"] : []),
  ];
  const q = String(code).toLowerCase();
  const imBereich = (e) => !bereich || String((e && e.domaene) || "") === bereich;
  return alle.filter((e) => e && imBereich(e) && heu(e).includes(q)).length;
}

/** Les chiffres de la photo de cloture d un mois, tels que le panneau
 *  MonatsAbschluss les rend (`ab.schnappschuss.lohn.*`). */
function monatsFoto(ma, monat) {
  const s = ma && ma[monat];
  if (!s) return { monat, da: false };
  const l = (s.schnappschuss && s.schnappschuss.lohn) || {};
  return {
    monat, da: true, status: s.status || null,
    geschlossenAm: s.geschlossenAm || null,
    am_erwartet: SEPT_GESCHLOSSEN_AM,
    am_passt: String(s.geschlossenAm || "").slice(0, 10) === SEPT_GESCHLOSSEN_AM,
    hatSchnappschuss: !!s.schnappschuss,
    lohn: { mitarbeiter: l.mitarbeiter ?? null, netMin: l.netMin ?? null, brutto: l.brutto ?? null, auszahlung: l.auszahlung ?? null },
    schnappschuss_sha: s.schnappschuss ? createHash("sha256").update(JSON.stringify(s.schnappschuss)).digest("hex").slice(0, 16) : null,
  };
}

/** LES CHIFFRES QUE LE PANNEAU D UN MOIS CLOS DOIT RENDRE, recalcules depuis
 *  la photo A avec les formateurs MEMES de l ecran : `std` de
 *  MonatsAbschluss.jsx, `euro` et `euroOderStrich` de lib/format.js. Ordre
 *  du DOM (`.lohn-summen .kf-lt-b b`) : Mitarbeiter, Netto-Stunden, Brutto,
 *  puis Auszahlung s il a ete fige. Aucun libelle : les chiffres ne se
 *  traduisent pas. */
const stdWie = (min) => `${Math.floor((min || 0) / 60)}:${String(Math.abs(min || 0) % 60).padStart(2, "0")}`;
const euroWie = (n) => `${Number(n || 0).toFixed(2).replace(".", ",")} €`;
export function summenErwartet(sept) {
  const l = (sept && sept.lohn) || {};
  const werte = [String(l.mitarbeiter == null ? "" : l.mitarbeiter), stdWie(l.netMin),
    (l.brutto == null || l.brutto === "") ? "—" : euroWie(l.brutto)];
  if (l.auszahlung != null) werte.push(euroWie(l.auszahlung));
  return werte;
}
export const summenGleich = (werte, erwartet) =>
  Array.isArray(werte) && Array.isArray(erwartet) && erwartet.length > 0
  && erwartet.every((w, i) => String(werte[i] || "").replace(/\s+/g, " ").trim() === w.replace(/\s+/g, " ").trim());

/** Lit le fichier telecharge et rend ce qu il PORTE. `ok` dit si la photo
 *  est une photo exploitable de la maison ; `bereit` dit si elle couvre la
 *  sequence de fin (septembre clos avec sa photo). Les deux sont distincts :
 *  une bonne photo d un monde ou septembre est ouvert prouve la fonction,
 *  mais ne couvre pas l etape qui rouvre septembre. */
export function photoPruefen(datei) {
  const fehler = [], warnungen = [];
  let roh;
  try { roh = readFileSync(datei); } catch (e) { return { ok: false, fehler: [`fichier illisible : ${String((e && e.message) || e).slice(0, 140)}`] }; }
  const sha = createHash("sha256").update(roh).digest("hex");
  let bk;
  try { bk = JSON.parse(roh.toString("utf8")); } catch (e) {
    return { ok: false, sha, groesse: roh.length, fehler: [`le fichier n est pas du JSON : ${String((e && e.message) || e).slice(0, 120)}`] };
  }
  if (!bk || typeof bk !== "object") return { ok: false, sha, groesse: roh.length, fehler: ["le JSON n est pas un objet"] };
  if (bk.app !== "josan-cockpit") fehler.push(`app = « ${bk.app} », attendu josan-cockpit`);
  if (bk.typ !== "backup") fehler.push(`typ = « ${bk.typ} », attendu backup`);
  if (Number(bk.version) !== 2) fehler.push(`version = ${bk.version}, attendu 2 (BACKUP_VERSION)`);
  if (bk.welt !== "real") fehler.push(`welt = « ${bk.welt} », attendu real : une photo de la demo ne rentre jamais dans le reel (backupPruefen, Q43)`);
  const keys = bk.keys;
  if (!keys || typeof keys !== "object" || Array.isArray(keys)) {
    fehler.push("keys absent ou de la mauvaise forme");
    return { ok: false, sha, groesse: roh.length, fehler, warnungen };
  }
  const gewicht = feuilles(Object.fromEntries(Object.entries(keys).filter(([k]) => k !== "state:eventlog")), 1);
  if (!(gewicht > 0)) fehler.push("photo du VIDE (poids 0 hors journal) : backupPruefen la refuserait a la porte manuelle");
  const nichtLeer = Object.values(keys).filter((v) => v != null).length;
  if (Number(bk.schluessel) !== nichtLeer) fehler.push(`la photo annonce ${bk.schluessel} cles non vides et en porte ${nichtLeer}`);
  const index = Array.isArray(keys["plan:index"]) ? keys["plan:index"] : [];
  if (Number(bk.wochen) !== index.length) fehler.push(`la photo annonce ${bk.wochen} semaines et son plan:index en porte ${index.length}`);
  const semaineManque = index.filter((t) => keys["plan:week:" + t] == null);
  if (semaineManque.length) fehler.push(`plan:index nomme ${semaineManque.length} semaine(s) absente(s) de la photo : ${semaineManque.slice(0, 6).join(", ")}`);

  // Les binaires : ce que sammleBackup emporte, c est `file:<id>` pour chaque
  // id de `state:fileindex` dont le binaire existait. Un `file:*` hors index
  // ou sans donnees n est donc pas une photo de la maison.
  const ids = (Array.isArray(keys["state:fileindex"]) ? keys["state:fileindex"] : []).map(alsId).filter(Boolean);
  const idSet = new Set(ids);
  const blobKeys = Object.keys(keys).filter((k) => k.startsWith("file:"));
  const blobOhneIndex = blobKeys.filter((k) => !idSet.has(k.slice(5)));
  const blobOhneDaten = blobKeys.filter((k) => !hatDaten(keys[k]));
  const indexOhneBlob = [...idSet].filter((id) => !(("file:" + id) in keys));
  if (blobOhneIndex.length) fehler.push(`${blobOhneIndex.length} binaire(s) file:* que l index ne nomme pas`);
  if (blobOhneDaten.length) fehler.push(`${blobOhneDaten.length} binaire(s) file:* sans donnees`);
  if (indexOhneBlob.length) warnungen.push(`${indexOhneBlob.length} ligne(s) de state:fileindex sans binaire dans la photo : lignes mortes du monde (Datei-Integritaet), pas un defaut de la photo`);

  // Ce que master-speicher-freigeben liberera, et ce que la photo rendra.
  const lnWochen = {};
  for (const [k, rec] of Object.entries(keys["state:ln"] || {})) {
    if (!rec || !rec.fileId || rec.freigegeben) continue;
    const tag = String(k).split("|")[0];
    const w = (lnWochen[tag] = lnWochen[tag] || { dateien: 0, mitBlob: 0, ohneBlob: [] });
    w.dateien++;
    if (hatDaten(keys["file:" + rec.fileId])) w.mitBlob++; else w.ohneBlob.push(String(rec.fileId));
  }
  const listeMit = (arr) => {
    const l = (Array.isArray(arr) ? arr : []).filter((a) => a && a.fileId && !a.freigegeben);
    const mit = l.filter((a) => hatDaten(keys["file:" + a.fileId]));
    return { dateien: l.length, mitBlob: mit.length };
  };
  const au = listeMit(keys["state:antraege"]);
  const lohn = listeMit(keys["state:lohn"]);

  const sept = monatsFoto(keys["state:monatsabschluss"], SEPT_MONAT);
  const zaehler = {
    // Filtres sur « system », comme `sicherungsZaehler` l est a l ecran : les
    // deux cotes de la soustraction se prennent de la meme facon.
    backup_wiederhergestellt: logZaehlen(keys, "backup_wiederhergestellt", { bereich: "system" }),
    backup_wiederherstellung_rueckgaengig: logZaehlen(keys, "backup_wiederherstellung_rueckgaengig", { bereich: "system" }),
    lohn_monat_wieder_geoeffnet: logZaehlen(keys, "lohn_monat_wieder_geoeffnet"),
  };

  const bereitGruende = [];
  if (!(sept.da && sept.status === "geschlossen")) bereitGruende.push(`${SEPT_MONAT} n est pas clos dans la photo (statut « ${sept.status || "absent"} »)`);
  if (sept.da && !sept.hatSchnappschuss) bereitGruende.push(`${SEPT_MONAT} est clos sans photo de cloture (schnappschuss absent)`);
  if (sept.da && sept.status === "geschlossen" && !sept.am_passt) {
    warnungen.push(`${SEPT_MONAT} a ete clos le ${String(sept.geschlossenAm || "?").slice(0, 10)} et non le ${SEPT_GESCHLOSSEN_AM} : la photo de cloture de la campagne a deja ete remplacee avant la sequence`);
  }
  const ok = !fehler.length;
  return {
    ok, fehler, warnungen, sha, groesse: roh.length,
    erstelltAm: bk.erstelltAm || null, welt: bk.welt || null, version: bk.version,
    schluessel: bk.schluessel, wochen: bk.wochen, gewicht,
    dateien: { index: idSet.size, blobs: blobKeys.length, indexOhneBlob: indexOhneBlob.length },
    lnWochen, au, lohn, sept, zaehler,
    bereit: ok && !bereitGruende.length,
    bereit_grund: bereitGruende.length ? bereitGruende.join(" ; ") : null,
  };
}

/** LA PHOTO A, RETROUVEE ET REVERIFIEE. `JOSAN_BE_BACKUP_DATEI` peut la nommer
 *  (elle doit alors etre CELLE du fichier d etat) ; sinon le fichier d etat la
 *  donne. L empreinte est TOUJOURS recalculee sur le disque.
 *  `fuerZerstoerung` ajoute ce qu une destruction exige et qu une
 *  restauration n exige pas : une photo qui couvre la sequence (`bereit`) et
 *  assez recente. Une restauration, elle, ne se refuse jamais pour ces
 *  raisons-la : c est la reparation. */
export function photoAusStand({ fuerZerstoerung = false } = {}) {
  const stand = standLesen();
  if (!stand || !stand.datei || !stand.sha256) {
    return { ok: false, grund: `aucun fichier d etat de sequence exploitable (${STAND_DATEI}) : la photo A n a pas ete prise par master-backup-herunterladen, ou dans un autre dossier (JOSAN_BE_BACKUP_ORDNER)` };
  }
  const env = String(process.env.JOSAN_BE_BACKUP_DATEI || "").trim();
  if (env && resolve(env) !== resolve(stand.datei)) {
    return { ok: false, stand: { datei: stand.datei },
      grund: `JOSAN_BE_BACKUP_DATEI nomme « ${env} » alors que la photo A de la sequence est « ${stand.datei} » : la recette ne choisit pas entre deux photos` };
  }
  const datei = resolve(stand.datei);
  if (!existsSync(datei)) return { ok: false, grund: `la photo A « ${datei} » n est plus sur le disque` };
  let sha = null;
  try { sha = sha256Datei(datei); } catch (e) { return { ok: false, grund: `la photo A ne se relit pas : ${String((e && e.message) || e).slice(0, 120)}` }; }
  if (sha !== stand.sha256) {
    return { ok: false, grund: `empreinte de la photo A changee : ${sha.slice(0, 16)}… sur le disque, ${String(stand.sha256).slice(0, 16)}… a la prise. Le fichier n est plus celui qui a ete controle` };
  }
  if (stand.host !== STAGING_HOST) return { ok: false, grund: `la photo A a ete prise sur « ${stand.host} », pas sur le staging` };
  if (fuerZerstoerung) {
    if (!stand.bereit) return { ok: false, stand: { bereit_grund: stand.bereit_grund }, grund: `la photo A ne couvre pas la sequence : ${stand.bereit_grund || "motif non ecrit"}` };
    const alterH = (Date.now() - Date.parse(stand.genommen_am || 0)) / 3600000;
    if (!(alterH >= 0 && alterH <= SICHERUNG_MAX_STUNDEN)) {
      return { ok: false, grund: `la photo A a ${Number.isFinite(alterH) ? alterH.toFixed(1) : "?"} h (plafond ${SICHERUNG_MAX_STUNDEN} h, JOSAN_BE_SICHERUNG_MAX_STUNDEN) : elle ne couvre plus une destruction, le monde a pu bouger depuis. Reprendre la photo d abord` };
    }
  }
  return { ok: true, datei, sha, stand };
}

// ------------------------------------------------------------
//  ④ LE COMPTE D UN CODE AU VERLAUF, archive depliee
// ------------------------------------------------------------
/** `oeffnen` amene l ecran Verlauf (chaque lot a sa navigation) et rend
 *  { ok, grund }. Rend { ok, exakt, zahl, plafond, mitArchiv, zeilen, grund }.
 *  `exakt` : le nombre est un TOTAL (archive depliee ou vide, pas de « + »).
 *
 *  25.09.2026 — `bereich` : LE DOMAINE, PARCE QUE CE COMPTE N EST PAS UN
 *  COMPTE D ACTES.
 *
 *  MESURE (sequence de fin du 25.09, trois passages de
 *  `master-backup-restaurer`) : une seule restauration faisait compter DEUX
 *  lignes `backup_wiederhergestellt`, et le compte restait a 2 aux passages
 *  suivants — un point fixe, donc deux lignes par geste, pas une derive.
 *
 *  LA CAUSE : la recherche du Verlauf ratisse les `details`
 *  (`lib/konsequenzen.js:192-194`, `JSON.stringify(e.details)`). Un geste
 *  ecrit son evenement (`domaene: "system"`, `aktion:
 *  "backup_wiederhergestellt"`, `lib/backup.js:1417`) ET la trace de sa
 *  cloche (`domaene: "notifications"`, `aktion: "notification_gesendet"`,
 *  dont les `details` NOMMENT le type, `notifications/repository.js:860-865`).
 *  Les deux portent la meme chaine ; la recherche les prend toutes les deux.
 *  L app a raison : c est l attente « une entree par geste » qui a vieilli, le
 *  jour ou le banc SPUR a donne un proces verbal aux cloches.
 *
 *  LE FILTRE PLUTOT QUE L ARITHMETIQUE : compter 2 au lieu de 1 graverait
 *  l accident dans la recette — une cloche de plus, ou de moins, et le compte
 *  redevient faux sans que personne ne sache pourquoi. Le domaine, lui, dit ce
 *  qu on veut lire. L ecran l offre, et il en ecrit le contrat a l intention des
 *  recettes (`VerlaufView.jsx:430-437` : « le premier <select> est toujours
 *  celui des domaines »). Il se VERIFIE a chaque lecture : un filtre qui ne
 *  prend pas ne rend pas un compte trop grand, il rend `ok: false`. */
export async function codeZaehlen(page, code, oeffnen, { bereich = null } = {}) {
  const nav = await oeffnen();
  if (!nav || !nav.ok) return { ok: false, exakt: false, code, grund: `ecran Verlauf hors d atteinte : ${(nav && nav.grund) || "?"}` };
  for (let i = 0; i < 90; i++) {
    const da = await page.evaluate(() => !!document.querySelector("input.vlf-such")).catch(() => false);
    if (da) break;
    await warten(500);
  }
  // Audit lot 1 : `.vlf-filter button` rendait le BOUTON de la liste des
  // domaines (une JosanWahl, plus haut dans le DOM) : le geste ouvrait la
  // feuille au lieu de deplier l archive, et `an` restait faux. Le bouton
  // d archive est l ENFANT DIRECT du filtre (VerlaufView.jsx l.482).
  const knopf = () => page.evaluate(() => {
    const b = document.querySelector(".vlf-filter > button");
    return b ? { da: true, an: b.classList.contains("on") } : { da: false, an: false };
  }).catch(() => ({ da: false, an: false }));
  let k = await knopf();
  if (k.da && !k.an) {
    await page.evaluate(() => {
      const b = document.querySelector(".vlf-filter > button");
      if (b && !b.disabled) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
    }).catch(() => null);
    for (let i = 0; i < 40; i++) { await warten(500); k = await knopf(); if (k.an) break; }
  }
  // Le domaine d abord : le filtre restreint la liste que le compteur resume.
  const hauswahl = await page.evaluate((a) => !!document.querySelector(`.jw-knopf[data-anker="${a}"]`), VERLAUF_BEREICH).catch(() => false);
  const ic = bereich ? (VERLAUF_DOMAENE_IC[bereich] || "•") : null;
  if (bereich && hauswahl) {
    // Audit lot 1 : la ligne du domaine se reconnait a son pictogramme ; un
    // domaine absent de la feuille est un ZERO, comme avant (voir plus bas).
    const alle = await wahlOptionenLesen(page, VERLAUF_BEREICH);
    if (!alle.ok) return { ok: false, exakt: false, code, bereich, grund: `le domaine « ${bereich} » ne se pose pas au Verlauf : ${alle.grund}` };
    const rang = alle.optionen.findIndex((x) => x.text.startsWith(ic + " "));
    if (rang < 0) {
      const exakt = !k.da || k.an;
      return { ok: true, exakt, code, bereich, zahl: 0, roh: "0", plafond: false,
        mitArchiv: k.an, archivKnopf: k.da, zeilen: [], angeboten: alle.optionen.map((x) => x.text),
        grund: exakt ? null : "le compte « 0 » n est pas un total : l archive est repliee" };
    }
    const r = await waehlen(page, null, VERLAUF_BEREICH, rang, { marke: "verlauf-bereich" });
    if (!r.ok) return { ok: false, exakt: false, code, bereich, grund: `le domaine « ${bereich} » ne se pose pas au Verlauf : ${r.grund}` };
  } else if (bereich) {
    const mis = await page.evaluate((b) => {
      const sel = document.querySelector(".vlf-filter select");
      if (!sel) return { ok: false, grund: "aucun <select> ni liste de la maison dans .vlf-filter" };
      const valeurs = [...sel.options].map((o) => o.value);
      // LE DOMAINE ABSENT DE LA LISTE N EST PAS UNE PANNE : c est un ZERO.
      // L ecran batit cette liste sur `quelle` (VerlaufView.jsx:339-341), qui
      // est la source ENTIERE — vive plus archive quand elle est depliee, sans
      // filtre de periode ni de recherche (`:288-289`). Un domaine qui n y
      // figure pas ne porte donc AUCUNE entree, et le compte d un code dans ce
      // domaine vaut zero. Refuser ici rendrait BLOCKED une lecture dont la
      // reponse est connue, et une ancre verte peut tenir a ce zero.
      if (!valeurs.includes(b)) return { ok: true, leer: true, angeboten: valeurs.filter(Boolean) };
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, b);
      sel.dispatchEvent(new Event("input", { bubbles: true }));
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, leer: false };
    }, bereich).catch((e) => ({ ok: false, grund: String((e && e.message) || e).slice(0, 120) }));
    if (!mis.ok) return { ok: false, exakt: false, code, bereich, grund: `le domaine « ${bereich} » ne se pose pas au Verlauf : ${mis.grund}` };
    if (mis.leer) {
      // `exakt` dit la meme chose que partout ailleurs : le nombre est un
      // TOTAL. Il l est si l archive est depliee, ou s il n y a pas d archive.
      const exakt = !k.da || k.an;
      return { ok: true, exakt, code, bereich, zahl: 0, roh: "0", plafond: false,
        mitArchiv: k.an, archivKnopf: k.da, zeilen: [], angeboten: mis.angeboten,
        grund: exakt ? null : "le compte « 0 » n est pas un total : l archive est repliee" };
    }
  }
  const pose = await page.evaluate((q) => {
    const el = document.querySelector("input.vlf-such");
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    el.focus(); setter.call(el, q);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, code).catch(() => false);
  if (!pose) return { ok: false, exakt: false, code, grund: "le champ de recherche du Verlauf (input.vlf-such) est introuvable" };
  const lire = () => page.evaluate(({ q, b, ic, anker }) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const feld = document.querySelector("input.vlf-such");
    const z = nu((document.querySelector(".vlf-zahl") || {}).innerText);
    const m = /-?\d+/.exec(z);
    // Audit lot 1 : le bouton d archive est le premier `button` DIRECT du
    // filtre ; celui de la liste de la maison vit dans `div.jw`.
    const arch = document.querySelector(".vlf-filter > button");
    const sel = document.querySelector(".vlf-filter select");
    const jw = document.querySelector(`.jw-knopf[data-anker="${anker}"] .jw-wert`);
    const jwText = jw ? nu(jw.innerText) : null;
    return {
      // Le domaine se relit A CHAQUE TOUR : un rendu qui le remet a « alle
      // Bereiche » rendrait un compte trop grand, et un compte trop grand est
      // exactement le defaut que ce filtre repare.
      bereichOk: !b || (sel ? String(sel.value || "") === b : !!(jwText && jwText.startsWith(ic + " "))),
      bereichLu: sel ? String(sel.value || "") : jwText,
      roh: z, passt: !!feld && String(feld.value || "") === q, zahl: m ? Number(m[0]) : null,
      plafond: /\d\s*\+/.test(z), archivKnopf: !!arch, mitArchiv: !!(arch && arch.classList.contains("on")),
      zeilen: [...document.querySelectorAll(".vlf-e")].slice(0, 6).map((e) => ({
        aktion: nu((e.querySelector(".vlf-akt") || {}).innerText), zeit: nu((e.querySelector(".vlf-zeit") || {}).innerText),
        ganz: nu(e.innerText).slice(0, 220) })),
    };
  }, { q: code, b: bereich, ic, anker: VERLAUF_BEREICH }).catch(() => null);
  let vorige = null, letzte = null;
  const t0 = Date.now();
  while (Date.now() - t0 < 30000) {
    const x = await lire();
    letzte = x;
    const gut = !!(x && x.passt && x.bereichOk && x.zahl !== null);
    if (gut && vorige && vorige.zahl === x.zahl && vorige.roh === x.roh) {
      const exakt = !x.plafond && (x.mitArchiv || !x.archivKnopf);
      return { ok: true, exakt, code, bereich, zahl: x.zahl, roh: x.roh, plafond: x.plafond, mitArchiv: x.mitArchiv, archivKnopf: x.archivKnopf, zeilen: x.zeilen,
        grund: exakt ? null : `le compte « ${x.roh} » n est pas un total (plancher « + » ou archive repliee)` };
    }
    vorige = gut ? x : null;
    await warten(700);
  }
  return { ok: false, exakt: false, code, bereich, letzte,
    grund: `le compteur du Verlauf ne se stabilise pas pour « ${code} »${bereich ? ` (domaine « ${bereich} », lu « ${(letzte && letzte.bereichLu) || "?"} »)` : ""} en 30 s` };
}

// ------------------------------------------------------------
//  L HEURE DE LA PAGE, A LA MINUTE, ET CELLE D UNE LIGNE DE LA CARTE
// ------------------------------------------------------------
/** L heure de BERLIN de la page (horloge de test comprise), a la minute, en
 *  entier comparable AAAAMMJJhhmm. La carte de la Datensicherung ecrit
 *  `tsLabel(iso)` (lib/format.js) : « hh:mm » le jour meme, « JJ.MM.AAAA
 *  hh:mm » sinon — a la minute, dans le fuseau de Berlin. */
export async function seitenMinute(page) {
  const x = await page.evaluate(() => {
    const p = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit",
      year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    const g = (t) => (p.find((y) => y.type === t) || {}).value;
    return { tag: `${g("day")}.${g("month")}.${g("year")}`, hh: g("hour"), mm: g("minute"), iso: new Date().toISOString() };
  });
  return { ...x, schluessel: Number(x.tag.slice(6, 10) + x.tag.slice(3, 5) + x.tag.slice(0, 2) + x.hh + x.mm) };
}

/** L instant qu une ligne de la carte (↩, ↶) annonce, en AAAAMMJJhhmm, ou
 *  null. `heuteTag` (JJ.MM.AAAA) complete une heure seule. L heure peut etre
 *  rendue en 12 h (« 10:05 AM ») selon la langue du poste. */
export function zeileMinute(zeile, heuteTag) {
  const t = String(zeile || "");
  let m = t.match(/(\d{2})\.(\d{2})\.(\d{4})\D{1,3}(\d{1,2}):(\d{2})\s*([AaPp]\.?\s?[Mm]\.?)?/);
  let tag, hh, mm, ampm;
  if (m) { tag = `${m[1]}.${m[2]}.${m[3]}`; hh = +m[4]; mm = +m[5]; ampm = m[6]; }
  else {
    m = t.match(/(?:^|\D)(\d{1,2}):(\d{2})\s*([AaPp]\.?\s?[Mm]\.?)?/);
    if (!m || !heuteTag) return null;
    tag = heuteTag; hh = +m[1]; mm = +m[2]; ampm = m[3];
  }
  if (ampm) { const pm = /p/i.test(ampm); if (pm && hh < 12) hh += 12; if (!pm && hh === 12) hh = 0; }
  return Number(tag.slice(6, 10) + tag.slice(3, 5) + tag.slice(0, 2) + String(hh).padStart(2, "0") + String(mm).padStart(2, "0"));
}

// ------------------------------------------------------------
//  ⑤ L ATTENTE D UNE RESTAURATION, PAR LE FAIT
// ------------------------------------------------------------
/** A poser JUSTE AVANT de confirmer la boite : la marque disparait avec le
 *  document quand la porte recharge la page. */
export const sicherungsMarkeSetzen = (page) => page.evaluate(() => { window.__beSicherungsMarke = Date.now(); return true; }).catch(() => false);

/** Attend la FIN d une restauration (fichier, retour, mois). Fini quand :
 *  la page s est rechargee (la marque a disparu), ou le libelle « ♻ » a perdu
 *  sa classe `disabled` apres l avoir portee. Une restauration ecrit toutes
 *  les cles de la photo, binaires compris, une par une : on attend jusqu a
 *  une heure. NE PAS fermer le navigateur pendant ce temps — une page tuee
 *  au milieu laisse une maison a moitie restauree SANS bandeau (le bandeau
 *  ne nait que d une erreur d ecriture, pas d un onglet ferme). */
export async function sicherungsArbeitAbwarten(page, { sekunden = 3600, pas = 2000 } = {}) {
  const t0 = Date.now();
  let sahBusy = false, letzte = null;
  for (;;) {
    let z = null;
    try {
      z = await page.evaluate(() => ({
        marke: !!window.__beSicherungsMarke,
        busy: !!document.querySelector("label.dg-datei-btn.disabled"),
      }));
    } catch { z = null; }   // la page navigue : on relit au tour suivant
    const s = Math.round((Date.now() - t0) / 1000);
    if (z) {
      letzte = z;
      if (!z.marke) return { ok: true, sahBusy, sekunden: s, wie: "la page s est rechargee d elle-meme (1,2 s apres le toast de la porte)" };
      if (z.busy) sahBusy = true;
      if (sahBusy && !z.busy) return { ok: true, sahBusy, sekunden: s, wie: "le libelle ♻ a perdu sa classe disabled" };
      if (!sahBusy && s > 30) return { ok: true, sahBusy, sekunden: s, wie: "aucun travail observe en 30 s : la relecture tranche" };
    }
    if (Date.now() - t0 > sekunden * 1000) {
      return { ok: false, sahBusy, sekunden: s, letzte,
        grund: `la restauration travaille encore apres ${sekunden} s (libelle ♻ toujours disabled) : NE PAS fermer ce navigateur, attendre la fin a l ecran puis relire la carte et le bandeau de coupure` };
    }
    await warten(pas);
  }
}

/** La taille d un fichier, ou -1. */
export const dateiGroesse = (p) => { try { return statSync(p).size; } catch { return -1; } };
