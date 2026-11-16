// Wagon h · AB-11 / AB2-0 (part App) — « mes signalements » : le Mitarbeiter relit SES pannes et SES
// demandes de véhicule (MEIN FAHRZEUG), et SES problèmes de covoiturage (MEINE FAHRGEMEINSCHAFT).
// Lecture seule. Les lectures sont celles de M1.ba-05 (fuhrpark/meineMeldungen.js et
// fahrgemeinschaft/meineMeldungen.js) ; le droit serveur est prouvé par ses bancs pglite.
// Ici : l'hôte les branche sur la MÊME source que l'écran (useFuhrpark = uebersicht ; le dépôt FG),
// avec l'identité du MA (me.id / son nom), et le MA ne voit pas les signalements d'un autre.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { meineMeldungen } from "../../modules/fuhrpark/meineMeldungen.js";
import { meineFgMeldungen } from "../../modules/fahrgemeinschaft/meineMeldungen.js";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const fn = (name) => { const i = APP.indexOf(`function ${name}(`); expect(i, name).toBeGreaterThan(0); const j = APP.indexOf("\nfunction ", i + 10); return APP.slice(i, j); };
const FZ = fn("MaFahrzeugPanel");
const FG = fn("MaFahrgemeinschaftPanel");

describe("AB2-0 · MEIN FAHRZEUG : mes pannes et mes demandes", () => {
  it("l'hôte lit meineMeldungen sur fp (useFuhrpark), avec l'id et le nom du MA", () => {
    expect(APP).toMatch(/import \{ meineMeldungen \} from "\.\.\/modules\/fuhrpark\/meineMeldungen\.js";/);
    expect(FZ).toMatch(/meineMeldungen\(fp,\{maId:me\?\.id\|\|null,maName:me\?\.name\|\|""\}\)/);
  });
  it("la liste se montre dans la fiche, une fois le Fuhrpark lu, sans aucun bouton d'écriture", () => {
    const i = FZ.indexOf('data-anker="fuhrpark-meine-meldungen-ma"');
    expect(i).toBeGreaterThan(0);
    const bloc = FZ.slice(FZ.lastIndexOf("{!fp.laedt&&!fp.fehler", i), FZ.indexOf("</Sec>}", i));
    expect(bloc).toMatch(/meineMeld\.pannen\.map/);
    expect(bloc).toMatch(/meineMeld\.anfragen\.map/);
    expect(bloc).not.toMatch(/onClick|<button/);
  });
  it("le MA revoit les siens, pas ceux d'un autre (données inventées)", () => {
    const fp = {
      fahrzeuge: [{ id: "f1", kennzeichen: "B-XX 1" }],
      ereignisse: [
        { id: "p1", typ: "panne", fahrzeugId: "f1", beschreibung: "Reifen platt", panneStatus: "geschaetzt", meldungMaId: "m-1", meldungVon: "Anna Probe", createdAt: "2026-11-10T08:00:00Z" },
        { id: "p2", typ: "panne", fahrzeugId: "f1", beschreibung: "Licht defekt", panneStatus: "gemeldet", meldungMaId: "m-2", meldungVon: "Bert Probe", createdAt: "2026-11-11T08:00:00Z" }],
      fahrzeugAnfragen: [
        { id: "a1", maId: "m-1", maName: "Anna Probe", grund: "weit weg", status: "erledigt", antwort: "Caddy ab Montag" },
        { id: "a2", maId: "m-2", maName: "Bert Probe", grund: "fremd", status: "offen" }],
    };
    const me = { id: "m-1", name: "Anna Probe" };
    const r = meineMeldungen(fp, { maId: me?.id || null, maName: me?.name || "" });
    expect(r.pannen.map((p) => p.id)).toEqual(["p1"]);
    expect(r.pannen[0].status).toBe("Kosten geschätzt");
    expect(r.anfragen.map((a) => a.id)).toEqual(["a1"]);
  });
});

describe("AB-11 · MEINE FAHRGEMEINSCHAFT : mes problèmes signalés", () => {
  it("l'hôte lit le dépôt FG sous une clé « fahrgemeinschaft » (rafraîchie après un signalement)", () => {
    expect(APP).toMatch(/import \{ meineFgMeldungen \} from "\.\.\/modules\/fahrgemeinschaft\/meineMeldungen\.js";/);
    expect(FG).toMatch(/useQuery\(\{queryKey:\["fahrgemeinschaft","meine-probleme",name\],queryFn:\(\)=>fgProblemRepository\.liste\(\)/);
    expect(FG).toMatch(/meineFgMeldungen\(fgMeldQ\.data\|\|\[\],\{maName:name\}\)/);
  });
  it("le signalement part sous le NOM du MA (von), celui que la lecture compare", () => {
    expect(FG).toMatch(/fgProblemRepository\.melden\(\{fgId:f\.id,typ,[\s\S]*?\},name\);/);
  });
  it("la liste se montre, lecture seule", () => {
    const i = FG.indexOf('data-anker="fg-meine-meldungen-ma"');
    expect(i).toBeGreaterThan(0);
    const bloc = FG.slice(FG.lastIndexOf("{meineFg.length", i), FG.indexOf("</Sec>", i));
    expect(bloc).toMatch(/meineFg\.map/);
    expect(bloc).not.toMatch(/onClick|<button/);
  });
  it("le MA revoit les siens, pas ceux d'un autre", () => {
    const l = meineFgMeldungen([
      { id: "x1", von: "Anna Probe", typ: "sonstiges", text: "Treffpunkt?", status: "offen", ts: "2026-11-10" },
      { id: "x2", von: "Bert Probe", typ: "sonstiges", text: "fremd", status: "offen", ts: "2026-11-11" },
      { id: "x3", von: "Anna Probe", typ: "fahrzeug_problem", text: "Auto kaputt", status: "erledigt", ts: "2026-11-09" }], { maName: "Anna Probe" });
    expect(l.map((x) => x.id)).toEqual(["x1", "x3"]);
    expect(l[1].status).toBe("geklärt");
  });
});

// ============================================================
//  T44.9 · PORTAGE MQ_PROFIL — P64 + FZ-08 : LES DEUX LISTES ARRIVENT DANS
//  L'ÉCRAN VIVANT.
//
//  Les clauses ci-dessus jugent MaFahrzeugPanel et MaFahrgemeinschaftPanel,
//  c'est-à-dire les zones mortes Z2 et Z4 : depuis MQ_PROFIL=true
//  (App.jsx:654), plus personne ne monte ces panneaux. Elles ne sont ni
//  retirées ni désarmées — elles restent le contrôle d'assemblage de la zone
//  morte — mais elles ne prouvent plus que le MA revoit ce qu'il a signalé.
//
//  Les clauses ci-dessous jugent la CIBLE : ProfilMaquette.jsx, sections sFz
//  (data-anker="fuhrpark-qr-selfservice-ma") et sFg
//  (data-anker="mitarbeiter-fahrgemeinschaft").
//  Clé `ma:meine_meldungen`, AUS : rien n'est LU et rien n'est affiché.
// ============================================================
describe("T44.9 P64 + FZ-08 — la cible : ProfilMaquette", () => {
  const PM = readFileSync("src/modules/ma-profil/ProfilMaquette.jsx", "utf8");
  const code = PM.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

  it("vivant : la cible est l'écran monté, pas une troisième zone morte", () => {
    expect(APP).toMatch(/const MQ_PROFIL=true;/);
    expect(APP).toMatch(/tab==="profil"&&MQ_PROFIL&&<ProfilMaquette/);
    expect(code).not.toMatch(/!MQ_PROFIL\s*&&/);
  });

  it("la clé est lue dans un try et vaut AUS si la lecture rate", () => {
    //  T44.9 (M3 obmq) : DEUX clés, lues par schalterAn avec un `=== true`, par
    //  une porte unique — `ma:meine_meldungen` (posée en V5) ET
    //  `ma:meine_meldungen_profil` (neuve, AUS). Le banc
    //  src/__tests__/t44-p64fz08/p64fz08-zwei-schalter.test.js les sépare dans
    //  les deux sens et nomme le cas « V5 posée, profil pas posée ».
    expect(code).toMatch(/const meldAnMa = meineMeldungenProfilAn\(\);/);
  });

  it("AUS : la lecture du dépôt ne part même pas (enabled), et les deux listes sont vides", () => {
    expect(code).toMatch(/enabled: meldAnMa && !!clean\(nm\)/);
    expect(code).toMatch(/const meineMeld = meldAnMa \? meineMeldungen\(fp, \{ maId: \(me && me\.id\) \|\| null, maName: \(me && me\.name\) \|\| "" \}\) : \{ pannen: \[\], anfragen: \[\] \};/);
    expect(code).toMatch(/const meineFg = meldAnMa \? meineFgMeldungen\(fgMeldQ\.data \|\| \[\], \{ maName: nm \}\) : \[\];/);
  });

  it("(a) Fahrzeug : la section porte son ancre et n'offre AUCUN bouton", () => {
    const i = code.indexOf('data-anker="fuhrpark-meine-meldungen-ma"');
    expect(i).toBeGreaterThan(0);
    const bloc = code.slice(i, code.indexOf("</section>", i));
    expect(bloc).toMatch(/meineMeld\.pannen\.map/);
    expect(bloc).toMatch(/meineMeld\.anfragen\.map/);
    expect(bloc).not.toMatch(/onClick|<button/);
  });

  it("(a) Fahrzeug : rien tant que le Fuhrpark n'est pas lu, et rien en cas d'erreur de lecture", () => {
    expect(code).toMatch(/!fp\.laedt && !fp\.fehler && meldAnMa && \(meineMeld\.pannen\.length \|\| meineMeld\.anfragen\.length\)/);
  });

  it("(b) Fahrgemeinschaft : la section porte son ancre et n'offre AUCUN bouton", () => {
    const i = code.indexOf('data-anker="fg-meine-meldungen-ma"');
    expect(i).toBeGreaterThan(0);
    const bloc = code.slice(i, code.indexOf("</section>", i));
    expect(bloc).toMatch(/meineFg\.map/);
    expect(bloc).not.toMatch(/onClick|<button/);
  });

  it("(b) le signalement part sous le MÊME nom que celui que la lecture compare", () => {
    //  Sans ça, le MA ne reverrait jamais ce qu'il vient d'envoyer.
    expect(code).toMatch(/fgProblemRepository\.melden\(\{ fgId: f\.id, typ: "sonstiges", text: `\$\{nm\} [^`]*` \}, nm\)/);
    expect(code).toMatch(/meineFgMeldungen\(fgMeldQ\.data \|\| \[\], \{ maName: nm \}\)/);
  });

  it("(b) la liste se rafraîchit après un signalement — et le rafraîchissement n'est jamais la livraison", () => {
    const f = code.slice(code.indexOf("const fgMelden = async"), code.indexOf("const fgKomme = async"));
    expect(f).toMatch(/fgMeldQ\.refetch\(\)/);
    //  Il vient APRÈS l'écriture, et il est enveloppé : s'il tombe, le
    //  signalement reste parti et le MA l'apprend quand même.
    expect(f.indexOf("fgProblemRepository.melden")).toBeLessThan(f.indexOf("fgMeldQ.refetch()"));
    expect(f.indexOf("fgMeldQ.refetch()")).toBeLessThan(f.indexOf('toast("✓ "'));
    expect(f).toMatch(/try \{ fgMeldQ\.refetch\(\); \} catch/);
  });

  it("la maison tient : aucun style en ligne, la marge passe par l'échelle", () => {
    //  La zone morte d'App.jsx écrivait `style={{marginTop:10}}`. Le Profil
    //  n'admet aucun style en ligne ni px brut (banc design.px-brut-profil) :
    //  copier la ligne telle quelle l'aurait fait virer au rouge.
    const STIL = readFileSync("src/modules/ma-profil/profilStil.js", "utf8");
    for (const ancre of ["fuhrpark-meine-meldungen-ma", "fg-meine-meldungen-ma"]) {
      const i = code.indexOf(`data-anker="${ancre}"`);
      expect(code.slice(i - 120, i)).toMatch(/className="mx-prof-meld"/);
    }
    expect(code).not.toMatch(/style=\{\{/);
    expect(STIL).toMatch(/\.mx-prof-meld\{margin-top:var\(--sp-2\)\}/);
  });

  it("aucun hook de plus n'est ajouté à cet écran partagé", () => {
    //  `useQueryClient` casserait les 7 bancs qui montent ProfilMaquette sans
    //  QueryClientProvider. Le rafraîchissement passe par la requête elle-même.
    expect(code).not.toMatch(/useQueryClient/);
  });
});
