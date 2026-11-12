// ============================================================
//  09.11.2026 · HOTFIX (le propriétaire, via A) — la liste des chats de Team Dispo :
//   ① DEUX CÔTÉS, jamais mélangés : « Disposition » (Ganzes Team, collègues, groupes Dispo, Archiv) puis « Mitarbeiter »
//      (Alle, Brett, chantiers, fils des Mitarbeiter, Unterweisungen) ; tri par dernier message DANS chaque côté ; titres à l'écran ;
//   ② les messages AUTOMATIQUES du système (sans auteur humain) n'apparaissent ni comme ligne, ni comme aperçu, ni au compteur ;
//      les Eingänge (flux d'avis) ne sont plus une ligne. Rien n'est effacé : le fil les garde.
//  Mutants : un tri global (mélange) et un filtre absent sont chacun vus.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { chatZeilen, FIX, SEITEN } from "../komm/kommAnsicht.js";
import { maFaedenListe, istAutomatisch } from "../komm/maFaeden.js";

const T = (h) => `2026-11-09T${String(h).padStart(2, "0")}:00:00.000Z`;
const seitenFolge = (z) => z.map((x) => x.seite).join(",");
const RANG = { dispo: 0, ma: 1, bs: 2 };
/** mélangé = un côté revient après un autre (l'ordre Disposition → Mitarbeiter → Baustellen n'est pas monotone) */
const gemischt = (z) => z.some((x, i) => i > 0 && RANG[x.seite] < RANG[z[i - 1].seite]);

describe("HOTFIX 09.11 · liste des chats Team Dispo", () => {
  const eingabe = {
    jetzt: Date.parse(T(20)), archiv: false,
    gespraeche: [{ email: "eva@x.de", name: "Eva", letzte: { ts: T(9), inhalt: "Kollegin" } }, { email: "tom@x.de", name: "Tom", letzte: { ts: T(15), inhalt: "Kollege" } }],
    teamGruppen: [{ id: "g1", name: "Einsatzleitung", typ: "allgemein", letzte: { am: T(11), text: "Dispo-Gruppe" } }, { id: "g2", name: "Helmpflicht", typ: "unterweisung", letzte: { am: T(14), text: "Bitte bestätigen" } }],
    baustellen: [{ faden: { id: "k1", baustelle: "Bf. Münnerstadt" }, letzte: { ts: T(16), text: "Kran", wer: "MA-3" }, u: 2 }],
    maFaeden: [{ ma: { id: "m1", name: "Behzad Khairi" }, letzte: { ts: T(10), text: "Frage", from: "ma" }, u: 1 }],
    eingaenge: [{ art: "urlaub", wer: "MA-17", ts: T(18) }],
  };
  it("① Dispo puis Mitarbeiter, jamais mélangés ; tri récent d'abord dans chaque côté ; épinglés en tête de leur côté", () => {
    const z = chatZeilen(eingabe);
    expect(gemischt(z)).toBe(false);
    // HOTFIX 09.11 (21:53) : TROIS côtés — les chats de chantier ont leur section « Baustellen »
    expect(z.map((x) => x.id)).toEqual([FIX.team, "dm:tom@x.de", "g:g1", "dm:eva@x.de", FIX.alle, "g:g2", "ma:m1", "bs:k1"]);
    expect(seitenFolge(z)).toBe("dispo,dispo,dispo,dispo,ma,ma,ma,bs");
    expect(SEITEN).toEqual({ dispo: "Disposition", ma: "Mitarbeiter", bs: "Baustellen" });
    // MUTANT ① : le tri global d'avant (un seul tri sur tous les fils) MÉLANGE les côtés — le banc le voit
    const global = [...z].filter((x) => !x.pin).sort((a, b) => String(b.ts).localeCompare(String(a.ts)));
    expect(gemischt(global)).toBe(true);
    // MUTANT ①b : deux côtés seulement (bs rangé avec ma) — le chantier passerait AVANT les Mitarbeiter plus anciens
    const zwei = [...z.filter((x) => x.seite === "dispo"), ...z.filter((x) => x.seite !== "dispo").sort((a, b) => (a.pin ? -1 : b.pin ? 1 : String(b.ts).localeCompare(String(a.ts))))];
    expect(zwei.map((x) => x.id).slice(-3)).not.toEqual(["g:g2", "ma:m1", "bs:k1"]);
  });
  it("① à l'écran : un titre par côté (Disposition, Mitarbeiter), au changement de côté", () => {
    const k = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
    expect(k).toContain('(i === 0 || zeilen[i - 1].seite !== z.seite) && <div key={"seite-" + (z.seite || "dispo")} className="km-seite" role="heading" aria-level={3}');
    expect(readFileSync("src/modules/dispoteam/komm/kommRahmen.css", "utf8")).toContain("#komm-maquette.teamapp #clist .km-seite{");
  });
  it("② Eingänge (avis automatiques) : ni ligne, ni compteur", () => {
    const z = chatZeilen(eingabe);
    expect(z.some((x) => x.id === FIX.eingang)).toBe(false);
    expect(z.filter((x) => x.u > 0).map((x) => x.id)).toEqual(["ma:m1", "bs:k1"]);
  });
  it("② fil d'un Mitarbeiter : un message système n'est ni la ligne, ni l'aperçu, ni compté", () => {
    const mas = [{ id: "m1", name: "Behzad Khairi" }, { id: "m2", name: "Timon Neuber" }];
    const msgs = [
      { id: "h1", maId: "m1", from: "dispo", von: "le propriétaire", topic: "allgemein", text: "Kommst du morgen?", ts: T(8) },
      { id: "p1", maId: "m1", from: "dispo", topic: "allgemein", text: "📅 Dein Plan KW 46 …", ts: T(12), rd: true },              // plan : sans auteur
      { id: "abw:a1:genehmigt", maId: "m1", from: "dispo", von: "Disposition", topic: "allgemein", text: "✅ Urlaub — genehmigt", ts: T(13) },
      { id: "l1", maId: "m1", from: "dispo", von: "le propriétaire", topic: "ln", text: "📄 LN fehlt: Lohr am Main · 28.09.26", ts: T(14) },
      { id: "a1", maId: "m1", from: "dispo", topic: "antrag", text: "❌ Dein Antrag wurde abgelehnt", ts: T(15) },
      { id: "s1", maId: "m2", from: "dispo", topic: "allgemein", text: "⏰ Wochenplan bestätigen", ts: T(9) },                       // m2 : que du système
    ];
    const l = maFaedenListe(mas, msgs, null);
    expect(l.map((x) => x.ma.id)).toEqual(["m1"]);                    // m2 n'a QUE des messages système : pas de ligne
    expect(l[0].letzte.id).toBe("h1");                                // l'aperçu : le dernier message HUMAIN
    expect(l[0].u).toBe(0);
    expect(msgs.filter(istAutomatisch).map((m) => m.id)).toEqual(["p1", "abw:a1:genehmigt", "l1", "a1", "s1"]);
    // ce que le Mitarbeiter écrit est toujours humain, et compté
    const mitMa = maFaedenListe(mas, [...msgs, { id: "x", maId: "m2", from: "ma", text: "Ok", ts: T(16), rd: false }], null);
    expect(mitMa.find((x) => x.ma.id === "m2")).toMatchObject({ u: 1, letzte: { id: "x" } });
    // MUTANT ② : sans le filtre, le message système serait l'aperçu et m2 aurait sa ligne — le banc le voit
    const ohneFilter = new Map(); for (const m of msgs) { const e = ohneFilter.get(m.maId); if (!e || m.ts > e.ts) ohneFilter.set(m.maId, m); }
    expect([...ohneFilter.keys()]).toEqual(["m1", "m2"]);
    expect(ohneFilter.get("m1").id).toBe("a1");
  });
  it("② les deux formes de la capture de le propriétaire (21:53) ne sont plus l'aperçu : ✋ ABSAGE (Kamal S.) et ✅ … — genehmigt (Rodrigue W. N.)", () => {
    const mas = [{ id: "k", name: "Kamal S." }, { id: "r", name: "Rodrigue W. N." }];
    const msgs = [
      { id: "k0", maId: "k", from: "ma", topic: "allgemein", text: "Ich komme morgen später", ts: T(8), rd: true },
      { id: "k1", maId: "k", from: "ma", topic: "allgemein", text: "✋ ABSAGE · Lohr Am Main · Freitag 16.10.26: krank", ts: T(12), rd: false },
      { id: "r0", maId: "r", from: "dispo", von: "le propriétaire", topic: "allgemein", text: "Termin passt?", ts: T(9) },
      { id: "u-alt-1", maId: "r", from: "dispo", von: "Verwaltung", topic: "allgemein", text: "✅ Mitarbeitergespräch — genehmigt · 12.11.2026", ts: T(13) },
      { id: "n1", maId: "k", from: "ma", topic: "problem", text: "🚨 NOTFALL-STANDORT von Kamal: https://maps.google.com/?q=1,2", ts: T(7), rd: true },
    ];
    expect(istAutomatisch(msgs[1])).toBe(true);
    expect(istAutomatisch(msgs[3])).toBe(true);
    expect(istAutomatisch(msgs[4])).toBe(false);                       // l'urgence reste visible
    expect(istAutomatisch({ from: "dispo", von: "le propriétaire", text: "✅ erledigt, danke" })).toBe(false);   // un ✅ écrit à la main, sans « — »
    const l = maFaedenListe(mas, msgs, null);
    expect(l.find((x) => x.ma.id === "k")).toMatchObject({ letzte: { id: "k0" }, u: 0 });
    expect(l.find((x) => x.ma.id === "r").letzte.id).toBe("r0");
    // MUTANT : l'ancienne règle (« ce qu'écrit un MA est toujours humain ») laissait ✋ ABSAGE en aperçu
    const alteRegel = (m) => m.from !== "ma" && !String(m.von || "").trim();
    expect(alteRegel(msgs[1])).toBe(false);
  });
});
