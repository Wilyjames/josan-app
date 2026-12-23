// ============================================================
//  TAGESBERICHT · A10 — LE CÂBLAGE DE LA COQUE (docs/tagesbericht/A10-APP-PATCH.md) et LA PORTE (index.js).
//  App.jsx se prend par jeton : A10 livre les remplacements exacts, ce banc les rejoue.
//   ① le patch se pose : chaque « avant » est la ligne N d'App.jsx (ou chaque « après » une fois posé),
//     remplacement seul (le nombre de lignes ne bouge pas), les épingles des autres bancs tiennent
//   ② clé AUS : la session (menu, écran) et la nav peinte sont celles d'hier, à l'identique
//   ③ clé AN : « tagesbericht » au profil principal seulement ; « tagesberichte_team » pour la leitung seulement
//   ④ les vues : montées seulement par leur nom ; les deux écrans dans UN morceau ; le forçage local de démo
//     n'existe qu'en DEV, sous ?demo=dispo&tagesbericht=an
//   ④bis la bande : enteteVueAn des deux vues sous ui:entete_alle an / aus (copie du module posé, trois variantes)
//   ④ter le départ voulu : AuthGate.jsx (54, 921) appelle alleEntwuerfeLoeschen() dans signOut() seulement ;
//     SIGNED_OUT (423) et beiSitzungTot (450, 401) ne bougent pas : une session expirée garde les brouillons (TB.2 N2)
//   ⑤ index.js réexporte MeinTagesbericht, TagesberichteTeam et schalter.js (et useTagesberichtSchalter quand A3 le livre)
//  Doubles : tagesberichtMenue / tagesberichtNav (A3) sont joués par des doubles au contrat (§5).
//  A10e (25.11.2026) — DEUX ÉTATS admis (aide _patchStand.js) : « offen » (rien de posé : tout comme avant) ou
//  « gesetzt » (jeton 38c00245e8 : A10 PUIS A12 posés sur App.jsx, enteteModell.js, AuthGate.jsx). Posé, la base
//  d'hier se reconstruit en défaisant A12 puis A10 (chaque « après » mot pour mot à sa ligne), et TOUTES les
//  assertions ci-dessous jouent sur cette base (ZEILEN, VORHER, GEPATCHT = base + A10, GATE, enteteModell) ;
//  en plus, le fichier vivant doit être base + A10 + A12 aux octets près, et la base garder son empreinte d'hier.
//  Tout autre état (partiel, A10 sans A12, ligne changée ailleurs) : rouge au premier test de ①, en clair.
//  A-ersatz (25.11.2026, AX) : troisième couche, AERSATZ (docs/tagesbericht/AERSATZ-APP-PATCH.md, App.jsx l.6126
//  seule) ; « gesetzt » = base + A10 + A12 + AERSATZ, et « A10 + A12 sans AERSATZ » est rouge comme A10 sans A12.
//  ⑥ (FIX5) : la prose des docs (hors blocs) dit les vrais comptes de lignes et la liste par défaut du Stand.
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi } from "vitest";
import { istAdmin, istProfil, droleListe } from "../../../lib/roles.js";
import { gfMenuGruppe } from "../../koordination/gfKontrolle.js";
import { projektierungNav } from "../../projektierung/schalter.js";
import { patchStand } from "./_patchStand.js";

const ROOT = process.cwd();
const lies = (...t) => fs.readFileSync(path.join(ROOT, ...t), "utf8");
const STAND = patchStand();
/** La coque d'hier : le fichier vivant (« offen ») ou sa base reconstruite en défaisant A12 puis A10 (« gesetzt »). */
const ZEILEN = STAND.dateien.app.basisZeilen;
/** App.jsx tel qu'il est sur le disque (« gesetzt » : base + A10 + A12). */
const LIVE = STAND.dateien.app.live;
const PATCH = lies("docs", "tagesbericht", "A10-APP-PATCH.md");

/** Les blocs du patch : { n, vorher, nachher }. */
function bloecke() {
  const out = [];
  const re = /## Ligne (\d+)\n[\s\S]*?#### avant\n\n~~~~text\n([\s\S]*?)\n~~~~\n\n#### après\n\n~~~~text\n([\s\S]*?)\n~~~~/g;
  for (const m of PATCH.matchAll(re)) out.push({ n: Number(m[1]), vorher: m[2], nachher: m[3] });
  return out;
}
const B = bloecke();
const block = (n) => B.find((b) => b.n === n);
/** La base d'hier + A10 (sans A12) ; VORHER = la base d'hier elle-même. */
const GEPATCHT = ZEILEN.map((z, i) => { const b = B.find((x) => x.n === i + 1); return b && z === b.vorher ? b.nachher : z; }).join("\n");
const VORHER = ZEILEN.map((z, i) => { const b = B.find((x) => x.n === i + 1); return b && z === b.nachher ? b.vorher : z; }).join("\n");

// ---------------------------------------------------------------- doubles d'A3 (schalter.js, lu sur la branche d'intégration)
const VUE = "tagesbericht", TEAM = "tagesberichte_team", GRUPPE = "TAGESBERICHT";
let AN = false;
const tagesberichtMenue = vi.fn((menu, drole, { istHauptprofil = false, istLeitung = false } = {}) => {
  if (!Array.isArray(menu) || !AN || !istProfil(drole)) return menu;
  const neu = [];
  if (istHauptprofil === true && !menu.includes(VUE)) neu.push(VUE);
  if (istLeitung === true && !menu.includes(TEAM)) neu.push(TEAM);
  return neu.length ? [...menu, ...neu] : menu;
});
const hatKonto = (g) => Array.isArray(g) && Array.isArray(g[1]) && g[1].some((it) => it && it[0] === "konto");
const tagesberichtNav = vi.fn((nav, allow, icon) => {
  if (!Array.isArray(nav) || !Array.isArray(allow) || !AN) return nav;
  const e = [];
  if (allow.includes(VUE)) e.push([VUE, "Mein Tagesbericht", icon]);
  if (allow.includes(TEAM)) e.push([TEAM, "Tagesberichte Team", icon]);
  if (!e.length) return nav;
  const k = nav.findIndex(hatKonto);
  return k === -1 ? [...nav, [GRUPPE, e]] : [...nav.slice(0, k), [GRUPPE, e], ...nav.slice(k)];
});
const tagesberichtHauptprofil = (account, drole) => {
  if (!account || !istProfil(drole)) return false;
  if (account.role != null && account.role !== "disposition") return false;
  return (istProfil(account.drole) ? account.drole : droleListe(account)[0]) === drole;
};

// ---------------------------------------------------------------- les fragments, rejoués
const ANKER_SITZUNG = "ansicht:gewaehlteAnsicht});";
const ANKER_NAV = "const[menuOpen,setMenuOpen]=useState(false);";
const nachAnker = (zeile, anker) => { const rest = zeile.slice(zeile.indexOf(anker) + anker.length); const ende = rest.indexOf("   /*"); return ende === -1 ? rest : rest.slice(0, ende); };
const SITZUNG_NEU = nachAnker(block(4037).nachher, ANKER_SITZUNG);
const NAV_NEU = nachAnker(block(4041).nachher, ANKER_NAV);
function sitzungSpielen({ menu, drole, ansicht = null, start = "lage", gewaehlt = null, account = null, code = SITZUNG_NEU }) {
  const sitzung = { drole, entzogen: false, menu, start, ansicht: ansicht ?? start, schreibt: [] };
  new Function("sitzung", "props", "gewaehlteAnsicht", "istAdmin", "tagesberichtMenue", "tagesberichtHauptprofil", code)(
    sitzung, { account, droleList: account ? droleListe(account) : null }, gewaehlt, istAdmin, tagesberichtMenue, tagesberichtHauptprofil);
  return sitzung;
}
const NAVG = [
  ["SMART", [["lage", "Lage", "i"], ["assistent", "Josan-Assistent", "i"]]],
  ["GESCHÄFTSFÜHRUNG", [["gfcockpit", "Zahlen-Cockpit", "i"], ["berichte", "Berichte", "i"]]],
  ["PLANUNG", [["plan", "Wochenplan", "i"]]],
  ["MEINE AUFGABEN", [["todos", "Meine Aufgaben", "i"]]],
  ["TEAM", [["konto", "Mein Konto", "i"]]],
];
const I = { doc: "icon-doc", check: "icon-check", chart: "icon-chart" };
/** La ligne 4040 (le NAV de la maison, intacte), puis la fin de la ligne 4041 (posée ou non). */
function navSpielen(allow, { drole = "teamleiter", mitModul = true } = {}) {
  const code = `${ZEILEN[4039]}\n${mitModul ? NAV_NEU : ""}\nreturn NAV;`;
  return new Function("NAVG", "gfMenuGruppe", "kastenKarte", "I", "allow", "drole", "projektierungNav", "tagesberichtNav", code)(
    NAVG, gfMenuGruppe, () => ({}), I, allow, drole, projektierungNav, tagesberichtNav);
}
const hat = (nav, v) => nav.some(([, items]) => items.some((it) => it[0] === v));

describe("① le patch se pose", () => {
  it("l'état des trois fichiers : « offen » (rien de posé) ou « gesetzt » (A10, A12 puis AERSATZ, mot pour mot) — rien d'autre", () => {
    expect(STAND.fehler, `état « ${STAND.zustand} »`).toEqual([]);
    expect(["offen", "gesetzt"]).toContain(STAND.zustand);
    for (const d of Object.values(STAND.dateien)) {
      expect(d.zustand, d.pfad).toBe(STAND.zustand);
      if (STAND.zustand === "offen") expect(d.live, `${d.pfad} : rien de posé, la base est le fichier vivant`).toBe(d.basis);
      else {
        // le fichier vivant = base + A10 + A12 + AERSATZ + C (C-APP-PATCH, l.6127) + C2 (l.200, 4524, 4577) + SIGNALE (l.6127) + HERKUNFT (M9, l.6127) + HINTORANGE (M9, l.12201, 15039) + B6BIS (M9, l.74, 13024) + L1PLAN (L1 30.11, l.413, 8882, 8908, 21582) + AUDITA1 (audit A1, l.332, 20067),
        // aux octets près, et seules les lignes nommées diffèrent
        const hin = d.basisZeilen.map((z, i) => { for (const plan of [d.a10, d.a12, d.aersatz, d.c, d.c2, d.signale, d.herkunft, d.hintorange, d.b6bis, d.l1plan, d.audita1, d.f2flotte || [], d.krankoffen, d.g2msgs || [], d.gespraech2 || [], d.mobilb || [], d.meinzwilling || [], d.rechnungnr || [], d.z1modulband || [], d.z1luecken || [], d.z1r7 || [], d.vorspeichern || [], d.z1audit || [], d.z1machat || [], d.z1klartext || [], d.z1antragmodal || [], d.n2ecrans || [], d.f5b || [], d.q10a11y || [], d.z1l202 || [], d.z1wirkung || [], d.v394 || [], d.entlasten || [], d.wochenplan1215 || []]) { const b = plan.find((x) => x.n === i + 1); if (b && z === b.vorher) z = b.nachher; } return z; }).join("\n");   // M9 B6bis-2 (30.11) : + B6BIS (docs/einsatzsteuerung/B6BIS-APP-PATCH.md, l.74 et l.13024) (hier : jusqu'à HINTORANGE) ; L1 (30.11) : + L1PLAN (L1PLAN-APP-PATCH.md, l.413, 8882, 8908, 21582), après B6BIS   // M9 C24-2 (30.11) : + GESPRAECH2 (GESPRAECH2-APP-PATCH.md, l.403 et l.13540) (hier : jusqu'à G2MSGS)
        expect(hin === d.live, `${d.pfad} : base + A10 + A12 + AERSATZ + C + C2 + SIGNALE + HERKUNFT + HINTORANGE + B6BIS + L1PLAN + AUDITA1 + F2FLOTTE + KRANKOFFEN + G2MSGS + GESPRAECH2 + MOBILB + MEINZWILLING + RECHNUNGNR = fichier vivant`).toBe(true);   // M10-L (06.12, mission 21 pt 4) : + RECHNUNGNR (l.17071, 17347, 17353), après MEINZWILLING   // MEINZWILLING (05.12, arbitrage M3) : + la couche, après MOBILB (l.719, 6129)   // vague 3 F2 (30.11) : + F2FLOTTE (F2FLOTTE-APP-PATCH.md, l.7746, 7754), après AUDITA1   // M9 C24-2 (30.11) : + GESPRAECH2 (GESPRAECH2-APP-PATCH.md, l.403 et l.13540) (hier : jusqu'à G2MSGS)
        const diff = d.basisZeilen.map((z, i) => (z === d.liveZeilen[i] ? null : i + 1)).filter(Boolean);
        expect(diff, d.pfad).toEqual([...new Set([...d.a10, ...d.a12, ...d.aersatz, ...d.c, ...d.c2, ...d.signale, ...d.herkunft, ...d.hintorange, ...d.b6bis, ...d.l1plan, ...d.audita1, ...(d.f2flotte || []), ...d.krankoffen, ...(d.g2msgs || []), ...(d.gespraech2 || []), ...(d.mobilb || []), ...(d.meinzwilling || []), ...(d.rechnungnr || []), ...(d.z1modulband || []), ...(d.z1luecken || []), ...(d.z1r7 || []), ...(d.vorspeichern || []), ...(d.z1audit || []), ...(d.z1machat || []), ...(d.z1klartext || []), ...(d.z1antragmodal || []), ...(d.n2ecrans || []), ...(d.f5b || []), ...(d.q10a11y || []), ...(d.z1l202 || []), ...(d.z1wirkung || []), ...(d.v394 || []), ...(d.entlasten || []), ...(d.wochenplan1215 || [])].map((b) => b.n))].sort((x, y) => x - y));   // M9 B6bis-2 (30.11) : + B6BIS (docs/einsatzsteuerung/B6BIS-APP-PATCH.md, l.74 et l.13024) (hier : jusqu'à HINTORANGE) ; L1 (30.11) : + L1PLAN (L1PLAN-APP-PATCH.md, l.413, 8882, 8908, 21582), après B6BIS   // M9 C24-2 (30.11) : + GESPRAECH2 (GESPRAECH2-APP-PATCH.md, l.403 et l.13540) (hier : jusqu'à G2MSGS)
      }
    }
  });

  it("quatre remplacements, chacun sur la ligne qu'il nomme, aucun ajout de ligne", () => {
    expect(B.map((b) => b.n)).toEqual([717, 4037, 4041, 6127]);
    for (const b of B) {
      // sur la coque d'hier (posé : la base reconstruite), chaque « avant » est à sa ligne — strictement
      expect(ZEILEN[b.n - 1] === b.vorher, `ligne ${b.n} : l'« avant » d'A10 sur la coque d'hier`).toBe(true);
      expect(b.vorher.includes("\n") || b.nachher.includes("\n"), `ligne ${b.n} : une ligne pour une ligne`).toBe(false);
      expect(b.nachher).not.toBe(b.vorher);
    }
    expect(GEPATCHT.split("\n").length).toBe(ZEILEN.length);
    expect(VORHER.split("\n").length).toBe(ZEILEN.length);
    // seules ces lignes changent
    const vor = VORHER.split("\n");
    const diff = GEPATCHT.split("\n").map((z, i) => (z === vor[i] ? null : i + 1)).filter(Boolean);
    expect(diff).toEqual([717, 4037, 4041, 6127]);
  });

  it("les épingles des autres bancs tiennent sur la coque posée", () => {
    for (const s of [
      "export const dispoSitzung=({drole,droleList=null,ansicht=null,schreibRechte=null}={})=>{",
      "const sitzung=dispoSitzung({drole,droleList:props.droleList,ansicht:gewaehlteAnsicht});",
      "useProjektierungSchalter();const sitzung=dispoSitzung(",
      "const allow=sitzung.menu;",
      "const view=sitzung.ansicht;",
      "const menu=ansichtenVon(wirksam);",
      "const wirksam=gueltig?drole:(frisch[0]||KEIN_PROFIL);",
      "  return((menu)=>({",
      "  }))(projektierungMenue(menu,wirksam));\n",
      "    drole:wirksam,entzogen:!gueltig,menu,start,\n",
      "    ansicht:ansicht&&menu.includes(ansicht)?ansicht:start,\n",
      "const NAV=NAVG.map(([grp,items])=>[grp,gfMenuGruppe(drole,grp,(",
      "  const NAV=projektierungNav((()=>{  const NAV=NAVG.map(([grp,items])=>[grp,gfMenuGruppe(drole,grp,(",
      ".filter(it=>allow.includes(it[0]))]).filter(g=>g[1].length);return NAV;})(),allow,I.doc);",
      "const[gewaehlteAnsicht,setView]=useState(()=>startAnsicht(drole));",
      "const SonstigeAntraegeBereich=faul(()=>import(\"../modules/antraege/components/SonstigeAntraegeBereich.jsx\"));",
      "week={week} lnState={props.lnState} mitarbeiter={data.stammdaten.mitarbeiter}/>}",
    ]) expect(GEPATCHT, s).toContain(s);
    // le module projektierung reste nommé sur ses 7 lignes (son banc les compte)
    expect(GEPATCHT.split("\n").filter((z) => /rojektierung/.test(z)).length).toBe(VORHER.split("\n").filter((z) => /rojektierung/.test(z)).length);
  });

  it("ligne 4037 : useTagesberichtSchalter() appelé à côté de useProjektierungSchalter(), sans condition, une fois", () => {
    const z = block(4037).nachher;
    expect(z.startsWith("  useTagesberichtSchalter();useProjektierungSchalter();const sitzung=dispoSitzung({drole,droleList:props.droleList,ansicht:gewaehlteAnsicht});")).toBe(true);
    expect(z.slice(2)).toBe("useTagesberichtSchalter();" + block(4037).vorher.slice(2) + SITZUNG_NEU + z.slice(z.indexOf("   /* Tagesbericht A10")));
    expect(GEPATCHT.split("useTagesberichtSchalter()").length - 1).toBe(1);
    expect(block(717).nachher).toMatch(/import\{[^}]*\buseTagesberichtSchalter\b[^}]*\}from"\.\.\/modules\/tagesbericht\/schalter\.js";/);
  });

  it("ni roles.js ni styles.js ne nomment le module ; aucune vue neuve dans la matrice", () => {
    expect(lies("src", "lib", "roles.js")).not.toMatch(/tagesbericht/i);
    expect(VORHER).not.toMatch(/tagesbericht/i);
    // posé : le module n'est nommé QUE sur les lignes des patchs (6126 : AERSATZ, tagesberichtHaupt / tagesberichtHauptprofil)
    expect(LIVE.split("\n").map((z, i) => (/tagesbericht/i.test(z) ? i + 1 : null)).filter(Boolean))
      .toEqual(STAND.zustand === "gesetzt" ? [717, 719, 4037, 4041, 6126, 6127] : []);   // MEINZWILLING (05.12, arbitrage M3) : l.719, le morceau index.js à la demande
    expect(PATCH).not.toMatch(/Co-Authored|Claude-Session/);
  });
});

describe("② clé AUS : la coque d'hier", () => {
  it("la session garde le même menu (même objet) et le même écran, pour tout profil", () => {
    AN = false;
    for (const [drole, menu] of [["master", ["lage", "todos", "konto"]], ["chefin", ["gfcockpit", "todos"]], ["teamleiter", ["koord"]], ["kein_profil", []]]) {
      const s = sitzungSpielen({ menu, drole, gewaehlt: VUE, account: { role: "disposition", drole } });
      expect(s.menu, drole).toBe(menu);
      expect(s.ansicht, drole).toBe("lage");
    }
  });

  it("la nav peinte est celle de la ligne 4040 seule, à l'identique ; NAV n'est pas touché", () => {
    AN = false;
    const allow = ["lage", "gfcockpit", "berichte", "plan", "todos", "konto"];
    for (const drole of ["teamleiter", "chefin", "master"]) {
      expect(navSpielen(allow, { drole }), drole).toEqual(navSpielen(allow, { drole, mitModul: false }));
      expect(navSpielen([...allow, VUE, TEAM], { drole }), "une allow qui porterait les vues ne fait rien sans la clé").toEqual(navSpielen([...allow, VUE, TEAM], { drole, mitModul: false }));
    }
  });
});

describe("③ clé AN : le bon menu pour le bon profil", () => {
  it("profil principal d'un compte bureau : « Mein Tagesbericht » ; sans sonder.vollzugriff, pas d'équipe", () => {
    AN = true;
    tagesberichtMenue.mockClear();
    const s = sitzungSpielen({ menu: ["koord", "todos", "konto"], drole: "teamleiter", gewaehlt: VUE, account: { role: "disposition", drole: "teamleiter", droles: ["teamleiter", "lohn"] } });
    expect(tagesberichtMenue).toHaveBeenCalledWith(["koord", "todos", "konto"], "teamleiter", { istHauptprofil: true, istLeitung: false });
    expect(s.menu).toEqual(["koord", "todos", "konto", VUE]);
    expect(s.ansicht, "l'écran choisi s'ouvre").toBe(VUE);
    const nav = navSpielen(s.menu);
    expect(nav.map((g) => g[0])).toEqual(["MEINE AUFGABEN", GRUPPE, "TEAM"]);
    expect(nav.find((g) => g[0] === GRUPPE)[1]).toEqual([[VUE, "Mein Tagesbericht", I.doc]]);
    expect(hat(nav, TEAM)).toBe(false);
  });

  it("un profil secondaire du même compte ne voit pas « Mein Tagesbericht » ; un compte Mitarbeiter jamais", () => {
    AN = true;
    tagesberichtMenue.mockClear();
    const s = sitzungSpielen({ menu: ["lohnmonat"], drole: "lohn", gewaehlt: VUE, account: { role: "disposition", drole: "teamleiter", droles: ["teamleiter", "lohn"] } });
    expect(tagesberichtMenue.mock.calls[0][2]).toEqual({ istHauptprofil: false, istLeitung: false });
    expect(s.menu).toEqual(["lohnmonat"]);
    expect(s.ansicht, "la vue hors menu retombe sur l'accueil").toBe("lage");
    tagesberichtMenue.mockClear();
    sitzungSpielen({ menu: [], drole: "lohn", account: null });
    expect(tagesberichtMenue.mock.calls[0][2].istHauptprofil, "sans compte : personne n'est principal").toBe(false);
    tagesberichtMenue.mockClear();
    sitzungSpielen({ menu: [], drole: "lohn", account: { role: "mitarbeiter", drole: "lohn" } });
    expect(tagesberichtMenue.mock.calls[0][2].istHauptprofil).toBe(false);
  });

  it("la leitung (chefin, master) : les deux vues, dans le groupe du module juste avant « Mein Konto »", () => {
    AN = true;
    for (const drole of ["chefin", "master"]) {
      tagesberichtMenue.mockClear();
      const s = sitzungSpielen({ menu: ["gfcockpit", "berichte", "todos", "konto"], drole, gewaehlt: TEAM, account: { role: "disposition", drole } });
      expect(tagesberichtMenue.mock.calls[0][2], drole).toEqual({ istHauptprofil: true, istLeitung: true });
      expect(s.ansicht).toBe(TEAM);
      const nav = navSpielen(s.menu, { drole });
      expect(nav.map((g) => g[0]), drole).toEqual(["GESCHÄFTSFÜHRUNG", "MEINE AUFGABEN", GRUPPE, "TEAM"]);
      expect(nav.find((g) => g[0] === GRUPPE)[1].map((x) => x[0]), drole).toEqual([VUE, TEAM]);
    }
    // la leitung sur un profil secondaire : l'équipe seulement
    tagesberichtMenue.mockClear();
    const s = sitzungSpielen({ menu: ["gfcockpit", "konto"], drole: "chefin", account: { role: "disposition", drole: "teamleiter", droles: ["teamleiter", "chefin"] } });
    expect(s.menu).toEqual(["gfcockpit", "konto", TEAM]);
    AN = false;
  });
});

describe("④ les vues, le morceau, la démo locale", () => {
  it("les vues ne se montent que par leur nom ; les deux écrans viennent de index.js, chargé à la demande", () => {
    const z = block(6127).nachher;
    expect(z).toContain('{view==="tagesbericht"&&<MeinTagesbericht profil={null} nurLesen={false}/>}');
    expect(z).toContain('{view==="tagesberichte_team"&&<TagesberichteTeam/>}');
    const m = block(717).nachher;
    expect(m).toContain('const MeinTagesbericht=faul(()=>import("../modules/tagesbericht/index.js").then((m)=>({default:m.MeinTagesbericht})));');
    expect(m).toContain('const TagesberichteTeam=faul(()=>import("../modules/tagesbericht/index.js").then((m)=>({default:m.TagesberichteTeam})));');
    expect(m).toContain('import{tagesberichtMenue,tagesberichtNav,istHauptprofil as tagesberichtHauptprofil,useTagesberichtSchalter}from"../modules/tagesbericht/schalter.js";');
    // index.js n'est importé en dur nulle part : un seul morceau, à la demande
    expect(GEPATCHT).not.toMatch(/from\s*"\.\.\/modules\/tagesbericht\/index\.js"/);
    expect(GEPATCHT).not.toMatch(/modules\/tagesbericht\/components\//);
    // posé (A12 par-dessus) : index.js toujours à la demande ; le seul écran tiré de components/ est le Stand d'A12, dans SON morceau
    expect(LIVE).not.toMatch(/from\s*"\.\.\/modules\/tagesbericht\/index\.js"/);
    expect(LIVE.split("modules/tagesbericht/components/").length - 1).toBe(STAND.zustand === "gesetzt" ? 1 : 0);
    if (STAND.zustand === "gesetzt") expect(LIVE).toContain('const TagesberichtStand=faul(()=>import("../modules/tagesbericht/components/ErfassungsStand.jsx"));');
    // aucun import de la paie par le câblage
    for (const b of B) expect(b.nachher.slice(b.vorher.length > 0 && b.nachher.startsWith(b.vorher) ? b.vorher.length : 0)).not.toMatch(/lohn\/|abwesenheit\/|zeitbefund\/|stundenzettel/i);
  });

  it("le forçage de démo : DEV seulement, ?demo=dispo (ou ?dev=dispo) ET &tagesbericht=an", () => {
    const m = block(717).nachher;
    const stelle = m.slice(m.indexOf("if(import.meta.env.DEV"), m.indexOf("   /* Tagesbericht A10"));
    expect(stelle).toMatch(/^if\(import\.meta\.env\.DEV&&.*tagesberichtDemoKarte\(\{"tagesbericht:modul":"an"\}\);$/);
    const spielen = (dev, search) => {
      const karte = vi.fn();
      new Function("DEV", "location", "tagesberichtDemoKarte", stelle.replace("import.meta.env.DEV", "DEV"))(dev, { search }, karte);
      return karte.mock.calls;
    };
    expect(spielen(true, "?demo=dispo&tagesbericht=an")).toEqual([[{ "tagesbericht:modul": "an" }]]);
    expect(spielen(true, "?dev=dispo&tagesbericht=an")).toEqual([[{ "tagesbericht:modul": "an" }]]);
    expect(spielen(false, "?demo=dispo&tagesbericht=an"), "jamais au build").toEqual([]);
    expect(spielen(true, "?demo=dispo")).toEqual([]);
    expect(spielen(true, "?tagesbericht=an")).toEqual([]);
    expect(spielen(true, "?demo=ma&tagesbericht=an")).toEqual([]);
    expect(spielen(true, "?demo=dispo&tagesbericht=ein")).toEqual([]);
    expect(m).toContain('import{_readFromFuerBank as tagesberichtDemoKarte}from"../data/backendFlag.js";');
  });
});

describe("④bis la bande du Ressort (enteteModell.js, seconde pièce du patch)", () => {
  const m = PATCH.match(/## enteteModell\.js · ligne (\d+)\n[\s\S]*?#### avant\n\n~~~~text\n([\s\S]*?)\n~~~~\n\n#### après\n\n~~~~text\n([\s\S]*?)\n~~~~/);
  // la base d'hier de enteteModell.js (posé : reconstruite en défaisant A12 puis A10) et le fichier vivant
  const EM_BASIS = STAND.dateien.entete.basisZeilen, EM_LIVE = STAND.dateien.entete.liveZeilen;
  it("une ligne remplacée : les deux vues du module entrent dans ENTETE_ALLE_VIEWS (n°1058), MODELL ne bouge pas", () => {
    expect(m).toBeTruthy();
    const em = EM_BASIS;
    const n = Number(m[1]);
    expect(n).toBe(25);
    expect(em[n - 1] === m[2], "l'« avant » sur la base d'hier").toBe(true);
    expect(em.length).toBe(EM_LIVE.length);
    expect(m[2]).toBe('export const ENTETE_ALLE_VIEWS = Object.freeze(["material", "matverfolgung", "fahrgemeinschaft", "msgs", "ln", "projektierung", "lage"]);');
    expect(m[3]).toBe('export const ENTETE_ALLE_VIEWS = Object.freeze(["material", "matverfolgung", "fahrgemeinschaft", "msgs", "ln", "projektierung", "lage", "tagesbericht", "tagesberichte_team"]);');
    expect(PATCH).not.toMatch(/## enteteModell\.js · ligne 17/);
    expect(PATCH).toContain("entete-alle-1058.test.jsx:27");
    expect(PATCH).toContain('    expect(M.ENTETE_ALLE_VIEWS).toEqual(["material", "matverfolgung", "fahrgemeinschaft", "msgs", "ln", "projektierung", "lage", "tagesbericht", "tagesberichte_team"]);');
  });

  it("tranché par banc : enteteVueAn pour les deux vues, module posé dans une copie, sous 1058 an ET aus (et 1055 an / absente)", async () => {
    const quelle = EM_BASIS;
    const n = Number(m[1]);
    const MODELL_NEU = (z) => z.replace('["fuel", "unterkunft", "projekte"]', '["fuel", "unterkunft", "projekte", "tagesbericht", "tagesberichte_team"]');
    const varianten = {
      modell: quelle.map((z, i) => (i === 16 ? MODELL_NEU(z) : z)),
      alle: quelle.map((z, i) => (i === n - 1 && z === m[2] ? m[3] : z)),
    };
    varianten.beide = varianten.alle.map((z, i) => (i === 16 ? MODELL_NEU(z) : z));
    if (STAND.zustand === "gesetzt") varianten.live = EM_LIVE;   // posé : le fichier vivant (A10 + A12) se joue aussi
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tb-entete-"));
    const absolut = (txt) => txt.replace(/from "\.\.\/\.\.\/data\/backendFlag\.js"/, `from ${JSON.stringify(path.join(ROOT, "src", "data", "backendFlag.js"))}`)
      .replace(/from "\.\/modulBereiche\.js"/, `from ${JSON.stringify(path.join(ROOT, "src", "modules", "gemeinsam", "modulBereiche.js"))}`);
    const F = await import("../../../data/backendFlag.js");
    const KARTEN = { keine: {}, prod_heute: { "ui:entete_modell_1123": "an" }, nur_1058: { "ui:entete_alle_1123": "an" }, beide_an: { "ui:entete_modell_1123": "an", "ui:entete_alle_1123": "an" }, "1058_aus": { "ui:entete_modell_1123": "an", "ui:entete_alle_1123": "aus" } };
    const tafel = {};
    try {
      for (const [name, zeilen] of Object.entries(varianten)) {
        const datei = path.join(tmp, `enteteModell-${name}.mjs`);
        fs.writeFileSync(datei, absolut(zeilen.join("\n")));
        const M = await import(/* @vite-ignore */ datei);
        tafel[name] = {};
        for (const [k, karte] of Object.entries(KARTEN)) {
          F._readFromFuerBank(karte);
          tafel[name][k] = [M.enteteVueAn("tagesbericht"), M.enteteVueAn("tagesberichte_team"), M.enteteVueAn("fuel"), M.enteteVueAn("lage")];
        }
      }
    } finally { F._readFromFuerBank(null); fs.rmSync(tmp, { recursive: true, force: true }); }
    const zwei = (b, fuel, lage) => [b, b, fuel, lage];
    // ALLE (ce patch) : les deux vues suivent 1058 et elle seule ; 1055 et les autres vues inchangées
    expect(tafel.alle).toEqual({ keine: zwei(false, false, false), prod_heute: zwei(false, true, false), nur_1058: zwei(true, false, true), beide_an: zwei(true, true, true), "1058_aus": zwei(false, true, false) });
    // MODELL seul (patch d'avant) : 1058 an ne les allume pas — TB.2 a raison
    expect(tafel.modell.nur_1058).toEqual(zwei(false, false, true));
    expect(tafel.modell.prod_heute).toEqual(zwei(true, true, false));
    // les deux listes : 1055 décide (lue d'abord), 1058 seule ne les allume pas
    expect(tafel.beide.nur_1058).toEqual(zwei(false, false, true));
    // posé : le fichier vivant se comporte comme ALLE pour les deux vues (A12 n'ajoute que tagesbericht_stand)
    if (STAND.zustand === "gesetzt") expect(tafel.live).toEqual(tafel.alle);
  });
});

describe("④ter le départ voulu (AuthGate.jsx, troisième pièce du patch) : seul « Abmelden » efface les brouillons (TB.2 N2)", () => {
  // la base d'hier de AuthGate.jsx (posé : reconstruite en défaisant A10) ; le fichier vivant doit être `gesetzt`
  const GATE = STAND.dateien.gate.basisZeilen;
  const AB = [...PATCH.matchAll(/## AuthGate\.jsx · ligne (\d+)\n[\s\S]*?#### avant\n\n~~~~text\n([\s\S]*?)\n~~~~\n\n#### après\n\n~~~~text\n([\s\S]*?)\n~~~~/g)]
    .map((m) => ({ n: Number(m[1]), vorher: m[2], nachher: m[3] }));
  // le patch posé MOT POUR MOT sur une copie en mémoire (AuthGate.jsx lui-même n'est jamais édité)
  const gesetzt = GATE.map((z, i) => { const b = AB.find((x) => x.n === i + 1); return b && z === b.vorher ? b.nachher : z; });
  const ab = (n) => AB.find((b) => b.n === n);
  const PURGE = "alleEntwuerfeLoeschen();";
  // un corps de fonction / de branche dans la copie posée : de la ligne d'ouverture à la première fermeture à son retrait
  const block = (offen, zu) => {
    const i = gesetzt.findIndex((z) => offen.test(z));
    const einzug = i < 0 ? "" : gesetzt[i].match(/^\s*/)[0];
    const j = gesetzt.findIndex((z, k) => k > i && z.startsWith(einzug + zu) && !z.startsWith(einzug + " "));
    return { von: i + 1, bis: j + 1, zeilen: i < 0 || j < 0 ? [] : gesetzt.slice(i + 1, j) };
  };
  const SIGNED_OUT = block(/^\s*if \(event === "SIGNED_OUT"\) \{$/, "}");
  const SITZUNG_TOT = block(/^\s*const beiSitzungTot = \(\) => \{$/, "};");
  const SIGN_OUT = block(/^\s*const signOut = async \(\) => \{$/, "};");

  it("deux lignes remplacées mot pour mot (54, 921), aucune insertion ; 423 et 450 hors du patch", () => {
    expect(AB.map((b) => b.n)).toEqual([54, 921]);
    for (const b of AB) {
      expect(GATE[b.n - 1] === b.vorher, `ligne ${b.n} : l'« avant » sur la base d'hier`).toBe(true);
      expect(b.nachher.includes("\n")).toBe(false);
    }
    expect(gesetzt.length).toBe(GATE.length);
    // posé : le fichier vivant est EXACTEMENT la copie posée ici (aux octets près) ; pas posé : la base elle-même
    expect(STAND.dateien.gate.live === (STAND.zustand === "gesetzt" ? gesetzt.join("\n") : GATE.join("\n")), `AuthGate.jsx « ${STAND.zustand} »`).toBe(true);
    expect(ab(54).nachher.startsWith(ab(54).vorher + " import { alleEntwuerfeLoeschen } from \"./modules/tagesbericht/entwurfAblage.js\";")).toBe(true);
    expect(ab(921).nachher).toBe(ab(921).vorher.replace("kontoWerteVergessen(); kopfBasisVergessen();", "kontoWerteVergessen(); kopfBasisVergessen(); " + PURGE));
    expect(ab(921).vorher.startsWith("    if (abmeldeFehler) absichtFallenLassen(abmeldungGewollt); spiegelVergessen(); kontoWerteVergessen(); kopfBasisVergessen();")).toBe(true);
    for (const n of [423, 450]) expect(gesetzt[n - 1], `ligne ${n}`).toBe(GATE[n - 1]);
    const text = gesetzt.join("\n");
    expect(text.split(PURGE).length - 1).toBe(1);
    // l'épingle de s17 (hotfix-1115) : la suite des trois oublis reste écrite 4 fois ; celle de g32 tient
    expect(text.split("spiegelVergessen(); kontoWerteVergessen(); kopfBasisVergessen();").length - 1).toBe(4);
    expect(text).toMatch(/absichtFallenLassen\(abmeldungGewollt\); spiegelVergessen\(\); kontoWerteVergessen\(\);/);
  });

  it("la purge est dans signOut() (le clic « Abmelden ») seulement : rien dans la branche SIGNED_OUT ni dans beiSitzungTot", () => {
    for (const [name, b] of [["SIGNED_OUT", SIGNED_OUT], ["beiSitzungTot", SITZUNG_TOT], ["signOut", SIGN_OUT]]) expect(b.zeilen.length, name).toBeGreaterThan(3);
    expect(SIGNED_OUT.von).toBeLessThan(423); expect(SIGNED_OUT.bis).toBeGreaterThan(423);
    expect(SITZUNG_TOT.von).toBeLessThan(450); expect(SITZUNG_TOT.bis).toBeGreaterThan(450);
    expect(SIGN_OUT.von).toBeLessThan(921); expect(SIGN_OUT.bis).toBeGreaterThan(921);
    expect(SIGNED_OUT.zeilen.some((z) => z.includes("alleEntwuerfeLoeschen"))).toBe(false);
    expect(SITZUNG_TOT.zeilen.some((z) => z.includes("alleEntwuerfeLoeschen"))).toBe(false);
    const wo = gesetzt.map((z, i) => (z.includes(PURGE) ? i + 1 : null)).filter(Boolean);
    expect(wo).toEqual([921]);
    // le départ voulu : la ligne 921 suit l'appel à la porte d'authentification et vient avant la fin de signOut()
    const tor = gesetzt.findIndex((z, i) => i > SIGN_OUT.von && z.includes("await supabase.auth.signOut({ scope: \"local\" })"));
    expect(tor + 1).toBeGreaterThan(SIGN_OUT.von); expect(tor + 1).toBeLessThan(921);
  });

  const lagerMachen = async () => {
    const { entwurfSchluessel } = await import("../entwurfAblage.js");
    const lager = new Map([[entwurfSchluessel("p1", "2026-11-20"), JSON.stringify({ am: Date.now(), wert: {} })],
      [entwurfSchluessel("p2", "2026-11-21"), "{}"], ["v2:schalter_gemerkt", "{}"], ["andere:entwurf", "x"]]);
    const ls = { getItem: (k) => (lager.has(k) ? lager.get(k) : null), setItem: (k, v) => lager.set(k, String(v)), removeItem: (k) => lager.delete(k),
      key: (i) => [...lager.keys()][i] ?? null, get length() { return lager.size; } };
    vi.stubGlobal("window", { localStorage: ls });
    return lager;
  };
  const doublesMachen = async (gewollt) => {
    const { alleEntwuerfeLoeschen } = await import("../entwurfAblage.js");
    return { weltVergessen: vi.fn(), weltRef: { current: 1 }, setWelt: vi.fn(), spiegelVergessen: vi.fn(), kontoWerteVergessen: vi.fn(), kopfBasisVergessen: vi.fn(),
      alleEntwuerfeLoeschen: vi.fn(alleEntwuerfeLoeschen), profilVergessen: vi.fn(), startseiteBeiAbmeldung: vi.fn(), abmeldungAnzeige: vi.fn(() => "abgelaufen"),
      abmeldungGewollt: { current: gewollt }, sitzungWarDa: { current: true }, setInfo: vi.fn(), tt: (x) => x, setSession: vi.fn(), setProfile: vi.fn(), setZustand: vi.fn(),
      cacheIdentitaet: vi.fn(), absichtFallenLassen: vi.fn((f) => { if (f.current) f.current = false; }), abmeldeFehler: null };
  };
  const spielen = (zeilen, d) => { const namen = Object.keys(d); new Function(...namen, zeilen.join("\n"))(...namen.map((k) => d[k])); };

  it("posée dans une copie, la ligne 921 (départ voulu) efface les brouillons du Tagesbericht après kopfBasisVergessen, et rien d'autre — que la porte réussisse ou non", async () => {
    for (const fehler of [null, new Error("Abmelden fehlgeschlagen")]) {
      const lager = await lagerMachen();
      try {
        const d = { ...(await doublesMachen(true)), abmeldeFehler: fehler };
        spielen([gesetzt[920]], d);
        expect(d.alleEntwuerfeLoeschen).toHaveBeenCalledTimes(1);
        expect(d.kopfBasisVergessen.mock.invocationCallOrder[0]).toBeLessThan(d.alleEntwuerfeLoeschen.mock.invocationCallOrder[0]);
        expect([...lager.keys()].sort()).toEqual(["andere:entwurf", "v2:schalter_gemerkt"]);
      } finally { vi.unstubAllGlobals(); }
    }
  });

  it("posées dans une copie, la branche SIGNED_OUT (voulue ou subie) et beiSitzungTot (401) GARDENT les brouillons : la session expirée ne perd rien", async () => {
    for (const [name, b] of [["SIGNED_OUT", SIGNED_OUT], ["beiSitzungTot", SITZUNG_TOT]]) {
      for (const gewollt of [false, true]) {
        const lager = await lagerMachen();
        const vorher = [...lager.keys()].sort();
        try {
          const d = await doublesMachen(gewollt);
          spielen(b.zeilen, d);
          expect(d.kopfBasisVergessen, name).toHaveBeenCalledTimes(1);            // la branche a bien couru
          expect(d.abmeldungGewollt.current, name).toBe(false);
          expect(d.alleEntwuerfeLoeschen, name).not.toHaveBeenCalled();
          expect([...lager.keys()].sort(), `${name} gewollt=${gewollt}`).toEqual(vorher);
        } finally { vi.unstubAllGlobals(); }
      }
    }
  });
});

describe("⑤ index.js, la porte du module", () => {
  const QUELLE = lies("src", "modules", "tagesbericht", "index.js");
  it("réexporte MeinTagesbericht, TagesberichteTeam et schalter.js, sans paie", () => {
    expect(QUELLE).toMatch(/export const MeinTagesbericht = meinModul\.MeinTagesbericht \|\| meinModul\.default;/);
    expect(QUELLE).toMatch(/export const TagesberichteTeam = teamModul\.TagesberichteTeam \|\| teamModul\.default;/);
    expect(QUELLE).toContain('export * from "./schalter.js";');
    expect(QUELLE).toContain("export const schalter = schalterModul;");
    expect(QUELLE).not.toMatch(/lohn\/|abwesenheit\/|zeitbefund\/|stundenzettel/i);
  });

  const da = ["components/MeinTagesbericht.jsx", "components/TagesberichteTeam.jsx", "schalter.js"]
    .every((f) => fs.existsSync(path.join(ROOT, "src", "modules", "tagesbericht", f)));
  it.skipIf(!da)("une fois les lots A3, A5, A7 rassemblés : les exports se chargent", async () => {
    const m = await import("../index.js");
    expect(typeof m.MeinTagesbericht).toBe("function");
    expect(typeof m.TagesberichteTeam).toBe("function");
    expect(typeof m.tagesberichtMenue).toBe("function");
    expect(typeof m.tagesberichtNav).toBe("function");
    expect(m.schalter.tagesberichtMenue).toBe(m.tagesberichtMenue);
  }, 120000);   // 23.12 : le premier import transforme tout le module (20 s sur une machine à 4 cœurs) ; le délai, pas la mesure
  const hook = da && /export (function|const) useTagesberichtSchalter\b/.test(lies("src", "modules", "tagesbericht", "schalter.js"));
  it.skipIf(!hook)("useTagesberichtSchalter (A3) est exporté : le patch 717/4037 peut se poser", async () => {
    const m = await import("../index.js");
    expect(typeof m.useTagesberichtSchalter).toBe("function");
  });
});

describe("⑥ FIX5 · la prose des docs de patch dit les vrais comptes (hors des blocs « avant »/« après »)", () => {
  it("A10 : « le fichier garde N lignes » = les lignes de App.jsx et d'AuthGate.jsx (wc -l / awk NR) ; A12 : la liste par défaut du Stand = STAND_STANDARD de schalter.js", async () => {
    const { DATEIEN, awkNR } = await import("./_patchStand.js");
    const garde = [...PATCH.matchAll(/le fichier garde (\d+) lignes/g)].map((m) => Number(m[1]));
    expect(garde).toEqual([DATEIEN.app.nr, DATEIEN.gate.nr]);
    expect(awkNR(lies(...DATEIEN.app.pfad.split("/")))).toBe(DATEIEN.app.nr);
    expect(awkNR(lies(...DATEIEN.gate.pfad.split("/")))).toBe(DATEIEN.gate.nr);
    const a12 = lies("docs", "tagesbericht", "A12-APP-PATCH.md");
    const standard = /export const STAND_STANDARD = Object\.freeze\((\[[^\]]*\])\)/.exec(lies("src", "modules", "tagesbericht", "schalter.js"));
    expect(standard, "STAND_STANDARD dans schalter.js").not.toBeNull();
    const imDoc = /rechtOderStandard\("sonder\.tagesbericht_stand", drole, (\[[^\]]*\])\)/.exec(a12);
    expect(imDoc, "A12 nomme la liste par défaut").not.toBeNull();
    expect(JSON.parse(imDoc[1])).toEqual(JSON.parse(standard[1]));
  });
});
