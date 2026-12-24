// ============================================================
//  30.10.2026 · K3-W1F-2 — Audit 2026-10-30, Bereich 04 « Profil ».
//  PART A (ce qui ne dépend de personne) : 04-6, 04-9, 04-11, 04-14.
//  04-1 « Meine Dokumente », 04-4 et 04-7 attendent P19 (ma-profil/
//  meineDokumente.js) et C9 (verwaltung/akteNoetig.js) : part B.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { passwortFehlerText, dateiLaden, dateiMerkerLeeren, DATEI_OFFLINE_TEXT, DATEI_FEHLT_TEXT, DATEI_FEHLER_TEXT,
  AENDERUNG_VORLAGE, antragVorlageSetzen, antragVorlageNehmen } from "../../ma/profilHilfen.js";

const lies = (p) => readFileSync(fileURLToPath(new URL("../../" + p, import.meta.url)), "utf8");
const APP = lies("legacy/App.jsx");
// ASSEMBLAGE (M3.ma-a, 14.11). Depuis l'ordre « fini les jetons » (10:52Z), mes lignes d'App.jsx
// ne vivent plus dans ma branche : elles sont déposées dans travail/M4/lignes/ et c'est M4 qui
// les pose au gel. Les clauses qui LISENT App.jsx jugent donc un fichier qui ne les a pas encore.
// Elles ne sont pas désarmées : elles s'allument toutes seules à la pose et deviennent alors le
// contrôle d'assemblage de M4. Les laisser rouges avant la pose dirait faux — ce n'est pas un
// défaut du code, c'est une pose qui n'a pas eu lieu.
// P57 parts A et B : chaque clause s'allume sur le symbole que sa ligne apporte.

const profil = () => { const i = APP.indexOf("function MaProfil("); return APP.slice(i, APP.indexOf("\nfunction ", i + 10)); };

describe("04-6 — Passwortfehler nur auf Deutsch", () => {
  const faelle = [
    [{ message: "New password should be different from the old password.", code: "same_password" }, /unterscheiden/],
    [{ message: "Password should be at least 6 characters.", code: "weak_password" }, /zu schwach/],
    [new TypeError("Failed to fetch"), /Keine Verbindung/],
    [{ message: "Auth session missing!" }, /Anmeldung ist abgelaufen/],
    [{ message: "For security purposes, you can only request this after 60 seconds. rate limit" }, /Zu viele Versuche/],
    [{ message: "Something unexpected" }, /konnte nicht geändert werden/],
  ];
  it.each(faelle)("%#", (err, re) => {
    const t = passwortFehlerText(err);
    expect(t).toMatch(re);
    expect(t).not.toMatch(/password|should|failed|session missing/i);
  });
  it("das Profil zeigt nie error.message roh (s'allume quand M4 a posé la ligne)", () => {
    expect(profil()).not.toMatch(/toast\(error\.message/);
    expect(profil()).toMatch(/passwortFehlerText\(error\)/);
  });
});

describe("04-11 — Datei: fehlt, offline, Fehler getrennt; letzte Abrechnung im Speicher", () => {
  it("drei verschiedene Sätze", async () => {
    expect(await dateiLaden("a", { lesen: async () => null, offline: () => true })).toEqual({ fehler: DATEI_OFFLINE_TEXT });
    expect(await dateiLaden("a", { lesen: async () => null, offline: () => false })).toEqual({ fehler: DATEI_FEHLT_TEXT });
    expect(await dateiLaden("a", { lesen: async () => { throw new Error("x"); }, offline: () => false })).toEqual({ fehler: DATEI_FEHLER_TEXT });
  });
  it("merken: die zweite Öffnung lädt nicht neu", async () => {
    dateiMerkerLeeren(); let n = 0;
    const lesen = async () => { n++; return { name: "L.pdf", data: "data:x" }; };
    await dateiLaden("lohn-1", { lesen, merken: true, konto: "k-a" });
    const r = await dateiLaden("lohn-1", { lesen, merken: true, konto: "k-a" });
    expect(r.datei.name).toBe("L.pdf");
    expect(n).toBe(1);
  });
  it("merken ist an das Konto gebunden (Prüfer D, 6526920706)", async () => {
    dateiMerkerLeeren(); let n = 0;
    const lesen = async () => { n++; return { name: "L.pdf", data: "data:x" }; };
    await dateiLaden("lohn-1", { lesen, merken: true, konto: "k-a" });
    await dateiLaden("lohn-1", { lesen, merken: true, konto: "k-b" });
    await dateiLaden("lohn-1", { lesen, merken: true, konto: null });
    expect(n).toBe(3);
  });
  it("das Profil nutzt dateiLaden (ansehen und Lohnabrechnung mit merken) (s'allume quand M4 a posé la ligne)", () => {
    const p = profil();
    expect(p).toMatch(/const maAnsehen=async\(fileId,nom\)=>\{const r=await dateiLaden\(fileId,\{lesen:getFile\}\)/);
    expect(p).toMatch(/const down=async\(l\)=>\{const r=await dateiLaden\(l\.fileId,\{lesen:getFile,merken:true\}\)/);
    expect(p).not.toMatch(/toast\(tt\("Datei nicht gefunden"\),"err"\)/);
  });
});

describe("04-9 — Änderung melden", () => {
  it("die Vorlage gilt kurz (StrictMode liest zweimal) und verfällt dann", () => {
    antragVorlageSetzen(AENDERUNG_VORLAGE, 1000);
    expect(antragVorlageNehmen(1001)).toBe(AENDERUNG_VORLAGE);
    expect(antragVorlageNehmen(1002)).toBe(AENDERUNG_VORLAGE);
    expect(antragVorlageNehmen(1000 + 60000)).toBe("");
  });
  it("Profil-Knopf und Antrag-Modal sind verbunden (s'allume quand M4 a posé la ligne)", () => {
    // Le BOUTON (<AenderungMeldenKnopf>) vient de MaProfilDokumente.jsx : part B, avec P19.
    const m = APP.slice(APP.indexOf("function AntragModal("), APP.indexOf("function AntragModal(") + 1500);
    expect(m).toMatch(/useState\(\(\)=>typ==="sonstige"\?antragVorlageNehmen\(\):""\)/);
  });
});

describe("04-14 (ohne Text) — „noch N Tage“ läuft durch tt", () => {
  it("kein roher Satz im Template (s'allume quand M4 a posé la ligne)", () => {
    const p = profil();
    // ttSatz : la phrase porte un nombre — le gabarit se traduit (garde r34 : le littéral reste)
    expect(p).toMatch(/ttSatz\(`noch \$\{dl\} \$\{dl===1\?"Tag":"Tage"\}`\)/);
  });
});


// ============================================================
//  T44.9 · PORTAGE MQ_PROFIL — P57 A : LES NEUF LIGNES ARRIVENT DANS L'ÉCRAN VIVANT.
//
//  Les clauses au-dessus jugent App.jsx. Depuis MQ_PROFIL=true (App.jsx:654),
//  MaProfil n'est plus monté : ces lignes-là sont dans une ZONE MORTE. Elles ne
//  sont ni retirées ni désarmées — elles restent le contrôle d'assemblage de
//  M4 — mais elles ne prouvent plus que QUELQU'UN LES VOIT.
//
//  Les clauses ci-dessous jugent le FICHIER CIBLE, celui qui est à l'écran :
//  ProfilMaquette.jsx, MaC2Antrag.jsx, MaC2Einreichen.jsx. Et une clause
//  « vivant » tient le point qui a coûté le lot : la cible n'est pas elle-même
//  sous `!MQ_PROFIL`.
//
//  Tout le portage est derrière `ma:profil_p57a`, livrée AUS. Les clauses de
//  TEXTE ci-dessous prouvent que le chemin ALLUMÉ existe ; les clauses de
//  comportement prouvent qu'à AUS rien ne bouge.
// ============================================================
describe("T44.9 P57 A — le portage est dans l'écran VIVANT, derrière ma:profil_p57a (AUS)", () => {
  const PM = lies("modules/ma-profil/ProfilMaquette.jsx");
  const C2 = lies("modules/ma-einreichen/MaC2Antrag.jsx");
  const C2E = lies("modules/ma-einreichen/MaC2Einreichen.jsx");

  it("vivant : la cible est bien l'écran monté, pas une seconde zone morte", () => {
    //  App.jsx monte ProfilMaquette SOUS MQ_PROFIL (vrai), et MaProfil sous !MQ_PROFIL.
    expect(APP).toMatch(/const MQ_PROFIL=true;/);
    expect(APP).toMatch(/tab==="profil"&&MQ_PROFIL&&<ProfilMaquette/);
    //  Et la cible elle-même n'est pas enfermée sous une négation de drapeau.
    //  (On juge le CODE, pas les commentaires : un commentaire a le droit de
    //  nommer `!MQ_PROFIL` pour dire d'où vient la ligne portée.)
    const code = PM.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    expect(code).not.toMatch(/!MQ_PROFIL\s*&&/);
    expect(code).not.toMatch(/MQ2\.[A-Za-z]+\s*\?\s*null/);
  });

  it("la clé existe, elle est lue dans un try, et elle est AUS par défaut", () => {
    expect(PM).toMatch(/p57aAn/);
    const H = lies("ma/profilHilfen.js");
    expect(H).toMatch(/MA_PROFIL_P57A_SCHALTER = "ma:profil_p57a"/);
    expect(H).toMatch(/try \{ return schalterAn\(MA_PROFIL_P57A_SCHALTER\) === true; \} catch \{ return false; \}/);
  });

  it("① et ③ : la cible passe par dateiLaden, et le bulletin est gardé (merken)", () => {
    expect(PM).toMatch(/dateiLaden\(fileId, \{ lesen: getFile \}\)/);
    expect(PM).toMatch(/dateiLaden\(l\.fileId, \{ lesen: getFile, merken: true \}\)/);
    //  AUS : le getFile nu d'aujourd'hui est toujours là, mot pour mot.
    expect(PM).toMatch(/const f = await getFile\(fileId\)\.catch\(\(\) => null\);/);
  });

  it("② : le refus d'ÉCRITURE a sa propre phrase, il ne passe plus pour « photo illisible »", () => {
    const up = PM.slice(PM.indexOf("const upFoto"), PM.indexOf("const fotoWeg"));
    expect(up).toMatch(/catch \{ toast\(tt\("Foto konnte nicht verarbeitet werden"\), "err"\); e\.target\.value = ""; return; \}/);
    expect(up).toMatch(/catch \(err\) \{ toast\(tt\(schreibFehlerText\(err\)\), "err"\); \}/);
  });

  it("④ : l'erreur de mot de passe passe par passwortFehlerText — et la suite de la ligne survit", () => {
    expect(PM).toMatch(/p57aAn\(\) \? tt\(passwortFehlerText\(error\)\)/);
    //  Garde-fou : le succès doit toujours vider les deux champs et le dire.
    expect(PM).toMatch(/setP1\(""\); setP2\(""\); toast\(tt\("Passwort geändert"\)\);/);
  });

  it("⑤ : « noch N Tage » passe par ttSatz dans la cible", () => {
    expect(PM).toMatch(/ttSatz\(`noch \$\{dl\} \$\{dl === 1 \? "Tag" : "Tage"\}`\)/);
  });

  it("⑥ : le bouton existe dans la cible, il remplit le relais, et le C2 le lit à l'ouverture", () => {
    expect(PM).toMatch(/data-anker="mitarbeiter-aenderung-melden"/);
    expect(PM).toMatch(/antragVorlageSetzen\(AENDERUNG_VORLAGE\); onAntrag\("sonstige"\);/);
    //  Le bouton ne s'affiche pas en lecture seule, ni en « voir comme ».
    expect(PM).toMatch(/p57aAn\(\) && !nurLesen && !viewAs && onAntrag &&/);
    //  App.jsx branche l'ouverture sur le même modal que le reste.
    expect(APP).toMatch(/onAntrag=\{\(t\)=>setModal\(t\)\}/);
    //  Le C2 lit le relais UNE fois, à l'ouverture, et seulement pour « sonstige ».
    expect(C2).toMatch(/useState\(\(\) => \(typ === "sonstige" \? vorgabeFuer\(typ\)\.text \|\| \(p57aAn\(\) \? antragVorlageNehmen\(\) : ""\) : ""\)\)/);
    expect(C2).toMatch(/textAnfang=\{textAnfang\}/);
    expect(C2E).toMatch(/<textarea id="wf-anl" rows="2" defaultValue=\{textAnfang\}/);
  });

  it("AUS (défaut) : aucune des six corrections ne s'applique", async () => {
    const { p57aAn } = await import("../../ma/profilHilfen.js");
    //  Rien n'est posé dans la carte : la clé est éteinte.
    expect(p57aAn()).toBe(false);
  });
});

// ============================================================
//  T44 · 42 I5 et 40 C7 — FERMÉS PAR P57 A, ET LA PREUVE EST MÉCANIQUE.
//
//  Les deux points demandaient exactement ce que P57 A a porté :
//    · 42 I5 : « une photo illisible et un refus serveur ne sont plus
//      confondus » (code mort App.jsx:21644-21649, d9c0e7cda9) → P57 A ② et ③ ;
//    · 40 C7 : « passwortFehlerText côté salarié » (l'écran du salarié ne
//      passait pas par le texte clair) → P57 A ④.
//
//  Plutôt que de l'affirmer, on le MESURE : la cible doit faire le même geste
//  que le code mort, sur les mêmes mots. Si quelqu'un modifie l'un sans
//  l'autre, ces clauses le disent.
// ============================================================
describe("T44 · 42 I5 — la photo illisible et le refus serveur, portés tels quels", () => {
  const PM = lies("modules/ma-profil/ProfilMaquette.jsx");
  const mort = APP.slice(APP.indexOf("const upFoto=async"), APP.indexOf("const fotoWeg=async"));

  it("le code MORT faisait bien les deux pas séparément — c'est la référence", () => {
    expect(mort).toMatch(/catch\{e\.target\.value="";return toast\(tt\("Foto konnte nicht verarbeitet werden"\),"err"\);\}/);
    expect(mort).toMatch(/catch\(err\)\{toast\(tt\(schreibFehlerText\(err\)\),"err"\);\}/);
  });

  it("la CIBLE fait les mêmes deux pas, avec les mêmes mots (P57 A ②)", () => {
    const vivant = PM.slice(PM.indexOf("const upFoto = async"), PM.indexOf("const fotoWeg = async"));
    expect(vivant).toMatch(/catch \{ toast\(tt\("Foto konnte nicht verarbeitet werden"\), "err"\); e\.target\.value = ""; return; \}/);
    expect(vivant).toMatch(/catch \(err\) \{ toast\(tt\(schreibFehlerText\(err\)\), "err"\); \}/);
    //  et le chemin d'avant est gardé intact pour la position ÉTEINTE
    expect(vivant).toMatch(/catch \{ toast\(tt\("Foto konnte nicht verarbeitet werden"\), "err"\); \}/);
  });

  it("I5 comprend aussi le bulletin : la cible passe par dateiLaden(merken) comme le code mort (P57 A ③)", () => {
    expect(APP).toMatch(/dateiLaden\(l\.fileId,\{lesen:getFile,merken:true\}\)/);
    expect(PM).toMatch(/dateiLaden\(l\.fileId, \{ lesen: getFile, merken: true \}\)/);
  });
});

describe("T44 · 40 C7 — le texte clair du mot de passe atteint enfin le salarié", () => {
  const PM = lies("modules/ma-profil/ProfilMaquette.jsx");

  it("l'écran du salarié passe par passwortFehlerText (P57 A ④)", () => {
    expect(PM).toMatch(/import \{[^}]*passwortFehlerText[^}]*\} from "\.\.\/\.\.\/ma\/profilHilfen\.js"/);
    expect(PM).toMatch(/p57aAn\(\) \? tt\(passwortFehlerText\(error\)\)/);
  });

  it("le texte brut du serveur reste la position ÉTEINTE, pas la seule", () => {
    expect(PM).toMatch(/\(error\.message \|\| tt\("Speichern fehlgeschlagen"\)\)/);
  });

  it("CONSTAT À ARBITRER : il existe DEUX passwortFehlerText, et ils ne disent pas la même chose", () => {
    //  src/lib/kontenFehler.js en a un (cité par la fiche 40-C7), src/ma/profilHilfen.js
    //  en a un autre (celui que l'écran du salarié utilise). Mêmes cas, phrases
    //  différentes. On NE choisit pas ici : on épingle le doublon pour qu'il ne
    //  se perde pas, et M6 tranche.
    const konten = lies("lib/kontenFehler.js"), hilfen = lies("ma/profilHilfen.js");
    expect(konten).toMatch(/export function passwortFehlerText/);
    expect(hilfen).toMatch(/export function passwortFehlerText/);
    expect(konten).toContain("Das neue Passwort muss sich vom alten unterscheiden.");
    expect(hilfen).toContain("Das neue Passwort muss sich vom bisherigen unterscheiden.");
  });
});
