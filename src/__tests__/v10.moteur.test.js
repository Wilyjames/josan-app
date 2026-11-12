// ============================================================
//  V10 · LE MOTEUR, SOUS BANC (KONZEPT-MOTEUR, fige le 27.08).
//
//  UNIT : les decisions pures de logik.mjs — l'ecluse et ses verdicts,
//  le build neuf, la limite d'usage LUE, l'ordre de relevee, la classe
//  d'une sortie et l'attente croissante. Puis l'ecluse en fichiers
//  (bac a sable) et les boites de sortie avec leur ingestion
//  dedoublee. KETTE : la Porte prend la fenetre de mesure ; la serie
//  porte ses onze lecons par leur nom ; le contrat du worker tient en
//  une page et interdit ce que le concept interdit.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const bacReg = mkdtempSync(join(tmpdir(), "josan-v10-moteur-reg-"));
const bacSch = mkdtempSync(join(tmpdir(), "josan-v10-moteur-sch-"));
const bacAus = mkdtempSync(join(tmpdir(), "josan-v10-moteur-aus-"));
process.env.JOSAN_V10_REGISTER_DIR = bacReg;
process.env.JOSAN_V10_SCHLEUSE_DIR = bacSch;
process.env.JOSAN_V10_AUSGANG_DIR = bacAus;

const {
  schleuseVerdikt, buildKennungAusIndex, deuteLimit, warteBisMs,
  naechsteArbeit, klassifiziereSortie, wartezeitNachFehler,
  WORKER_MODELL, SCHLEUSE_D_MAX_MIN, workerWahl, CHARGE_BUDGET,
} = await import("../../scripts/v10/moteur/logik.mjs");
const { nimm, gib, pruefe } = await import("../../scripts/v10/moteur/schleuse.mjs");
const { lege, einlesen, schliesse } = await import("../../scripts/v10/moteur/ausgang.mjs");
const { liesRegister, schreibeEintrag, REGISTER } = await import("../../scripts/v10/greffier/register.mjs");

beforeEach(() => {
  for (const { datei } of Object.values(REGISTER))
    try { rmSync(join(bacReg, datei), { force: true }); } catch { }
  for (const f of ["D.lock", "MESS.lock"])
    try { rmSync(join(bacSch, f), { force: true }); } catch { }
  for (const c of ["A", "B", "C"])
    try { rmSync(join(bacAus, `${c}.jsonl`), { force: true }); } catch { }
});

describe("v10 · moteur UNIT — les decisions pures", () => {
  it("① l'ecluse : libre, tenue, orpheline — et l'illisible avoue", () => {
    const jetzt = Date.parse("2026-08-27T12:00:00Z");
    expect(schleuseVerdikt(null, jetzt, 90).frei).toBe(true);
    const tenu = schleuseVerdikt({ wer: "serie", seit: "2026-08-27T11:30:00Z" }, jetzt, 90);
    expect(tenu.frei).toBe(false);
    expect(tenu.alterMin).toBe(30);
    const mort = schleuseVerdikt({ wer: "serie", seit: "2026-08-27T09:00:00Z" }, jetzt, 90);
    expect(mort.frei).toBe(true);
    expect(mort.verwaist, "un moteur mort ne condamne pas la maison — la regle du 24h/24").toBe(true);
    expect(schleuseVerdikt({ seit: "illisible" }, jetzt, 90).verwaist).toBe(true);
  });

  it("② le build neuf se reconnait a son empreinte d'entree", () => {
    expect(buildKennungAusIndex('<script src="/assets/index-Ck7wLFGv.js">')).toBe("Ck7wLFGv");
    expect(buildKennungAusIndex("<html>rien</html>")).toBeNull();
  });

  it("③ la limite d'usage est LUE, avec ou sans heure de reprise", () => {
    expect(deuteLimit("tout va bien").limit).toBe(false);
    const a = deuteLimit("You have reached your usage limit. Your limit resets at 5pm.");
    expect(a.limit).toBe(true);
    expect(a.wiederUm).toEqual({ stunde: 17, minute: 0 });
    const b = deuteLimit("Rate limit reached. Please try again at 5:30 AM");
    expect(b.wiederUm).toEqual({ stunde: 5, minute: 30 });
    expect(deuteLimit("usage limit exceeded, come back later").wiederUm).toBeNull();
  });

  it("④ l'attente jusqu'a l'heure de reprise : passee, c'est demain", () => {
    const jetzt = new Date("2026-08-27T16:00:00");
    expect(warteBisMs({ stunde: 17, minute: 0 }, jetzt)).toBe(3600000);
    expect(warteBisMs({ stunde: 15, minute: 0 }, jetzt)).toBe(23 * 3600000);
  });

  it("⑤ l'ordre de relevee est celui du concept : constats, derives, jugements, Revier", () => {
    const k = { id: "K-0001" }, d = { id: "D-0001" }, u = { id: "U-0001" };
    expect(naechsteArbeit({ konstate: [k], deriven: [d], urteileFaellig: [u], revier: "R01" }).typ).toBe("konstat");
    expect(naechsteArbeit({ deriven: [d], urteileFaellig: [u], revier: "R01" }).typ).toBe("derive");
    expect(naechsteArbeit({ urteileFaellig: [u], revier: "R01" }).typ).toBe("urteil");
    expect(naechsteArbeit({ revier: "R01" })).toEqual({ typ: "revier", eintrag: "R01" });
    expect(naechsteArbeit({}).typ).toBe("nichts");
  });

  it("⑥ la sortie d'un worker est classee, jamais devinee — et l'attente croit puis plafonne", () => {
    expect(klassifiziereSortie({ code: 0, ausgabe: "MOTEUR_STATUS: OK n363 corrige" }).klasse).toBe("OK");
    expect(klassifiziereSortie({ code: 1, ausgabe: "x", stopGesetzt: true }).klasse).toBe("STOP");
    // n363 : le worker qui se declare BLOQUE sort PROPREMENT (code 0). Sans
    // cette lecture, le code 0 seul disait « OK », la serie remettait le meme
    // dossier bloque au worker suivant, et le moteur tournait en rond 24 h/24.
    const b = klassifiziereSortie({ code: 0, ausgabe: `je sors.
MOTEUR_STATUS: BLOCKED pas de session v10, aucun ecran authentifie` });
    expect(b.klasse).toBe("BLOCKED");
    expect(b.grund).toBe("pas de session v10, aucun ecran authentifie");
    // le motif est OBLIGATOIRE dans le fait, jamais invente : un status nu
    // reste BLOQUE, et le drapeau le dira sans motif plutot que de mentir.
    expect(klassifiziereSortie({ code: 0, ausgabe: "MOTEUR_STATUS: BLOCKED" }).grund).toBe("sans motif");
    // le CONTRAT lui-meme cite la ligne (« ou MOTEUR_STATUS: BLOCKED <motif> »)
    // et le worker peut la reciter : seule une ligne qui COMMENCE par le
    // status compte, et c'est la DERNIERE qui fait foi.
    expect(klassifiziereSortie({ code: 0, ausgabe: `   ou MOTEUR_STATUS: BLOCKED <motif>
MOTEUR_STATUS: OK rien a signaler` }).klasse).toBe("OK");
    expect(klassifiziereSortie({ code: 1, ausgabe: "usage limit reached, resets at 9pm" }).klasse).toBe("LIMIT");
    expect(klassifiziereSortie({ code: 1, ausgabe: "Error: not logged in" }).klasse).toBe("JETON");
    expect(klassifiziereSortie({ code: 1, ausgabe: "boum" }).klasse).toBe("FEHLER");
    expect(wartezeitNachFehler(1)).toBe(5 * 60000);
    expect(wartezeitNachFehler(2)).toBe(15 * 60000);
    expect(wartezeitNachFehler(3)).toBe(45 * 60000);
    expect(wartezeitNachFehler(9), "le plafond : un echec repete se regarde, ne se martele pas").toBe(45 * 60000);
  });

  it("⑦ le calibrage (Wortlaut 178) : le modele suit la nature, la charge la difficulte", () => {
    // Le juge n'a pas change — la 178 fait evoluer « tout avec opus »
    // sans le renier : Opus reste le SEUL juge, la mesure ne juge pas.
    expect(WORKER_MODELL).toBe("claude-opus-5");
    expect(workerWahl("revier", {})).toMatchObject({ modell: "claude-sonnet-5", charge: "mittel", misst: true });
    expect(workerWahl("konstat", {})).toMatchObject({ modell: "claude-opus-5", charge: "hoch", misst: false });
    expect(workerWahl("derive", { dossierText: "un bouton mal aligne" }).charge).toBe("hoch");
    // max sur declencheurs, jamais a l'humeur : l'echec, ou le domaine.
    expect(workerWahl("konstat", { fehlerVorher: 1 }).charge).toBe("max");
    expect(workerWahl("urteil", { dossierText: "la serrure de la paie (lohn)" }).charge).toBe("max");
    expect(workerWahl("konstat", { dossierText: "une migration destructive" }).charge).toBe("max");
    // Wortlaut 183 : l'epreuve finale des migrations est un travail de
    // JUGE a pleine charge — son dossier nomme les migrations, donc le
    // declencheur max de la 178 s'applique de lui-meme.
    expect(workerWahl("endpruefung", { dossierText: "eprouver toutes les migrations du depot" }))
      .toMatchObject({ modell: "claude-opus-5", charge: "max" });
    // la mesure ne s'escalade pas au premier echec (elle ne juge pas)...
    expect(workerWahl("revier", { fehlerVorher: 1 }).charge).toBe("mittel");
    // ...mais DEUX echecs de suite rendent la main au juge a pleine
    // charge, quel que soit le travail — le filet contre la boucle au rabais.
    expect(workerWahl("revier", { fehlerVorher: 2 })).toMatchObject({ modell: "claude-opus-5", charge: "max" });
    // les budgets sont ordonnes et nommes.
    expect(CHARGE_BUDGET.max).toBeGreaterThan(CHARGE_BUDGET.hoch);
    expect(CHARGE_BUDGET.hoch).toBeGreaterThan(CHARGE_BUDGET.mittel);
  });
});

describe("v10 · moteur UNIT — l'ecluse en fichiers, les boites, l'ingestion", () => {
  it("⑧ prendre, refuser le second, rendre — et le mauvais rendeur est refuse", () => {
    expect(nimm("D", "serie").genommen).toBe(true);
    expect(nimm("D", "autre").genommen).toBe(false);
    expect(gib("D", "personne-d-autre"), "le vol de verrou est un defaut").toBe(false);
    expect(gib("D", "serie")).toBe(true);
    expect(pruefe("D").frei).toBe(true);
  });

  it("⑨ un verrou orphelin se reprend EN LE DISANT", () => {
    const vieux = new Date(Date.now() - (SCHLEUSE_D_MAX_MIN + 5) * 60000).toISOString();
    writeFileSync(join(bacSch, "D.lock"), JSON.stringify({ wer: "mort", pid: 1, seit: vieux }), "utf8");
    const r = nimm("D", "serie");
    expect(r.genommen).toBe(true);
    expect(r.verwaist).toBe(true);
    gib("D", "serie");
  });

  it("⑩ un constat sans clef est refuse ; l'ingestion verse, dedouble, et vide les boites", () => {
    expect(() => lege("A", { was: "sans clef" })).toThrow(/schluessel/);
    lege("A", { schluessel: "schirm|anmeldung-sprachen", was: "sonde rouge" });
    lege("B", { schluessel: "oeil|anmeldung.handy.hell|L2", was: "cible sous 44px" });
    lege("A", { schluessel: "schirm|anmeldung-sprachen", was: "revu au tour suivant" });
    const r = einlesen();
    expect(r.gelesen).toBe(3);
    expect(r.versetzt, "deux faits distincts").toBe(2);
    expect(r.doppelt, "le meme fait revu ne double pas (§39)").toBe(1);
    expect(existsSync(join(bacAus, "A.jsonl")), "la boite est videe").toBe(false);
    const reg = liesRegister("konstate");
    expect(reg.map((e) => e.id)).toEqual(["K-0001", "K-0002"]);
    // Et un fait CLOS peut renaitre : la cloture puis un nouveau depot.
    schreibeEintrag("konstate", { schluessel: "schirm|anmeldung-sprachen", art: "clot", was: "juge et corrige" });
    lege("A", { schluessel: "schirm|anmeldung-sprachen", was: "retombe malade" });
    expect(einlesen().versetzt).toBe(1);
  });
});

describe("v10 · moteur KETTE — les pieces sont reellement cablees", () => {
  const SRC = (p) => readFileSync(join(RACINE, p), "utf8");

  it("⑪ la Porte prend la fenetre de mesure pour toute sa course", () => {
    const porte = SRC("scripts/v10/porte/porte.mjs");
    // 29.08 : le detenteur porte desormais son pid (`porte-1234`), parce
    // que deux Portes du meme nom se volaient le verrou — la seconde, en
    // sortant, liberait celui de la premiere. Le banc suit la correction.
    expect(porte).toContain('nimmWennFrei("MESS", MOI)');
    expect(porte).toContain('gib("MESS", MOI)');
    // Wortlaut 180 (Q20b, 27.08 soir) : P7 joue desormais les ecrans
    // authentifies — sans ce banc, un P7 qui perdrait --profil
    // redeviendrait muet sur toute la paie sans que rien ne rougisse.
    expect(porte, "P7 joue avec le profil V10").toContain('"--profil", PROFIL_V10');
  });

  it("⑪bis une sonde « oeffentlich » ne partage jamais le navigateur du profil (n376)", () => {
    const schirm = SRC("scripts/v10/schirm/schirm.mjs");
    // n376 : brancher --profil sur P7 (n180) a fait heriter une sonde
    // anonyme de la session du profil — mesure en production, Porte
    // rouge. Sans ce banc, un refactor pourrait faire disparaitre le
    // contexte isole en silence et personne ne le verrait avant le
    // prochain deploiement.
    expect(schirm, "un contexte isole existe pour les sondes oeffentlich")
      .toContain('probe.braucht === "oeffentlich" ? await navigateur.createBrowserContext() : null');
    expect(schirm, "le contexte isole est ferme apres usage").toContain("if (contexteIsole) await contexteIsole.close()");
  });

  it("⑫ la ronde respecte la fenetre avant chaque outil qui lit le sol", () => {
    const ronde = SRC("scripts/v10/moteur/ronde.mjs");
    expect(ronde).toContain("await messfensterFrei()");
    expect(ronde).toContain('nimm("D", "ronde-einlesen")');
    expect(ronde, "la ronde ne deploie jamais").not.toContain("--deploy");
    // Wortlaut 184, etage 1 : la garde des migrations tourne au couloir
    // C — sans ce banc, la retirer de la liste des outils serait
    // invisible et la derive retrouverait son angle mort de neuf jours.
    expect(ronde, "la garde des migrations est dans la ronde").toContain("migrations-wache.mjs");
  });

  it("⑫bis la garde des migrations : ses verdicts purs (Wortlaut 184)", async () => {
    const { vergleicheListen, wacheVerdikt } = await import("../../scripts/v10/balayage/migrations-wache.mjs");
    const l = vergleicheListen(["a", "b", "c"], ["a", "b", "x"]);
    expect(l.fehltInBasis).toEqual(["c"]);
    expect(l.fremdInBasis).toEqual(["x"]);
    const propre = { fehltInBasis: [], fremdInBasis: [] };
    // sans reference : elle nait
    expect(wacheVerdikt({ referenz: null, listen: propre, abdruck: "h1", depotListe: ["a"] }).verdikt).toBe("REFERENZ_NEU");
    // meme empreinte, listes propres : vert
    expect(wacheVerdikt({ referenz: { abdruck: "h1", migrationen: ["a"] }, listen: propre, abdruck: "h1", depotListe: ["a"] }).verdikt).toBe("GRUEN");
    // empreinte changee AVEC migration nouvelle : evolution legitime, re-pose
    expect(wacheVerdikt({ referenz: { abdruck: "h1", migrationen: ["a"] }, listen: propre, abdruck: "h2", depotListe: ["a", "b"] }).verdikt).toBe("REFERENZ_EVOLUTION");
    // empreinte changee SANS migration nouvelle : DERIVE — le coeur de la garde
    const derive = wacheVerdikt({ referenz: { abdruck: "h1", migrationen: ["a"] }, listen: propre, abdruck: "h2", depotListe: ["a"] });
    expect(derive.verdikt).toBe("ROT");
    expect(derive.gruende.join(" ")).toContain("DERIVE");
    // une migration jamais appliquee rougit meme a empreinte stable
    expect(wacheVerdikt({ referenz: { abdruck: "h1", migrationen: ["a"] }, listen: { fehltInBasis: ["b"], fremdInBasis: [] }, abdruck: "h1", depotListe: ["a", "b"] }).verdikt).toBe("ROT");
  });

  it("⑬ la serie porte ses lecons par leur nom : STOP, timeout, opus, ecluse, drapeau", () => {
    const serie = SRC("scripts/v10/moteur/serie.ps1");
    expect(serie).toContain('Join-Path $Maison "STOP"');
    // n363bis (27.08) : le timeout dur de 75 min existe toujours, mais sous
    // forme de fenetre surveillee (AddMinutes(75)) et non d'un WaitForExit
    // aveugle — c'est le correctif du trou #2 : le STOP pose PENDANT un tick
    // abat le worker sans attendre 75 min. La borne de 75 min reste.
    expect(serie).toContain("AddMinutes(75)");
    expect(serie).toContain("claude-opus-5");
    // 02.09 : la serie prend D par son nom ET donne son PID (le porteur reel,
    // n°433 suite) — sinon le verrou portait le pid du node ephemere et
    // passait pour orphelin des sa pose.
    expect(serie).toContain('"schleuse-nimm" @("D", "serie", "$PID")');
    expect(serie).toContain("JOSAN-MOTEUR-BESOIN-DE-TOI");
    expect(serie).toContain("SetThreadExecutionState");
    // n363 : la classe BLOCKED existe dans logik.mjs — elle doit avoir son
    // DECLENCHEUR ici. Un worker bloque pose le drapeau AVEC SON MOTIF ;
    // sans cette branche, la regle serait juste et personne ne l'appellerait.
    expect(serie, "la serie traite la classe BLOCKED").toContain('"BLOCKED" {');
    expect(serie, "le motif du blocage part sur le drapeau").toContain("$klasse.grund");
    // Wortlaut 178 : la serie DEMANDE le calibrage avant chaque tick et
    // le transmet au CLI — modele choisi, charge en MAX_THINKING_TOKENS.
    expect(serie, "le calibrage est demande a logik").toContain('"worker-wahl"');
    expect(serie, "la charge part au CLI").toContain("MAX_THINKING_TOKENS");
    expect(serie, "le modele choisi part au CLI").toContain("--model $modell");
    // Wortlaut 182 (Q18, 27.08 soir) : la serie ARRANGE l'erreur de
    // session avant d'attendre — jamais pour un BLOCKED sans rapport
    // (seule une session REPAREE, pas deja vivante, saute l'attente).
    expect(serie, "le coffre est tente sur un motif de session").toContain("sitzung-coffre.mjs");
    expect(serie, "seule une session reellement reparee saute l'attente").toContain("$sit.reparee");
    // La famine de l'ecluse (27.08 soir) : une serie qui enchaine les
    // ticks tient D en continu et l'ingestion de la ronde n'a jamais de
    // fenetre — mesure : des heures d'attente, zero versement. La serie
    // ingere donc elle-meme au top de chaque iteration.
    expect(serie, "la serie ingere les boites avant de choisir").toContain('MoteurCli "einlesen"');
  });

  it("⑭ l'installation est le geste de le propriétaire, la tache est IgnoreNew", () => {
    const inst = SRC("scripts/v10/moteur/install-moteur.ps1");
    expect(inst).toContain("IgnoreNew");
    expect(inst).toContain("fenetre-anmeldung");
  });

  it("⑮ le contrat du worker : une page, l'ecran au centre, les interdits graves", () => {
    const contrat = SRC("docs/AUTOPILOT/V10/PROMPT-MOTEUR.md");
    expect(contrat.length, "une page, pas un roman de 52 Ko").toBeLessThan(5000);
    expect(contrat).toContain("MOTEUR_STATUS");
    // Le retour a la ligne ne compte pas : on lit les mots, pas la mise en page.
    expect(contrat.replace(/\s+/g, " ")).toContain("Jamais de sous agent");
    expect(contrat).toContain("claude-opus-5");
    expect(contrat).toContain("Un banc n'est pas un navigateur");
    expect(contrat).toContain("LECTURE SEULE");
    // Wortlaut 177 : la migration s'APPLIQUE par le worker (a blanc
    // d'abord), l'etat AVANT se mesure au navigateur et s'ECRIT, la
    // preuve vit a la console et a l'ecran de production. Le contrat
    // porte la loi ; sans ce banc, une reecriture du contrat pourrait
    // la faire tomber sans que rien ne rougisse.
    expect(contrat, "la loi 177 : appliquer soi-meme").toContain("migration-supabase.ps1");
    expect(contrat, "la loi 177 : l'etat AVANT d'abord").toContain("l'etat AVANT");
    expect(contrat, "la loi 177 : a blanc d'abord").toContain("-DryRun");
    // Wortlaut 178 : les deux natures sont nommees, et la mesure ne
    // corrige JAMAIS — sans cette ligne, un Sonnet zele ecrirait du code.
    expect(contrat, "la 178 : les deux natures").toContain("claude-sonnet-5");
    expect(contrat.replace(/\s+/g, " "), "la 178 : la mesure ne corrige jamais")
      .toContain("Un tick de MESURE ne corrige JAMAIS le code");
  });

  it("⑯quater le moteur ne bloque plus : la mise de cote (Wortlaut 186)", async () => {
    const { zurueckgestellteEintraege, offeneEintraege } = await import("../../scripts/v10/greffier/register.mjs");
    const clef = "n999|le-fait-que-rien-ne-debloque";
    schreibeEintrag("konstate", { art: "konstat", schluessel: clef, was: "un fait" });
    schreibeEintrag("konstate", { art: "konstat", schluessel: "n998|un-autre", was: "un autre" });
    // Une mise de cote SANS motif, ou SANS ce qui la leverait, est refusee :
    // sans les deux, elle serait un oubli avec du vocabulaire.
    expect(() => schreibeEintrag("konstate", { art: "zurueckgestellt", schluessel: clef })).toThrow(/motif/);
    expect(() => schreibeEintrag("konstate", { art: "zurueckgestellt", schluessel: clef, grund: "x" })).toThrow(/LEVERAIT/);
    schreibeEintrag("konstate", { art: "zurueckgestellt", schluessel: clef, grund: "session morte", was_weiter: "reprise quand la session revient" });
    // LE COEUR DE LA 186 : il sort de la file, l'autre travail reste — la
    // serie prend le suivant au lieu de rejouer le meme dossier sans fin.
    expect(offeneEintraege("konstate").map((e) => e.schluessel)).toEqual(["n998|un-autre"]);
    expect(zurueckgestellteEintraege("konstate").map((e) => e.schluessel)).toEqual([clef]);
    // Mis de cote n'est pas clos : il ne se re-constate pas (sinon la
    // boucle revient par la porte de derriere), et le motif le DIT.
    expect(() => schreibeEintrag("konstate", { art: "konstat", schluessel: clef, was: "re-depot" })).toThrow(/MIS DE COTE/);
    // Et il REVIENT quand sa cause disparait.
    schreibeEintrag("konstate", { art: "wiederaufnahme", schluessel: clef, was: "la session est revenue" });
    expect(offeneEintraege("konstate").map((e) => e.schluessel)).toContain(clef);
    expect(zurueckgestellteEintraege("konstate")).toHaveLength(0);
  });

  it("⑯quinquies la serie et le contrat portent la 186 par leur nom", () => {
    const serie = SRC("scripts/v10/moteur/serie.ps1");
    const cli = SRC("scripts/v10/moteur/moteur-cli.mjs");
    const contrat = SRC("docs/AUTOPILOT/V10/PROMPT-MOTEUR.md");
    // Sans ce declencheur, la regle serait juste et personne ne l'appellerait
    // (la 3e forme de defaut : le declencheur manquant).
    expect(serie, "un BLOCKED met le dossier de cote").toContain('MoteurCli "beiseite"');
    expect(serie, "et n'attend plus 5/15/45 dessus").toContain("$fehlerFolge = 0");
    expect(cli, "le geste existe au CLI").toContain('geste === "beiseite"');
    expect(contrat.replace(/\s+/g, " "), "le worker sait qu'il tranche").toContain("LE MOTEUR NE BLOQUE PLUS");
  });

  it("⑯ le registre des constats existe, quatrieme registre du Greffier", () => {
    expect(REGISTER.konstate).toEqual({ datei: "KONSTATE.jsonl", praefix: "K" });
  });

  it("⑯ter les comptes de role : leur outil n'agit jamais a l'import (28.08)", async () => {
    const src = SRC("scripts/v10/oeil/rollen-konten.mjs");
    // Mesure du 28.08 : rollen-probe.mjs importe ROLLEN pour ne pas
    // recopier la liste — et l'import rejouait TOUTE la creation de
    // comptes en production. Un module qui AGIT a l'import n'est pas un
    // module ; la garde le dit, et ce banc l'empeche de disparaitre.
    expect(src, "le main est garde par le chemin d'appel").toContain("import.meta.url === pathToFileURL(process.argv[1]).href");
    // Le secret ne sort jamais : rien n'imprime le mot de passe.
    expect(src, "le mot de passe ne s'imprime jamais").not.toMatch(/console\.log\([^)]*\bpw\b/);
    // Les cinq roles couvrent les quatre reponses de DISPO_ALLOW sur la
    // paie — dont le TEMOIN NEGATIF, sans lequel « tout le monde voit »
    // passerait pour un succes.
    const { ROLLEN } = await import("../../scripts/v10/oeil/rollen-konten.mjs");
    const droles = ROLLEN.map((r) => r.drole);
    expect(droles).toContain("verwaltung");   // le temoin negatif
    expect(droles).toContain("einsatzleiter"); // le cas partiel (lohnauto seul)
    expect(droles).toContain("lohn");
    expect(ROLLEN.every((r) => r.mail.endsWith("@josan-test.invalid")),
      "aucun compte de role ne peut porter une adresse reelle").toBe(true);
  });

  it("⑯bis le coffre (Wortlaut 181, Q19b) porte ses gardes par leur nom", () => {
    const coffre = SRC("scripts/v10/oeil/sitzung-coffre.mjs");
    // n°379 : le GESTE (coller, soumettre, redemander a l'ecran) a quitte
    // la ligne de commande pour son propre module — un script de mesure
    // qui veut se connecter DANS la fenetre ou il mesure ne recopie plus
    // le coffre (le tick n378 l'avait fait, et deux copies d'un meme
    // secret finissent par diverger). Les gardes le suivent : elles se
    // lisent desormais la, et ce banc les y lit.
    const geste = SRC("scripts/v10/oeil/anmeldung-im-fenster.mjs");
    // Le secret ne sort jamais de PowerShell vers Node : seul le
    // signal JOSAN_CLIPBOARD_READY traverse, jamais la valeur elle-meme.
    expect(geste, "le meme script v6, jamais un autre").toContain("josan-secret-clipboard.ps1");
    expect(geste, "le signal atteste, jamais le secret").toContain("JOSAN_CLIPBOARD_READY");
    // Le module du geste n'imprime RIEN : il rend un constat, et c'est la
    // ligne de commande qui parle. Un secret ne traverse pas une sortie.
    expect(geste.match(/console\.log\(/g), "le geste ne parle pas, il rend").toBe(null);
    // Ce script n'imprime jamais rien d'autre que VERT ou ROUGE.
    expect(coffre.match(/console\.log\(/g)?.length, "chaque sortie est VERT ou ROUGE").toBeGreaterThan(0);
    for (const ligne of coffre.split("\n").filter((l) => l.includes("console.log("))) {
      expect(ligne, `chaque ligne imprimee commence par VERT/ROUGE : ${ligne.trim()}`).toMatch(/console\.log\([`"](VERT|ROUGE)/);
    }
    // Le presse-papiers est vide APRES chaque collage, en plus de
    // l'auto-clear differe du coffre lui-meme (le second filet, n181).
    expect(geste, "le presse-papiers est vide apres chaque collage").toContain("videPressePapiersMaintenant");
    // n181 : headless "new" n'a pas acces au presse-papiers Windows reel
    // dans cet environnement (mesure du 27.08) — seule une fenetre visible
    // recoit le Ctrl+V. Sans ce banc, un retour a "new" romprait le coffre
    // en silence (le script sortirait ROUGE sans dire pourquoi).
    expect(coffre, "jamais headless:\"new\" — le Ctrl+V n'y colle rien").toContain("headless: false");
    // n°379 — ET IL NE DEMANDE PLUS SON AVIS AU DISQUE. Le jeton survit a
    // la session : le coffre disait « VERT · session deja vivante » devant
    // un formulaire de connexion, et ne collait jamais rien. La porte de
    // reconnexion automatique du moteur (Q19) etait bloquee par son garde.
    expect(coffre + geste, "le jeton du disque ne commande plus le coffre").not.toMatch(/sitzungImSpeicher|sitzungBefund/);
    expect(geste, "c'est l'ecran POSE qui tranche").toContain("sitzungAmSchirm");
  });
});

// ============================================================
//  27.08 · n372 — L'INSTRUCTION CACHAIT CE QUI ETAIT DEJA ECRIT.
//
//  Le contrat interdit au worker de fouiller (« Tu ne fouilles pas les
//  registres : tu recois »). Le dossier lui sert l'entree, les clauses
//  et l'etat des organes — mais RIEN de ce que les campagnes d'avant
//  ont deja constate du meme fait. Prix mesure le 27.08 : K-0023 a
//  depense le numero n371 et ecrit « aucun registre anterieur ne
//  mentionne » sur un fait que docs/TEST-ULTIME/ portait depuis le
//  17.08, en toutes lettres, avec la MEME conclusion et la MEME
//  reserve. La faute n'est pas au worker : il a obei. Elle est a
//  l'instruction, qui ne servait pas le deja-vu.
// ============================================================
// LE BUDGET DE CES TROIS BANCS EST CELUI D'UNE LECTURE, PAS D'UN CALCUL
// (02.09, K-1027). Ils appellent `vorbefund`, qui lit les quatorze memoires
// de la campagne : 7,62 Mo et 58 797 lignes ce jour, et une ligne de plus a
// chaque tick — le corpus ne redescend jamais, un registre est append only.
// Les 20 s par defaut de vitest sont le budget d'un test unitaire ; elles
// ont ete depassees dans la suite COMPLETE (P2 ROUGE, lauf de 18:06, ⑱ et
// ⑱bis), alors que le meme fichier joue seul tient en 2,3 s. Rien n'avait
// change dans le code mesure : huit workers se partageaient une machine a
// 0,38 Go libre sur 7,21. Le repli de la memoire est desormais mis en cache
// (instruktion.mjs), ce qui divise le cout par appel ; on nomme ici en plus
// le budget que ces trois-la meritent, pour que la Porte cesse de rougir
// sur la taille du registre au lieu de rougir sur l'application.
const BUDGET_MEMOIRE = 120_000;


describe("v10 · moteur KETTE — l'instruction sert le deja-vu (n372)", () => {
  const SRC = (p) => readFileSync(join(RACINE, p), "utf8");

  it("⑰ un fait deja constate par la campagne d'avant se retrouve par sa clef", async () => {
    const { vorbefund } = await import("../../scripts/v10/greffier/instruktion.mjs");
    const trouve = vorbefund("n371|la-grille-urlaub-est-decochee-sur-tous-les-contrats-non-vollzeit");
    expect(trouve.length, "le 17.08 l'avait ecrit noir sur blanc").toBeGreaterThan(0);
    expect(trouve.map((h) => h.datei).join(" ")).toContain("docs/TEST-ULTIME/");
  }, BUDGET_MEMOIRE);

  // 27.08 · n374 — LE TEMOIN NEGATIF S'EST AUTO-DETRUIT. La marche
  // exigeait `[]` sur une clef inventee, ecrite ici en toutes lettres. Puis
  // le correctif qui l'a introduite a ete RACONTE au registre (K-0026),
  // et K-0031 l'a raconte encore : la clef inventee est devenue une chaine
  // REELLEMENT presente dans la memoire. Le deja-vu ne s'est pas trompe —
  // il a dit vrai. C'est l'exigence qui etait fausse : un registre est
  // append-only, donc tout temoin negatif ECRIT cesse un jour d'etre
  // negatif, et rien ne l'y ramenera jamais. On n'exige donc plus le vide ;
  // on exige la SEULE chose qui reste vraie pour toujours : ce qui revient
  // sur une clef sans fait doit CITER cette clef, jamais la rencontrer par
  // hasard.
  it("⑱ une clef qui ne parle de rien ne ramene que ceux qui la CITENT (le deja-vu ne bavarde pas)", async () => {
    const { vorbefund } = await import("../../scripts/v10/greffier/instruktion.mjs");
    const clef = "n999|le-tracteur-violet-refuse-les-asperges-lunaires";
    const nu = clef.split("|")[1];
    for (const h of vorbefund(clef)) {
      expect(`${h.datei}:${h.zeile} — ${h.text}`, "une coincidence n'est pas un souvenir")
        .toContain(nu);
    }
  }, BUDGET_MEMOIRE);

  // n375 — LA MESURE QUI SURVIT A SON PROPRE RECIT : la clef temoin est
  // ASSEMBLEE ici, jamais ecrite d'un seul tenant, et le banc verifie
  // d'abord qu'aucune memoire ne la porte deja. Si un jour une entree la
  // citait, le banc prend la candidate suivante au lieu de rougir a tort.
  it("⑱bis un fait plausible mais jamais constate ne ramene RIEN (le seuil est une majorite, pas un forfait de trois)", async () => {
    const { vorbefund } = await import("../../scripts/v10/greffier/instruktion.mjs");
    const CANDIDATES = [
      ["facture", "arrive", "avant", "livraison", "carburant"],
      ["remorque", "bleue", "perd", "plaque", "autoroute"],
      ["chauffeur", "signe", "bordereau", "deux", "fois", "mardi"],
      ["palette", "manquante", "retrouvee", "quai", "voisin"],
    ];
    const memoires = [
      "docs/TEST-ULTIME/TEST-DATA.md", "docs/TEST-ULTIME/RETEST-QUEUE.md",
      "docs/AUTOPILOT/V10/BAUJOURNAL.md",
      "docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl",
      "docs/AUTOPILOT/V10/REGISTER/DERIVEN.jsonl",
      "docs/AUTOPILOT/V10/REGISTER/URTEILE.jsonl",
    ].map((f) => { try { return SRC(f).toLowerCase(); } catch { return ""; } }).join(" ");

    const propre = CANDIDATES.map((mots) => mots.join("-")).find((c) => !memoires.includes(c));
    expect(propre, "toutes les clefs temoins ont fini citees : en ajouter une neuve a CANDIDATES").toBeTruthy();
    expect(vorbefund(`n999|la-${propre}`), `la clef temoin etait « ${propre} »`).toEqual([]);
  }, BUDGET_MEMOIRE);

  it("⑲ le Greffier le SERT au worker — sans quoi la regle serait juste et personne ne l'appellerait", () => {
    const greffier = SRC("scripts/v10/greffier/greffier.mjs");
    expect(greffier, "le dossier appelle le deja-vu").toContain("vorbefund");
    expect(greffier, "et le nomme au worker").toContain("CAMPAGNES ANTERIEURES");
  });

  it("⑲bis l'epreuve finale des migrations se sert d'elle-meme (Wortlaut 183)", () => {
    const greffier = SRC("scripts/v10/greffier/greffier.mjs");
    // Quand les Reviere sont finis, « nichts » ne vient qu'APRES le SEC
    // de la phase migrations — sans ce banc, la campagne pourrait se
    // clore et le reset final partir sans que les fondations aient ete
    // re-mesurees, et personne ne le verrait.
    expect(greffier, "la phase est servie avant le nichts").toContain('"endpruefung"');
    expect(greffier, "son verrou est le SEC du STAND").toContain('schlussphase_migrationen !== "SEC"');
    expect(greffier, "son dossier existe et est nomme").toContain("MIGRATIONS-ENDPRUEFUNG.md");
    expect(existsSync(join(RACINE, "docs/AUTOPILOT/V10/DOSSIERS/MIGRATIONS-ENDPRUEFUNG.md")),
      "le dossier de la phase vit dans le depot").toBe(true);
  });
});

// ============================================================
//  27.08 · n373 — « VERDICT PRODUCTION » ETAIT UN MOT PLUS GRAND QUE
//  SA MESURE. La Porte appelle SCHIRM sans --profil : les sondes
//  d'ecran authentifie (toute la paie) sont SAUTEES, pas rouges, et la
//  marche s'appelait « verdict production ». Le correctif ne branche
//  pas le profil (ce serait trancher n371, reserve a le propriétaire : Q20) —
//  il NOMME ce que la marche ne mesure pas.
//
//  AMENDE LE 29.08 (K-0087), SANS RIEN RETIRER. Le releve de n373
//  existait et comptait juste, mais il lisait UN FICHIER PARTAGE :
//  P5, P7 et la ronde du couloir A ecrivaient tous les trois dans
//  SCHIRM-LETZTER-LAUF.json. Mesure du 29.08 07:09 — la Porte
//  attestait, pour SES DEUX marches, « mode PRODUKTION, 1 sonde
//  jouee », alors que P5 lance --serveur (LOKAL) et qu'un lauf complet
//  joue 35 sondes : c'etait le rapport d'un tick etranger de 02:05.
//  Le releve disait donc vrai sur le SAUT et faux sur l'AUTEUR.
//  Chaque marche nomme desormais son fichier et VERIFIE, par le mode
//  qu'elle a demande, que le rapport qu'elle ouvre est bien le sien.
//  Ce que n373 exigeait reste exige, mot pour mot ; s'y ajoute qu'un
//  releve doit savoir DE QUI il parle.
// ============================================================
describe("v10 · moteur KETTE — la Porte nomme ce qu'elle ne mesure pas (n373)", () => {
  const SRC = (p) => readFileSync(join(RACINE, p), "utf8");

  it("⑳ la Porte compte les sondes SAUTEES et les porte a son rapport", () => {
    const porte = SRC("scripts/v10/porte/porte.mjs");
    expect(porte, "le releve existe").toContain("function schirmBefund");
    // K-0087 : il lit le rapport de SA marche, plus celui de tout le monde.
    expect(porte, "il lit le rapport de SA marche").toContain("SCHIRM-PORTE-P5.json");
    expect(porte, "il lit le rapport de SA marche").toContain("SCHIRM-PORTE-P7.json");
    expect(porte, "il reconnait le saut").toContain("UEBERSPRUNGEN");
    expect(porte, "le rapport de la Porte le porte").toContain("schirm_befund");
    expect(porte, "les deux marches SCHIRM le declenchent").toContain('schirmBefund("P5", SCHIRM_P5, "LOKAL")');
    expect(porte, "les deux marches SCHIRM le declenchent").toContain('schirmBefund("P7", SCHIRM_P7, "PRODUKTION")');
    // Le premier jet imprimait « undefined » : la sonde porte son nom sous
    // `nom`. Un releve qui ne nomme personne ne corrige pas un mot sans sujet.
    expect(porte, "la sonde sautee est NOMMEE").toContain("${s.nom}");
    expect(porte, "aucun champ fantome dans la ligne imprimee").not.toContain("${s.sonde}");
  });

  it("㉑ aucune marche ne promet plus un « verdict production » nu", () => {
    const porte = SRC("scripts/v10/porte/porte.mjs");
    expect(porte, "le mot trop grand a disparu de la marche").not.toContain("P7 SCHIRM (verdict production)");
  });

  // 02.09 (f967935e) : Q20 est TRANCHEE par le propriétaire depuis le Wortlaut 180 (28.08),
  // et son etiquette a ete rectifiee ce jour. Un test qui la figeait « OUVERTE »
  // aurait rendu la Porte ROUGE pour une decision deja prise : il verifie
  // desormais que le dossier existe, cite la decision, et nomme toujours
  // la marche et l ecart en cause.
  it("㉒ la question de doctrine Q20 existe, cite sa decision et nomme ce qu elle tranche", () => {
    const q20 = SRC("docs/AUTOPILOT/V10/FRAGEN/Q20.md");
    expect(q20, "l etat est TRANCHEE, pas OUVERTE").toContain("ETAT : TRANCHEE PAR LE PROPRIÉTAIRE");
    expect(q20, "la decision est citee du Wortlaut, jamais interpretee").toContain("Wortlaut, entree n°180");
    expect(q20, "elle nomme la marche en cause").toContain("--profil");
    expect(q20, "elle nomme l'ecart reserve").toContain("n371");
  });
});

// ============================================================
//  28.08 · Wortlaut 187 — LE PARALLELISME DE LA MESURE.
//  Ce qui rend un travail parallelisable, c'est qu'il ne CHANGE rien :
//  la mesure se parallelise, le jugement reste seriel.
// ============================================================
describe("v10 · moteur UNIT — le parallelisme (Wortlaut 187)", () => {
  it("㉑ le plafond reste celui de le propriétaire (6) — et depuis le 02.09 la memoire borne ce qu'on AJOUTE", async () => {
    const { wieVieleWorker, WORKER_MAX, zusatzNachSpeicher, SOCKEL_MB, WORKER_MB, BROWSER_MAX } =
      await import("../../scripts/v10/moteur/logik.mjs");
    expect(WORKER_MAX).toBe(6);
    // Le plafond ne bouge pas avec la memoire : c'est une borne, pas une mesure.
    for (const frei of [0, 1300, 5200, 7200, 64000]) expect(wieVieleWorker(frei)).toBe(6);
    // Decision du 28.08 (« ignorer la RAM, toujours 6 ») REVISEE par le propriétaire
    // le 02.09 sur mesure : 7,2 Go, 5 % libres, 124 ticks sur 142 sans ecran
    // faute de memoire. Ce qu'on AJOUTE au pool se borne par la memoire libre,
    // dans l'ordre de la lecon K-0183 : les navigateurs d'abord, la memoire ensuite.
    expect(zusatzNachSpeicher({ freiMB: null, laufende: 2 }).zusatz, "memoire non lue : le plafond seul").toBe(4);
    expect(zusatzNachSpeicher({ freiMB: 7000, browser: 0, laufende: 0 }).zusatz, "large : le plafond").toBe(6);
    expect(zusatzNachSpeicher({ freiMB: SOCKEL_MB + 2 * WORKER_MB + 10, browser: 0, laufende: 1 }).zusatz, "deux places de plus").toBe(2);
    expect(zusatzNachSpeicher({ freiMB: 380, browser: 0, laufende: 0 }).zusatz, "sous 512 Mo, meme sans navigateur : rien").toBe(0);
    expect(zusatzNachSpeicher({ freiMB: 614, browser: 0, laufende: 0 }).zusatz, "K-0183 : zero navigateur peut mesurer sous le seuil").toBe(1);
    expect(zusatzNachSpeicher({ freiMB: 6000, browser: BROWSER_MAX, laufende: 0 }).zusatz, "deux navigateurs : rien, meme au-dessus").toBe(0);
    expect(zusatzNachSpeicher({ freiMB: 6000, browser: 1, laufende: 6 }).zusatz, "le pool est plein").toBe(0);
  });

  it("㉑bis le plan du pool respecte la borne memoire sans priver le jugement", async () => {
    const { poolPlan, SOCKEL_MB, WORKER_MB } = await import("../../scripts/v10/moteur/logik.mjs");
    const p = poolPlan({ konstateOffen: true, kandidatenReviere: ["R7", "R11", "R19", "R21", "R24"], freiMB: SOCKEL_MB + WORKER_MB + 5, browser: 0 });
    expect(p.starten.filter((s) => s.typ === "urteil").length, "le correcteur est toujours demande").toBe(1);
    expect(p.starten.filter((s) => s.typ === "revier").map((s) => s.revier), "une seule place pour un mesureur").toEqual(["R7"]);
    const rien = poolPlan({ kandidatenReviere: ["R7", "R11"], freiMB: 6000, browser: 3 });
    expect(rien.starten, "trois navigateurs vivants : on ne lance rien").toEqual([]);
    expect(rien.speicher.gebremst).toBe(true);
    const sans = poolPlan({ kandidatenReviere: ["R7", "R11"] });
    expect(sans.starten.map((s) => s.revier), "memoire non lue : comme avant").toEqual(["R7", "R11"]);
  });

  it("㉑ter la limite HEBDOMADAIRE et l'API injoignable sont lues (02.09)", async () => {
    const { deuteLimit, klassifiziereSortie } = await import("../../scripts/v10/moteur/logik.mjs");
    const txt = "You've hit your weekly limit · resets Sep 2, 10pm (Europe/Berlin)";
    const l = deuteLimit(txt);
    expect(l.limit, "543 workers et 8 332 mesureurs l'ont recue sans etre compris").toBe(true);
    expect(l.wiederUm).toEqual({ stunde: 22, minute: 0 });
    expect(klassifiziereSortie({ code: 1, ausgabe: txt }).klasse).toBe("LIMIT");
    expect(klassifiziereSortie({ code: 1, ausgabe: "API Error: Can't reach the API server (ENOTFOUND)" }).klasse).toBe("NETZ");
    expect(klassifiziereSortie({ code: 1, ausgabe: "boum" }).klasse, "un vrai echec reste un echec").toBe("FEHLER");
  });

  it("㉒ deux Reviere de la MEME famille ne se jouent jamais ensemble", async () => {
    const { waehleReviere } = await import("../../scripts/v10/moteur/logik.mjs");
    // R1 et R2 traversent tous deux le calcul de paie : jamais ensemble.
    const a = waehleReviere(["R1", "R2", "R11"], [], 3);
    expect(a.gewaehlt).toEqual(["R1", "R11"]);
    expect(a.abgelehnt[0]).toMatchObject({ revier: "R2" });
    expect(a.abgelehnt[0].grund).toContain("argent");
    // La famille « frei » ne bloque personne : R7, R11, R19 ensemble.
    expect(waehleReviere(["R7", "R11", "R19"], [], 3).gewaehlt).toEqual(["R7", "R11", "R19"]);
    // Ce qui TOURNE deja compte autant que ce qu'on ajoute.
    expect(waehleReviere(["R2"], ["R1"], 2).gewaehlt).toEqual([]);
    expect(waehleReviere(["R12"], ["R15"], 2).gewaehlt).toEqual([]);   // Fuhrpark et Kraftstoff
  });

  it("㉓ un Revier EXCLUSIF part seul, et rien ne part pendant qu'il joue", async () => {
    const { waehleReviere, ALLEIN } = await import("../../scripts/v10/moteur/logik.mjs");
    // R26 efface le monde ; le socle (roles, Stammdaten, sessions) le refait
    // sous les pieds des autres. Les jouer a plusieurs, ce n'est pas un
    // risque : c'est une mesure fausse garantie.
    expect([...ALLEIN].sort()).toEqual(["R22", "R23", "R25", "R26", "R6"].sort());
    const seul = waehleReviere(["R26", "R11", "R7"], [], 5);
    expect(seul.gewaehlt).toEqual(["R26"]);
    expect(seul.abgelehnt.every((a) => /EXCLUSIF/.test(a.grund))).toBe(true);
    // Il attend son tour si quelque chose tourne...
    expect(waehleReviere(["R26"], ["R11"], 5).gewaehlt).toEqual([]);
    // ...et rien ne demarre pendant qu'il joue.
    const pendant = waehleReviere(["R11", "R7"], ["R26"], 5);
    expect(pendant.gewaehlt).toEqual([]);
    expect(pendant.abgelehnt[0].grund).toContain("EXCLUSIF");
  });

  it("㉔ la place disponible borne la selection, et chaque refus a son motif", async () => {
    const { waehleReviere } = await import("../../scripts/v10/moteur/logik.mjs");
    const r = waehleReviere(["R7", "R11", "R19", "R21"], [], 2);
    expect(r.gewaehlt).toHaveLength(2);
    expect(r.abgelehnt).toHaveLength(2);
    // Un refus sans motif n'existe pas — la regle du 09.08, ici aussi.
    expect(r.abgelehnt.every((a) => a.grund && a.grund.length > 3)).toBe(true);
    expect(waehleReviere(["R7"], [], 0).gewaehlt).toEqual([]);
  });
});

// ============================================================
//  28.08 · Wortlaut 187 — LE PLAN DU POOL. Le PowerShell mesure le
//  monde et OBEIT ; toute la decision vit ici, testee a froid.
// ============================================================
describe("v10 · moteur UNIT — le plan du pool (Wortlaut 187)", () => {
  let poolPlan;
  beforeEach(async () => { ({ poolPlan } = await import("../../scripts/v10/moteur/logik.mjs")); });

  it("㉕ pool vide : un correcteur d'abord, puis les Reviere jusqu'a six", () => {
    const p = poolPlan({ konstateOffen: true, kandidatenReviere: ["R1", "R7", "R11", "R19", "R21", "R24", "R2"] });
    expect(p.nWorker).toBe(6);
    // Le jugement passe devant : il vide la dette pendant que la mesure avance.
    expect(p.starten[0]).toEqual({ typ: "urteil" });
    // Cinq places restent pour la mesure — et R2 est refuse (famille argent
    // deja prise par R1), pas parce qu'il manquait de la place.
    expect(p.starten).toHaveLength(6);
    expect(p.starten.slice(1).map((s) => s.revier)).toEqual(["R1", "R7", "R11", "R19", "R21"]);
  });

  it("㉖ sans dette, les six places vont a la mesure", () => {
    const p = poolPlan({ kandidatenReviere: ["R1", "R7", "R11", "R19", "R21", "R24", "R20"] });
    expect(p.starten.every((s) => s.typ === "revier")).toBe(true);
    expect(p.starten).toHaveLength(6);
  });

  it("㉗ un correcteur DEJA en route n'est jamais double", () => {
    const p = poolPlan({
      laufende: [{ typ: "urteil", pid: 1 }, { typ: "revier", revier: "R1", pid: 2 }],
      konstateOffen: true, derivenOffen: true,
      kandidatenReviere: ["R2", "R7", "R11"],
    });
    expect(p.starten.some((s) => s.typ === "urteil")).toBe(false);
    // R2 reste refuse : R1 tourne, la famille argent est prise.
    expect(p.starten.map((s) => s.revier)).toEqual(["R7", "R11"]);
  });

  it("㉘ un Revier deja en cours ne se relance pas, et le pool plein ne lance rien", () => {
    const laufende = [{ typ: "revier", revier: "R7", pid: 1 }];
    expect(poolPlan({ laufende, kandidatenReviere: ["R7", "R11"] }).starten.map((s) => s.revier)).toEqual(["R11"]);
    const plein = Array.from({ length: 6 }, (_, i) => ({ typ: "revier", revier: ["R7", "R11", "R19", "R21", "R24", "R20"][i], pid: i }));
    expect(poolPlan({ laufende: plein, konstateOffen: true, kandidatenReviere: ["R1"] }).starten).toEqual([]);
  });

  it("㉙ un EXCLUSIF n'entre pas tant qu'un correcteur peut deployer sous lui", () => {
    // Le socle (R22 Stammdaten) mesure ce qu'un deploiement peut changer :
    // il ne part pas pendant qu'un correcteur tourne — meme si le pool est vide.
    const avecUrteil = poolPlan({ konstateOffen: true, kandidatenReviere: ["R22", "R11"] });
    expect(avecUrteil.starten.map((s) => s.revier || s.typ)).toEqual(["urteil", "R11"]);
    // Sans dette ni correcteur, il part — et SEUL.
    const seul = poolPlan({ kandidatenReviere: ["R22", "R11", "R7"] });
    expect(seul.starten).toEqual([{ typ: "revier", revier: "R22" }]);
  });
});

describe("v10 · moteur KETTE — le pool est reellement cable (Wortlaut 187)", () => {
  const LIS = (p) => readFileSync(join(RACINE, p), "utf8");

  it("㉚ la serie tient un pool de mesureurs, chacun dans SON couloir", () => {
    const serie = LIS("scripts/v10/moteur/serie.ps1");
    // Sans ces declencheurs, la regle serait juste et personne ne
    // l'appellerait — la 3e forme de defaut, celle qui coute le plus cher.
    expect(serie, "le plan est demande a logik, jamais devine ici").toContain('MoteurCli "pool-plan"');
    expect(serie, "le pool se remplit avant le tick").toContain("PoolPflegen");
    expect(serie, "et VIT PENDANT le tick du correcteur").toContain("$script:ImTick = $true");
    expect(serie, "chaque mesureur a son couloir de profil").toContain("profil-couloir.mjs");
    expect(serie, "le couloir est passe au worker par l'environnement").toContain("JOSAN_V10_PROFIL");
    // Le jugement n'entre JAMAIS dans le pool : il reste la boucle serielle.
    expect(serie).toContain('if ($s.typ -ne "revier") { continue }');
  });

  it("㉛ le profil est parametrable partout, jamais en dur", () => {
    const gem = LIS("scripts/v10/gemeinsam.mjs");
    expect(gem, "un seul endroit decide du profil").toContain("export function profilPfad()");
    expect(gem).toContain("JOSAN_V10_PROFIL");
    // Le couloir ne copie QUE ce qui porte la session — 2 Mo, pas 115.
    const c = LIS("scripts/v10/oeil/profil-couloir.mjs");
    expect(c).toContain("Local Storage");
    expect(c).toContain("Cookies");
    // Le couloir DERIVE du maitre : il ne se connecte jamais lui-meme.
    // On vise l'APPEL, pas le mot — le fichier nomme le coffre dans son
    // en-tete pour expliquer qui repare quoi, et c'est tres bien ainsi.
    expect(c, "aucun import du coffre").not.toMatch(/import[^;]*sitzung-coffre/);
    expect(c, "aucun lancement du coffre").not.toMatch(/spawn|exec[A-Za-z]*\(/);
  });
});

describe("v10 · moteur KETTE — le pool se couche et se borne (28.08)", () => {
  const LIS = (p) => readFileSync(join(RACINE, p), "utf8");

  it("㉜ le STOP couche TOUT, mesureurs compris — a chacune des sorties", () => {
    const s = LIS("scripts/v10/moteur/serie.ps1");
    // Mesure du 28.08 : la serie sortait (break, exit 0) en laissant
    // jusqu'a cinq mesureurs brûler des tokens et toucher la production
    // derriere elle. Un STOP qui ne couche pas tout n'est pas un STOP.
    expect(s).toContain("function PoolAbraeumen");
    // Les TROIS sorties : le STOP en tete de boucle, le STOP pendant le
    // tick, et l'extinction ordinaire. Aucune ne doit fuir.
    expect(s).toContain('PoolAbraeumen "STOP"');
    expect(s).toContain('PoolAbraeumen "STOP pendant le tick"');
    expect(s).toContain("PoolAbraeumen \"la serie s'eteint\"");
    // et l'abattage tue vraiment, il ne se contente pas d'oublier le suivi
    expect(s).toMatch(/PoolAbraeumen[\s\S]{0,600}taskkill/);
  });

  it("㉝ un mesureur porte la MEME borne que le correcteur : 75 min", () => {
    const s = LIS("scripts/v10/moteur/serie.ps1");
    // Le champ `seit` etait ecrit au suivi et JAMAIS lu : un mesureur
    // coince aurait tenu sa place au pool indefiniment, sans que rien
    // ne le dise. La borne du correcteur vaut pour lui aussi.
    expect(s, "l'age du mesureur est lu, pas seulement ecrit").toMatch(/\$w\.seit[\s\S]{0,400}TotalMinutes/);
    expect(s).toMatch(/alter -gt 75/);
    expect(s, "et sa place se repourvoit").toMatch(/TIMEOUT 75 min[\s\S]{0,200}repourvoit/);
  });
});

describe("v10 · le pilote d'ecran (28.08) — un navigateur, une attente qui ecoute", () => {
  const LIS = (p) => readFileSync(join(RACINE, p), "utf8");

  it("㉞ le pilote garde UN navigateur et n'attend jamais un delai fixe", () => {
    const f = LIS("scripts/v10/fahrer.mjs");
    // Un seul navigateur pour tout le tick : c'est la moitie du gain
    // mesure (78 % sur un parcours de deux gestes, 23,0 s -> 5,1 s).
    expect(f, "le navigateur est garde entre les gestes").toMatch(/if \(page && !neu\) return page/);
    expect(f, "et rendu a la fin du tick").toContain("export async function schliessen");
    // L'autre moitie : apres un clic, on ecoute l'ecran au lieu de
    // compter les secondes. Un delai fixe est faux DEUX fois — trop
    // court pour le menu de `chefin`, trop long pour tous les autres.
    expect(f, "stabil() lit jusqu'au silence").toMatch(/calme = \(n === avant && n > 0\)/);
    expect(f, "et klick attend ce silence").toMatch(/if \(ok\) await stabil/);
    // Le texte n'est JAMAIS tronque (la lecon du 28.08 sur `master`).
    expect(f).toMatch(/document\.body\.innerText\)/);
    // Le profil vient de l'environnement : en pool, chacun son couloir.
    expect(f).toContain("profilPfad()");
  });

  it("㉟ le contrat envoie le worker vers CE pilote, pas vers le sien", () => {
    const c = LIS("docs/AUTOPILOT/V10/PROMPT-MOTEUR.md");
    expect(c).toContain("scripts/v10/fahrer.mjs");
    expect(c.replace(/\s+/g, " ")).toContain("n'en reecris pas un");
  });
});

describe("v10 · la ronde est VRAIMENT parallele (28.08)", () => {
  it("㊱ aucun spawnSync : il figeait les quatre couloirs a la fois", () => {
    const r = readFileSync(join(RACINE, "scripts/v10/moteur/ronde.mjs"), "utf8");
    // Promise.all promettait le parallelisme, spawnSync le tuait : Node
    // est mono-thread, et un outil de 60 s figeait les trois autres
    // couloirs. Le mot etait plus grand que la mesure — famille du n368.
    // On vise l'APPEL et l'IMPORT, jamais le mot : le fichier explique
    // dans son en-tete pourquoi spawnSync a ete retire, et cette memoire
    // doit rester lisible.
    expect(r, "aucun APPEL synchrone").not.toMatch(/spawnSync\s*\(/);
    expect(r, "et il n'est meme plus importe").not.toMatch(/import[^;]*spawnSync/);
    expect(r).toContain('import { spawn } from "node:child_process"');
    // Et chaque appel est ATTENDU : sans await, `ok` serait undefined et
    // un outil rouge passerait pour vert, en silence.
    // Tout `werkzeug(` du fichier est soit sa DEFINITION, soit un appel
    // attendu. Rien d'autre : un appel nu rendrait une promesse, `ok`
    // serait undefined, et un outil rouge passerait pour vert en silence.
    const nus = (r.match(/\bwerkzeug\(/g) || []).length
      - (r.match(/await werkzeug\(/g) || []).length
      - (r.match(/function werkzeug\(/g) || []).length;
    expect(nus, "aucun appel a werkzeug sans await").toBe(0);
    // 03.09 (la nuit des 112) : les balayages passent par UNE boucle (l.~344),
    // donc six SITES d'appel — schirm, oeil, mobil, la boucle des outils, le
    // greffier, la Porte — chacun attendu. Le seuil compte des sites, pas des outils.
    expect((r.match(/await werkzeug\(/g) || []).length).toBeGreaterThanOrEqual(6);
    // Le timeout survit au passage a l'asynchrone : un outil coince est
    // toujours abattu, et il le DIT.
    expect(r).toMatch(/setTimeout\([\s\S]{0,120}p\.kill\(\)/);
    expect(r).toContain("abattu");
  });
});

describe("v10 · l'ecluse ne dort jamais tenue (28.08)", () => {
  it("㊲ la serie rend D AVANT ses attentes, le finally n'est qu'un filet", () => {
    const s = readFileSync(join(RACINE, "scripts/v10/moteur/serie.ps1"), "utf8");
    // Les Start-Sleep du switch (5/15/45 min, une limite d'usage) vivent
    // dans le try : le finally ne rendait D qu'APRES. La serie tenait la
    // voie du changement en DORMANT, et un constat de la ronde restait
    // dans sa boite — la garde des migrations l'a paye ce matin.
    const idx = s.indexOf("TICK fini: classe");
    const bloc = s.slice(idx, s.indexOf("switch ($nom)", idx) + 13);
    expect(bloc, "le gib suit immediatement le classement").toContain('MoteurCli "schleuse-gib" @("D", "serie")');
    expect(bloc.indexOf("schleuse-gib"), "avant le switch des attentes").toBeLessThan(bloc.indexOf("switch ($nom)"));
  });
});

describe("v10 · les attentes vivent, et un dossier trop gros se met de cote (28.08 soir)", () => {
  const LIS = () => readFileSync(join(RACINE, "scripts/v10/moteur/serie.ps1"), "utf8");

  it("㊳ plus une seule attente nue : chaque sommeil nourrit le pool et voit le STOP", () => {
    const s = LIS();
    // Mesure : pendant un ECHEC #3 (45 min d'attente nue), la file est
    // passee de 20 a 51 — cinq mesureurs finis, ni moissonnes ni
    // remplaces. Et un STOP pose pendant une LIMITE de plusieurs heures
    // n'aurait ete vu qu'au reveil.
    expect(s).toContain("function DormirEtNourrir");
    const nus = (s.match(/Start-Sleep -(Seconds|Milliseconds) (?!15\b|5\b)/g) || []);
    expect(nus, "seuls les petits pas internes (15 s / 5 s) restent").toEqual([]);
    for (const motif of ["limite d'usage", "jeton mort", "rien a juger", "CLI introuvable", "ecluse D occupee"])
      expect(s, `l'attente « ${motif} » est vivante`).toContain(`"${motif}"`);
  });

  it("㊴ deux echecs sur le MEME dossier = mis de cote, jamais martele (186 etendue)", () => {
    const s = LIS();
    // La 186 ne couvrait que les BLOCKED declares. Un dossier trop gros
    // pour 75 min meurt au timeout SANS rien declarer — et la serie le
    // resservait en boucle : 75 min brulees + 45 d'attente, sans fin.
    expect(s).toContain("$script:FehlerJeDossier");
    expect(s).toMatch(/FehlerJeDossier -ge 2/);
    expect(s).toContain("trop gros pour un tick de 75 min");
    // et la serie continue dans la seconde, sans palier d'attente
    expect(s).toMatch(/MIS DE COTE \(186 etendue\)[\s\S]{0,200}continue/);
  });
});

describe("v10 · le decoupage automatique par la main qui tient (Wortlaut 188)", () => {
  it("㊵ le contrat oblige a decouper : jouer une part, deposer le reste, sortir OK", () => {
    const c = readFileSync(join(RACINE, "docs/AUTOPILOT/V10/PROMPT-MOTEUR.md"), "utf8").replace(/\s+/g, " ");
    // le propriétaire a choisi que le WORKER decoupe (voie « a »), pas un decoupeur
    // aveugle. Sans cette regle au contrat, un dossier trop gros mourait
    // au timeout et se faisait marteler — la file passait de 20 a 51.
    expect(c).toContain("TROP GROS POUR UN TICK");
    expect(c, "il PROUVE une part").toMatch(/PROUVES? une part/);
    expect(c, "et DEPOSE le reste comme un constat autonome").toContain("DEPOSES LE RESTE");
    expect(c, "via le registre, pas un canal invente").toContain("register.mjs");
    expect(c, "et sort OK, pas BLOCKED — le pool reprendra le reste").toMatch(/tu sors OK/);
  });
});

describe("v10 · la Porte mesure ce qui a CHANGE (28.08)", () => {
  const P = () => readFileSync(join(RACINE, "scripts/v10/porte/porte.mjs"), "utf8");

  it("㊶ le perimetre est ancre sur le dernier lauf VERT, jamais devine", () => {
    const p = P();
    // Ancre = le commit qu'un lauf VERT a valide. Un lauf ROUGE n'ancre
    // rien et RECOPIE l'ancienne : sinon le prochain tick batirait son
    // perimetre sur un etat jamais prouve.
    expect(p).toContain("function seitLetztemGruen");
    // 02.09 : l ancre est LUE quel que soit le verdict du dernier lauf. Un
    // rouge ne la POSE jamais (ci-dessous), il la recopie : elle reste donc
    // le dernier vert prouve. La condition « alt.verdict === VERTE » a la
    // lecture la jetait des le premier rouge, et la Porte relisait TOUT
    // (472 s d eslint mesurees ce jour) tant qu un vert n etait pas revenu.
    expect(p, "la lecture de l ancre ne depend plus du verdict").not.toContain("return alt.verdict === \"VERTE\" &&");
    expect(p, "seule une forme de SHA fait foi").toContain("/^[0-9a-f]{7,40}$/.test(alt.commit_gruen");
    expect(p, "un rouge recopie l'ancre precedente").toMatch(/rapport\.verdict === "VERTE"[\s\S]{0,900}alt\.commit_gruen/);
    // Le non-committe ET le non-suivi comptent : un fichier neuf jamais
    // ajoute a git est du code qui part quand meme en production.
    expect(p).toContain('"diff", "--name-only", "HEAD"');
    expect(p).toContain('"ls-files", "--others", "--exclude-standard"');
  });

  it("㊷ le REPLI est l'integrale — une optimisation ne coute jamais de la couverture", () => {
    const p = P();
    // Pas d'ancre, ou git qui bronche : on relit TOUT. C'est la regle qui
    // rend l'optimisation sure — elle peut echouer, jamais mentir.
    expect(p).toMatch(/alles: true, grund: "aucune ancre verte connue/);
    expect(p).toMatch(/alles: true, grund: "git n'a pas repondu|alles: true, grund: "git n'a pas répondu/);
    expect(p, "le repli lint est le perimetre complet").toMatch(/\["eslint", "src", "scripts"\]/);
  });

  it("㊸ une marche sautee porte son MOTIF, au rapport et a l'ecran", () => {
    const p = P();
    // Sauter en silence retirerait une garde en laissant le mot « VERTE »
    // promettre ce qu'il ne mesure plus — la famille du n368 et du n373.
    expect(p).toContain("function sautMitGrund");
    expect(p, "le motif entre au rapport").toMatch(/uebersprungen: true, motif/);
    expect(p, "P1 dit pourquoi il saute").toMatch(/sautMitGrund\("P1 eslint"/);
    expect(p, "P4 aussi").toMatch(/sautMitGrund\("P4 l'Œil"/);
    // La suite complete (P2) et le build (P3) ne se sautent JAMAIS : ils
    // sont le dernier rempart avant la vraie production des 69.
    expect(p).toMatch(/etape\("P2 vitest \(suite complète\)"/);
    expect(p, "vitest n'a aucune condition de saut").not.toMatch(/sautMitGrund\("P2/);
    expect(p, "le build non plus").not.toMatch(/sautMitGrund\("P3/);
  });

  it("㊹ l'Œil ne se saute QUE si rien de src/ n'a bouge", () => {
    const p = P();
    // Test volontairement grossier : TOUT src/, pas seulement les .jsx —
    // styles.js est un .js, et un fichier « logique » peut nourrir un
    // rendu. On saute peu, mais jamais a tort.
    expect(p).toMatch(/uiBeruehrt = geaendert\.alles \|\| geaendert\.dateien\.some\(\(f\) => f\.startsWith\("src\/"\)\)/);
  });
});

describe("v10 · la fenetre de mesure vaut AUSSI pour le pool (28.08, voie a)", () => {
  it("㊺ aucun mesureur ne se lance pendant qu'une Porte mesure", () => {
    const s = readFileSync(join(RACINE, "scripts/v10/moteur/serie.ps1"), "utf8");
    const cli = readFileSync(join(RACINE, "scripts/v10/moteur/moteur-cli.mjs"), "utf8");
    // La Porte prend MESS depuis toujours, mais seule la RONDE la
    // respectait : les mesureurs ecrivaient par-dessus. Mesure du 28.08 :
    // vitest ROUGE sur un test qu'un AUTRE worker ecrivait, vert deux
    // minutes plus tard sans qu'une ligne ait bouge.
    expect(cli, "on peut LIRE une ecluse sans la prendre").toContain('geste === "schleuse-pruefe"');
    expect(s, "le pool consulte la fenetre avant de lancer").toContain('MoteurCli "schleuse-pruefe" @("MESS")');
    expect(s, "et s'abstient quand elle est prise").toMatch(/if \(-not \$libre\)[\s\S]{0,160}return/);
    // La limite est ECRITE, pas cachee : les mesureurs deja en route
    // continuent d'ecrire. Reduire la fenetre n'est pas la fermer.
    expect(s, "la limite est nommee dans le code").toMatch(/DEJA en route continuent d'ecrire/);
  });
});

describe("v10 · une collision n'est pas un defaut (28.08)", () => {
  it("㊻ la Porte rejoue UNE fois sur signature de collision, et l'ECRIT", () => {
    const p = readFileSync(join(RACINE, "scripts/v10/porte/porte.mjs"), "utf8");
    // Deux rouges FANTOMES le meme soir : vitest sur un test qu'un worker
    // ecrivait, eslint en ENOENT sur un script jetable supprime pendant le
    // lint. Aucun n'etait un defaut, chacun a bloque tout deploiement.
    expect(p).toContain("const KOLLISION =");
    expect(p, "on rejoue une fois").toMatch(/KOLLISION\.test[\s\S]{0,400}spawnSync/);
    // La reprise ne se cache PAS : sinon elle deviendrait le moyen de
    // faire passer un rouge intermittent pour un vert.
    expect(p, "la reprise entre au rapport").toMatch(/reprise \? \{ reprise \} : \{\}/);
    expect(p, "et se dit a l'ecran").toMatch(/rejouee apres collision/);
    // Un VRAI defaut echoue deux fois : la signature ne doit attraper
    // que des accidents de lecture, jamais une assertion ratee.
    const K = /ENOENT|no such file or directory|EBUSY|EPERM.*open|file changed as we read|cannot find module.*tmp/i;
    expect(K.test("Error: ENOENT: no such file or directory, open 'x.mjs'")).toBe(true);
    expect(K.test("AssertionError: expected 5 to be 4")).toBe(false);
    expect(K.test("error  Unexpected console statement  no-console")).toBe(false);
  });

  it("㊼ l'atelier jetable des ticks sort du perimetre du lint", () => {
    const c = readFileSync(join(RACINE, "eslint.config.js"), "utf8");
    // Du code qui ne part jamais en production ne garde pas la Porte —
    // et un fichier d'un instant supprime pendant le lint la rendait
    // ROUGE sur un fichier qui n'existe plus.
    // n400 (02.09) : la liste peut s'allonger (les sondes jetables se
    // reconnaissent aussi a leur nom, _tmp-*, ou qu'elles vivent) — l'atelier
    // tmp y reste, en tete, comme le 28.08.
    expect(c).toMatch(/globalIgnores\(\['dist', 'scripts\/v10\/tmp'(?:, '[^']+')*\]\)/);
    expect(c, "n400 : une sonde jetable se reconnait a son nom").toContain("'**/_tmp-*'");
    const contrat = readFileSync(join(RACINE, "docs/AUTOPILOT/V10/PROMPT-MOTEUR.md"), "utf8").replace(/\s+/g, " ");
    expect(contrat, "et le contrat dit au worker ou les ecrire").toContain("scripts/v10/tmp/");
  });
});

describe("v10 · aucune mesure ne s'ignore (29.08)", () => {
  it("㊽ une mise de cote murit et revient SEULE, par paliers croissants", async () => {
    const { reifeZurWiederaufnahme, REIFE_STUFEN_MIN } = await import("../../scripts/v10/moteur/logik.mjs");
    const t = Date.parse("2026-08-29T12:00:00Z");
    const il_y_a = (min) => new Date(t - min * 60000).toISOString();
    // Jeune : elle attend. Le premier palier est court — une cause
    // passagere (machine chargee, session tombee) disparait vite.
    expect(reifeZurWiederaufnahme({ am: il_y_a(10) }, t).reif).toBe(false);
    expect(reifeZurWiederaufnahme({ am: il_y_a(31) }, t).reif).toBe(true);
    // Les reprises deja faites espacent la suivante : un fait qui resiste
    // coute un tick par demi-journee, jamais douze par jour.
    expect(reifeZurWiederaufnahme({ am: il_y_a(45), schonWiederaufgenommen: 1 }, t).reif).toBe(false);
    expect(reifeZurWiederaufnahme({ am: il_y_a(61), schonWiederaufgenommen: 1 }, t).reif).toBe(true);
    expect(reifeZurWiederaufnahme({ am: il_y_a(200), schonWiederaufgenommen: 9 }, t).reif).toBe(false);
    expect(reifeZurWiederaufnahme({ am: il_y_a(241), schonWiederaufgenommen: 9 }, t).reif).toBe(true);
    expect(REIFE_STUFEN_MIN).toEqual([30, 60, 120, 240]);
    // Une date illisible ne fait pas OUBLIER un fait : on lui redonne
    // sa chance plutot que de le perdre — c'est tout le principe.
    const cassee = reifeZurWiederaufnahme({ am: "pas une date" }, t);
    expect(cassee.reif).toBe(true);
    expect(cassee.grund).toContain("plutot que d'oublier");
  });

  it("㊾ la serie reprend d'elle-meme, sous l'ecluse, a chaque tour", () => {
    const s = readFileSync(join(RACINE, "scripts/v10/moteur/serie.ps1"), "utf8");
    const cli = readFileSync(join(RACINE, "scripts/v10/moteur/moteur-cli.mjs"), "utf8");
    // Sans ce declencheur, la regle serait juste et personne ne
    // l'appellerait : cinq mises de cote attendaient, dont une depuis
    // 4 h 30, avec une condition que nul ne relisait.
    expect(cli).toContain('geste === "wiederaufnahmen"');
    expect(s, "la serie l'appelle a chaque tour").toContain('MoteurCli "wiederaufnahmen"');
    expect(cli, "l'ecriture au registre passe par l'ecluse").toMatch(/nimm\("D", "serie-wiederaufnahme"\)/);
    // On ne LIT pas la condition (elle est en francais) : on la redonne
    // au worker, qui la re-mesure lui-meme.
    expect(cli).toMatch(/n'est pas lue par la machine mais REDONNEE au worker/);
  });
});

describe("v10 · un rapport n'est pas un constat (29.08)", () => {
  it("㊿ une preuve reste au registre mais n'entre jamais dans la file", async () => {
    const { berichte, offeneEintraege } = await import("../../scripts/v10/greffier/register.mjs");
    // Mesure qui l'a motive : 73 entrees dans la file du correcteur, dont
    // la plupart etaient des PREUVES (« test-73-joue-et-vert »). Il les
    // ouvrait une par une pour decouvrir qu'il n'y avait rien a corriger.
    schreibeEintrag("konstate", { art: "konstat", schluessel: "nA|vrai-defaut", was: "un defaut" });
    schreibeEintrag("konstate", { art: "bericht", schluessel: "rB|test-vert", was: "une preuve" });
    expect(offeneEintraege("konstate").map((e) => e.schluessel)).toEqual(["nA|vrai-defaut"]);
    expect(berichte("konstate")).toHaveLength(1);

    // Le classement APRES COUP : le registre est append only, on ne
    // reecrit pas l'entree — on ecrit qu'elle a ete reconnue pour ce
    // qu'elle est. Et cela ne CLOT rien : rien n'est juge, rien n'efface.
    schreibeEintrag("konstate", { art: "konstat", schluessel: "rC|autre-vert", was: "rapport depose en konstat" });
    expect(offeneEintraege("konstate")).toHaveLength(2);
    schreibeEintrag("konstate", { art: "eingeordnet", schluessel: "rC|autre-vert", was: "etait un rapport" });
    expect(offeneEintraege("konstate").map((e) => e.schluessel)).toEqual(["nA|vrai-defaut"]);
    expect(berichte("konstate")).toHaveLength(2);
  });
});

describe("v10 · le tri est REELLEMENT branche (29.08)", () => {
  it("51 le contrat dit au worker de deposer ses verts en bericht", () => {
    const c = readFileSync(join(RACINE, "docs/AUTOPILOT/V10/PROMPT-MOTEUR.md"), "utf8").replace(/\s+/g, " ");
    // LE DECLENCHEUR MANQUANT, atrappe le 29.08 : l'outil (bericht /
    // eingeordnet) avait ete construit et prouve en bac a sable, mais
    // AUCUN worker ne savait s'en servir — le contrat ne le nommait pas.
    // Un mecanisme que personne n'appelle ne trie rien.
    expect(c, "l'art bericht est nomme au worker").toContain("art bericht");
    expect(c, "et la distinction est dite").toContain("CONSTATER ou RAPPORTER");
    expect(c, "avec son motif : le correcteur ne lit que les konstat").toMatch(/correcteur ne lit que les konstat/);
  });
});

describe("v10 · les deux defauts du 29.08, corriges", () => {
  it("52 un dossier qui a tue se souvient, en TETE de son dossier", () => {
    const g = readFileSync(join(RACINE, "scripts/v10/greffier/greffier.mjs"), "utf8");
    const s = readFileSync(join(RACINE, "scripts/v10/moteur/serie.ps1"), "utf8");
    // K-0074 a tue DEUX ticks a pleine charge (150 min d'opus) alors que
    // le Wortlaut 188 etait au contrat des deux workers. Un worker
    // absorbe a la 70e minute ne se rappelle pas une ligne lue a la
    // premiere : on ne le lui redit pas dans le contrat, on l'ecrit ou
    // il regarde — et SEULEMENT quand ce dossier a deja tue quelqu'un.
    expect(s, "la serie compte les morts par dossier").toContain("TICK-TIMEOUTS.json");
    expect(s, "et seulement les vrais timeouts, pas les STOP").toMatch(/-not \$stopVu -and \$arbeit\.id/);
    expect(g, "le Greffier lit ce compte").toContain("TICK-TIMEOUTS.json");
    expect(g, "et l'ecrit en tete du dossier").toMatch(/A DEJA TUE \$\{tote\} TICK/);
    expect(g, "avec la consigne du 188").toMatch(/Applique le Wortlaut 188/);
    // Zero mort : aucun avertissement. On n'alourdit pas un dossier sain.
    expect(g).toMatch(/tote > 0[\s\S]{0,40}\?/);
  });

  it("53 deux Portes ne se volent plus la fenetre de mesure", () => {
    const p = readFileSync(join(RACINE, "scripts/v10/porte/porte.mjs"), "utf8");
    // Les deux s'appelaient « porte » : gib verifie le NOM, donc la
    // seconde, en sortant, LIBERAIT le verrou de la premiere — et le
    // pool se remettait a ecrire pendant une mesure. Mesure : deux
    // processus porte.mjs vivants a 02h08.
    expect(p).toMatch(/const MOI = `porte-\$\{process\.pid\}`/);
    expect(p, "elle prend sous son nom unique").toContain('nimmWennFrei("MESS", MOI)');
    expect(p, "et ne rend que le sien").toContain('gib("MESS", MOI)');
    expect(p, "plus aucun nom partage").not.toMatch(/gib\("MESS", "porte"\)/);
  });
});

describe("v10 · le journal sait dire qu'une machine a dormi (29.08)", () => {
  it("54 un ecart de battement anormal est NOMME au reveil", () => {
    const s = readFileSync(join(RACINE, "scripts/v10/moteur/serie.ps1"), "utf8");
    // Ne d'un FAUX CONSTAT : un tick avait tourne 3 h 26 au lieu de 75 min
    // et le journal etait muet entre les deux. J'en ai conclu que la
    // boucle etait figee et j'ai accuse un pipe qui va tres bien — la
    // machine etait en veille. Un moteur qui vit sur un poste de travail
    // connait des interruptions qui NE SONT PAS des pannes ; le journal
    // doit savoir les nommer, sinon quelqu'un partira reparer ce qui marche.
    expect(s).toContain("REVEIL :");
    expect(s, "il lit le battement PRECEDENT avant d'ecrire le sien").toMatch(/Test-Path \$Herz[\s\S]{0,700}Set-Content -Path \$Herz/);
    expect(s, "le seuil est au-dela du pas de la boucle, pas a quelques secondes").toMatch(/\$ecart -gt 3/);
    expect(s, "et il dit que ce n'est PAS une panne").toMatch(/n est pas une panne/);
  });
});

describe("v10 · le BOM qui rendait l'avertissement muet (29.08)", () => {
  it("55 PowerShell ecrit SANS BOM, et le Greffier en retire un quand meme", () => {
    const s = readFileSync(join(RACINE, "scripts/v10/moteur/serie.ps1"), "utf8");
    const g = readFileSync(join(RACINE, "scripts/v10/greffier/greffier.mjs"), "utf8");
    // Set-Content -Encoding utf8 (PS 5.1) pose un BOM (ef bb bf) que
    // JSON.parse REFUSE. Le catch du Greffier avalait l'erreur et rendait
    // 0 : l'avertissement ne pouvait JAMAIS paraitre. Mon essai avait
    // ecrit le fichier avec node — donc sans BOM — et le chemin REEL
    // (PowerShell ecrit, node lit) n'avait jamais ete joue.
    expect(s, "l'ecriture passe par UTF8Encoding($false)").toMatch(/UTF8Encoding \$false/);
    expect(s, "et plus par Set-Content pour ce fichier").not.toMatch(/ConvertTo-Json -Compress \| Set-Content \$tf/);
    // Deux gardes valent mieux qu'une sur un signal dont l'absence ne se
    // voit pas : le lecteur retire aussi le BOM des fichiers deja ecrits.
    expect(g, "le Greffier tolere un BOM herite").toMatch(/replace\(\/\^\uFEFF\/, ""\)/);
  });

  it("56 un BOM ne fait plus perdre le compte (la mecanique, a froid)", () => {
    // La regle en elle-meme, hors fichiers : un JSON precede d'un BOM se
    // lit apres nettoyage, et un JSON propre n'est pas abime par lui.
    const avecBom = "﻿" + JSON.stringify({ "K-0079": 2 });
    const sansBom = JSON.stringify({ "K-0079": 2 });
    expect(() => JSON.parse(avecBom)).toThrow();
    expect(JSON.parse(avecBom.replace(/^\uFEFF/, ""))["K-0079"]).toBe(2);
    expect(JSON.parse(sansBom.replace(/^\uFEFF/, ""))["K-0079"]).toBe(2);
  });
});

describe("v10 · le pont PowerShell -> node ne perd plus rien (29.08)", () => {
  it("57 le BOM ne fait plus croire au pool qu'il est vide", () => {
    const s = readFileSync(join(RACINE, "scripts/v10/moteur/serie.ps1"), "utf8");
    const cli = readFileSync(join(RACINE, "scripts/v10/moteur/moteur-cli.mjs"), "utf8");
    // Le geste pool-plan recoit la liste des workers VIVANTS en JSON par
    // ce pont. Un BOM la rendait illisible, le catch renvoyait une liste
    // VIDE, et le plan croyait que RIEN ne tournait : il relancait des
    // Reviere deja en cours, sur des couloirs de profil deja ouverts.
    expect(s, "le pont ecrit sans BOM").toMatch(/WriteAllText\(\$tmp, \$stdinText, \(New-Object System\.Text\.UTF8Encoding \$false\)\)/);
    expect(s, "et n'utilise plus Set-Content pour ce fichier").not.toMatch(/Set-Content -Path \$tmp -Value \$stdinText/);
    // Et le nettoyage est AUSSI a l'arrivee, pour tous les gestes d'un
    // coup : un appelant Windows peut toujours en poser un, et qu'il
    // casse un JSON.parse en silence serait un defaut sans trace.
    expect(cli, "stdinLesen retire le BOM une fois pour toutes").toMatch(/toString\("utf8"\)\.replace\(\/\^\uFEFF\/, ""\)/);
  });
});

describe("v10 · un catch muet est ce qui rend un defaut invisible (29.08)", () => {
  it("58 le catch le plus dangereux du moteur parle, et refuse de doubler", () => {
    const cli = readFileSync(join(RACINE, "scripts/v10/moteur/moteur-cli.mjs"), "utf8");
    // C'est un catch muet qui a laisse le BOM casser le pool en silence
    // pendant des heures. Le BOM est corrige — mais un JSON malforme pour
    // une AUTRE raison ferait le meme degat : le plan croirait le pool
    // vide et relancerait des Reviere deja en cours.
    expect(cli, "il dit ce qu'il n'a pas su lire").toMatch(/liste des workers vivants ILLISIBLE/);
    expect(cli, "et montre le debut recu, pour qu'on voie la cause").toMatch(/debut recu/);
    // LE CHOIX DE CONDUITE : ne rien lancer vaut mieux que lancer en
    // double sur des couloirs de profil deja ouverts.
    expect(cli).toMatch(/mieux vaut ne rien lancer que doubler/);
    // Et le calibrage avoue quand il n'a pas pu lire le dossier : sans
    // le texte, « max » ne peut plus se declencher (lohn, migration).
    expect(cli).toMatch(/dossier illisible/);
  });
});

// ============================================================
//  02.09 · CE QUI S'OUVRE AU ROUGE SE FERME AU VERT.
//  La ronde ouvrait un constat a chaque rouge et ne fermait jamais au
//  vert : quatre sondes vertes depuis 24 h et six clefs porte|<date>
//  restaient ouvertes, chacune coutant un tick de jugement par passage.
// ============================================================
describe("v10 · ce qui s'ouvre au rouge se ferme au vert (02.09)", () => {
  it("㊿ schliesse ne depose rien pour une clef fermee ou inconnue, et une cloture pour une clef ouverte", () => {
    expect(schliesse("A", { schluessel: "schirm|inconnue", was: "x" }), "rien a fermer").toBe(false);
    lege("A", { schluessel: "schirm|test-sonde", was: "la sonde test-sonde est ROUGE en production" });
    einlesen();
    expect(liesRegister("konstate").filter((e) => e.schluessel === "schirm|test-sonde").map((e) => e.art)).toEqual(["konstat"]);
    expect(schliesse("A", { schluessel: "schirm|test-sonde", was: "verte au rejeu" }), "la clef est ouverte : cloture deposee").toBe(true);
    expect(einlesen().versetzt).toBe(1);
    expect(liesRegister("konstate").filter((e) => e.schluessel === "schirm|test-sonde").map((e) => e.art)).toEqual(["konstat", "clot"]);
    expect(schliesse("A", { schluessel: "schirm|test-sonde", was: "encore" }), "fermee : plus rien a fermer").toBe(false);
  });

  it("㊿bis la ronde ferme elle-meme ses clefs schirm|, outil| et porte| quand la mesure revient verte", () => {
    const ronde = readFileSync(join(RACINE, "scripts/v10/moteur/ronde.mjs"), "utf8");
    expect(ronde, "la sonde verte ferme sa clef").toContain('schliesse("A", { schluessel: `schirm|${s.nom}`');
    expect(ronde, "l'outil vert ferme sa clef").toContain('schliesse("C", { schluessel: `outil|${nom}`');
    expect(ronde, "une clef stable pour la Porte, pas une par jour").toContain('"porte|rouge-au-rejeu"');
    expect(ronde, "la Porte verte ferme la stable ET les anciennes datees").toContain("schliesseAlle(");
    expect(ronde, "la ronde ne deploie toujours pas").not.toContain("--deploy");
  });
});
