// 09.11 · APRÈS-A (audit de parité 407c22c317, point 1, BLOQUANT) — le fil de messages par transaction revient dans le Tank MA.
// Ancien écran : kraftstoff/components/MeineAnfragen.jsx (TransaktionsChat sous chaque Anfrage, chatSenden de useKraftstoff).
// Avant : TankBlattDetail « Nachrichten zum Tankbeleg » → onTeam("kraftstoff") seulement (l'onglet Team, aucun fil de la transaction).
// Après : la feuille « fil » (TankBlattFil) monte LE MÊME TransaktionsChat, avec kf.chats / kf.chatSenden (même chemin serveur).
// Pas de DOM dans le projet : rendu statique de la feuille + lecture des branchements, chaque fois avec un mutant.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import TankBlattFil from "../TankBlattFil.jsx";
import TransaktionsChat from "../../kraftstoff/components/TransaktionsChat.jsx";

const TANK = readFileSync(fileURLToPath(new URL("../TankMa.jsx", import.meta.url)), "utf8");
const FIL = readFileSync(fileURLToPath(new URL("../TankBlattFil.jsx", import.meta.url)), "utf8");
const a = { id: "a1", nummer: "KA-7", transaktion: { id: "tx-1", betrag: 40 } };
const chats = [
  { id: "c1", transaktionId: "tx-1", von: "kraftstoff", name: "Kraftstoff", text: "Bitte Beleg nachreichen", createdAt: "2026-11-08T08:00:00Z" },
  { id: "c2", transaktionId: "tx-1", von: "ma", name: "Ich", text: "Kommt heute", createdAt: "2026-11-08T09:00:00Z" },
  { id: "c3", transaktionId: "tx-2", von: "kraftstoff", name: "Kraftstoff", text: "FREMDER FADEN", createdAt: "2026-11-08T10:00:00Z" },
];

describe("Tank MA · le fil de la transaction", () => {
  it("la feuille montre le fil de CETTE transaction, ouvert, avec la saisie (et rien d'un autre fil)", () => {
    const h = renderToStaticMarkup(<TankBlattFil anfrage={a} chats={chats} chatSenden={async () => {}} name="Ich" />);
    expect(h).toContain("Bitte Beleg nachreichen");
    expect(h).toContain("Kommt heute");
    expect(h).not.toContain("FREMDER FADEN");
    expect(h).toContain("Nachricht schreiben");
    expect(h).toContain("KA-7");
  });
  it("lecture seule (viewAs) : le fil se lit, aucune saisie", () => {
    const h = renderToStaticMarkup(<TankBlattFil anfrage={a} chats={chats} chatSenden={async () => {}} nurLesen />);
    expect(h).toContain("Bitte Beleg nachreichen");
    expect(h).not.toContain("Nachricht schreiben");
  });
  it("sans transaction : un mot, pas de fil vide trompeur", () => {
    const h = renderToStaticMarkup(<TankBlattFil anfrage={{ id: "a2" }} chats={chats} />);
    expect(h).not.toContain("Bitte Beleg");
    expect(h).toContain("sobald Kraftstoff das Geld gesendet hat");
  });
  it("même chemin serveur que l'ancien écran : TransaktionsChat, von « ma », chats et chatSenden de useKraftstoff", () => {
    expect(FIL).toMatch(/import TransaktionsChat from "\.\.\/kraftstoff\/components\/TransaktionsChat\.jsx";/);
    expect(FIL).toMatch(/<TransaktionsChat transaktionId=\{tx\.id\} chats=\{chats\} chatSenden=\{chatSenden\} von="ma"/);
    expect(TANK).toMatch(/chats=\{kf\.chats \|\| \[\]\} chatSenden=\{kf\.chatSenden\}/);
  });
  it("« Nachrichten zum Tankbeleg » du détail ouvre la feuille fil (avec transaction), sinon le fil Kraftstoff de Team", () => {
    expect(TANK).toMatch(/onTeam=\{\(\) => fadenOeffnen\(blatt\.id\)\}/);
    expect(TANK).toMatch(/if \(a && a\.transaktion\) setBlatt\(\{ art: "fil", id \}\); else \{ setBlatt\(null\); if \(onTeam\) onTeam\("kraftstoff"\); \}/);
  });
  it("MUTANT exécuté : le même fil sans aufgeklappt reste replié, le message de Kraftstoff ne se lit pas → la feuille en dépend", () => {
    const ohne = renderToStaticMarkup(<TransaktionsChat transaktionId="tx-1" chats={chats} chatSenden={async () => {}} von="ma" titel="Nachrichten zum Tankbeleg" />);
    expect(ohne).not.toContain("Bitte Beleg nachreichen");
    const mit = renderToStaticMarkup(<TransaktionsChat transaktionId="tx-1" chats={chats} chatSenden={async () => {}} von="ma" titel="Nachrichten zum Tankbeleg" aufgeklappt />);
    expect(mit).toContain("Bitte Beleg nachreichen");
    expect(FIL).toContain(" aufgeklappt />");
  });
  it("MUTANT : le détail revenu à l'onglet Team seul → ROUGE", () => {
    const mut = TANK.replace("onTeam={() => fadenOeffnen(blatt.id)}", 'onTeam={() => { setBlatt(null); onTeam && onTeam("kraftstoff"); }}');
    expect(mut).not.toBe(TANK);
    expect(/onTeam=\{\(\) => fadenOeffnen\(blatt\.id\)\}/.test(mut)).toBe(false);
  });
});
