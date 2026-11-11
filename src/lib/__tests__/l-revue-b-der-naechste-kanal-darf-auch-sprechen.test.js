// ============================================================
//  l-revue-b (11.11.2026) · n°52 — LE CARNET RESTAIT FERMÉ POUR LE CANAL
//  D'APRÈS, et c'était le défaut n°342 qui revenait par la porte de côté.
//
//  `kanalstatus.js` tient un carnet des faits DÉJÀ DITS (`gesagt`) pour que la
//  boucle de reconnexion de Phoenix — qui rejoue son `phx_join` toutes les dix
//  à vingt secondes, indéfiniment — n'écrive pas une ligne par tour. Ce carnet
//  ne se rouvrait qu'au RETOUR (`SUBSCRIBED`).
//
//  Or les TROIS chemins temps réel de la maison ferment eux-mêmes leur canal
//  et se rabonnent SOUS LE MÊME NOM : `app_state_rt` (`supabase.js`
//  l.531/538), le topic d'une table (`data/broadcast.js` l.50/74),
//  `PRAESENZ_KANAL` (`modules/dispoteam/hooks.js` l.102/121). Un démontage
//  React, un changement de topic, et c'est le même nom qui revient.
//
//  Donc : canal refusé (dit une fois) → l'application ferme → nouveau canal,
//  même nom → refusé lui aussi → **SILENCE**. La console est le seul endroit
//  où un canal refusé se voit, et l'en-tête de ce fichier le dit lui-même :
//  « un canal refusé qui n'y apparaît pas est un canal que personne ne verra
//  jamais ». Les données ne sont pas perdues (le filet des 15 s reste), mais
//  plus rien ne distingue un canal vivant d'un canal refusé — le défaut n°342
//  mot pour mot.
//
//  Fermer, c'est finir l'épisode : le carnet rouvre. Ça ne rend pas la boucle
//  bavarde (rien n'appelle `kanalAbsichtlichSchliessen` pendant qu'un canal
//  refusé se relance), et le cas ③ l'épingle.
//
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

function melderStub() {
  const lignes = [];
  const f = (stufe, text, detail) => lignes.push({ stufe, text, detail });
  f.lignes = lignes;
  f.parStufe = (s) => lignes.filter((l) => l.stufe === s);
  return f;
}

let K;
beforeEach(async () => { vi.resetModules(); K = await import("../kanalstatus.js"); });

describe("n°52 · après une fermeture voulue, le refus du canal suivant se dit", () => {
  it("① le canal d'après est refusé lui aussi, et la console le dit", () => {
    const m = melderStub();
    //  Premier canal : refusé. Dit une fois, et une seule — la boucle Phoenix.
    const un = K.kanalStatusLeser("app_state_rt", m);
    un("CHANNEL_ERROR");
    un("CLOSED");
    un("CHANNEL_ERROR");
    expect(m.parStufe("fehler"), "un seul cri pour une seule boucle").toHaveLength(1);

    //  L'application ferme (démontage React) et se rabonne sous le MÊME nom.
    K.kanalAbsichtlichSchliessen("app_state_rt");
    un("CLOSED");
    const zwei = K.kanalStatusLeser("app_state_rt", m);
    zwei("CHANNEL_ERROR");

    // ← rouge avant : 1 — le second canal, refusé lui aussi, passait muet.
    expect(m.parStufe("fehler"), "un autre canal, un autre trou, un autre cri").toHaveLength(2);
    expect(m.parStufe("fehler")[1].text).toContain("Echtzeit tot");
  });

  it("② la fermeture voulue reste muette, et le REGISTRE n'oublie rien", () => {
    const m = melderStub();
    const lire = K.kanalStatusLeser("app:ui", m);
    lire("SUBSCRIBED");
    lire("CHANNEL_ERROR");
    K.kanalAbsichtlichSchliessen("app:ui");
    lire("CLOSED");
    expect(m.parStufe("warnung"), "une fermeture demandée ne s'annonce pas").toHaveLength(0);
    const z = K.kanalZustand("app:ui");
    expect(z.status).toBe("CLOSED");
    expect(z.jemalsVerbunden, "le registre garde sa mémoire").toBe(true);
  });

  it("③ rouvrir le carnet ne rend PAS la boucle de reconnexion bavarde", () => {
    const m = melderStub();
    const lire = K.kanalStatusLeser("tabelle:schichten", m);
    //  Trois tours de Phoenix, sans que l'application ferme quoi que ce soit.
    for (let i = 0; i < 3; i++) { lire("CHANNEL_ERROR"); lire("CLOSED"); }
    expect(m.parStufe("fehler"), "un seul cri").toHaveLength(1);
    expect(m.parStufe("warnung"), "une seule alerte de fermeture").toHaveLength(1);
    expect(K.kanalZustand("tabelle:schichten").status).toBe("CLOSED");
  });

  it("④ TÉMOIN — le retour rouvre le carnet comme avant, et se dit", () => {
    const m = melderStub();
    const lire = K.kanalStatusLeser("app_state_rt", m);
    lire("CHANNEL_ERROR");
    lire("SUBSCRIBED");
    lire("CHANNEL_ERROR");
    expect(m.parStufe("fehler")).toHaveLength(2);
    expect(m.parStufe("info")[0].text).toContain("wieder verbunden");
  });

  it("⑤ TÉMOIN — une fermeture voulue sur un canal jamais vu ne fabrique rien de faux", () => {
    const m = melderStub();
    K.kanalAbsichtlichSchliessen("nie:gesehen");
    const z = K.kanalZustand("nie:gesehen");
    expect(z.status, "aucun statut inventé").toBeNull();
    expect(z.jemalsVerbunden).toBe(false);
    const lire = K.kanalStatusLeser("nie:gesehen", m);
    lire("CLOSED");
    expect(m.lignes, "le `CLOSED` attendu reste muet").toHaveLength(0);
    lire("TIMED_OUT");
    expect(m.parStufe("fehler"), "mais un refus parle").toHaveLength(1);
  });
});
