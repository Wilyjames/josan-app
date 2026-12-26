// ============================================================
//  Z4 · 23.12.2026 — L'APP DU MITARBEITER SANS LE BUREAU (interrupteur de BUILD `perf:ma_leicht_1223` = VITE_PERF_MA_LEICHT_1223=an, AUS par défaut).
//
//  Mesuré (360 × 780, processeur ÷ 4, 4G) : à sa première ouverture, le Mitarbeiter télécharge toute l'app — la Lage de la Direction,
//  le Leitstand, les Stammdaten, la recherche globale… — parce que legacy/App.jsx les importe d'office. 70 % de ce code n'est jamais
//  appelé chez lui, tous onglets ouverts.
//
//  AN : pour les composants de BUERO (liste ci-dessous, chacun rendu par un écran du bureau seulement), l'import d'App.jsx devient une
//  porte (`teil("…")`, src/legacy/bueroTor.jsx) et les vrais composants partent ensemble dans le morceau « geteilt-buero ».
//   · Bureau : AuthGate et main attendent les DEUX (App et geteilt-buero, demandés au même instant) ; la porte rend alors le vrai
//     composant tout de suite — le même écran, sans attente de plus.
//   · Mitarbeiter : la coque (ma/MaSchlank.jsx) charge App seule. Si un écran du bureau s'ouvrait quand même (rôle double, « ansehen
//     als »…), la porte charge le morceau à cet instant, sous le filet de la maison (`faul`). Rien n'est retiré.
//   · Le moteur des Abläufe (≈ 295 Ko gz) et l'assistant (≈ 290) ont leur morceau et partent après l'app (NACH_APP) : au bureau dès son arrivée, chez le Mitarbeiter une fois son écran écrit.
//   · Hors ligne : ces morceaux sont dans la réserve du Service Worker (scripts/lib/ma-vorrat.mjs), comme les écrans faul.
//  AUS : rien n'est touché, le même découpage, octet pour octet. Les sources ne changent pas : les bancs qui lisent App.jsx lisent la même.
//
//  LA GARDE : un nom ne passe par la porte que s'il sert UNIQUEMENT de balise (`<Nom …>`). Employé autrement (appelé, passé, réexporté
//  sous un autre nom, `Nom.x`) le build S'ARRÊTE et nomme la ligne : une fonction ne peut pas arriver plus tard.
//  Fiche : docs/schalter/perf-ma-leicht-1223.md. Banc : src/__tests__/start-ma-leicht-1223/ma-leicht.test.js
// ============================================================
import { parseAst } from "vite";
import fs from "node:fs";
import path from "node:path";
import { appSchneiden, umwegeSparen, indexAufloesen, leserNamen, leserSpaeter, leserUmschreiben, LESER, APP_DISPO, APP_MA, APP_SPAET, WIRKEN } from "./app-teile.mjs";   // START-APP-TEILE 24.12.2026 : App.jsx en quatre morceaux

export const MA_LEICHT_AN = () => typeof process !== "undefined" && !!process.env && process.env.VITE_PERF_MA_LEICHT_1223 === "an";

const APP = "/src/legacy/App.jsx";
const RELAIS = "/src/modules/zwillingRegler/f5bAppHosts.js";
/** Qui importe → les modules du bureau qu'il ne prend plus d'office. `gross` : un écran entier (l'attente montre son gabarit). */
export const BUERO = [
  { von: APP, gross: true, module: ["../modules/smart/components/Lage.jsx"] },
  { von: APP, module: ["../modules/zwillingRegler/etape5/ZwillingModulBand.jsx",
    "../modules/projektierung/components/SchichtProjektierung.jsx", "../modules/smart/components/BilanzWoche.jsx", "../modules/dispoteam/components/DispoTeamKopf.jsx",
    "../modules/fuhrpark/components/FuhrparkWaechter.jsx", "../modules/smart/components/JosanTiroir.jsx", "../modules/material/components/MaterialWaechter.jsx",
    "../modules/cockpitMetier/CockpitMetier.jsx"] },
  // START-APP-TEILE 24.12.2026 — `spaet` : le premier écran n'en appelle aucun (relevé au navigateur, cinq profils, 360 et 1440). Ils partent après lui, avec les grands écrans d'App.jsx.
  { von: APP, gross: true, spaet: true, module: ["../modules/stammdaten/StammdatenSchirm.jsx", "../modules/dateien/SpeicherView.jsx", "../modules/mitteilungen/MsgsView.jsx",
    "../modules/abschluss/components/MonatsAbschluss.jsx"] },
  { von: APP, spaet: true, module: ["../modules/koordination/components/GfAbteilungLeiste.jsx", "../modules/bestaetigung/components/UnbestaetigtBoard.jsx", "../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx",
    "../modules/zwillingRegler/etape5/ImpaktVorschau.jsx", "../components/GlobalSearch.jsx", "../modules/projektierung/components/KastenSipla.jsx",
    "../modules/smart/components/LageTag.jsx", "../modules/rechte/RechteMatrix.jsx", "../modules/rechte/ModuleJeProfil.jsx", "../modules/projekte/components/EinsatzProjektChip.jsx",
    "../modules/koordination/components/KoordinationWaechter.jsx", "../modules/stammdaten/PlanungNachVertrag.jsx", "../modules/unterkunft/components/UnterkunftWaechter.jsx",
    "../modules/einsatzsteuerung/components/KontingentMarke.jsx"] },
  // le relais des panneaux du jumeau vers App.jsx (`ZwVh.…`, balises seulement) : des `export … from`
  { von: RELAIS, spaet: true, module: ["./verhalten/PeriodeZwilling.jsx", "./verhalten/AppZwilling.jsx", "../v2/ansicht/planHost.jsx", "./verhalten/PersonalZwilling.jsx"] },
];
/** START-APP-TEILE 24.12.2026 — LES FEUILLES : des composants que le premier écran n'appelle pas (relevé au navigateur) et qu'un seul endroit affiche, en balise.
 *  `spaet` : avec les grands écrans du bureau. `beide` : aussi chez le Mitarbeiter, seulement ce qu'un geste ouvre (cloche, recherche, aide, document).
 *  LISTE SOUPLE : si l'import change ou si le composant est employé autrement, la feuille reste simplement où elle est, et le build le dit. Rien ne s'arrête. */
export const BLAETTER = [
  { von: APP, gruppe: "beide", module: ["../modules/tutorial/TutorialHost.jsx", "../modules/ma-einreichen/MaC2Antrag.jsx"] },
  // 26.12.2026 (A5) — « nach » : ce que l'app du Mitarbeiter tirait et que sa première page (Plan) ne montre pas : Heute, son Zwilling, Stunden, le guide, les Anträge (relevé au navigateur : 0 appel). 0,3 Mo gz devant
  // elle ; maintenant juste après, dans un morceau à eux. `gross` : un onglet entier, ouvert il part tout de suite.
  { von: APP, gruppe: "nach", gross: true, module: ["../modules/maDesign2/stunden/Stunden.jsx"] },
  { von: "/src/modules/ma-design/MaHeuteTor.jsx", gruppe: "nach", gross: true, module: ["./MaHeute.jsx"] },   // la porte elle-même porte aussi l'en-tête : elle reste
  { von: "/src/modules/ma-design/MaHeuteTor.jsx", gruppe: "nach", module: ["../bautagebuch/components/BautagebuchHeute.jsx", "./DeineLage.jsx", "../smart/profil/MaAbend.jsx"] },
  { von: APP, gruppe: "nach", module: ["../modules/zwillingRegler/raccord7/MaZwilling.jsx", "../modules/tutorial-integriert/TutorialAnstoss.jsx", "../modules/abwesenheit/components/MaAntragAktionen.jsx", "../modules/antraege/components/MaSonstigeKurz.jsx"] },
  { von: "/src/modules/maDesign2/plan/Plan.jsx", gruppe: "nach", module: ["../../bautagebuch/components/BautagebuchKnopf.jsx"] },
  { von: "/src/modules/bautagebuch/components/BautagebuchHeute.jsx", gruppe: "nach", module: ["./BautagebuchKnopf.jsx"] },
  { von: "/src/modules/v2/ansicht/Teile.jsx", gruppe: "nach", module: ["../anschluss/QuellenBand.jsx"] },
  // le même jour, au bureau : jamais appelés avant les chiffres de la Lage
  { von: "/src/modules/v2/ansicht/V2LageKopf.jsx", gruppe: "spaet", module: ["./lage/V2LageVoll.jsx"] },
  { von: "/src/modules/smart/components/Lage.jsx", gruppe: "spaet", module: ["../../zwillingRegler/components/StundenKette.jsx"] },
  { von: APP, gruppe: "spaet", module: ["../modules/stammdaten/WochenkontingentListe.jsx"] },
  { von: "/src/modules/planenSmart/gemeinsam/FragWerEsWeiss.jsx", gruppe: "spaet", module: ["./RelaisKnopf.jsx"] },
  { von: "/src/components/DateiAusgabeHost.jsx", gruppe: "beide", module: ["./DokumentLeser.jsx"] },
  { von: "/src/modules/ketten/components/AufgabenKetteBlock.jsx", gruppe: "spaet", module: ["./ErsatzKetteHost.jsx"] },
  { von: "/src/modules/koordination/components/GfCockpit.jsx", gruppe: "spaet", module: ["./BerichtLeser.jsx", "./Entscheidungsfeld.jsx", "./GfKontrolle.jsx", "../../zwillingRegler/verhalten/AlarmZwilling.jsx"] },
  { von: "/src/modules/ma-suche/MaC2SucheTor.jsx", gruppe: "beide", module: ["./MaC2Suche.jsx"] },
  { von: "/src/modules/notifications/components/NotificationBell.jsx", gruppe: "beide", module: ["./NotificationCenter.jsx"] },
  { von: "/src/modules/smart/components/Lage.jsx", gruppe: "spaet", module: ["../profil/ProfilTag.jsx", "../../zwillingRegler/etape4/ProfilRegelkreis.jsx"] },
  { von: "/src/modules/smart/components/LageNeu.jsx", gruppe: "spaet", module: ["../admin/AdminMorgen.jsx", "../../zwillingNacht/ErsatzplaeneZeile.jsx", "../../zwillingBericht/BerichtZeile.jsx"] },
  { von: "/src/modules/notifications/components/PushOptIn.jsx", gruppe: "beide", module: ["./PushAufsHandy.jsx"] },
  { von: "/src/modules/tutorial/TutorialHost.jsx", gruppe: "beide", module: ["../tutorial-integriert/SeitenFuehrung.jsx", "./TutorialSpieler.jsx", "./TutorialStart.jsx"] },
  { von: "/src/modules/v2/anschluss/EchtAnsicht.jsx", gruppe: "spaet", module: ["./SignalMarken.jsx", "../ansicht/teamEcran1219/NeueBaustelleKarte.jsx"] },
  { von: "/src/modules/v2/ansicht/V2LageKopf.jsx", gruppe: "spaet", module: ["./V2Dossier.jsx"] },
  { von: "/src/modules/v2/ansicht/lage/V2LageVoll.jsx", gruppe: "spaet", module: ["../V2Dossier.jsx"] },
  { von: "/src/modules/verwaltung/autopilot/SicherheitsAlarm.jsx", gruppe: "spaet", module: ["../../zwillingRegler/verhalten/ZwillingBefund.jsx"] },
  { von: "/src/modules/zwillingRegler/components/StundenKette.jsx", gruppe: "spaet", module: ["../conceptReste/KetteReste.jsx", "../kettePremium/KettePremium.jsx"] },
  { von: "/src/modules/zwillingRegler/conceptReste/BandReste.jsx", gruppe: "spaet", module: ["./StoerungMelden.jsx"] },
  { von: "/src/modules/zwillingRegler/conceptReste/KetteReste.jsx", gruppe: "spaet", module: ["../q3/SchichtLv.jsx"] },
  { von: "/src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx", gruppe: "spaet", module: ["../../smart/components/VerbundenKnopf.jsx", "./WasWaerePanel.jsx"] },
  { von: "/src/modules/zwillingRegler/leitstand/Leitstand.jsx", gruppe: "spaet", module: ["../premium/LeitstandPremium.jsx"] },
  { von: "/src/modules/zwillingRegler/leitstandPremium/KetteImLeitstand.jsx", gruppe: "spaet", module: ["../kettePremium/KettePremium.jsx", "../q3/SchichtLv.jsx"] },
  { von: "/src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx", gruppe: "spaet", module: ["./KetteImLeitstand.jsx"] },
  { von: "/src/modules/zwillingRegler/premium/BandFaelle.jsx", gruppe: "spaet", module: ["../../smart/components/VerbundenKnopf.jsx"] },
  { von: "/src/modules/zwillingRegler/raccord7/ZwillingAccueil.jsx", gruppe: "spaet", module: ["../etape4/ProfilRegelkreis.jsx"] },
  { von: "/src/modules/zwillingRegler/verhalten/LeitungZwilling.jsx", gruppe: "spaet", module: ["./ZwillingBefund.jsx"] },
];
/** Qui charge App pour le bureau : AuthGate et le harnais de main. La coque du MA (ma/MaSchlank.jsx) n'y est pas, exprès. */
export const APP_LADER = ["/src/AuthGate.jsx", "/src/main.jsx"];
/** START-APP-TEILE : la coque du Mitarbeiter charge l'app et la partie Mitarbeiter d'App.jsx (`mitMa`), toujours sans le bureau. */
export const MA_LADER = "/src/ma/MaSchlank.jsx";
/** Ce qui se demandait en même temps que l'app et part désormais juste après elle (src/legacy/nachApp.js) : fichier → combien d'`import()`. */
const FRAGE_Q = "../modules/assistent/components/AssistentFrage.jsx";
export const NACH_APP = [
  { in: "/src/lib/vernetzung/pontHoerer.js", quellen: ["./pont.js"] },
  { in: "/src/lib/maStartVorladen.js", quellen: ["../components/SakraMappe.jsx", "../modules/audit/components/MaAbweichungMelden.jsx"], zuletzt: [FRAGE_Q] },
];
/** Le module des vrais composants : il n'existe que pendant le build. */
export const TEILE = "/src/legacy/bueroTeile.gebaut.js";
export const TEILE_SPAET = "/src/legacy/bueroSpaet.gebaut.js";   // ceux de `spaet`
export const TEILE_BEIDE = "/src/legacy/blaetter.gebaut.js";   // les feuilles de `beide`
export const TEILE_NACH = "/src/legacy/maNach.gebaut.js";   // ceux de `nach`
export const TOR = "/src/legacy/bueroTor.jsx", NACH = "/src/legacy/nachApp.js";
/** La réserve hors ligne tenait ces morceaux d'office (ils étaient dans `geteilt`). 25.12.2026 : ce qui n'est qu'au bureau (BUERO_VORRAT) n'y va plus que sur un appareil de bureau (public/sw.js, vorratListe). */
export const BUERO_VORRAT = [TEILE.slice(1), TEILE_SPAET.slice(1), APP_DISPO.slice(1), APP_SPAET.slice(1)];
export const MA_LEICHT_VORRAT = [TEILE_BEIDE.slice(1), TEILE_NACH.slice(1), APP_MA.slice(1), "src/lib/vernetzung/lauf.js", "src/lib/vernetzung/ausfuehren.js", "src/lib/vernetzung/pont.js",
  "src/lib/assistent/wissen/fragen/index.js",
  "src/modules/assistent/wissen/fragen-quellen/index.js"];   // 26.12.2026 (K7) : le catalogue des questions et ses lectures (geteilt-lesen, geteilt-fragen : ce ne sont plus les mêmes morceaux) ; sans lui, sans réseau, « Frag Wily » ne connaissait que ses anciennes réponses

const norm = (id) => String(id).split("\\").join("/").split("?")[0];
const ziel = (von, quelle) => path.posix.join(path.posix.dirname(von), quelle);
/** Rein : le nom d'une pièce = son module (sous src/) + l'export. */
export const schluessel = (von, quelle, name) => `${ziel(von, quelle).replace(/^\/src\//, "")}#${name}`;

/** Les emplois d'un nom importé qui ne sont PAS une balise JSX (l'arbre avant la compilation de JSX). Rend [{ name, pos }]. */
export function andereEmplois(programm, namen) {
  const aus = [];
  const geh = (n, eltern, feld) => {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) { for (const x of n) geh(x, eltern, feld); return; }
    if (n.type === "ImportDeclaration") return;
    if (n.type === "JSXOpeningElement" && n.name.type === "JSXIdentifier" && namen.has(n.name.name) && n.attributes.some((a) => a.name && a.name.name === "ref")) aus.push({ name: n.name.name, pos: n.start });   // une `ref` ne traverse pas la porte
    if (n.type === "JSXIdentifier") { if (namen.has(n.name) && eltern.type === "JSXMemberExpression" && feld === "object") aus.push({ name: n.name, pos: n.start }); return; }
    if (n.type === "ExportSpecifier") {   // `export { X }` d'un import : la porte s'exporte sous le même nom, `X as Y` non
      const l = n.local && n.local.name; if (namen.has(l) && (n.exported && n.exported.name) !== l) aus.push({ name: l, pos: n.start }); return;
    }
    if (n.type === "Identifier" && namen.has(n.name)
      && !(eltern && eltern.type === "MemberExpression" && feld === "property" && !eltern.computed)
      && !(eltern && eltern.type === "Property" && feld === "key" && !eltern.computed && !eltern.shorthand)) aus.push({ name: n.name, pos: n.start });
    for (const k of Object.keys(n)) if (k !== "type" && k !== "start" && k !== "end") geh(n[k], n, k);
  };
  geh(programm, null, "");
  return aus;
}

/**
 * Rein : le texte d'un importeur → le même, ses imports du bureau remplacés par la porte, sur les mêmes lignes.
 * Rend { code, teile: [{ key, quelle, name }] } ; jette si un nom sert à autre chose qu'une balise ou si un module de la liste n'est pas importé.
 */
export function umschreiben(code, von, eintraege, torQuelle) {
  const ast = parseAst(code, { lang: "jsx" }), an = new Map(), teile = [], schnitte = [], weg = new Map(); let torName = "__bueroTeil";
  for (const e of eintraege) for (const m of e.module) an.set(m, e);
  const da = new Set();
  const porte = (quelle, name) => { const key = schluessel(von, quelle, name); const { gross, spaet, gruppe = spaet ? "spaet" : "" } = an.get(quelle); teile.push({ key, quelle: ziel(von, quelle), name, ...(gruppe ? { gruppe } : {}) }); return `${torName}(${JSON.stringify(key)}${gruppe ? `, ${!!gross}, ${JSON.stringify(gruppe)}` : gross ? ", true" : ""})`; };
  for (const n of ast.body) {
    const q = n.source && n.source.value; if (!q || !an.has(q)) continue;
    if (n.type === "ImportDeclaration") {
      da.add(q); const zeilen = [];
      for (const s of n.specifiers) {
        if (s.type === "ImportNamespaceSpecifier") throw new Error(`ma-leicht : import * de ${q} dans ${von}`);
        weg.set(s.local.name, q); zeilen.push(`const ${s.local.name} = /* @__PURE__ */ ${porte(q, s.type === "ImportDefaultSpecifier" ? "default" : s.imported.name)};`);
      }
      if (!zeilen.length) throw new Error(`ma-leicht : ${q} est importé pour son seul effet dans ${von}`);
      schnitte.push([n.start, n.end, zeilen.join(" ")]);
    } else if (n.type === "ExportNamedDeclaration") {
      da.add(q); schnitte.push([n.start, n.end, n.specifiers.map((s) => `export const ${s.exported.name} = /* @__PURE__ */ ${porte(q, s.local.name)};`).join(" ")]);
    } else throw new Error(`ma-leicht : ${n.type} de ${q} dans ${von}`);
  }
  const fehlt = [...an.keys()].filter((m) => !da.has(m));
  if (fehlt.length) throw new Error(`ma-leicht : ${von} n'importe plus ${fehlt.join(", ")} — la liste BUERO est à revoir`);
  const falsch = andereEmplois(ast, new Set(weg.keys()));
  if (falsch.length) throw new Error("ma-leicht : employé autrement qu'en balise dans " + von + " — " + falsch.slice(0, 5).map((f) => `${f.name} (ligne ${code.slice(0, f.pos).split("\n").length})`).join(", "));
  let aus = code; for (const [a, b, t] of schnitte.sort((x, y) => y[0] - x[0])) aus = aus.slice(0, a) + t + "\n".repeat(code.slice(a, b).split("\n").length - 1) + aus.slice(b);
  return { code: `import { teil as ${torName} } from ${JSON.stringify(torQuelle)}; ` + aus, teile };
}

/** Rein : chaque `import("./legacy/App.jsx")` d'un chargeur attend aussi le bureau, quand le profil en a besoin. */
export function ladenUmschreiben(code, torQuelle, mit = "mitBuero") {
  const re = /import\(\s*"\.\.?\/legacy\/App\.jsx"\s*\)/g; const n = (code.match(re) || []).length;
  if (!n) throw new Error("ma-leicht : le chargement d'App.jsx est introuvable");
  return { n, code: `import { ${mit} as __${mit} } from ${JSON.stringify(torQuelle)}; ` + code.replace(re, (t) => `__${mit}(${t})`) };
}

/** Rein : chaque `import("<quelle>")` de la liste attend l'app. */
export function spaeterUmschreiben(code, quellen, nachQuelle, wie = "nachApp") {
  let aus = code;
  for (const q of quellen) { const t = `import(${JSON.stringify(q)})`, n = aus.split(t).length - 1; if (n !== 1) throw new Error(`ma-leicht : ${t} trouvé ${n} fois, 1 attendue`); aus = aus.replace(t, `__${wie}(() => ${t})`); }
  return `import { ${wie} as __${wie} } from ${JSON.stringify(nachQuelle)}; ` + aus;
}

/** Rein : App.jsx avant le découpage, ses détours en moins. `lies(quelle)` : le texte d'un module vu d'App.jsx. */
export const appQuelle = (code, lies) => umwegeSparen(indexAufloesen(code, lies), (q, name) => new RegExp(`export async function ${name}\\(`).test(lies(q) || ""));
const gruppiert = (liste) => { const m = new Map(); for (const e of liste) m.set(e.von, [...(m.get(e.von) || []), e]); return m; };
/** Les feuilles qui passent la garde (chacune seule), et les autres avec leur raison. `lies(von)` : le texte du fichier, ou null. */
export function blaetterPruefen(liste, lies) {
  const gut = [], nicht = [];
  for (const e of liste) for (const m of e.module) { try { const c = lies(e.von); if (c == null) throw new Error("le fichier n'existe plus"); umschreiben(c, e.von, [{ module: [m] }], "./t.jsx"); if (lies(ziel(e.von, m)) == null) throw new Error("le module n'existe plus"); gut.push({ von: e.von, gruppe: e.gruppe, ...(e.gross ? { gross: true } : {}), module: [m] }); } catch (f) { nicht.push(`${e.von} → ${m} : ${f.message}`); } }
  return { gut, nicht };
}
const relativ = (von, nach) => { const r = path.posix.relative(path.posix.dirname(von), nach); return r.startsWith(".") ? r : "./" + r; };

/** Le plugin (vide sous AUS). Lu à l'appel : build-schalter.json est posé avant. */
export function maLeichtPlugin({ wurzel = process.cwd(), an = MA_LEICHT_AN() } = {}) {
  if (!an) return [];
  const W = norm(wurzel).replace(/\/$/, ""), lies0 = (s) => { try { return fs.readFileSync(W + s, "utf8"); } catch { return null; } }, blatt = blaetterPruefen(BLAETTER, lies0), G = gruppiert([...BUERO, ...blatt.gut]); let fertig = null, app = null;
  // Les pièces se lisent dans les fichiers eux-mêmes : le module des composants ne dépend pas de l'ordre des transformations.
  const alle = () => fertig || (fertig = [...G].flatMap(([von, e]) => umschreiben(fs.readFileSync(W + von, "utf8"), von, e, relativ(von, TOR)).teile));
  const lies = (s) => fs.readFileSync(W + s, "utf8");
  // qui lit encore un nom dans App.jsx : les écrans connus (LESER) avec leur morceau, tout autre fichier au noyau
  const gelesen = () => { const aus = { kern: [], dispo: [], ma: [], spaet: [] }; for (const f of fs.readdirSync(W + "/src", { recursive: true })) { const s = "/src/" + norm(f); if (!/\.jsx?$/.test(s) || /__tests__|\.test\./.test(s)) continue;
    const c = lies(s); if (/from\s*"[^"]*\/legacy\/App\.jsx"/.test(c)) aus[LESER[s] || "kern"].push(...leserNamen(c).map((x) => x.name));
    if (s !== MA_LADER && !APP_LADER.includes(s) && /import\(\s*"[^"]*\/legacy\/App\.jsx"/.test(c)) aus[LESER[s] || "kern"].push(...leserSpaeter(c).flatMap((x) => x.namen)); } return aus; };   // 25.12 : aussi les noms pris au clic
  const appTeile = () => app || (app = { quelle: lies(APP), ...appSchneiden(umschreiben(appQuelle(lies(APP), (q) => lies0(ziel(APP, q))), APP, G.get(APP), relativ(APP, TOR)).code, { wirken: WIRKEN, gelesen: gelesen() }) });
  const sammel = (von, roh) => { const liste = [...new Map(roh.map((x) => [x.key, x])).values()]; return liste.map((x, i) => `import { ${x.name} as t${i} } from ${JSON.stringify(relativ(von, x.quelle))};`).join("\n")
    + `\nexport const TEILE = { ${liste.map((x, i) => `${JSON.stringify(x.key)}: t${i}`).join(", ")} };\n`; };
  const GEBAUT = new Map([[TEILE, () => sammel(TEILE, alle().filter((x) => !x.gruppe))], [TEILE_SPAET, () => sammel(TEILE_SPAET, alle().filter((x) => x.gruppe === "spaet"))], [TEILE_BEIDE, () => sammel(TEILE_BEIDE, alle().filter((x) => x.gruppe === "beide"))], [TEILE_NACH, () => sammel(TEILE_NACH, alle().filter((x) => x.gruppe === "nach"))], [APP_DISPO, () => appTeile().dispo], [APP_MA, () => appTeile().ma], [APP_SPAET, () => appTeile().spaet]]);
  return [{
    name: "z4-ma-leicht", apply: "build", enforce: "pre",
    buildStart() { for (const w of blatt.nicht) this.warn("feuille gardée sur place — " + w); },
    resolveId(q) { for (const t of GEBAUT.keys()) if (q.endsWith(t.slice(t.lastIndexOf("/")))) return W + t; return null; },
    load(id) {
      const s = norm(id), g = s.startsWith(W) && GEBAUT.get(s.slice(W.length)); return g ? g() : null;
    },
    transform(code, id) {
      const p = norm(id); if (!p.startsWith(W + "/src/")) return null; const s = p.slice(W.length);
      if (s === APP) { if (code !== appTeile().quelle) this.error("app-teile : App.jsx a été changé par un autre plugin avant le découpage"); return { code: spaeterUmschreiben(appTeile().kern, [FRAGE_Q], relativ(APP, NACH), "nachMa"), map: null }; }
      if (G.has(s)) return { code: umschreiben(code, s, G.get(s), relativ(s, TOR)).code, map: null };
      if (LESER[s]) return { code: leserUmschreiben(code, appTeile().wo), map: null };
      if (s === MA_LADER) return { code: ladenUmschreiben(code, relativ(s, TOR), "mitMa").code, map: null };
      if (APP_LADER.includes(s)) return { code: ladenUmschreiben(code, relativ(s, TOR)).code, map: null };
      const n = NACH_APP.find((x) => x.in === s); if (n) { const mit = spaeterUmschreiben(code, n.quellen, relativ(s, NACH)); return { code: n.zuletzt ? spaeterUmschreiben(mit, n.zuletzt, relativ(s, NACH), "nachLetzt") : mit, map: null }; }
      return null;
    },
  }];
}
