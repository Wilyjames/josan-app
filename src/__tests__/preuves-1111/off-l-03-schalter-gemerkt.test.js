// off-l-03 ③ (M2.fautes-app, 12.11.2026) — un interrupteur qui sert HORS LIGNE se lit hors ligne.
// Mesuré par M2.chef-preuves (08:44Z, sonde off-l-03 sous piège, patch StartWache appliqué) : EIN restait rouge,
// car la page rouverte sans réseau ne relit pas app_config et tout interrupteur y vaut AUS (src/data/backendFlag.js,
// carte en mémoire seule). Ce banc juge `schalterMerken` / `schalterAnGemerkt` : la dernière valeur LUE au serveur,
// pour les seuls interrupteurs de GEMERKTE_SCHALTER, gardée sur l'appareil.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { schalterMerken, schalterAnGemerkt, schalterAn, GEMERKTE_SCHALTER } from "../../data/backendFlag.js";

let platte;
beforeEach(() => {
  const m = new Map();
  platte = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, _m: m };
  vi.stubGlobal("localStorage", platte);
});
afterEach(() => { vi.unstubAllGlobals(); });

describe("off-l-03 ③ · start_wache_netz_tot se lit sans réseau (dernière valeur lue au serveur)", () => {
  it("la liste ne contient que les interrupteurs qui doivent se lire SANS RÉSEAU", () => {
    // 14.11.2026 (M4.SOCLE-RESEAU) : la liste s'allonge de deux clés, et le compte
    // reste EXACT — une quatrième ferait rougir ce banc, et c'est VOULU : ce que la
    // mémoire de l'appareil garde survit à l'extinction côté serveur (le ⚠ de
    // docs/schalter/start_wache_netz_tot.md), donc rien n'y entre sans raison.
    // Chacune des trois est lue AVANT ou SANS la carte du serveur :
    //  - start_wache_netz_tot : la garde de démarrage (off-l-03, G4) ;
    //  - anmeldung:speicher_voll_raeumen : l'écran de CONNEXION (C5) — la carte n'y
    //    est pas encore lue, et un appareil hors ligne ne la lira pas du tout ;
    //  - offline:ausstand_verfall : le rejeu d'un appareil resté des jours sans
    //    réseau (G5) — c'est précisément là que la règle sert.
    //  - netz:app_config_wache (16.11, T44.7) : la garde fetch décide AVANT toute carte
    //    et toute session ; une valeur gardée après l'extinction ne fait que retenir des
    //    requêtes sans session que le serveur refuse de toute façon (fiche netz-app-config-wache).
    //  - start_wiederholt_1223 (23.12, K11) : l'écran « Keine Verbindung zum Server » de l'ouverture ; la carte n'est
    //    justement pas lisible ; une valeur gardée après l'extinction ne fait que relire le profil, sans rien écrire.
    //  - fix:sitzung_haengt_1223 (23.12, K11) : la session se renouvelle AVANT toute carte ; une valeur gardée après
    //    l'extinction ne fait que couper et renvoyer une demande suspendue, sous verrou.
    //  - perf:ma_heute_sofort_1223 (23.12, Z4) : la coque MA demande sa carte « Heute » avant l'app ; une valeur gardée après
    //    l'extinction ne fait qu'une lecture de plus de sa propre part, sans rien écrire.
    //  - netz:lese_bremse_1224 (24.12, MA-3) : le frein des lectures en panne agit AVANT toute carte (app_config peut être la source tombée) ;
    //    une valeur gardée après l'extinction ne fait qu'attendre 2 à 10 s une lecture déjà tombée, jamais une écriture.
    //  - kraftstoff:offline_wartet_netz et tank:beleg_ausgang_1224 (24.12, MA-1) : app rouverte sans réseau, Tank disait « eingereicht, wird
    //    geprüft » pour ce qui est encore sur le téléphone ; une valeur gardée après l'extinction ne change que cette phrase-là, et garde le Beleg.
    //  - perf:ma_erstes_bild_1225 (25.12, MA-TELEFON) : le premier écran montre la Schicht gardée avant toute carte ; éteinte, le téléphone suit dès la carte suivante ;
    //  - perf:ma_start_karte_1225 (25.12, MA-TELEFON) : la Schicht du jour sur l'image de démarrage, avant toute carte ; une valeur gardée après
    //    l'extinction la montre une fois de plus, rien n'est écrit.
    //  - ma:klare_worte_1225 (25.12, MA-TELEFON) : des mots seulement ; app rouverte sans carte, les mêmes mots qu'avant la fermeture.
    //  - netz:letzter_stand_1225 (25.12, MA-TELEFON) : la porte de connexion s'ouvre avec la session de l'appareil quand le serveur ne répond pas,
    //    donc avant toute carte ; une valeur gardée après l'extinction n'ouvre rien de plus : un refus du serveur efface la session, et les droits restent au serveur.
    //  - netz:nicht_warten_1226 (26.12, Z3) : le téléphone rouvert dans le tunnel n'a pas de carte, et c'est là que la saisie doit être déposée sans attendre ;
    //    gardée après l'extinction, elle ne change que l'attente : l'écriture, la file et les refus du serveur sont les mêmes.
    expect([...GEMERKTE_SCHALTER]).toEqual([
      "netz:nicht_warten_1226", "netz:letzter_stand_1225", "start_wache_netz_tot", "anmeldung:speicher_voll_raeumen", "offline:ausstand_verfall", "netz:app_config_wache", "ma:heute_block_1219", "start_wiederholt_1223", "fix:sitzung_haengt_1223", "perf:ma_heute_sofort_1223", "netz:lese_bremse_1224", "kraftstoff:offline_wartet_netz", "tank:beleg_ausgang_1224", "ma:zwei_geraete_1224", "perf:ma_vorlesen_1223", "perf:buero_vorlesen_1226", "perf:ma_start_karte_1225", "ma:klare_worte_1225", "lesen:nur_neues_1225", "perf:ma_erstes_bild_1225",   /* Z1 25.12 : elle décide de la lecture de la carte elle-même, donc avant la carte */   // MSK.A : la coque MA lit le bloc avant toute carte
    ]);
  });
  it("carte lue avec « an » → gardé ; page rouverte sans carte (hors ligne) → EIN", () => {
    schalterMerken({ start_wache_netz_tot: "an", planung: "tables" });
    expect(JSON.parse(platte.getItem("v2:schalter_gemerkt"))).toEqual({ start_wache_netz_tot: "an" });
    expect(schalterAnGemerkt("start_wache_netz_tot")).toBe(true);
  });
  it("le serveur l'éteint (carte lue sans la clé) → la mémoire s'efface → AUS", () => {
    schalterMerken({ start_wache_netz_tot: "an" });
    schalterMerken({ planung: "tables" });
    expect(platte.getItem("v2:schalter_gemerkt")).toBe(null);
    expect(schalterAnGemerkt("start_wache_netz_tot")).toBe(false);
  });
  it("jamais lu sur cet appareil → AUS (défaut)", () => {
    expect(schalterAnGemerkt("start_wache_netz_tot")).toBe(false);
  });
  it("un interrupteur hors de la liste ne se lit PAS de la mémoire (AUS sans carte), et schalterAn ne change pas", () => {
    platte.setItem("v2:schalter_gemerkt", JSON.stringify({ start_wache_netz_tot: "an", "lohn:buero_korrektur_uhr": "an" }));
    expect(schalterAnGemerkt("lohn:buero_korrektur_uhr")).toBe(false);
    expect(schalterAn("start_wache_netz_tot")).toBe(false);
  });
  it("mémoire illisible → AUS, sans jeter", () => {
    platte.setItem("v2:schalter_gemerkt", "{pas du json");
    expect(schalterAnGemerkt("start_wache_netz_tot")).toBe(false);
  });
});
