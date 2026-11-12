// ============================================================
//  VT2609 · BLOC BE · L EXCEPTION AU §1.3 : « Profil › Passwort ändern »
//  JOUE POUR DE VRAI, SUR LE STAGING SEULEMENT (24.09.2026).
//
//  LA DECISION. REZEPTE §1.3 : « aucun mot de passe n est jamais tape, lu
//  ni ecrit par une recette ». L ancre mitarbeiter-passwort restait donc
//  BLOCKED. Le 24.09.2026, le propriétaire a accorde l exception proposee (« corrige
//  et fait selon ton vorschlag ») : sur le staging seulement, derriere
//  JOSAN_BE_PASSWORT_AUSNAHME=1, un compte Mitarbeiter de la campagne change
//  son mot de passe par l ecran, le prouve, et reprend l ancien par le meme
//  ecran. REZEPTE §1.3 porte la decision et ses garde-fous.
//
//  POURQUOI CE MODULE, ET PAS LA RECETTE. La recette (be/mitarbeiter-4.mjs)
//  ne voit jamais un secret : elle ouvre la porte, va a l onglet Profil et
//  appelle `passwortWechselProbe`. Tout ce qui touche un secret vit ICI, a
//  cote de vt2609-anmeldung.mjs, sous les memes gardes :
//    · le secret ne quitte jamais ce module vers une sortie, un fichier du
//      depot, un registre, un rapport, une capture ou une ligne de commande ;
//    · il entre dans la page par le CLAVIER (ElementHandle.type), jamais en
//      argument d un page.evaluate ; aucun page.evaluate ne rend la valeur
//      d un champ : des longueurs et des booleens, rien d autre ;
//    · il entre dans le coffre DPAPI par l ENTREE STANDARD de PowerShell,
//      jamais par un argument ni par une variable d environnement.
//
//  L ORDRE, et il ne se discute pas :
//    ① la porte : variable, aucun journal de debogage (NODE_DEBUG, DEBUG),
//       hote du staging en https, compte de campagne, session de la page =
//       compte de la carte, aucune entree temporaire restante, et une
//       connexion neuve avec l ANCIEN secret qui reussit (l ancien est le
//       vrai, et l instrument de preuve tient) ;
//    ② le NOUVEAU secret est ecrit au coffre (entree temporaire nommee
//       « passwort-probe-<kurz> ») et RELU avant d etre pose a l ecran : si
//       la remise echoue, le compte reste recuperable ;
//    ③ « Passwort ändern » pose le nouveau (savePassword → updateUser) ;
//    ④ une connexion dans un contexte de navigateur NEUF le prouve ;
//    ⑤ le meme ecran, dans la meme session, remet l ANCIEN ;
//    ⑥ une connexion neuve prouve l ancien, la fenetre AU REPOS (bouton
//       « Passwort speichern » rendu : aucune requete de changement en vol) ;
//    ⑦ l entree temporaire est effacee, et seulement alors.
//  Cette derniere regle vaut pour TOUTES les issues, refus compris : l entree
//  ne s efface jamais sans une connexion neuve qui prouve l ancien secret,
//  prise quand plus rien ne peut poser un autre secret derriere elle.
//
//  CE QUI NE SE FAIT JAMAIS : « Abmelden » dans un contexte neuf. Un
//  `supabase.auth.signOut()` sans portee est GLOBAL : il fermerait aussi la
//  session du profil Chrome de la campagne. Le contexte se ferme, c est tout.
//  Et la session de la fenetre survit au changement : GoTrue, sur un
//  changement de mot de passe, ferme toutes les AUTRES sessions du compte
//  (LogoutAllExceptMe), jamais celle qui a change.
//
//  LE REFUS DE SUPABASE. Avec « Secure password change » (lu au staging le
//  24.09.2026 : security_update_password_require_reauthentication = false),
//  une session de plus de 24 h recoit reauthentication_needed. La recette
//  rend alors BLOCKED avec ce motif, et rien n a change : le serveur a
//  refuse avant d ecrire. Rien ne se remet ni ne se retape ; l ancien secret
//  est seulement prouve par une connexion neuve (ce qui ne change rien au
//  compte), puis l entree temporaire est effacee.
//
//  LE RETOUR RATE. La recette rend FAIL et nomme l entree du coffre ; le
//  pupitre retablit par
//    node scripts/v10/oeil/vt2609-passwort-ausnahme.mjs --zurueck <kurz>
//  (en fin de fichier). Tant que l entree existe, la recette refuse de
//  rejouer : elle ne sait pas quel secret le compte porte.
// ============================================================
import { join, basename } from "node:path";
import { existsSync, unlinkSync, readdirSync, statSync, mkdtempSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { pathToFileURL } from "node:url";
import process from "node:process";
import { schirmLesen, schirmDeutung, schirmUrteil, chromePfad } from "../gemeinsam.mjs";
import { geheimnisLesen } from "./vt2609-profile.mjs";
import { kampagneKarteLesen, kampagneCoffreVorhanden } from "./vt2609-anmeldung.mjs";
// L ECLUSE DU NAVIGATEUR (29.08, decision de le propriétaire ; banc v10.ecluse-navigateur) :
// --zurueck ouvre son propre Chrome, il prend donc le jeton CHROME comme tout
// lanceur, sous un nom unique par processus, et le rend dans son finally.
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";
const MOI_CHROME = `passwort-ausnahme-${process.pid}`;
// La garde d hote existe UNE fois, chez le master (be/_master-gemeinsam.mjs) :
// on lit son hote, on ne le recopie pas.
import { STAGING_HOST } from "../schirm/proben/be/_master-gemeinsam.mjs";

export const AUSNAHME_VAR = "JOSAN_BE_PASSWORT_AUSNAHME";
/** Les seuls comptes dont la recette change le mot de passe : les quinze
 *  Mitarbeiter de la campagne (rollen-konten.mjs, VT2609_KONTEN). Jamais un
 *  compte de role, jamais un compte reel. */
export const KONTO_MUSTER = /^p-vt2609-m\d{2}@josan-test\.invalid$/;
export const JOSAN_V10 = join(homedir(), "JosanV10");
export const TEMP_PRAEFIX = "passwort-probe-";
export const STAGING_URL = `https://${STAGING_HOST}`;
const SKRIPT = "scripts/v10/oeil/vt2609-passwort-ausnahme.mjs";

const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const kurzText = (e, n = 160) => String((e && e.message) || e).replace(/\s+/g, " ").slice(0, n);

// ------------------------------------------------------------
//  ①  LA PORTE, fonctions PURES : elles tranchent sur ce qu on leur donne.
// ------------------------------------------------------------

/** LES JOURNAUX DE DEBOGAGE qui imprimeraient un secret sur stderr. Rend
 *  { offen, code, grund } ; `offen` = aucun journal arme.
 *
 *  puppeteer-core 25 journalise par util.debuglog (node-env-setup.js) : c est
 *  NODE_DEBUG (« puppeteer* », « * », « PUPPETEER:protocol* »…) qui ouvre
 *  « puppeteer:protocol:SEND ► » et imprime chaque message CDP, donc chaque
 *  Input.dispatchKeyEvent de la frappe, signe par signe. NODE_DEBUG=child_process
 *  imprime l `input` d execFileSync, donc le secret remis au coffre. DEBUG ne
 *  sert plus a puppeteer, mais une version plus ancienne (module `debug`) le
 *  lisait, jokers compris. Un filtre par motif se contourne par un joker :
 *  TOUTE valeur non vide de l une ou l autre ferme la porte, pour la recette
 *  comme pour --zurueck, avant qu un secret soit lu ou tire. */
export function debugJournal(env = {}) {
  const an = ["NODE_DEBUG", "DEBUG"].filter((k) => String((env && env[k]) ?? "").trim());
  if (!an.length) return { offen: true, code: "offen", grund: "" };
  return { offen: false, code: "debug",
    grund: `un journal de debogage est arme (${an.join(" et ")} non vide) : puppeteer-core 25 journalise le protocole sous NODE_DEBUG (chaque frappe du secret sur stderr), et NODE_DEBUG=child_process imprime l'entree standard remise au coffre. Retirer ${an.join(" et ")} de l'environnement et relancer. Rien n'a ete touche` };
}

/** L exception est-elle ouverte ICI ? Rend { offen, code, host, grund }.
 *  Ordre : la variable, les journaux de debogage, l hote de la PAGE (en https). */
export function ausnahmeTor({ env = {}, url = "" } = {}) {
  const v = String((env && env[AUSNAHME_VAR]) ?? "").trim();
  if (v !== "1") {
    return { offen: false, code: "keine_variable",
      grund: `REZEPTE §1.3 tient : ${AUSNAHME_VAR} n'est pas posee a 1 (lu « ${v || "vide"} »). L'exception accordee par le propriétaire le 24.09.2026 ne joue que sous cette variable, sur le staging` };
  }
  const journal = debugJournal(env);
  if (!journal.offen) return journal;
  let host = null, protokoll = null;
  try { const u = new URL(String(url)); host = u.host; protokoll = u.protocol; } catch { host = null; }
  if (host !== STAGING_HOST || protokoll !== "https:") {
    return { offen: false, code: "hote", host,
      grund: `garde d'hote : la page est sur « ${host ? `${protokoll}//${host}` : "adresse illisible"} » et non sur https://${STAGING_HOST}. L'exception au §1.3 ne vaut que pour le staging, jamais pour josan-cockpit.de. Rien n'a ete touche` };
  }
  return { offen: true, code: "offen", host, grund: "" };
}

/** Le compte de la carte est-il un Mitarbeiter de la campagne ? */
export function kontoPruefen(karte) {
  if (!karte || typeof karte.konto !== "string") {
    return { ok: false, code: "keine_karte",
      grund: "ce profil ne porte pas de carte de campagne lisible (JOSAN-VT2609.json) : on ne sait pas quel compte changerait son mot de passe. Rien n'a ete touche" };
  }
  const konto = karte.konto.trim().toLowerCase();
  if (!KONTO_MUSTER.test(konto)) {
    return { ok: false, code: "kein_kampagnenkonto", konto,
      grund: `le compte de la carte (« ${konto} ») n'est pas un Mitarbeiter de la campagne (p-vt2609-mNN@josan-test.invalid) : l'exception au §1.3 ne vaut que pour eux. Rien n'a ete touche` };
  }
  return { ok: true, konto, kurz: konto.slice("p-vt2609-".length, konto.indexOf("@")) };
}

/** Le genre d un refus rendu par l ecran (le toast `warn` de savePassword
 *  porte `error.message` de Supabase tel quel, App.jsx savePassword). */
export function meldungArt(text) {
  const t = String(text || "");
  if (/reauthenticat|secure password change|recently (signed|logged) in/i.test(t)) return "reauth";
  if (/rate limit|too many|security purposes|zu viele/i.test(t)) return "rate";
  if (/failed to fetch|networkerror|network|netzwerk|load failed|timed? ?out|aborted|offline|verbindung/i.test(t)) return "netz";
  return "sonst";
}

/** La reponse de l ecran a « Passwort speichern », lue sur un releve SANS
 *  valeur : { da, laengen, busy, toasts }. savePassword vide les deux champs
 *  et pose un toast « ok » en cas de succes ; en cas de refus il pose un
 *  toast `warn` et LAISSE les champs pleins. Rend { ergebnis } avec
 *  ergebnis = "gesetzt" | "abgelehnt" | null (pas encore tranche). */
export function antwortDeuten(s) {
  if (!s || !s.da) return { ergebnis: null };
  const toasts = Array.isArray(s.toasts) ? s.toasts : [];
  const ok = toasts.filter((t) => t && t.typ === "ok").pop();
  const fehler = toasts.filter((t) => t && (t.typ === "warn" || t.typ === "err")).pop();
  const laengen = Array.isArray(s.laengen) ? s.laengen : [];
  const leer = laengen.length === 2 && laengen.every((n) => n === 0);
  if (leer && ok) return { ergebnis: "gesetzt", meldung: ok.text };
  if (fehler && !leer && !s.busy) return { ergebnis: "abgelehnt", meldung: fehler.text, art: meldungArt(fehler.text) };
  return { ergebnis: null };
}

/** Une connexion dans un contexte neuf, lue sur l etat d ecran (gemeinsam.mjs,
 *  schirmDeutung) et sur le formulaire : { zustand, formular, busy, fehler,
 *  seit_ms }. Un compte connecte sans role (« kein_zugang ») a bien ete
 *  ACCEPTE : c est le mot de passe qu on prouve. */
export function anmeldungDeuten(v) {
  const z = v && v.zustand;
  if (["angemeldet", "angemeldet_ma", "profilwahl", "ma_ohne_akte", "kein_zugang"].includes(z)) return { ergebnis: "angenommen" };
  if (v && v.formular && !v.busy && v.fehler) return { ergebnis: "abgewiesen", fehler: v.fehler };
  if (v && v.formular && !v.busy && Number(v.seit_ms) > 20000) return { ergebnis: "abgewiesen", fehler: "(le formulaire tient, bouton rendu, sans message lisible)" };
  return { ergebnis: null };
}

/** Un secret neuf, jamais egal a l ancien : meme forme que celui du coffre
 *  de campagne (rollen-konten.mjs), donc accepte par les memes regles. */
export function geheimnisErzeugen(alt) {
  for (;;) {
    const g = "Pv10-" + randomBytes(18).toString("base64url");
    if (g !== alt) return g;
  }
}

/** Ce qu il faut faire si le retour a l ancien secret n est pas prouve. */
export function rettungsText({ kurz, konto, pfad }) {
  return `le compte ${konto} peut porter le secret TEMPORAIRE. Il est garde au coffre DPAPI de ce compte Windows : entree « ${TEMP_PRAEFIX}${kurz} », fichier ${pfad} (utilisateur ${konto}). A faire : node ${SKRIPT} --zurueck ${kurz} (staging seulement). Il essaie d'abord l'ancien secret dans un navigateur neuf ; sinon il se connecte avec le secret temporaire, remet l'ancien par « Passwort ändern », le prouve par une connexion neuve, puis efface l'entree. Tant que l'entree existe, la recette refuse de rejouer. Si --zurueck echoue aussi : ne rien effacer, le dire a le propriétaire`;
}

// ------------------------------------------------------------
//  ②  LE COFFRE : l entree temporaire, par le meme mecanisme que le coffre
//      de la campagne (Export-Clixml d un PSCredential, DPAPI de Windows,
//      lisible par CE compte Windows seul).
// ------------------------------------------------------------
const PS = ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command"];

/** Ecrit `geheimnis` sous `datei`. Le secret passe par l ENTREE STANDARD :
 *  ni la ligne de commande, ni l environnement du processus ne le portent. */
export function dpapiSchreiben(datei, benutzer, geheimnis) {
  if (typeof geheimnis !== "string" || !geheimnis) throw new Error("secret vide : rien n'est ecrit");
  try {
    execFileSync("powershell.exe", [...PS, `
      $ErrorActionPreference = 'Stop'
      $g = [Console]::In.ReadToEnd()
      if (-not $g) { throw 'entree standard vide' }
      $d = Split-Path -Parent $env:JOSAN_PWP_DATEI
      if (-not (Test-Path $d)) { New-Item -ItemType Directory -Force $d | Out-Null }
      $s = ConvertTo-SecureString $g -AsPlainText -Force
      $g = $null
      $c = New-Object System.Management.Automation.PSCredential($env:JOSAN_PWP_KONTO, $s)
      $c | Export-Clixml -Path $env:JOSAN_PWP_DATEI -Force`],
    { input: geheimnis, encoding: "utf8", windowsHide: true, stdio: ["pipe", "pipe", "pipe"],
      env: { ...process.env, JOSAN_PWP_DATEI: datei, JOSAN_PWP_KONTO: benutzer } });
  } catch (e) {
    //  Pas de `cause` : l erreur d execFileSync porte `stdin`/`stdout`, donc
    //  potentiellement le secret. On rend un motif neuf, et rien d autre.
    throw new Error(`le coffre refuse l'ecriture de ${basename(datei)} (code ${e && e.status != null ? e.status : "?"})`);
  }
}

/** Lit le secret de `datei`, en memoire. Un echec ne rend JAMAIS la sortie
 *  du processus : seulement le nom du fichier et le code. */
export function dpapiLesen(datei) {
  let g = "";
  try {
    g = execFileSync("powershell.exe", [...PS, `
      $ErrorActionPreference = 'Stop'
      $c = Import-Clixml -Path $env:JOSAN_PWP_DATEI
      $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
      try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
      finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`],
    { encoding: "utf8", windowsHide: true, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, JOSAN_PWP_DATEI: datei } });
  } catch (e) {
    //  Pas de `cause` non plus : `e.stdout` peut porter le secret deja ecrit.
    throw new Error(`le coffre ne se lit pas (${basename(datei)}, code ${e && e.status != null ? e.status : "?"})`);
  }
  if (!g) throw new Error(`entree vide (${basename(datei)})`);
  return g;
}

/** Le nom d utilisateur de l entree (l adresse du compte) : PAS un secret. */
export function dpapiBenutzer(datei) {
  try {
    return execFileSync("powershell.exe", [...PS, "(Import-Clixml -Path $env:JOSAN_PWP_DATEI).UserName"],
      { encoding: "utf8", windowsHide: true, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, JOSAN_PWP_DATEI: datei } }).trim();
  } catch { return ""; }
}

/** Le coffre de l exception. `ordner` ne sert qu au banc du mecanisme. */
export function dpapiCoffre({ ordner = JOSAN_V10 } = {}) {
  const pfad = (kurz) => join(ordner, `${TEMP_PRAEFIX}${kurz}.credential.xml`);
  return {
    art: "dpapi",
    vorhanden: () => kampagneCoffreVorhanden(),
    altLesen: () => geheimnisLesen(),
    tempPfad: pfad,
    tempVorhanden: (kurz) => existsSync(pfad(kurz)),
    tempSchreiben: (kurz, konto, geheimnis) => dpapiSchreiben(pfad(kurz), konto, geheimnis),
    tempLesen: (kurz) => dpapiLesen(pfad(kurz)),
    tempBenutzer: (kurz) => dpapiBenutzer(pfad(kurz)),
    tempLoeschen: (kurz) => { if (existsSync(pfad(kurz))) unlinkSync(pfad(kurz)); },
  };
}

// ------------------------------------------------------------
//  ③  L ECRAN. Aucun page.evaluate ne recoit ni ne rend un secret : la
//      section « ✱ » se repere par son pictogramme (App.jsx, Sec n="✱"),
//      ses champs se lisent en LONGUEURS, la frappe passe par le clavier.
// ------------------------------------------------------------

/** La section « ✱ Passwort ändern » : sa forme, jamais ses valeurs. */
const SEKTION_LESEN = () => {
  const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
  const secs = [...document.querySelectorAll("section.sec")].filter((s) => n((s.querySelector(".sec-n") || {}).innerText) === "✱");
  if (secs.length !== 1) return { da: false, anzahl: secs.length };
  const s = secs[0];
  const prim = s.querySelector("button.btn-prim");
  const auge = s.querySelector("button.linkbtn");
  return { da: true, anzahl: 1,
    felder: [...s.querySelectorAll("input")].map((e) => ({ typ: String(e.type || ""), laenge: String(e.value == null ? "" : e.value).length, aus: !!e.disabled })),
    speichern: prim ? { da: true, aus: !!prim.disabled } : { da: false, aus: true },
    auge: auge ? { da: true, picto: [...n(auge.innerText)][0] || "" } : { da: false, picto: "" } };
};

/** « 🙈 verbergen » : l oeil ouvert montrerait le secret a une capture. */
const AUGE_ZU = () => {
  const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")].filter((x) => n((x.querySelector(".sec-n") || {}).innerText) === "✱")[0];
  const b = s && s.querySelector("button.linkbtn");
  if (!b) return false;
  b.click();
  return true;
};

/** Le champ n° i de la section, en poignee (la seule voie de la frappe). */
const FELD = (i) => {
  const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
  const secs = [...document.querySelectorAll("section.sec")].filter((x) => n((x.querySelector(".sec-n") || {}).innerText) === "✱");
  return secs.length === 1 ? (secs[0].querySelectorAll("input")[i] || null) : null;
};

/** Ce que la frappe a pose, en BOOLEENS : chaque champ a la longueur voulue,
 *  les deux se valent, les deux sont masques. `soll` est une longueur. */
const FRAPPE_KONTROLLE = (soll) => {
  const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")].filter((x) => n((x.querySelector(".sec-n") || {}).innerText) === "✱")[0];
  const f = s ? [...s.querySelectorAll("input")] : [];
  if (f.length !== 2) return { a: false, b: false, gleich: false, masquiert: false };
  const w = (e) => String(e.value == null ? "" : e.value);
  return { a: w(f[0]).length === soll, b: w(f[1]).length === soll, gleich: w(f[0]) === w(f[1]),
    masquiert: f.every((e) => e.type === "password") };
};

/** Arme la guette des toasts (ceux d AVANT ne comptent pas), puis clique
 *  « Passwort speichern ». */
const SPEICHERN = () => {
  const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")].filter((x) => n((x.querySelector(".sec-n") || {}).innerText) === "✱")[0];
  window.__pwpGesehen = new WeakSet();
  window.__pwpToasts = [];
  for (const t of document.querySelectorAll("[data-testid=toast]")) window.__pwpGesehen.add(t);
  window.__pwpSammeln = () => {
    for (const t of document.querySelectorAll("[data-testid=toast]")) {
      if (window.__pwpGesehen.has(t)) continue;
      const text = n(t.innerText).slice(0, 240);
      if (!text) continue;
      window.__pwpGesehen.add(t);
      window.__pwpToasts.push({ typ: t.getAttribute("data-typ") || "", text });
    }
  };
  if (window.__pwpWache) { try { window.__pwpWache.disconnect(); } catch { /* deja defaite */ } }
  window.__pwpWache = null;
  if (typeof MutationObserver === "function") {
    window.__pwpWache = new MutationObserver(window.__pwpSammeln);
    window.__pwpWache.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  const b = s && s.querySelector("button.btn-prim");
  if (!b) return { ok: false, grund: "aucun bouton « Passwort speichern » (button.btn-prim) dans la section ✱" };
  if (b.disabled) return { ok: false, grund: "le bouton « Passwort speichern » est desactive" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true };
};

/** Le releve de la reponse : longueurs, bouton occupe, toasts neufs. */
const ANTWORT_STAND = () => {
  const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")].filter((x) => n((x.querySelector(".sec-n") || {}).innerText) === "✱")[0];
  if (typeof window.__pwpSammeln === "function") window.__pwpSammeln();
  const b = s && s.querySelector("button.btn-prim");
  return { da: !!s,
    laengen: s ? [...s.querySelectorAll("input")].map((e) => String(e.value == null ? "" : e.value).length) : [],
    busy: !!(b && b.disabled),
    toasts: (window.__pwpToasts || []).slice() };
};

const WACHE_AB = () => {
  if (window.__pwpWache) { try { window.__pwpWache.disconnect(); } catch { /* deja defaite */ } }
  window.__pwpWache = null;
  return true;
};

const LAENGEN = () => {
  const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")].filter((x) => n((x.querySelector(".sec-n") || {}).innerText) === "✱")[0];
  return s ? [...s.querySelectorAll("input")].map((e) => String(e.value == null ? "" : e.value).length) : [];
};

/** Le compte de la session de la page, lu dans le magasin de Supabase
 *  (`sb-<ref>-auth-token`). Seule l ADRESSE sort de la page : le jeton y reste. */
const SITZUNGS_KONTO = () => {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!/^sb-.+-auth-token$/.test(k || "")) continue;
      const j = JSON.parse(localStorage.getItem(k) || "null");
      const u = j && (j.user || (j.currentSession && j.currentSession.user));
      if (u && u.email) return { email: String(u.email).toLowerCase() };
    }
    return { email: null, grund: "aucune cle sb-<ref>-auth-token portant un compte" };
  } catch (e) {
    return { email: null, grund: String((e && e.message) || e).slice(0, 80) };
  }
};

/** Le formulaire de connexion (AuthGate) : occupe ? quel refus ? Le bandeau
 *  d erreur n a ni classe ni role (AuthGate.jsx, errStyle) : on le reconnait
 *  a sa couleur #F1B0AB, et aux marques usuelles s il en gagne un jour. */
const FORMULAR_STAND = () => {
  const f = [...document.querySelectorAll("form")].find((x) => x.querySelector("input[type=email]") && x.querySelector("input[type=password]"));
  if (!f) return { formular: false, busy: false, fehler: "" };
  const b = f.querySelector("button[type=submit]");
  const fehler = [...f.querySelectorAll("div, .jg-err, [role=alert]")]
    .filter((d) => !d.querySelector("input, button") && (getComputedStyle(d).color === "rgb(241, 176, 171)" || d.matches(".jg-err, [role=alert]")))
    .map((d) => String(d.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean);
  return { formular: true, busy: !!(b && b.disabled), fehler: [...new Set(fehler)].join(" · ").slice(0, 200) };
};

async function feldHandle(page, i) {
  const j = await page.evaluateHandle(FELD, i);
  const el = j && typeof j.asElement === "function" ? j.asElement() : null;
  if (!el) { try { await j.dispose(); } catch { /* rien a rendre */ } return null; }
  return el;
}

/** L ecran reel (puppeteer). `takt` : le pas des releves (le banc l abrege). */
export function puppeteerSchirm({ takt = 400 } = {}) {
  const felderLeeren = async (page) => {
    for (const i of [0, 1]) {
      const h = await feldHandle(page, i).catch(() => null);
      if (!h) continue;
      try {
        await h.evaluate((el) => { el.scrollIntoView({ block: "center", behavior: "instant" }); el.focus(); if (typeof el.select === "function") el.select(); });
        await h.press("Backspace");
      } catch { /* le releve dira ce qui reste */ } finally { await h.dispose().catch(() => {}); }
    }
    const laengen = await page.evaluate(LAENGEN).catch(() => null);
    return { ok: Array.isArray(laengen) && laengen.length > 0 && laengen.every((x) => x === 0), laengen };
  };

  return {
    /** La section est-elle prete a recevoir un secret ? Rend sa FORME. */
    async sektionPruefen(page) {
      let r = await page.evaluate(SEKTION_LESEN);
      if (r.da && (r.felder || []).some((f) => f.typ !== "password") && r.auge && r.auge.da) {
        await page.evaluate(AUGE_ZU);
        await warten(Math.max(takt, 300));
        r = { ...(await page.evaluate(SEKTION_LESEN)), auge_geschlossen: true };
      }
      const felder = r.felder || [];
      const fehlt = !r.da ? `la section « ✱ Passwort ändern » n'est pas rendue (${r.anzahl} section(s) ✱ ; masquee sous vue empruntee, App.jsx !viewAs)`
        : felder.length !== 2 ? `la section ✱ porte ${felder.length} champ(s), deux attendus`
          : felder.some((f) => f.typ !== "password") ? "les champs ne sont pas masques (type password) : l'oeil ne s'est pas referme"
            : felder.some((f) => f.laenge !== 0) ? "les champs ne sont pas vides avant la frappe : quelqu'un y a deja tape"
              : felder.some((f) => f.aus) ? "un champ est desactive"
                : !(r.speichern && r.speichern.da) || r.speichern.aus ? "le bouton « Passwort speichern » manque ou est desactive" : null;
      return { ...r, ok: !fehlt, grund: fehlt || "" };
    },

    /** L adresse du compte de la session de la page (jamais le jeton). */
    async sitzungsKonto(page) {
      return page.evaluate(SITZUNGS_KONTO).catch((e) => ({ email: null, grund: kurzText(e, 80) }));
    },

    /** Tape `geheimnis` dans les deux champs, clique « Passwort speichern » et
     *  attend la reponse de l ecran. Rend { ergebnis, art, meldung, toasts,
     *  sekunden, geleert } ; ergebnis = gesetzt | abgelehnt | unklar |
     *  nicht_getippt | nicht_gesendet. Un champ qui garde un secret apres un
     *  refus est vide au clavier, et la mesure le dit (`geleert`). */
    async passwortSetzen(page, geheimnis, { sekunden = 60 } = {}) {
      for (const i of [0, 1]) {
        const h = await feldHandle(page, i);
        if (!h) { await felderLeeren(page).catch(() => null); return { ergebnis: "nicht_getippt", grund: `le champ n° ${i} de la section ✱ est introuvable` }; }
        try {
          await h.evaluate((el) => { el.scrollIntoView({ block: "center", behavior: "instant" }); el.focus(); if (typeof el.select === "function") el.select(); });
          await h.type(geheimnis, { delay: 5 });
        } finally { await h.dispose().catch(() => {}); }
      }
      const k = await page.evaluate(FRAPPE_KONTROLLE, geheimnis.length);
      if (!k.a || !k.b || !k.gleich || !k.masquiert) {
        const geleert = await felderLeeren(page);
        return { ergebnis: "nicht_getippt", kontrolle: k, geleert,
          grund: "la frappe n'a pas pris (longueur, egalite ou masque des deux champs) : rien n'a ete envoye" };
      }
      const klick = await page.evaluate(SPEICHERN);
      if (!klick.ok) {
        const geleert = await felderLeeren(page);
        return { ergebnis: "nicht_gesendet", grund: klick.grund, geleert };
      }
      const t0 = Date.now();
      let st = null;
      try {
        for (;;) {
          try { st = await page.evaluate(ANTWORT_STAND); } catch (e) { st = { da: false, lesefehler: kurzText(e, 120) }; }
          const d = antwortDeuten(st);
          const s = Math.round((Date.now() - t0) / 100) / 10;
          if (d.ergebnis === "gesetzt") return { ...d, toasts: st.toasts, sekunden: s };
          if (d.ergebnis === "abgelehnt") return { ...d, toasts: st.toasts, sekunden: s, geleert: await felderLeeren(page) };
          if (Date.now() - t0 > sekunden * 1000) {
            return { ergebnis: "unklar", toasts: (st && st.toasts) || [], laengen: st && st.laengen, busy: st && st.busy,
              lesefehler: st && st.lesefehler, sekunden: s, geleert: await felderLeeren(page).catch(() => null),
              grund: `aucune reponse tranchee de l'ecran en ${sekunden} s (ni champs vides avec toast « ok », ni toast de refus)` };
          }
          await warten(takt);
        }
      } finally { await page.evaluate(WACHE_AB).catch(() => {}); }
    },

    felderLeeren,

    /** LA FENETRE EST-ELLE AU REPOS ? savePassword desactive « Passwort
     *  speichern » tant que updateUser n a pas repondu (App.jsx,
     *  disabled={busyPw}), et updateUser peut attendre le verrou d auth-js
     *  sans fin. Tant que le bouton est occupe, une requete de changement est
     *  en vol et peut poser son secret APRES une preuve : on attend qu il soit
     *  rendu. Une section illisible n est PAS un repos (le composant demonte
     *  n annule pas la promesse en vol). Rend { ruhig, sekunden, grund }. */
    async ruhe(page, { sekunden = 120 } = {}) {
      const t0 = Date.now();
      const seit = () => Math.round((Date.now() - t0) / 100) / 10;
      for (;;) {
        let st = null;
        try { st = await page.evaluate(ANTWORT_STAND); } catch { st = null; }
        if (st && st.da && !st.busy) return { ruhig: true, sekunden: seit(), grund: "" };
        if (Date.now() - t0 > sekunden * 1000) {
          return { ruhig: false, sekunden: seit(),
            grund: st && st.da ? `le bouton « Passwort speichern » reste occupe ${sekunden} s : une requete de changement est encore en vol`
              : "la section ✱ ne se lit plus : rien ne prouve qu'aucune requete de changement n'est en vol" };
        }
        await warten(takt);
      }
    },

    /** UNE CONNEXION DANS UN CONTEXTE DE NAVIGATEUR NEUF : ni cookie, ni
     *  magasin, ni horloge decalee. Rend { ergebnis: angenommen | abgewiesen
     *  | unklar, zustand, konto_gleich, fehler, sekunden }. Le contexte se
     *  FERME a la fin, sans « Abmelden » (signOut() est global). Avec
     *  `offenLassen`, la page et le contexte sont rendus a l appelant, qui
     *  les ferme (--zurueck seulement). */
    async frischAnmelden(quelle, { base, konto, geheimnis, sekunden = 90, offenLassen = false } = {}) {
      const browser = quelle && typeof quelle.createBrowserContext === "function" ? quelle : quelle.browser();
      const t0 = Date.now();
      const seit = () => Math.round((Date.now() - t0) / 100) / 10;
      const ctx = await browser.createBrowserContext();
      let behalten = false;
      try {
        const p = await ctx.newPage();
        p.setDefaultNavigationTimeout(90000);
        await p.goto(base, { waitUntil: "domcontentloaded" });
        let host = null;
        try { host = new URL(p.url()).host; } catch { host = null; }
        if (host !== STAGING_HOST) return { ergebnis: "unklar", sekunden: seit(), grund: `garde d'hote du contexte neuf : « ${host} » n'est pas le staging, rien n'a ete tape` };
        let vue = null;
        for (let i = 0; i < 120; i++) {
          vue = await schirmLesen(p).catch(() => null);
          if (vue && vue.anmeldeformular) break;
          if (vue && schirmUrteil(schirmDeutung(vue)).lebt) return { ergebnis: "unklar", sekunden: seit(), grund: "le contexte neuf porte deja une session : ce n'est pas un contexte neuf" };
          await warten(500);
        }
        if (!vue || !vue.anmeldeformular) return { ergebnis: "unklar", sekunden: seit(), grund: "le formulaire de connexion n'est pas venu en 60 s dans le contexte neuf" };
        const forme = await p.evaluate(() => ({
          mails: document.querySelectorAll("form input[type=email]").length,
          pws: document.querySelectorAll("form input[type=password]").length,
          knopf: document.querySelectorAll("form button[type=submit]").length,
        }));
        if (forme.mails !== 1 || forme.pws !== 1 || forme.knopf < 1) return { ergebnis: "unklar", sekunden: seit(), forme, grund: "le formulaire de connexion n'est pas celui attendu : rien n'a ete tape" };
        await p.click("form input[type=email]", { clickCount: 3 });
        await p.type("form input[type=email]", konto, { delay: 5 });
        await p.click("form input[type=password]", { clickCount: 3 });
        await p.type("form input[type=password]", geheimnis, { delay: 5 });
        const z = await p.evaluate((soll) => {
          const m = document.querySelector("form input[type=email]");
          const w = document.querySelector("form input[type=password]");
          return { mail: !!(m && m.value.length), pw: !!(w && w.value.length === soll), masquiert: !!(w && w.type === "password") };
        }, geheimnis.length);
        if (!z.mail || !z.pw || !z.masquiert) return { ergebnis: "unklar", sekunden: seit(), zeichen: z, grund: "la frappe du formulaire n'a pas pris : rien n'a ete soumis" };
        const gesendet = await p.evaluate(() => {
          const b = document.querySelector("form button[type=submit]");
          if (!b || b.disabled) return false;
          b.click();
          return true;
        });
        if (!gesendet) return { ergebnis: "unklar", sekunden: seit(), grund: "le bouton de connexion etait desactive : rien n'a ete soumis" };
        const t1 = Date.now();
        let letzter = null;
        while (Date.now() - t0 < sekunden * 1000) {
          await warten(500);
          let v = null, f = null;
          try { v = await schirmLesen(p); f = await p.evaluate(FORMULAR_STAND); } catch { continue; }
          letzter = { zustand: schirmDeutung(v), ...f, seit_ms: Date.now() - t1 };
          const d = anmeldungDeuten(letzter);
          if (d.ergebnis === "abgewiesen") return { ergebnis: "abgewiesen", zustand: letzter.zustand, fehler: d.fehler, sekunden: seit() };
          if (d.ergebnis === "angenommen") {
            const k = await p.evaluate(SITZUNGS_KONTO).catch(() => ({ email: null }));
            const kontoGleich = k.email === String(konto).toLowerCase();
            if (!kontoGleich) return { ergebnis: "unklar", zustand: letzter.zustand, konto_gleich: false, sekunden: seit(), grund: `la session nee n'est pas celle de ${konto} (${k.email || k.grund || "adresse illisible"})` };
            if (offenLassen) { behalten = true; return { ergebnis: "angenommen", zustand: letzter.zustand, konto_gleich: true, sekunden: seit(), seite: p, kontext: ctx }; }
            return { ergebnis: "angenommen", zustand: letzter.zustand, konto_gleich: true, sekunden: seit() };
          }
        }
        return { ergebnis: "unklar", zustand: letzter && letzter.zustand, sekunden: seit(), grund: `l'ecran n'a pas tranche en ${sekunden} s apres la soumission` };
      } finally {
        if (!behalten) await ctx.close().catch(() => {});
      }
    },
  };
}

// ------------------------------------------------------------
//  ④  LA SEQUENCE. Les deux secrets ne vivent que dans les variables
//      locales ci-dessous ; ce qui est rendu est une mesure.
// ------------------------------------------------------------

/** Le chemin du profil Chrome du lauf (le lanceur le recoit par --profil). */
const profilAusArgv = () => {
  const i = process.argv.indexOf("--profil");
  return i >= 0 ? process.argv[i + 1] || null : null;
};

/** Ce que la mesure garde d un changement (jamais un secret, jamais une
 *  poignee de page). */
const mess = (r) => {
  if (!r) return r;
  const { seite: _s, kontext: _k, ...rest } = r;
  return rest;
};

/**
 * Joue « Profil › Passwort ändern » en entier. La page doit etre sur
 * l onglet Profil du Mitarbeiter (la recette y va avant). Rend
 * { statut, lu, grund }.
 *
 * Injections (le banc seul les pose) : `coffre` (dpapiCoffre), `schirm`
 * (puppeteerSchirm), `karte`, `env`, `jetzt`, `erzeugen`, `pauseMs`.
 */
export async function passwortWechselProbe(page, opts = {}) {
  const {
    o = null,
    env = process.env,
    coffre = dpapiCoffre(),
    schirm = puppeteerSchirm(),
    jetzt = () => new Date().toISOString(),
    erzeugen = geheimnisErzeugen,
    pauseMs = 3000,
  } = opts;
  const lu = { ausnahme: AUSNAHME_VAR, schritte: [] };
  const schritt = (name, extra = {}) => lu.schritte.push({ schritt: name, am: jetzt(), ...extra });
  const ende = (statut, grund = "") => {
    if (o && typeof o.mesure === "function") {
      o.mesure("passwort_ausnahme", { statut, schritte: lu.schritte.map((s) => s.schritt), coffre_temp: lu.coffre_temp || null });
    }
    return { statut, lu, grund };
  };

  // ① LA PORTE, avant tout : la variable, puis l hote de la PAGE.
  const tor = ausnahmeTor({ env, url: typeof page.url === "function" ? page.url() : "" });
  lu.tor = { code: tor.code, host: tor.host || null };
  if (!tor.offen) return ende("BLOCKED", tor.grund);
  const base = new URL(page.url()).origin;
  const karte = opts.karte !== undefined ? opts.karte : kampagneKarteLesen(opts.profil || profilAusArgv()).karte;
  const kp = kontoPruefen(karte);
  lu.konto = kp.konto || null;
  if (!kp.ok) return ende("BLOCKED", kp.grund);
  const { konto, kurz } = kp;
  const pfad = coffre.tempPfad(kurz);
  lu.coffre_temp = pfad;
  const rettung = () => rettungsText({ kurz, konto, pfad });

  const da = coffre.vorhanden();
  if (!da || !da.da) return ende("BLOCKED", `le coffre des comptes de campagne n'est pas pose sur ce poste (${(da && da.datei) || "?"}) : l'ancien secret ne pourrait pas etre remis. Rien n'a ete touche`);
  if (coffre.tempVorhanden(kurz)) {
    return ende("BLOCKED", `une entree temporaire d'un tour precedent existe deja (« ${TEMP_PRAEFIX}${kurz} ») : le tour d'avant n'a pas prouve le retour a l'ancien secret, et l'on ne sait pas quel secret ${konto} porte. Rien n'a ete touche. ${rettung()}`);
  }

  // ② LA SESSION DE LA PAGE est-elle celle de la carte ? Sinon on changerait
  //    le mot de passe d un autre compte que celui qu on sait remettre.
  const sk = await schirm.sitzungsKonto(page);
  lu.sitzung_konto = sk && sk.email ? sk.email : null;
  if (!sk || sk.email !== konto) {
    return ende("BLOCKED", `la session de la page n'est pas prouvee etre celle de ${konto} (lu : ${(sk && (sk.email || sk.grund)) || "rien"}). Rien n'a ete touche`);
  }

  // ③ L ECRAN : la section, ses deux champs masques et vides, son bouton.
  let sek = null;
  try { sek = await schirm.sektionPruefen(page); } catch (e) { sek = { ok: false, grund: `la section « ✱ Passwort ändern » ne se lit pas (${kurzText(e, 120)})` }; }
  lu.sektion ={ felder: sek.felder, speichern: sek.speichern, auge: sek.auge, auge_geschlossen: !!sek.auge_geschlossen };
  if (!sek.ok) return ende("BLOCKED", `${sek.grund}. Rien n'a ete touche`);

  let alt = null, neu = null;
  //  « vorher » : rien n est ecrit ; « offen » : l entree temporaire existe et
  //  le compte peut porter l un ou l autre secret ; « zu » : l ancien est
  //  prouve et l entree traitee.
  let phase = "vorher";

  /** Un texte venu d une exception ne porte jamais un secret : on le noircit
   *  quand meme, au cas ou une bibliotheque recopierait ce qu on lui a donne. */
  const schwaerzen = (t) => {
    let x = String(t || "");
    for (const g of [alt, neu]) if (g) x = x.split(g).join("[secret]");
    return x;
  };
  const warum = (e, n = 120) => schwaerzen(kurzText(e, 400)).slice(0, n);

  /** Les trois gestes d ecran, sans exception qui s echappe : une exception
   *  devient « unklar », et la sequence continue vers la remise de l ancien
   *  tant que la session de la fenetre peut encore la jouer. */
  const setzen = async (g) => {
    try { return await schirm.passwortSetzen(page, g); } catch (e) {
      if (typeof schirm.felderLeeren === "function") await schirm.felderLeeren(page).catch(() => null);
      return { ergebnis: "unklar", grund: `exception pendant la saisie : ${warum(e)}` };
    }
  };
  const anmelden = async (g) => {
    try { return await schirm.frischAnmelden(page, { base, konto, geheimnis: g }); } catch (e) {
      return { ergebnis: "unklar", grund: `exception pendant la connexion neuve : ${warum(e)}` };
    }
  };
  const pruefen = async () => {
    try { return await schirm.sektionPruefen(page); } catch (e) { return { ok: false, grund: `exception a la lecture de la section : ${warum(e)}` }; }
  };

  /** La fenetre au repos : aucune requete « Passwort speichern » en vol. Un
   *  instrument qui ne sait pas le dire, ou qui leve, n est PAS un repos. */
  const ruhe = async () => {
    if (typeof schirm.ruhe !== "function") return { ruhig: false, grund: "l'instrument ne sait pas dire si une requete de changement est en vol" };
    try { return await schirm.ruhe(page); } catch (e) { return { ruhig: false, grund: `exception a la lecture du bouton « Passwort speichern » : ${warum(e)}` }; }
  };

  /** LA REGLE (b) : l entree temporaire ne s efface JAMAIS sans une connexion
   *  neuve qui prouve l ancien secret, prise quand AUCUNE requete de
   *  changement n est plus en vol dans la fenetre (sinon la requete pendante
   *  poserait son secret APRES la preuve, et l entree serait deja partie).
   *  Rend { ok, weg, b }. */
  const altBeweisenUndLoeschen = async (feld) => {
    const q = await ruhe();
    if (!q.ruhig) {
      lu[`${feld}_ruhe`] = { ruhig: false, sekunden: q.sekunden ?? null };
      schritt("fenster_nicht_ruhig");
      return { ok: false, weg: false, b: { ergebnis: "nicht_versucht", grund: q.grund || "une requete de changement est peut-etre encore en vol" } };
    }
    const b = await anmelden(alt);
    lu[feld] = mess(b);
    schritt("alt_bewiesen", { ergebnis: b.ergebnis });
    if (b.ergebnis !== "angenommen") return { ok: false, weg: false, b };
    let weg = false;
    try { coffre.tempLoeschen(kurz); weg = !coffre.tempVorhanden(kurz); } catch { weg = false; }
    lu.coffre_temp_geloescht = weg;
    schritt("coffre_temp_geloescht", { weg });
    phase = "zu";
    return { ok: true, weg, b };
  };
  const nichtBewiesen = (r, vorher) => ende("FAIL", `${vorher}. Le retour a l'ancien secret n'est PAS prouve (connexion neuve avec l'ancien : ${r.b.ergebnis}${r.b.fehler ? ` « ${r.b.fehler} »` : ""}${r.b.grund ? ` : ${r.b.grund}` : ""}). L'entree temporaire est GARDEE. ${rettung()}`);

  try {
    try { alt = coffre.altLesen(); } catch (e) { return ende("BLOCKED", `le coffre des comptes de campagne ne se lit pas (${kurzText(e, 100)}) : rien n'a ete touche`); }
    if (!alt) return ende("BLOCKED", "le coffre des comptes de campagne est vide : rien n'a ete touche");
    neu = erzeugen(alt);

    // ③bis L ANCIEN SECRET ET L INSTRUMENT, AVANT TOUT CHANGEMENT. Une
    //  connexion neuve avec l ancien secret doit reussir. Elle prouve deux
    //  choses : que l ancien est bien le secret du compte (la remise remettra
    //  le vrai), et que la preuve par contexte neuf tient sur ce poste. Sans
    //  elle, rien ne se tente : un instrument de preuve casse ferait sinon
    //  changer un mot de passe qu il ne saurait plus prouver.
    const b0 = await anmelden(alt);
    lu.beweis_alt_vorher = mess(b0);
    schritt("alt_vorher_bewiesen", { ergebnis: b0.ergebnis });
    if (b0.ergebnis !== "angenommen") {
      return ende("BLOCKED", `avant tout changement, l'ancien secret n'ouvre pas de session dans un contexte neuf (${b0.ergebnis}${b0.fehler ? ` « ${b0.fehler} »` : ""}${b0.grund ? ` : ${b0.grund}` : ""}) : ou le compte ne porte pas le secret du coffre de campagne, ou la preuve par contexte neuf ne tient pas sur ce poste. Rien n'a ete touche`);
    }

    // ④ LE NOUVEAU SECRET AU COFFRE, AVANT L ECRAN, et relu a l identique.
    try { coffre.tempSchreiben(kurz, konto, neu); } catch (e) {
      try { coffre.tempLoeschen(kurz); } catch { /* rien n a ete pose */ }
      return ende("BLOCKED", `l'entree temporaire n'a pas pu etre ecrite au coffre (${kurzText(e, 100)}) : sans elle le changement ne se tente pas. Rien n'a ete touche`);
    }
    let relu = false;
    try { relu = coffre.tempLesen(kurz) === neu; } catch { relu = false; }
    if (!relu) {
      try { coffre.tempLoeschen(kurz); } catch { /* le tour suivant la verra */ }
      return ende("BLOCKED", `l'entree temporaire « ${TEMP_PRAEFIX}${kurz} » ne se relit pas a l'identique : sans elle le changement ne se tente pas. Rien n'a ete touche a l'ecran`);
    }
    schritt("coffre_temp_geschrieben", { eintrag: `${TEMP_PRAEFIX}${kurz}` });
    phase = "offen";

    // ⑤ CHANGER, par l ecran.
    const w = await setzen(neu);
    lu.wechsel = mess(w);
    schritt("neu_gesetzt", { ergebnis: w.ergebnis });

    if (w.ergebnis === "nicht_getippt" || w.ergebnis === "nicht_gesendet") {
      const r = await altBeweisenUndLoeschen("beweis_alt");
      if (!r.ok) return nichtBewiesen(r, `${w.grund || "la saisie n'est pas partie"} ; aucune requete n'est partie`);
      return ende("BLOCKED", `${w.grund || "la saisie n'est pas partie"} : aucune requete n'est partie, et l'ancien secret ouvre toujours une session (preuve dans un contexte neuf)`);
    }

    if (w.ergebnis === "abgelehnt" && w.art === "reauth") {
      //  Le serveur refuse AVANT d ecrire (GoTrue : reauthentication_needed).
      //  Rien ne se remet, rien ne se retape : on prouve seulement l ancien,
      //  ce qui ne change rien au compte, pour avoir le droit d effacer.
      const r = await altBeweisenUndLoeschen("beweis_alt");
      if (!r.ok) return nichtBewiesen(r, `Supabase refuse le changement (« ${w.meldung} »)`);
      return ende("BLOCKED", `Supabase refuse le changement : « ${w.meldung} » (reauthentication_needed, « Secure password change » : la session de ce profil a plus de 24 h). Rien n'a change, l'ancien secret ouvre toujours une session. Le geste demande une session nee depuis moins de 24 h dans la fenetre de la recette`);
    }

    if (w.ergebnis === "abgelehnt") {
      //  Un autre refus : le serveur a dit non. On le PROUVE par l ancien
      //  secret avant d effacer quoi que ce soit ; sans preuve, on remet
      //  l ancien comme apres un changement.
      const r = await altBeweisenUndLoeschen("beweis_alt_nach_ablehnung");
      if (r.ok) {
        return ende(w.art === "sonst" ? "FAIL" : "BLOCKED", `l'ecran refuse le changement : « ${w.meldung} » (${w.art}). L'ancien secret ouvre toujours une session (preuve dans un contexte neuf) : le compte n'a pas change`);
      }
    }

    // ⑥ PROUVER LE NOUVEAU, dans un contexte NEUF.
    if (w.ergebnis === "gesetzt") {
      const b = await anmelden(neu);
      lu.beweis_neu = mess(b);
      schritt("neu_bewiesen", { ergebnis: b.ergebnis });
    }

    // ⑦ REMETTRE L ANCIEN, par le meme ecran, dans la meme session. Des que
    //    le changement a PU avoir lieu, la remise se joue, prouvee ou non.
    //    Une requete du changement encore en vol (bouton occupe, reponse
    //    « unklar ») s attend d abord : si elle atterrit, la remise la suit au
    //    lieu de buter sur un bouton desactive. Si elle n atterrit pas, la
    //    remise se tente quand meme, et la preuve de l ancien (⑧) refusera
    //    d effacer l entree tant que la fenetre n est pas au repos.
    const q0 = await ruhe();
    lu.ruhe_vor_zurueck = { ruhig: !!q0.ruhig, sekunden: q0.sekunden ?? null };
    let z = await setzen(alt);
    if (z.ergebnis !== "gesetzt") {
      lu.zurueck_erster_versuch = mess(z);
      await warten(pauseMs);
      const sek2 = await pruefen();
      z = sek2.ok ? await setzen(alt) : { ergebnis: "nicht_getippt", grund: sek2.grund };
    }
    lu.zurueck = mess(z);
    schritt("alt_gesetzt", { ergebnis: z.ergebnis });

    // ⑧ PROUVER L ANCIEN, dans un contexte NEUF, puis ⑨ effacer l entree.
    const r = await altBeweisenUndLoeschen("beweis_alt");
    if (!r.ok) return nichtBewiesen(r, `remise de l'ancien par l'ecran : ${z.ergebnis}${z.meldung ? ` « ${z.meldung} »` : ""}`);

    if (w.ergebnis !== "gesetzt") {
      return ende("FAIL", `l'ecran n'a pas confirme le changement (${w.ergebnis}${w.meldung ? ` « ${w.meldung} »` : ""}${w.grund ? ` : ${w.grund}` : ""}). ${z.ergebnis === "gesetzt" ? "L'ancien secret a ete remis par precaution" : `La remise de l'ancien n'a pas ete confirmee (${z.ergebnis})`}, et l'ancien secret ouvre une session dans un contexte neuf, fenetre au repos (aucune requete de changement en vol) : le compte est intact`);
    }
    if (!lu.beweis_neu || lu.beweis_neu.ergebnis !== "angenommen") {
      const b = lu.beweis_neu || {};
      return ende("FAIL", `l'ecran a confirme le changement, mais le NOUVEAU secret n'a pas ouvert de session dans un contexte neuf (${b.ergebnis || "?"}${b.fehler ? ` « ${b.fehler} »` : ""}${b.grund ? ` : ${b.grund}` : ""}). L'ancien a ete remis et prouve : le compte est intact`);
    }
    if (z.ergebnis !== "gesetzt") {
      return ende("FAIL", `le nouveau secret est prouve et l'ancien ouvre de nouveau une session, mais l'ecran n'a pas confirme la remise (${z.ergebnis}${z.meldung ? ` « ${z.meldung} »` : ""})`);
    }
    if (!r.weg) {
      return ende("FAIL", `le geste est prouve de bout en bout, mais l'entree temporaire n'a pas pu etre effacee : supprimer ${pfad} (elle porte un secret que le compte n'a plus)`);
    }
    lu.gespielt = [
      "nouveau secret ecrit au coffre (entree temporaire) et relu AVANT l'ecran",
      "« Passwort speichern » : champs vides et toast « ok »",
      "connexion neuve avec le nouveau secret : session nee, compte identique",
      "ancien secret remis par le meme ecran, dans la meme session",
      "connexion neuve avec l'ancien secret : session nee, compte identique",
      "entree temporaire effacee",
    ];
    return ende("PASS");
  } catch (e) {
    //  Une exception au milieu : les champs se vident, et l entree reste
    //  tant que l ancien n est pas prouve.
    if (schirm && typeof schirm.felderLeeren === "function") await schirm.felderLeeren(page).catch(() => null);
    if (phase === "offen") {
      return ende("FAIL", `la recette s'est interrompue apres l'ecriture de l'entree temporaire (${warum(e, 140)}). L'entree est GARDEE. ${rettung()}`);
    }
    return ende(phase === "zu" ? "FAIL" : "BLOCKED", `la recette s'est interrompue (${warum(e, 140)})${phase === "zu" ? " apres la preuve de l'ancien secret : le compte est intact" : " avant tout changement : rien n'a ete touche"}`);
  } finally {
    alt = null;
    neu = null;
  }
}

// ------------------------------------------------------------
//  ⑤  LE RETABLISSEMENT (pupitre), et l etat des entrees temporaires.
//
//    node scripts/v10/oeil/vt2609-passwort-ausnahme.mjs              etat, rien d autre
//    node scripts/v10/oeil/vt2609-passwort-ausnahme.mjs --pruefen    etat, rien d autre
//    node scripts/v10/oeil/vt2609-passwort-ausnahme.mjs --zurueck m01
//
//  --zurueck ne vise QUE le staging (adresse fixe, aucune option d URL).
//  ① l ancien secret ouvre-t-il une session ? alors le compte est deja
//  revenu : l entree part. ② sinon, connexion avec le secret temporaire
//  (session neuve : moins de 24 h), onglet Profil, « Passwort ändern » avec
//  l ancien, puis preuve par une connexion neuve, puis l entree part.
//  ③ sinon : rien n est efface, et on le dit.
// ------------------------------------------------------------
export function tempEintraege(ordner = JOSAN_V10) {
  let namen = [];
  try { namen = readdirSync(ordner); } catch { namen = []; }
  return namen.filter((n) => n.startsWith(TEMP_PRAEFIX) && n.endsWith(".credential.xml")).map((n) => {
    const pfad = join(ordner, n);
    let am = null;
    try { am = statSync(pfad).mtime.toISOString(); } catch { am = null; }
    return { eintrag: n.replace(/\.credential\.xml$/, ""), pfad, am };
  });
}

async function zurueckHolen(kurz) {
  //  Le retablissement tape DEUX secrets (le temporaire, puis l ancien) et
  //  ecrit sur le terminal : les journaux de debogage se refusent ici comme
  //  dans la recette, avant d ouvrir le coffre ou un navigateur.
  const journal = debugJournal(process.env);
  if (!journal.offen) { console.log(`ECHEC  ${journal.grund}`); return 2; }
  const kp = kontoPruefen({ konto: `p-vt2609-${kurz}@josan-test.invalid` });
  if (!kp.ok) { console.log(`ECHEC  ${kp.grund}`); return 2; }
  const coffre = dpapiCoffre();
  const pfad = coffre.tempPfad(kurz);
  if (!coffre.tempVorhanden(kurz)) { console.log(`RIEN   aucune entree ${basename(pfad)} : rien a retablir`); return 0; }
  const benutzer = coffre.tempBenutzer(kurz).toLowerCase();
  if (benutzer && benutzer !== kp.konto) { console.log(`ECHEC  l'entree porte le compte « ${benutzer} », pas ${kp.konto} : rien n'est touche`); return 2; }
  const schirm = puppeteerSchirm();
  const { MA_TAB_PROFIL } = await import("../schirm/proben/_rz-fg-gemeinsam.mjs");
  const puppeteer = (await import("puppeteer-core")).default;
  const j = await nimmWennFrei("CHROME", MOI_CHROME, { pollMs: 10000, maxWartenMs: 20 * 60000 });
  if (!j.genommen) {
    console.log(`ECHEC  l'ecluse du navigateur est tenue depuis ${j.alterMin ?? "?"} min par ${j.wer ?? "un autre mesureur"} : rien n'est touche, l'entree ${basename(pfad)} est GARDEE. Relancer quand aucun tour ne joue.`);
    return 1;
  }
  const dossier = mkdtempSync(join(tmpdir(), "josan-pwp-"));
  let nav = null;
  let alt = null, temp = null;
  try {
    nav = await puppeteer.launch({ executablePath: chromePfad(), headless: true, userDataDir: dossier, args: ["--no-first-run", "--window-size=1280,900"] });
    alt = coffre.altLesen();
    const a = await schirm.frischAnmelden(nav, { base: STAGING_URL, konto: kp.konto, geheimnis: alt });
    console.log(`  ancien secret, connexion neuve : ${a.ergebnis}${a.fehler ? ` (« ${a.fehler} »)` : ""}`);
    if (a.ergebnis === "angenommen") {
      coffre.tempLoeschen(kurz);
      console.log(`OK     ${kp.konto} porte deja l'ancien secret : entree ${basename(pfad)} effacee (${coffre.tempVorhanden(kurz) ? "ENCORE LA" : "partie"})`);
      return coffre.tempVorhanden(kurz) ? 1 : 0;
    }
    temp = coffre.tempLesen(kurz);
    const t = await schirm.frischAnmelden(nav, { base: STAGING_URL, konto: kp.konto, geheimnis: temp, offenLassen: true });
    console.log(`  secret temporaire, connexion neuve : ${t.ergebnis}${t.fehler ? ` (« ${t.fehler} »)` : ""}`);
    if (t.ergebnis !== "angenommen") {
      console.log(`ECHEC  ni l'ancien secret ni le secret temporaire n'ouvrent de session pour ${kp.konto}. L'entree ${pfad} est GARDEE. A dire a le propriétaire (tableau de bord Supabase du staging, Authentication › Users › ${kp.konto}).`);
      return 1;
    }
    try {
      const p = t.seite;
      await p.setViewport({ width: 1280, height: 900 });
      let sek = null;
      for (let i = 0; i < 30; i++) {
        await p.evaluate((idx) => { const b = document.querySelectorAll("nav.tabbar button")[idx]; if (b) b.click(); return !!b; }, MA_TAB_PROFIL).catch(() => false);
        await warten(1500);
        sek = await schirm.sektionPruefen(p).catch(() => null);
        if (sek && sek.ok) break;
      }
      if (!sek || !sek.ok) { console.log(`ECHEC  la section « ✱ Passwort ändern » n'est pas prete (${sek ? sek.grund : "illisible"}). L'entree ${pfad} est GARDEE.`); return 1; }
      const z = await schirm.passwortSetzen(p, alt);
      console.log(`  « Passwort ändern » avec l'ancien : ${z.ergebnis}${z.meldung ? ` (« ${z.meldung} »)` : ""}`);
      // GoTrue ferme les AUTRES sessions du compte a ce changement, dont celle
      // du profil Chrome de la campagne : anfang() la rouvre par le coffre.
      if (z.ergebnis === "gesetzt") console.log(`  note : la session du profil profil-vt2609-${kurz} est fermee par ce changement ; la seconde chance d'anfang() la rouvre par le coffre au prochain lauf`);
    } finally { await t.kontext.close().catch(() => {}); }
    const b = await schirm.frischAnmelden(nav, { base: STAGING_URL, konto: kp.konto, geheimnis: alt });
    console.log(`  ancien secret, connexion neuve : ${b.ergebnis}${b.fehler ? ` (« ${b.fehler} »)` : ""}`);
    if (b.ergebnis !== "angenommen") { console.log(`ECHEC  l'ancien secret n'est pas prouve. L'entree ${pfad} est GARDEE. A dire a le propriétaire.`); return 1; }
    coffre.tempLoeschen(kurz);
    console.log(`OK     ${kp.konto} porte de nouveau l'ancien secret (prouve) ; entree ${basename(pfad)} ${coffre.tempVorhanden(kurz) ? "ENCORE LA" : "effacee"}`);
    return coffre.tempVorhanden(kurz) ? 1 : 0;
  } catch (e) {
    let motif = kurzText(e, 400);
    for (const g of [alt, temp]) if (g) motif = motif.split(g).join("[secret]");
    console.log(`ECHEC  ${motif.slice(0, 160)}. L'entree ${pfad} est GARDEE.`);
    return 1;
  } finally {
    alt = null; temp = null;
    if (nav) await nav.close().catch(() => {});
    try { rmSync(dossier, { recursive: true, force: true }); } catch { /* dossier jetable */ }
    try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const i = process.argv.indexOf("--zurueck");
  if (i >= 0) {
    const kurz = String(process.argv[i + 1] || "").trim().toLowerCase();
    if (!/^m\d{2}$/.test(kurz)) { console.log("usage : --zurueck mNN (m01 a m15)"); process.exitCode = 2; }
    else process.exitCode = await zurueckHolen(kurz);
  } else {
    console.log(`L'exception au §1.3 (${AUSNAHME_VAR}=1, staging seulement). Entrees temporaires sous ${JOSAN_V10} :`);
    const l = tempEintraege();
    if (!l.length) console.log("  aucune : aucun compte n'attend de retablissement");
    for (const e of l) console.log(`  ${e.eintrag}  (${e.am || "?"})  ${e.pfad}  → node ${SKRIPT} --zurueck ${e.eintrag.slice(TEMP_PRAEFIX.length)}`);
    process.exitCode = l.length ? 1 : 0;
  }
}
