// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, décision de M6 56dn) — KRAFTSTOFF-CHAT : LE
//  BOUTON « Zurücknehmen », sous la clé NEUVE, AUS par défaut,
//  read_from["kraftstoff:chat_zuruecknehmen_knopf_1121"].
//
//  La porte `kraftstoffRepository.chatZuruecknehmen` (T50, 13.11) est ouverte en
//  production (clé "kraftstoff:chat_zuruecknehmen" = "an") et aucun écran ne
//  l'appelle. Ce banc tient :
//   ① clé neuve AUS : l'écran d'aujourd'hui, octet pour octet (aucun bouton, un
//     message marqué garde son texte, la pastille le compte) ;
//   ② clé neuve AN : le bouton sur SES messages de moins de 30 minutes seulement
//     (ni l'autre camp, ni nurLesen, ni porte fermée) ; « Nachricht
//     zurückgenommen » à la place du texte ; le message retiré ne compte plus
//     dans la pastille ;
//   ③ le geste : motif obligatoire demandé par la `frage()` de la maison, la
//     porte reçoit id / von / name / grund, son refus revient mot pour mot ;
//   ④ la cloche du fil est retirée EN TÂCHE DE FOND quand elle porte le message
//     retiré (le dernier de son camp) : porte muette et porte qui lève, le geste
//     n'attend pas (règle du train n°1).
//   ⑤ le bouton n'est monté que chez le Kraftstoff-Manager (Leitstand › Belege). Mesuré le 21.11 au monde de banc
//     (PGlite, toutes les migrations, Chromium) : pour un Mitarbeiter le serveur ne laisse qu'AJOUTER au fil
//     (chats : « nur_neu » / « anhaengen ») ; sa marque de retrait n'est pas gardée alors que la porte répond
//     « ok ». Tant que le serveur ne la garde pas (lot à part), ses écrans ne passent pas la porte au composant :
//     ils MONTRENT le retrait du Manager, ils n'offrent pas de bouton qui mentirait.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
const karte = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import TransaktionsChat from "../../modules/kraftstoff/components/TransaktionsChat.jsx";
import { frageHostSetzen, _frageZuruecksetzen } from "../../lib/frage.js";

const TUER = "kraftstoff:chat_zuruecknehmen";
const KNOPF = "kraftstoff:chat_zuruecknehmen_knopf_1121";
const TX = "tx1";
const vor = (min) => new Date(Date.now() - min * 60000).toISOString();
const msg = (id, von, text, min, extra = {}) => ({ id, transaktionId: TX, von, name: von === "ma" ? "Max Probe" : "Kraftstoff-Bank", text, createdAt: vor(min), ...extra });
const WEG = { zurueckgenommen: { am: vor(1), von: "Kraftstoff-Bank", grund: "Falscher Faden" } };
const bild = (chats, p = {}) => renderToStaticMarkup(
  <TransaktionsChat transaktionId={TX} chats={chats} chatSenden={async () => {}} chatZuruecknehmen={async () => {}}
    von="ma" maId="m1" name="Max Probe" toast={() => {}} aufgeklappt {...p} />);
const knoepfe = (html) => (html.match(/data-a="kfChatZuruecknehmen"/g) || []).length;
const an = () => { karte[TUER] = "an"; karte[KNOPF] = "an"; };
//  le geste vit à côté du composant du bouton ; import tardif : sans le fichier, seuls les cas ③ rougissent
const KNOPF_DATEI = "../../modules/kraftstoff/chatZuruecknehmenKlick.js";
const CZ = { chatZuruecknehmenKlick: async (a) => (await import(/* @vite-ignore */ KNOPF_DATEI)).chatZuruecknehmenKlick(a) };

beforeEach(() => { for (const k of Object.keys(karte)) delete karte[k]; });

describe("① clé neuve AUS — l'écran d'aujourd'hui", () => {
  const chats = [msg("c1", "ma", "Hier ist der Beleg", 5), msg("c2", "kraftstoff", "Falsch gesendet", 3, WEG)];
  it("aucun bouton, le message marqué garde son texte (porte ouverte comme en prod)", () => {
    karte[TUER] = "an";
    const html = bild(chats);
    expect(knoepfe(html)).toBe(0);
    expect(html).toContain("Falsch gesendet");
    expect(html).not.toContain("Nachricht zurückgenommen");
  });
  it("octet pour octet : les props neuves ne changent rien au rendu", () => {
    karte[TUER] = "an";
    const ohne = renderToStaticMarkup(<TransaktionsChat transaktionId={TX} chats={chats} chatSenden={async () => {}} von="ma" name="Max Probe" toast={() => {}} aufgeklappt />);
    expect(bild(chats)).toBe(ohne);
  });
  it("la pastille compte encore le message marqué", () => {
    karte[TUER] = "an";
    expect(bild([msg("c2", "kraftstoff", "Falsch gesendet", 3, WEG)], { aufgeklappt: false })).toMatch(/kf-chip rot[^>]*>1</);
  });
});

describe("② clé neuve AN — le bouton, l'affichage, la pastille", () => {
  it("le bouton sur SES messages récents seulement", () => {
    an();
    const html = bild([msg("c1", "ma", "Mein Text", 5), msg("c2", "kraftstoff", "Vom Büro", 3), msg("c3", "ma", "Alt", 45)]);
    expect(knoepfe(html)).toBe(1);
    expect(html).toMatch(/data-a="kfChatZuruecknehmen"[^>]*data-id="c1"|data-id="c1"[^>]*data-a="kfChatZuruecknehmen"/);
    expect(html).toContain(">Zurücknehmen<");
  });
  it("le Kraftstoff-Manager a le sien, sur son côté", () => {
    an();
    const html = bild([msg("c1", "ma", "Mein Text", 5), msg("c2", "kraftstoff", "Vom Büro", 3)], { von: "kraftstoff", maId: null, name: "Kraftstoff-Bank" });
    expect(knoepfe(html)).toBe(1);
    expect(html).toMatch(/data-id="c2"/);
  });
  it("pas de bouton : nurLesen, porte fermée, écran sans la porte, Mitarbeiter sans identité", () => {
    an();
    const chats = [msg("c1", "ma", "Mein Text", 5)];
    expect(knoepfe(bild(chats, { nurLesen: true }))).toBe(0);
    expect(knoepfe(bild(chats, { chatZuruecknehmen: undefined }))).toBe(0);
    expect(knoepfe(bild(chats, { maId: null }))).toBe(0);
    delete karte[TUER];
    expect(knoepfe(bild(chats))).toBe(0);
  });
  it("un message retiré : « Nachricht zurückgenommen » à la place du texte, sans bouton", () => {
    an();
    const html = bild([msg("c2", "kraftstoff", "Falsch gesendet", 3, WEG), msg("c4", "ma", "Auch falsch", 2, WEG)]);
    expect(html).not.toContain("Falsch gesendet");
    expect(html).not.toContain("Auch falsch");
    expect((html.match(/Nachricht zurückgenommen/g) || []).length).toBe(2);
    expect(knoepfe(html)).toBe(0);
  });
  it("la pastille ne compte plus le message retiré", () => {
    an();
    const zu = { aufgeklappt: false };
    expect(bild([msg("c2", "kraftstoff", "Falsch gesendet", 3, WEG), msg("c5", "kraftstoff", "Richtig", 2)], zu)).toMatch(/kf-chip rot[^>]*>1</);
    expect(bild([msg("c2", "kraftstoff", "Falsch gesendet", 3, WEG)], zu)).not.toContain("kf-chip rot");
  });
});

describe("③ le geste — motif obligatoire, la porte reçoit l'auteur, le refus revient mot pour mot", () => {
  afterEach(() => _frageZuruecksetzen());
  it("la question exige un motif ; confirmé, la porte reçoit id, von, name, grund", async () => {
    const gestellt = [];
    frageHostSetzen((f) => { gestellt.push(f); f.aufloesen(true, "  Falscher Faden  "); });
    const tuer = vi.fn(async () => ({}));
    const toast = vi.fn();
    await CZ.chatZuruecknehmenKlick({ nachricht: msg("c1", "ma", "Mein Text", 5), von: "ma", name: "Max Probe", chatZuruecknehmen: tuer, toast });
    expect(gestellt[0].eingabe).toMatchObject({ pflicht: true });
    expect(gestellt[0].titel).toBe("Nachricht zurücknehmen — Grund ist Pflicht");
    expect(tuer).toHaveBeenCalledWith({ id: "c1", von: "ma", name: "Max Probe", grund: "Falscher Faden" });
    expect(toast).toHaveBeenCalledWith("Nachricht zurückgenommen");
  });
  it("annulé : la porte n'est pas appelée", async () => {
    frageHostSetzen((f) => f.aufloesen(false));
    const tuer = vi.fn();
    await CZ.chatZuruecknehmenKlick({ nachricht: msg("c1", "ma", "x", 5), von: "ma", name: "Max Probe", chatZuruecknehmen: tuer, toast: () => {} });
    expect(tuer).not.toHaveBeenCalled();
  });
  it("le refus de la porte arrive tel quel dans le toast", async () => {
    frageHostSetzen((f) => f.aufloesen(true, "zu spät"));
    const toast = vi.fn();
    await CZ.chatZuruecknehmenKlick({ nachricht: msg("c1", "ma", "x", 5), von: "ma", name: "Max Probe", toast,
      chatZuruecknehmen: async () => { throw new Error("Zurücknehmen geht nur in den ersten 30 Minuten"); } });
    expect(toast).toHaveBeenCalledWith("Zurücknehmen geht nur in den ersten 30 Minuten", "err");
  });
});

describe("④ la porte — la cloche du fil suit, en tâche de fond", () => {
  const WELT = () => ({
    anfragen: [{ id: "a1", maId: "m1", name: "Max Probe", status: "genehmigt", betragFreigegeben: 40, createdAt: vor(600) }],
    transaktionen: [{ id: TX, anfrageId: "a1", betrag: 40, createdAt: vor(500) }],
    belege: [], bewegungen: [], chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], konten: {}, verbrauchRegeln: {},
  });
  const ruhe = () => new Promise((r) => { setTimeout(r, 20); });
  let zr;
  beforeEach(async () => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); _resetDemo();
    await sSet(FUELREQ_KEY, WELT());
    zr = vi.spyOn(notificationsRepository, "zurueckziehen");
  });
  afterEach(() => { zr.mockRestore(); });
  const schreiben = (von, text) => kraftstoffRepository.chatSenden({ transaktionId: TX, von, name: von === "ma" ? "Max Probe" : "Kraftstoff-Bank", text });
  const nehmen = (m, von) => kraftstoffRepository.chatZuruecknehmen({ id: m.id, von, maId: von === "ma" ? "m1" : null, name: "x", grund: "Falscher Faden" });

  it("clé neuve AUS : la porte ne touche à aucune cloche (l'app d'aujourd'hui)", async () => {
    karte[TUER] = "an";
    const m = await schreiben("kraftstoff", "Falsch");
    await nehmen(m, "kraftstoff"); await ruhe();
    expect(zr).not.toHaveBeenCalled();
  });
  it("AN : le dernier message du Manager retiré → la cloche du Mitarbeiter (ks-chat:<tx>) est retirée", async () => {
    an();
    const m = await schreiben("kraftstoff", "Falsch");
    await nehmen(m, "kraftstoff"); await ruhe();
    expect(zr.mock.calls.map((c) => c[0])).toEqual(["ks-chat:" + TX]);
  });
  it("AN : le dernier message du Mitarbeiter retiré → la cloche du bureau (ks-chat-ma:<tx>) est retirée", async () => {
    an();
    const m = await schreiben("ma", "Ja");
    await nehmen(m, "ma"); await ruhe();
    expect(zr.mock.calls.map((c) => c[0])).toEqual(["ks-chat-ma:" + TX]);
  });
  it("AN : un message plus ancien retiré → la cloche porte le suivant, elle reste", async () => {
    an();
    const m = await schreiben("kraftstoff", "Erste");
    await new Promise((r) => { setTimeout(r, 5); });
    await schreiben("kraftstoff", "Zweite");
    await nehmen(m, "kraftstoff"); await ruhe();
    expect(zr).not.toHaveBeenCalled();
  });
  it("porte muette : le retrait de la cloche ne répond jamais, le geste rend quand même", async () => {
    an();
    const m = await schreiben("kraftstoff", "Falsch");
    zr.mockImplementation(() => new Promise(() => {}));
    const r = await Promise.race([nehmen(m, "kraftstoff"), new Promise((x) => { setTimeout(() => x("HAENGT"), 500); })]);
    expect(r).not.toBe("HAENGT");
    expect(r.zurueckgenommen).toMatchObject({ grund: "Falscher Faden" });
  });
  it("porte qui lève : le retrait de la cloche échoue, le message est retiré et rien ne remonte", async () => {
    an();
    const m = await schreiben("kraftstoff", "Falsch");
    zr.mockImplementation(async () => { throw new Error("glocke_zurueckziehen: 42501"); });
    const r = await nehmen(m, "kraftstoff"); await ruhe();
    expect(r.zurueckgenommen).toBeTruthy();
    expect(MEM[FUELREQ_KEY].chats.find((c) => c.id === m.id).zurueckgenommen).toBeTruthy();
  });
});

describe("⑤ le bouton n'est monté que chez le Kraftstoff-Manager", () => {
  const lire = (rel) => readFileSync(new URL("../../modules/" + rel, import.meta.url), "utf8");
  it("Leitstand › Belege passe la porte au fil", () => {
    expect(lire("kraftstoff/components/LeitstandBelege.jsx")).toMatch(/chatZuruecknehmen=\{lt\.chatZuruecknehmen\}/);
    expect(lire("kraftstoff/hooks.js")).toMatch(/chatZuruecknehmen: aktion\(\(a\) => kraftstoffRepository\.chatZuruecknehmen\(a\)\)/);
  });
  it("les écrans du Mitarbeiter ne la passent pas : aucun bouton chez lui, même clé AN", () => {
    for (const rel of ["kraftstoff/components/MeineAnfragen.jsx", "maB3/TankBlattFil.jsx", "maB3/TankMa.jsx"]) expect(lire(rel)).not.toContain("chatZuruecknehmen");
    an();
    const html = renderToStaticMarkup(<TransaktionsChat transaktionId={TX} chats={[msg("c1", "ma", "Mein Text", 5), msg("c2", "kraftstoff", "Falsch gesendet", 3, WEG)]}
      chatSenden={async () => {}} von="ma" name="Max Probe" toast={() => {}} aufgeklappt />);
    expect(knoepfe(html)).toBe(0);
    expect(html).toContain("Nachricht zurückgenommen");   // le retrait du Manager se LIT chez le Mitarbeiter
    expect(html).not.toContain("Falsch gesendet");
  });
});
