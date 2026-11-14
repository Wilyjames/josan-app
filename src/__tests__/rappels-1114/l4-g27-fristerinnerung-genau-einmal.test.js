// ============================================================
//  K4 · Lücke G27 (Audit 26 F1) — FRISTERINNERUNGEN WURDEN NIE VERSCHICKT.
//
//  Gemessen (Basis r363) : `todoRepository.aufgabeErinnerungenSenden` hatte im
//  ganzen `src/` keinen Aufrufer ; `state:aufgabenerinnerung` existiert weder in
//  Prod noch auf Staging. Eine Frist löste nie eine Glocke aus.
//
//  Ziel : der vorhandene Wächter (KoordinationWaechter, in der Dispo-Hülle
//  gemountet) ruft die Tür auf — einmal je Tag und je Stand der fälligen
//  Aufgaben, über die Wächter-Tür (ein Tour zur Zeit). Und GENAU EINMAL :
//  zwei Touren, zwei Aufrufe nebeneinander, ein zweites Mounten am selben Tag
//  geben EINE Glocke und EINE Verlauf-Zeile.
//
//  14.11.2026 (couloir RAPPELS) — CE BANC JOUE L'INTERRUPTEUR ALLUME.
//  Le comportement neuf vit derriere `read_from["todo:frist_erinnerung"]`,
//  AUS par defaut (regle du programme). Les clauses d'origine passent donc
//  `an: true` : elles mesurent EIN, mot pour mot comme avant. L'etat AUS a
//  ses propres clauses a la fin du fichier — aucune assertion n'a ete
//  retiree ni affaiblie.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { koordinationRepository } from "../../modules/koordination/repository.js";
import { todoRepository } from "../../modules/todo/repository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { erinnerungsId } from "../../modules/todo/aufgabe.js";
import { verlaufListe } from "../../lib/verlauf.js";
import { waechterTor } from "../../modules/notifications/waechterTor.js";
import * as erinnerung from "../../modules/todo/erinnerungsWaechter.js";

const POSEUR = "teamleiter";
const TRAEGER = "lohn";
const JETZT = new Date("2026-09-29T09:00:00.000Z");

const faellig = (titel = "Seit gestern fällig") => koordinationRepository.todoSpeichern({
  titel, besitzerRolle: TRAEGER, quelle: "zugewiesen",
  zugewiesenVon: POSEUR, deadline: "2026-09-28T10:00:00.000Z" });
const glocken = async (t) =>
  (await notificationsRepository.list({ art: "dispo", drole: TRAEGER }))
    .filter((n) => n.id === erinnerungsId(t.id));
const spuren = async (ref) =>
  (await verlaufListe("koordination")).filter((e) => e.aktion === "aufgabe_erinnert"
    && (e.ref === ref || ((e.details && e.details.aufgaben) || []).includes(ref)));
const offeneTodos = async () => (await koordinationRepository.uebersicht()).todos;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});
afterEach(() => { vi.restoreAllMocks(); });

describe("G27 · die Fristerinnerung hat einen Aufrufer", () => {
  it("der KoordinationWaechter ruft die Erinnerungs-Tour (Basis : kein Aufrufer in src/)", () => {
    const src = readFileSync(new URL("../../modules/koordination/components/KoordinationWaechter.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/fristErinnerungTour\(/);
    const tour = readFileSync(new URL("../../modules/todo/erinnerungsWaechter.js", import.meta.url), "utf8");
    expect(tour).toMatch(/todoRepository\.aufgabeErinnerungenSenden\(/);
  });

  it("eine fällige Aufgabe : der erste Tour sendet, die Glocke geht an den Träger", async () => {
    const t = await faellig();
    const tor = waechterTor();
    const r = await erinnerung.fristErinnerungTour({ an: true, tor, todos: await offeneTodos(), gelesen: true, geste: true, now: JETZT });
    expect(r).toBe(true);
    expect(await glocken(t)).toHaveLength(1);
    expect((await todoRepository.erinnerungsBuch())[t.id]).toBe("2026-09-29");
  });
});

describe("G27 · genau einmal", () => {
  it("zwei Aufrufe NEBENEINANDER (zwei Wächter, zwei Tabs im selben Client) : eine Verlauf-Zeile", async () => {
    const t = await faellig();
    const sende = vi.spyOn(notificationsRepository, "sende");
    await Promise.all([
      todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: JETZT }),
      todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: JETZT }),
    ]);
    expect(sende, "die Glocke wird genau einmal gesendet").toHaveBeenCalledTimes(1);
    expect(await glocken(t)).toHaveLength(1);
    expect(await spuren(t.id), "der Verlauf erzählt zwei Erinnerungen für eine").toHaveLength(1);
  });

  it("derselbe Wächter, mehrere Renders am selben Tag : ein Aufruf der Tür", async () => {
    await faellig();
    const tor = waechterTor();
    const tuer = vi.spyOn(todoRepository, "aufgabeErinnerungenSenden");
    const todos = await offeneTodos();
    await Promise.all([1, 2, 3].map(() =>
      erinnerung.fristErinnerungTour({ an: true, tor, todos, gelesen: true, geste: true, now: JETZT })));
    await erinnerung.fristErinnerungTour({ an: true, tor, todos, gelesen: true, geste: true, now: JETZT });
    expect(tuer).toHaveBeenCalledTimes(1);
  });

  it("ein zweites Mounten am selben Tag (neue Tür) : keine zweite Glocke, keine zweite Zeile", async () => {
    const t = await faellig();
    const todos = await offeneTodos();
    await erinnerung.fristErinnerungTour({ an: true, tor: waechterTor(), todos, gelesen: true, geste: true, now: JETZT });
    const sende = vi.spyOn(notificationsRepository, "sende");
    await erinnerung.fristErinnerungTour({ an: true, tor: waechterTor(), todos, gelesen: true, geste: true, now: JETZT });
    expect(sende).not.toHaveBeenCalled();
    expect(await glocken(t)).toHaveLength(1);
    expect(await spuren(t.id)).toHaveLength(1);
  });

  it("ein neuer Tag ist eine neue Erinnerung (eine, nicht zwei)", async () => {
    const t = await faellig();
    const todos = await offeneTodos();
    const tor = waechterTor();
    await erinnerung.fristErinnerungTour({ an: true, tor, todos, gelesen: true, geste: true, now: JETZT });
    await erinnerung.fristErinnerungTour({ an: true, tor, todos, gelesen: true, geste: true, now: new Date("2026-09-30T09:00:00.000Z") });
    expect((await todoRepository.erinnerungsBuch())[t.id]).toBe("2026-09-30");
    expect(await glocken(t)).toHaveLength(1);
  });
});

describe("G27 · der Wächter schreibt nichts ohne Anlass", () => {
  it("Quelle nicht gelesen oder nichts fällig : kein Aufruf der Tür", async () => {
    const tuer = vi.spyOn(todoRepository, "aufgabeErinnerungenSenden");
    const tor = waechterTor();
    expect(await erinnerung.fristErinnerungTour({ an: true, tor, todos: [], gelesen: false, geste: true, now: JETZT })).toBe(false);
    expect(await erinnerung.fristErinnerungTour({ an: true, tor, todos: [], gelesen: true, geste: true, now: JETZT })).toBe(false);
    expect(tuer).not.toHaveBeenCalled();
  });

  it("ein Profil ohne Schreibrecht auf Aufgaben : kein Fehler, keine Schreibung, kein Rejeu", async () => {
    await faellig();
    const todos = await offeneTodos();
    const sende = vi.spyOn(notificationsRepository, "sende");
    const tuer = vi.spyOn(todoRepository, "aufgabeErinnerungenSenden")
      .mockRejectedValue(new Error("Keine Schreibrechte für Aufgaben & Berichte"));
    const tor = waechterTor();
    await erinnerung.fristErinnerungTour({ an: true, tor, todos, gelesen: true, geste: true, now: JETZT });
    await erinnerung.fristErinnerungTour({ an: true, tor, todos, gelesen: true, geste: true, now: JETZT });
    expect(tuer).toHaveBeenCalledTimes(1);
    expect(sende).not.toHaveBeenCalled();
  });
});

// FEHLER 14 (K3-PRÜFER-G 6525197971) — kein Schreiben ohne Geste beim Start.
describe("FEHLER 14 · ohne Geste schreibt der Start nichts", () => {
  it("fällige Aufgabe, Quelle gelesen, aber noch keine Geste : kein Aufruf der Tür, keine Glocke", async () => {
    const t = await faellig();
    const tuer = vi.spyOn(todoRepository, "aufgabeErinnerungenSenden");
    const todos = await offeneTodos();
    expect(await erinnerung.fristErinnerungTour({ an: true, tor: waechterTor(), todos, gelesen: true, geste: false, now: JETZT })).toBe(false);
    expect(await erinnerung.fristErinnerungTour({ an: true, tor: waechterTor(), todos, gelesen: true, now: JETZT })).toBe(false);
    expect(tuer).not.toHaveBeenCalled();
    expect(await glocken(t)).toHaveLength(0);
    expect(await spuren(t.id)).toHaveLength(0);
  });

  it("die Geste zählt nur echt und im Inhalt ; danach gibt sie den Tour frei, einmal", () => {
    const main = { closest: (s) => (s === "main.main" ? main : null) };
    const menue = { closest: () => null };
    let frei = 0;
    const weg = erinnerung.aufErsteGeste(() => { frei++; });
    expect(erinnerung.fristErinnerungGeste({ isTrusted: false, target: main })).toBe(false);
    expect(erinnerung.fristErinnerungGeste({ isTrusted: true, target: menue })).toBe(false);
    expect(frei).toBe(0);
    expect(erinnerung.fristErinnerungGeste({ isTrusted: true, target: main })).toBe(true);
    expect(erinnerung.fristErinnerungGeste({ isTrusted: true, target: main })).toBe(true);
    expect(frei).toBe(1);
    weg();
    let spaeter = 0; erinnerung.aufErsteGeste(() => { spaeter++; });
    expect(spaeter, "nach der Geste sofort frei").toBe(1);
  });

  it("der KoordinationWaechter gibt die Geste an den Tour weiter", () => {
    const src = readFileSync(new URL("../../modules/koordination/components/KoordinationWaechter.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/aufErsteGeste\(\(\) => setGeste\(true\)\)/);
    expect(src).toMatch(/fristErinnerungTour\(\{[^}]*\bgeste\b[^}]*\}\)/);
  });
});

// ━━━ 14.11.2026 · L'INTERRUPTEUR (couloir RAPPELS) ━━━━━━━━━━━━━━━━━━━━━━━━
//  AUS, l'app est celle d'aujourd'hui : aucune cloche, aucun registre, aucune
//  trace. C'est l'etat dans lequel le train part.
describe("L4 · interrupteur todo:frist_erinnerung — AUS par defaut", () => {
  it("le lecteur rend false quand la cle est absente de read_from", () => {
    expect(erinnerung.fristErinnerungAn()).toBe(false);
    expect(erinnerung.FRIST_ERINNERUNG_SCHALTER).toBe("todo:frist_erinnerung");
  });

  it("AUS : une tache due ne sonne pas, et rien ne s'ecrit", async () => {
    const t = await faellig();
    const tor = waechterTor();
    const r = await erinnerung.fristErinnerungTour({ tor, todos: await offeneTodos(), gelesen: true, geste: true, now: JETZT });
    expect(r).toBe(false);
    expect(await glocken(t)).toHaveLength(0);
    expect(await spuren(t.id)).toHaveLength(0);
    expect((await todoRepository.erinnerungsBuch())[t.id]).toBeUndefined();
  });

  it("AUS puis EIN sur le MEME fait : l'allumage sonne une fois, pas deux", async () => {
    const t = await faellig();
    const tor = waechterTor();
    const todos = await offeneTodos();
    expect(await erinnerung.fristErinnerungTour({ tor, todos, gelesen: true, geste: true, now: JETZT })).toBe(false);
    expect(await erinnerung.fristErinnerungTour({ an: true, tor, todos, gelesen: true, geste: true, now: JETZT })).toBe(true);
    expect(await erinnerung.fristErinnerungTour({ an: true, tor, todos, gelesen: true, geste: true, now: JETZT })).toBe(false);
    expect(await glocken(t)).toHaveLength(1);
    expect(await spuren(t.id)).toHaveLength(1);
  });

  it("le seul lecteur de la cle est la porte du tour : ni l'ecran ni le registre ne la lisent", () => {
    const tour = readFileSync(new URL("../../modules/todo/erinnerungsWaechter.js", import.meta.url), "utf8");
    expect(tour.match(/export const FRIST_ERINNERUNG_SCHALTER = "todo:frist_erinnerung";/g)).toHaveLength(1);
    expect(tour.match(/schalterAn\(FRIST_ERINNERUNG_SCHALTER\)/g)).toHaveLength(1);   // UNE seule lecture dans tout le dépôt
    // La sentinelle NOMME la clé dans son commentaire (pour qu'on la trouve),
    // mais elle ne la LIT pas : aucun schalterAn chez elle, et aucune chaîne
    // de clé dans son code — seule la porte du tour décide.
    const waechter = readFileSync(new URL("../../modules/koordination/components/KoordinationWaechter.jsx", import.meta.url), "utf8");
    expect(waechter).not.toMatch(/schalterAn/);
    expect(waechter.split("\n").filter((l) => !l.trim().startsWith("//") && l.includes("todo:frist_erinnerung"))).toEqual([]);
  });
});

// ━━━ 14.11.2026 · LE FOND NEUTRE DE L'ÉCOUTEUR GLOBAL (couloir RAPPELS) ━━━━
//  POURQUOI CES CLAUSES EXISTENT. L'inventaire épinglé de
//  `src/__tests__/v10.ladewache-echter-geste.test.js` ⑦ tient la liste des
//  fichiers de `src/` qui posent un écouteur de pointeur. Mon correctif
//  FEHLER 14 en a ajouté un quatorzième (`pointerdown` en capture sur
//  `document`), et cet inventaire a rougi — c'est son travail. La règle de la
//  maison est de ne JAMAIS monter un nombre sans la preuve : acter la
//  quatorzième ligne sans montrer que l'écouteur est borné et qu'il n'arrête
//  rien, ce serait relever un plafond. Voici donc la preuve.
//
//  CE QUI EST MESURÉ ICI, et que les clauses d'au-dessus ne mesuraient pas :
//  elles tournent sans `document` (les gardes `typeof document !== "undefined"`
//  sautent), donc le côté ÉCOUTEUR n'avait jamais été joué. On pose un faux
//  `document` qui compte les poses et les retraits, et qui IGNORE un doublon
//  identique comme le fait le DOM (même type, même fonction, même capture).
//
//  UN VOISIN, MESURÉ ET NOMMÉ. En posant ce faux `document` j'ai vu une
//  troisième pose que je n'attendais pas : `visibilitychange`, sans capture.
//  Elle n'est PAS de mon module : mesurée par la pile, elle vient de
//  `src/lib/storage.js:3300`, au chargement du module, et elle arrive ici parce
//  que `todo/repository.js` tire `storage.js`. Elle ne concerne pas
//  l'inventaire ⑦ (qui ne liste que les gestes de pointeur), mais elle doit
//  être dite, sinon ces clauses compteraient un écouteur qui n'est pas à moi.
//  Les clauses ci-dessous ne regardent donc QUE `pointerdown` et `keydown`.
describe("FEHLER 14 · l'écouteur global : posé une fois, retiré à la geste, et il n'arrête rien", () => {
  const MIENS = ["pointerdown", "keydown"];
  const fauxDok = () => {
    const aktiv = new Map(), posed = [], removed = [];
    const k = (t, c) => t + "|" + !!c;
    return { posed, removed, aktiv,
      addEventListener(t, f, c) { posed.push([t, f, !!c]); aktiv.set(k(t, c), f); },
      removeEventListener(t, f, c) { removed.push([t, f, !!c]); if (aktiv.get(k(t, c)) === f) aktiv.delete(k(t, c)); },
      /** Les poses de MON module, les voisines écartées. */
      mesPoses() { return posed.filter(([t]) => MIENS.includes(t)); },
      mesRetraits() { return removed.filter(([t]) => MIENS.includes(t)); },
      mesActifs() { return [...aktiv.keys()].filter((x) => MIENS.includes(x.split("|")[0])); } };
  };
  /** Le module FRAIS (son `gesteGesehen` est à zéro), avec ce `document`. */
  const frisch = async (dok) => {
    vi.resetModules();
    globalThis.document = dok;
    return import("../../modules/todo/erinnerungsWaechter.js");
  };
  const imInhalt = () => { const e = { closest: (s) => (s === "main.main" ? e : null) }; return e; };
  let vorher;
  beforeEach(() => { vorher = Object.prototype.hasOwnProperty.call(globalThis, "document") ? globalThis.document : undefined; });
  afterEach(() => { if (vorher === undefined) delete globalThis.document; else globalThis.document = vorher; });

  it("le voisin est bien là, et il n'est pas à moi : storage.js pose `visibilitychange`", async () => {
    // Le décor de ces clauses : on prouve qu'on a bien écarté quelque chose,
    // sinon le filtre `MIENS` masquerait une pose de mon module par mégarde.
    const dok = fauxDok();
    await frisch(dok);
    const voisins = dok.posed.filter(([t]) => !MIENS.includes(t)).map(([t, , c]) => `${t}|${c}`);
    expect(voisins).toEqual(["visibilitychange|false"]);
    expect(dok.mesPoses(), "au chargement, mon module n'a encore rien posé").toHaveLength(0);
  });

  it("deux écouteurs, en CAPTURE, et la MÊME fonction que celle qu'on retire", async () => {
    const dok = fauxDok();
    const m = await frisch(dok);
    m.aufErsteGeste(() => {});
    expect(dok.mesPoses().map(([t, , c]) => `${t}|${c}`)).toEqual(["pointerdown|true", "keydown|true"]);
    for (const [, f] of dok.mesPoses()) expect(f, "c'est bien le horcher du module").toBe(m.fristErinnerungGeste);
    expect(dok.mesActifs()).toEqual(["pointerdown|true", "keydown|true"]);
  });

  it("un SECOND abonné ne pose rien de plus : l'écouteur est posé UNE fois", async () => {
    const dok = fauxDok();
    const m = await frisch(dok);
    m.aufErsteGeste(() => {}); m.aufErsteGeste(() => {}); m.aufErsteGeste(() => {});
    expect(dok.mesPoses()).toHaveLength(2);
  });

  it("PAS DE FUITE : tous les abonnés partis, une nouvelle pose ne s'EMPILE pas", async () => {
    // La subtilité, mesurée et non supposée : quand le dernier abonné se
    // désabonne AVANT toute geste, les deux écouteurs RESTENT. C'est voulu —
    // une geste faite dans cet intervalle doit compter pour la page (« Danach
    // gilt sie für die Seitenladung »). Un nouvel abonné rappelle donc
    // `addEventListener`, mais avec LA MÊME fonction et la même capture : le
    // DOM l'ignore. Au pire un couple d'écouteurs, jamais deux.
    const dok = fauxDok();
    const m = await frisch(dok);
    const weg1 = m.aufErsteGeste(() => {});
    weg1();
    m.aufErsteGeste(() => {});
    const p = dok.mesPoses();
    expect(p.length, "l'appel a bien eu lieu une seconde fois").toBe(4);
    expect(dok.mesActifs().length, "mais le DOM n'en garde que deux").toBe(2);
    expect(p[2][1]).toBe(p[0][1]);
    expect(p[3][1]).toBe(p[1][1]);
  });

  it("la première geste qui compte les RETIRE tous les deux, et rien ne se repose après", async () => {
    const dok = fauxDok();
    const m = await frisch(dok);
    let frei = 0;
    m.aufErsteGeste(() => { frei++; });
    expect(m.fristErinnerungGeste({ isTrusted: true, target: imInhalt() })).toBe(true);
    expect(frei).toBe(1);
    expect(dok.mesRetraits().map(([t, , c]) => `${t}|${c}`)).toEqual(["pointerdown|true", "keydown|true"]);
    expect(dok.mesActifs(), "plus aucun écouteur de geste sur le document").toEqual([]);
    let spaeter = 0;
    m.aufErsteGeste(() => { spaeter++; });
    expect(spaeter, "libéré tout de suite").toBe(1);
    expect(dok.mesPoses().length, "et AUCUNE nouvelle pose après la geste").toBe(2);
  });

  it("une geste REFUSÉE ne retire rien : l'écouteur attend la vraie", async () => {
    const dok = fauxDok();
    const m = await frisch(dok);
    m.aufErsteGeste(() => {});
    const menue = { closest: () => null };
    expect(m.fristErinnerungGeste({ isTrusted: true, target: menue })).toBe(false);
    expect(m.fristErinnerungGeste({ isTrusted: false, target: imInhalt() })).toBe(false);
    expect(dok.mesRetraits()).toHaveLength(0);
    expect(dok.mesActifs().length).toBe(2);
  });

  it("FOND NEUTRE : il n'arrête AUCUN geste — ni la vraie, ni celle qu'il refuse", async () => {
    // C'est la question que l'inventaire ⑦ pose à chaque nouveau venu : est-ce
    // que cet écouteur, posé en capture (donc AVANT tout le monde), peut
    // empêcher l'app de recevoir le geste de l'utilisateur ? Non.
    const dok = fauxDok();
    const m = await frisch(dok);
    m.aufErsteGeste(() => {});
    const ev = (cible, vrai = true) => ({ isTrusted: vrai, target: cible,
      preventDefault: vi.fn(), stopPropagation: vi.fn(), stopImmediatePropagation: vi.fn() });
    for (const e of [ev({ closest: () => null }), ev(imInhalt(), false), ev(imInhalt())]) {
      m.fristErinnerungGeste(e);
      expect(e.preventDefault).not.toHaveBeenCalled();
      expect(e.stopPropagation).not.toHaveBeenCalled();
      expect(e.stopImmediatePropagation).not.toHaveBeenCalled();
    }
  });

  it("sans `document` (hors navigateur) il ne pose rien et ne jette pas", async () => {
    vi.resetModules();
    delete globalThis.document;
    const m = await import("../../modules/todo/erinnerungsWaechter.js");
    let frei = 0;
    const weg = m.aufErsteGeste(() => { frei++; });
    expect(frei).toBe(0);
    expect(m.fristErinnerungGeste({ isTrusted: true, target: imInhalt() })).toBe(true);
    expect(frei).toBe(1);
    expect(typeof weg).toBe("function");
  });
});
