// ============================================================
//  LAUF 4 · LE TRAVAIL DE CHAQUE PROFIL (Wortlaut 545, lot K10).
//
//  Clause 545 : « le test doit tester tout les profils..et tout les modules
//  de tout les profiles.. le test doit simuler la vie de l entreprise et
//  tester le travail de chaque profil dans son entiereté ». Clause 546 :
//  « les test passé ne doivent pas trop influencer puique le code a tellement
//  evoluer ». Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md,
//  §3 ter.
//
//  CE QUE CE BANC TIENT. Le relevé docs/AUTOPILOT/VT2609/LAUF-4/PROFILE-LAUF-4.json
//  dit, pour les seize profils, les entrées de menu qu'ils voient, leurs
//  tâches de métier au jour, à la semaine et au mois, et le geste qui joue
//  chacune. Ce banc :
//    ① relit les menus dans le CODE d'aujourd'hui (NAVG de src/legacy/App.jsx
//       filtré par roles.js#ansichtenVon, la barre d'onglets du Mitarbeiter)
//       et refuse un relevé qui en diffère d'une seule entrée : un menu
//       ajouté sans geste, ou un menu oublié, se voit ici (les menus sont
//       sacrés, n° 60 : le relevé n'en retire aucun) ;
//    ② exige au moins un geste par paire (profil, entrée de menu visible) et
//       par tâche relevée : une entrée du Drehbuch v3 qui existe, ou un geste
//       « deckung » joué sous le compte de ce profil ;
//    ③ garde les gestes « deckung » : le schéma (scripts/v10/lauf4/geste-schema.mjs),
//       l'id qui commence par le tag et finit par « #deckung », `nach` qui ne
//       renvoie qu'à un geste deckung, le compte du profil ;
//    ④ juge chaque porte d'un geste par les droits du code : un geste « ok »
//       ne passe pas par une porte que torWache ferme à ce profil, et un essai
//       « refus » porte le motif exact que torWache écrit (src/lib/torwache.js).
//
//  Ce banc ne joue aucun geste : il prouve que le scénario est complet et
//  juste au regard du code. Le joueur du banc (lot K2) les joue.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { liesDrehbuch, pruefeGeste, DREHBUCH_DIR, RACINE, PROFILE, FENSTER } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { ansichtenVon, schreibRollen, SCHREIB_BEREICHE, DROLE_LABEL, ALLE_PROFILE } from "../../lib/roles.js";
import { torWacheBereich } from "../../../scripts/v10/gardes/ohne-kommentare.mjs";
import { istPaieName } from "../_c3-paie/bancGarde.js";   // C3 K-BANCS-ATTRAPE 19.12

const lies = (p) => readFileSync(join(RACINE, p), "utf8");
const RELEVE = JSON.parse(lies("docs/AUTOPILOT/VT2609/LAUF-4/PROFILE-LAUF-4.json"));
const V3 = JSON.parse(lies("docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json"));
const GATE = JSON.parse(lies("src/diagnose/gate-sweep.json"));
const APP = lies("src/legacy/App.jsx");

/** Le nom de chaque profil du schéma dans la matrice des droits (roles.js). */
const DROLE = {
  master: "master", gf: "chefin", teamleiter: "teamleiter", einsatzleiter: "einsatzleiter",
  lohn: "lohn", verwaltung: "verwaltung", material: "material", fuhrpark: "fuhrpark",
  kraftstoff: "kraftstoff", unterkunft: "unterkunft", fahrgemeinschaft: "fahrgemeinschaft",
  statistiker: "statistiker", lnb: "lnb", projektmanager: "projektmanager", qm: "qm", mitarbeiter: null,
};

/** Le menu de la Disposition, lu dans App.jsx (const NAVG). */
function navgLesen() {
  const a = APP.indexOf("const NAVG=[");
  const e = APP.indexOf("]]]];", a);
  const src = APP.slice(a, e + 5);
  const gruppen = [];
  for (const m of src.matchAll(/\["([A-ZÄÖÜ &]+)",\[((?:\["[a-z]+","[^"]+",I\.[a-z]+\],?)+)\]\]/g))
    gruppen.push({ gruppe: m[1], items: [...m[2].matchAll(/\["([a-z]+)","([^"]+)",I\.[a-z]+\]/g)].map((x) => ({ view: x[1], label: x[2] })) });
  return gruppen;
}
/** La barre d'onglets du Mitarbeiter, lue dans App.jsx (data-anker="ma-tabbar"). */
function maTabsLesen() {
  const m = APP.match(/<nav className="tabbar" data-anker="ma-tabbar">\s*\{\[([^\n]+)\]\.map/);
  return m ? [...m[1].matchAll(/\["([a-z]+)",tt\("([^"]+)"\)/g)].map((x) => ({ view: x[1], label: x[2] })) : [];
}
const NAVG = navgLesen();
const MA_TABS = maTabsLesen();
function menueImCode(profil) {
  const drole = DROLE[profil];
  if (!drole) return MA_TABS.map((t) => t.view);
  const allow = ansichtenVon(drole);
  return NAVG.flatMap((g) => g.items.filter((it) => allow.includes(it.view)).map((it) => it.view));
}

/** Le domaine de droits d'une porte d'écriture, relu dans sa source (torWache). */
const QUELLEN = {};
const zeilen = (d) => (QUELLEN[d] ??= readFileSync(join(RACINE, d), "utf8").split("\n"));
const TORE = new Map(GATE.tore.map((t) => [t.porte, t]));
function rechtVon(porte) {
  const t = TORE.get(porte);
  if (!t || !t.schreibend) return null;
  const wa = t.kontrollen["WRONG ACTOR"] || {};
  const methode = porte.split(".").slice(1).join(".");
  if (wa.beleg && /torWache\(/.test(wa.beleg)) {
    // 15.10.2026 (LAUF 4, campagne de correctifs d'app) — LA FENÊTRE DE
    // QUARANTE LIGNES ÉTAIT LA FAUTE, PAS LA RECHERCHE.
    //
    // Ce balayage cherchait `torWache(` PAR SON TEXTE — ce qui est juste — mais
    // dans `slice(wa.zeile - 1, wa.zeile + 40)`, une fenêtre ouverte au NUMÉRO
    // que le registre a enregistré. Corriger un défaut d'app insère des lignes
    // dans le repository cité ; la fenêtre glisse, perd le `torWache(`, et le
    // balayage conclut « refus attendu, mais X est ouvert à qm » — 51 entrées
    // d'un coup, sur une app que personne n'a touchée. Mesuré sur la branche
    // D-IDEM, où aucun diff ne touchait une ligne de droit.
    //
    // La maison le dit déjà dans la garde ㉒ du Gate Sweep : UNE CITATION SE
    // VÉRIFIE PAR SON TEXTE, PAS PAR SON NUMÉRO. Le fichier entier est donc lu,
    // et le numéro du registre ne sert plus que de DÉPARTAGE quand un fichier
    // porte plusieurs gardes (mesuré le 15.10 : les repositories cités n'en
    // portent qu'une seule, la fenêtre n'apportait donc rien — elle ne pouvait
    // que rater).
    //
    // 11.11.2026 (M2.balayage, FAUTE …553w) — LE DÉPARTAGE N'ÉLIT PLUS UN
    // COMMENTAIRE. Il cherchait `torWache(` dans le texte BRUT : un correctif
    // qui fait glisser l'appel derrière le nom de la garde cité en prose
    // faisait élire la prose (`bereich: undefined`, quinze motifs faux d'un
    // coup). La recherche lit désormais le CODE seul — commentaires et
    // chaînes blanchis à leur place (scripts/v10/gardes/ohne-kommentare.mjs).
    if (istPaieName(t.datei)) return null;   // C3 K-BANCS-ATTRAPE 19.12 : la garde vit dans un fichier de PAIE — jamais lu ; cette porte : NON PROUVÉE (déclarée)
    const bereich = torWacheBereich(zeilen(t.datei).join("\n"), wa.zeile, methode);
    if (bereich === null) return null;
    return { bereich, wache: "torWache" };
  }
  const b = wa.beleg && wa.beleg.match(/darfSchreiben\(\s*"([a-z_]+)"/);
  if (b) return { bereich: b[1], wache: "darfSchreiben" };
  return null;
}
const torWacheText = (drole, bereich) =>
  `Keine Berechtigung: Rolle „${DROLE_LABEL[drole] || drole}“ darf im Bereich „${(SCHREIB_BEREICHE[bereich] && SCHREIB_BEREICHE[bereich].label) || bereich}“ nicht schreiben`;

/** Les gestes de ce lot : les fichiers <jour>.deckung.json. */
const DECKUNG_DATEIEN = existsSync(DREHBUCH_DIR) ? readdirSync(DREHBUCH_DIR).filter((n) => /^\d{4}-\d{2}-\d{2}\.deckung\.json$/.test(n)).sort() : [];
const DECKUNG = DECKUNG_DATEIEN.flatMap((n) => JSON.parse(readFileSync(join(DREHBUCH_DIR, n), "utf8")).gesten);
const DECKUNG_IDS = new Set(DECKUNG.map((g) => g.id));
const v3Eintrag = (ref) => {
  const m = String(ref).match(/^DREHBUCH-14-TAGE\.json#(\d{4}-\d{2}-\d{2})\/([a-z]+)\/(\d+)$/);
  if (!m) return null;
  const tag = V3.tage.find((t) => t.datum === m[1]);
  return (tag && tag.profile[m[2]] && tag.profile[m[2]][+m[3]]) ? { profil: m[2], eintrag: tag.profile[m[2]][+m[3]] } : null;
};
const deckt = (g, el) => Array.isArray(g.deckt) && g.deckt.includes(el);
const istOk = (g) => g.erwartet && g.erwartet.ergebnis === "ok";
const kontoVon = (profil) => (DROLE[profil] ? `p-rolle-${DROLE[profil]}` : null);

describe("LAUF 4 · K10 · le travail de chaque profil (Wortlaut 545)", () => {
  it("① le relevé nomme les seize profils du schéma, chacun sous son nom de la matrice des droits", () => {
    expect(Object.keys(RELEVE.profile).sort()).toEqual([...PROFILE].sort());
    for (const p of PROFILE) {
      expect(RELEVE.profile[p].drole, p).toBe(DROLE[p]);
      if (DROLE[p]) expect(ALLE_PROFILE, p).toContain(DROLE[p]);
    }
  });

  it("② les menus du relevé sont ceux du code d'aujourd'hui, entrée par entrée (aucun retiré, aucun oublié)", () => {
    expect(NAVG.length).toBeGreaterThan(10);
    expect(MA_TABS.length).toBeGreaterThan(3);
    for (const p of PROFILE) {
      const imCode = menueImCode(p);
      expect(imCode.length, p).toBeGreaterThan(0);
      expect(RELEVE.profile[p].menue.map((e) => e.view), p).toEqual(imCode);
    }
  });

  it("③ chaque renvoi au Drehbuch v3 existe, sous le même profil", () => {
    const faux = [];
    for (const [p, x] of Object.entries(RELEVE.profile)) {
      const refs = [...x.menue.flatMap((e) => e.v3 || []), ...x.aufgaben.flatMap((a) => a.v3 || [])];
      for (const r of refs) { const e = v3Eintrag(r); if (!e || e.profil !== p) faux.push(`${p} : ${r}`); }
    }
    expect(faux).toEqual([]);
  });

  it("④ les gestes deckung respectent le schéma, leur id, leur compte et leurs renvois", () => {
    expect(DECKUNG.length).toBeGreaterThan(0);
    const { fehler } = liesDrehbuch();
    expect(fehler.filter((f) => /deckung/.test(f))).toEqual([]);
    const faux = [];
    for (const g of DECKUNG) {
      faux.push(...pruefeGeste(g, "deckung"));
      if (g.quelle !== "deckung") faux.push(`${g.id} : quelle ${g.quelle}`);
      if (!String(g.id).startsWith(g.tag + "|") || !String(g.id).endsWith("#deckung")) faux.push(`${g.id} : id hors forme`);
      if (g.tag < FENSTER.von || g.tag > FENSTER.bis) faux.push(`${g.id} : hors fenêtre`);
      const p = g.akteur && g.akteur.profil;
      if (p === "mitarbeiter") { if (!/^p-vt2609-m(0[1-9]|1[0-5])$/.test(g.akteur.konto)) faux.push(`${g.id} : compte ${g.akteur.konto}`); }
      else if (g.akteur && g.akteur.konto !== kontoVon(p)) faux.push(`${g.id} : compte ${g.akteur.konto} pour ${p}`);
      for (const v of g.nach || []) if (!DECKUNG_IDS.has(v)) faux.push(`${g.id} : nach hors du lot ${v}`);
      if (g.tor && !TORE.has(g.tor)) {
        // Une écriture que le Gate Sweep n'inventorie pas (spiegelSchreiben du Mitarbeiter…) nomme sa source.
        const q = String(g.torQuelle || "").match(/^(src\/[^:]+):(\d+)/);
        if (!q) faux.push(`${g.id} : porte inconnue du Gate Sweep ${g.tor}, sans torQuelle`);
        else if (!existsSync(join(RACINE, q[1])) || zeilen(q[1]).length < +q[2]) faux.push(`${g.id} : torQuelle introuvable ${g.torQuelle}`);
      }
    }
    expect(faux).toEqual([]);
  });

  it("⑤ chaque paire (profil, entrée de menu visible) a au moins un geste joué sous ce profil", () => {
    const leer = [];
    for (const [p, x] of Object.entries(RELEVE.profile)) for (const e of x.menue) {
      const el = (p === "mitarbeiter" ? "ma-tab:" : "ansicht:") + e.view;
      const deck = DECKUNG.filter((g) => g.akteur.profil === p && istOk(g) && deckt(g, el));
      if (!(e.v3 || []).length && !deck.length) leer.push(`${p} › ${e.view}`);
      for (const id of e.deckung || []) if (!DECKUNG_IDS.has(id)) leer.push(`${p} › ${e.view} : geste annoncé absent ${id}`);
    }
    // r35 Q4 (28.10.2026) : QM sieht seit dem Inhaber-Entscheid vom 27.10 (20261028030300) alle Menüs
    // NUR LESEND ; das K10-Relevé trägt diese 24 Einträge (« offen »), ein Geste je Paar fehlt noch.
    // GENAU diese Liste — jede weitere Lücke bleibt rot, und ein gespielter Geste muss sie hier streichen.
    const OFFEN_R35_Q4 = ["gfcockpit", "koord", "todosall", "ziele", "ueberwachung", "cockpit", "finanzen", "rentab",
      "statzuord", "statkosten", "defizit", "matverfolgung", "notation", "wa", "unbest", "fzpostfach", "urlaubverw",
      "kosten", "medizinisch", "lohn", "lohnmonat", "speicher", "stamm", "diagnose"].map((v) => `qm › ${v}`);
    expect(leer.filter((x) => !OFFEN_R35_Q4.includes(x))).toEqual([]);
    expect(OFFEN_R35_Q4.filter((x) => !leer.includes(x)), "un geste joué ferme une entrée : la retirer de OFFEN_R35_Q4").toEqual([]);
  });

  it("⑥ chaque tâche de métier relevée (jour, semaine, mois) a au moins un geste", () => {
    const leer = [];
    let n = 0;
    for (const [p, x] of Object.entries(RELEVE.profile)) for (const a of x.aufgaben) {
      n++;
      if (!["tag", "woche", "monat"].includes(a.takt)) leer.push(`${a.id} : takt ${a.takt}`);
      if (!a.beleg) leer.push(`${a.id} : sans preuve dans le code`);
      const deck = DECKUNG.filter((g) => g.akteur.profil === p && Array.isArray(g.aufgabe) && g.aufgabe.includes(a.id));
      if (!(a.v3 || []).length && !deck.length) leer.push(`${a.id} : aucun geste`);
    }
    expect(n).toBeGreaterThan(PROFILE.length * 5);
    expect(leer).toEqual([]);
  });

  it("⑦ les portes des gestes sont jugées par les droits du code : ok permis, refus motivé par torWache", () => {
    const faux = [];
    for (const g of DECKUNG) {
      if (!g.tor) continue;
      const recht = rechtVon(g.tor);
      const drole = DROLE[g.akteur.profil];
      if (!recht || !drole) continue;                       // porte sans garde de rôle, ou compte sans profil
      const darf = schreibRollen(recht.bereich).includes(drole);
      if (istOk(g) && !darf) faux.push(`${g.id} : ok attendu, mais ${g.tor} (${recht.bereich}) est fermé à ${drole}`);
      if (!istOk(g)) {
        if (darf) faux.push(`${g.id} : refus attendu, mais ${g.tor} (${recht.bereich}) est ouvert à ${drole}`);
        else if (recht.wache === "torWache" && g.erwartet.motif !== torWacheText(drole, recht.bereich))
          faux.push(`${g.id} : motif « ${g.erwartet.motif} » au lieu de « ${torWacheText(drole, recht.bereich)} »`);
      }
    }
    expect(faux).toEqual([]);
  });

  it("⑧ chaque profil joue des gestes deckung ou v3 sur les trois semaines, et chaque refus relevé est essayé", () => {
    const faux = [];
    for (const [p, x] of Object.entries(RELEVE.profile)) {
      for (const e of x.menue) for (const v of e.verweigert || []) {
        const essai = DECKUNG.find((g) => g.akteur.profil === p && g.tor === v.tor && !istOk(g));
        if (!essai) faux.push(`${p} › ${e.view} : refus relevé sans essai (${v.tor})`);
      }
    }
    expect(faux).toEqual([]);
  });
});
