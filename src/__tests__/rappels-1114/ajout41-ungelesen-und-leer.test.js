// ============================================================
//  AJOUT 41 (couloir RAPPELS, 14.11.2026) — « 1 ungelesen » EN MÊME TEMPS QUE
//  « Noch keine Nachrichten » (défaut ancien, vu par nav37 p2).
//
//  CE QUE CE BANC FAIT, ET CE QU'IL NE FAIT PAS. Je n'ai PAS reproduit l'écran
//  de nav37 : le badge et le contenu du fil viennent de DEUX lectures
//  différentes (`useSchichtUnread` d'un côté, le fil de l'autre), et selon
//  l'interrupteur `chat:bilanz` le badge peut venir du SERVEUR alors que le
//  fil vient du magasin KV. Sans savoir quel profil, quel écran et quel mode
//  nav37 regardait, choisir un correctif serait deviner — et taire le badge
//  serait « remonter un chiffre » : un non-lu réel disparaîtrait de l'écran.
//
//  Ce que je peux tenir tout de suite, et qui mord si quelqu'un change la
//  règle : ① le compte des non-lus, cas par cas, règle du Wortlaut comprise
//  (un message dont l'AUTEUR a été supprimé compte non lu — c'est K4 de
//  rev-chat) ; ② l'INVARIANT que l'écran promet : un fil sans message visible
//  ne porte pas de badge, dans les deux chemins de liste qui le calculent.
//
//  ET LA DIVERGENCE QUE J'AI MESURÉE, ELLE, EST DANS DU SQL (donc A.mig, pas
//  moi) : la fonction `chat_ungelesen_tabellen` (migration 20261111423230)
//  compte `n.autor_id <> auth.uid()`. En SQL, `NULL <> uid` vaut NULL, donc un
//  message dont l'auteur est supprimé n'est PAS compté. Le client, lui, a été
//  corrigé par rev-chat et le compte : `.or("autor_id.is.null,autor_id.neq…")`
//  (chat/repository.js, marque S-KOMM-22). Les deux compteurs doivent suivre
//  « la règle de tables.bilanz » — c'est la migration elle-même qui le dit.
//  La clause ③ ci-dessous fige la règle côté client pour que la parité se
//  juge sur un texte, pas sur un souvenir.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { chatBilanz } from "../../modules/chat/logic.js";

const msg = (o) => ({ id: "m", ts: "2026-11-14T08:00:00.000Z", text: "hallo", ...o });
const MOI = "p-moi";

describe("Ajout 41 ① le compte des non-lus, cas par cas", () => {
  it("un fil vide ne compte rien — ni total, ni non-lu", () => {
    expect(chatBilanz({ messages: [] }, MOI)).toEqual({ gesamt: 0, ungelesen: 0 });
    expect(chatBilanz(null, MOI)).toEqual({ gesamt: 0, ungelesen: 0 });
    expect(chatBilanz({}, MOI)).toEqual({ gesamt: 0, ungelesen: 0 });
  });

  it("mon propre message n'est jamais un non-lu", () => {
    const b = chatBilanz({ messages: [msg({ id: "a", vonId: MOI })] }, MOI);
    expect(b).toEqual({ gesamt: 1, ungelesen: 0 });
  });

  it("un message que j'ai déjà lu ne compte plus", () => {
    const b = chatBilanz({ messages: [msg({ id: "a", vonId: "p-autre", gelesenVon: [MOI] })] }, MOI);
    expect(b).toEqual({ gesamt: 1, ungelesen: 0 });
  });

  it("le message d'un autre, pas encore lu, compte une fois", () => {
    const b = chatBilanz({ messages: [msg({ id: "a", vonId: "p-autre" })] }, MOI);
    expect(b).toEqual({ gesamt: 1, ungelesen: 1 });
  });
});

describe("Ajout 41 ② L'INVARIANT DE L'ÉCRAN : pas de badge sur un fil vide", () => {
  // Le badge de MaChatSchichten (l.321) est `f.ungelesen` et le mot
  // « Noch keine Nachrichten » tombe quand le fil n'a rien à montrer. Les deux
  // ne doivent jamais se voir ensemble. Ici : la source du couple
  // (anzahl, ungelesen) dans les deux chemins de liste du dépôt.
  const REPO = readFileSync(new URL("../../modules/chat/repository.js", import.meta.url), "utf8");

  it("un fil sans message donne 0 non-lu (le compte sort des MÊMES messages)", () => {
    // La règle que les deux chemins appliquent : `bilanz` n'est calculée que
    // s'il y a des messages, et `ungelesen` retombe à 0 sinon.
    expect(REPO).toMatch(/const bilanz = messages\.length \? chatBilanz\(\{ messages \}, michId\) : null;/);
    expect(REPO.match(/ungelesen: \(bilanz && bilanz\.ungelesen\) \|\| 0,/g).length).toBeGreaterThanOrEqual(2);
    // et le compte affiché est bien la longueur de la MÊME liste
    expect(REPO).toMatch(/anzahl: messages\.length,/);
  });

  it("un fil vide est écarté de la liste plutôt que listé sans message", () => {
    expect(REPO).toMatch(/if \(!messages\.length\) continue;/);
  });

  it("le compte pur dit lui-même qu'un fil vide est à 0 : rien ne peut le contredire", () => {
    for (const store of [{ messages: [] }, { messages: null }, {}, null, undefined]) {
      const b = chatBilanz(store, MOI);
      expect(b.gesamt, JSON.stringify(store)).toBe(0);
      expect(b.ungelesen, JSON.stringify(store)).toBe(0);
    }
  });
});

describe("Ajout 41 ③ auteur supprimé : non-lu (K4), et la parité à tenir", () => {
  it("un message dont l'auteur a été supprimé compte NON-LU côté client", () => {
    // `vonId` absent = compte supprimé. C'est la correction K4 de rev-chat.
    const b = chatBilanz({ messages: [msg({ id: "a", vonId: null }), msg({ id: "b" })] }, MOI);
    expect(b).toEqual({ gesamt: 2, ungelesen: 2 });
  });

  it("la porte tables compte elle aussi l'auteur NULL (marque S-KOMM-22)", () => {
    const REPO = readFileSync(new URL("../../modules/chat/repository.js", import.meta.url), "utf8");
    expect(REPO).toMatch(/\.or\(`autor_id\.is\.null,autor_id\.neq\.\$\{uid\}`\)/);
  });

  it("TÉMOIN DE LA DIVERGENCE : le SQL groupé, lui, écarte encore l'auteur NULL", () => {
    // Ce n'est PAS un banc qui exige une migration (le SQL n'est pas ma zone) :
    // il NOMME l'écart pour qu'il ne se perde pas. `NULL <> uid` vaut NULL en
    // SQL, donc ces messages ne sont pas comptés par la fonction groupée,
    // alors que la migration dit suivre « la règle de tables.bilanz ».
    // Le jour où A.mig l'aligne, cette clause rougit : on la retourne alors,
    // on ne la supprime pas.
    const SQL = readFileSync(new URL(
      "../../../supabase/migrations/20261111423230_s_komm_ungelesen_paritaet_wieder.sql", import.meta.url), "utf8");
    expect(SQL).toMatch(/n\.autor_id <> auth\.uid\(\)/);
    expect(SQL).not.toMatch(/autor_id is null or n\.autor_id <> auth\.uid\(\)/);
  });
});
