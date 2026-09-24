// ============================================================
//  LE JUGEMENT DE LA RECETTE mitarbeiter-push, SANS NAVIGATEUR.
//
//  24.09.2026 (chaine push « horloge »). La recette (scripts/v10/schirm/
//  proben/be/mitarbeiter-4.mjs) ecoute les portes serveur de l appareil et de
//  la sonde, puis lit ce que le service worker a affiche. Ce banc ne joue
//  aucun geste : il donne au JUGEMENT des releves fabriques, et verifie qu il
//  ne rend PASS que sur les deux preuves (enregistrement serveur, envoi recu)
//  et qu il nomme chaque manque. Un banc n est pas un navigateur : il garde la
//  regle, pas l ecran.
// ============================================================
import { describe, it, expect } from "vitest";
import { pushServerUrteil, pushProbeUrteil } from "../../scripts/v10/schirm/proben/be/mitarbeiter-4.mjs";

const ok = (porte) => ({ porte, methode: "POST", status: 200 });
const AN = { messbar: true, netz: [ok("push_geraet_eintragen")] };
const AUS = { messbar: true, netz: [ok("push_geraet_austragen")] };

describe("pushServerUrteil — l appareil est-il connu du serveur ?", () => {
  it("les deux portes ont repondu 2xx : rien a redire", () => {
    expect(pushServerUrteil(AN, AUS)).toBeNull();
  });
  it("aucune porte appelee : FAIL, l ecran disait « aktiv » d un appareil inconnu", () => {
    const r = pushServerUrteil({ messbar: true, netz: [] }, { messbar: true, netz: [] });
    expect(r.statut).toBe("FAIL");
    expect(r.grund).toMatch(/NULLE PART/);
  });
  it("l ancienne ecriture directe sur la table ne compte plus", () => {
    const ancien = { messbar: true, netz: [{ porte: "push_subscriptions", methode: "POST", status: 201 }] };
    expect(pushServerUrteil(ancien, AUS).statut).toBe("FAIL");
  });
  it("une porte en 403 : FAIL qui cite le reseau", () => {
    const r = pushServerUrteil({ messbar: true, netz: [{ porte: "push_geraet_eintragen", methode: "POST", status: 403 }] }, AUS);
    expect(r.statut).toBe("FAIL");
    expect(r.grund).toMatch(/push_geraet_eintragen POST 403/);
  });
  it("un reseau illisible : BLOCKED, jamais PASS", () => {
    expect(pushServerUrteil({ messbar: false, netz: [] }, AUS).statut).toBe("BLOCKED");
  });
});

describe("pushProbeUrteil — un envoi a-t-il ete RECU ?", () => {
  const base = { klick: { ok: true }, netz: [ok("push_probe_anfordern")], antwort: { ok: true, id: "n1" }, wartezeit_s: 40 };
  it("recu par le service worker : rien a redire", () => {
    expect(pushProbeUrteil({ ...base, empfangen: { tag: "josan-n1" } })).toBeNull();
  });
  it("acceptee par la base mais jamais affichee : FAIL qui dit ou lire le pouls", () => {
    const r = pushProbeUrteil({ ...base, empfangen: null });
    expect(r.statut).toBe("FAIL");
    expect(r.grund).toMatch(/push-uhr-stellen\.mjs staging/);
  });
  it("une sonde deja demandee il y a moins d une minute : BLOCKED (rejouer), pas FAIL", () => {
    expect(pushProbeUrteil({ ...base, antwort: { ok: false, grund: "zu_oft" } }).statut).toBe("BLOCKED");
  });
  it("la base ne connait pas l appareil alors que la carte dit « aktiv » : FAIL", () => {
    const r = pushProbeUrteil({ ...base, antwort: { ok: false, grund: "kein_abo" } });
    expect(r.statut).toBe("FAIL");
    expect(r.grund).toMatch(/ne connaît pas cet appareil/);
  });
  it("pas de bouton de test sur la carte, ou porte jamais atteinte : FAIL", () => {
    expect(pushProbeUrteil({ ...base, klick: { ok: false, grund: "aucun" } }).statut).toBe("FAIL");
    expect(pushProbeUrteil({ ...base, netz: [] }).statut).toBe("FAIL");
  });
});
