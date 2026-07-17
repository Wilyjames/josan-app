// Tests Web Push (P2) : parsing de la clé VAPID, format du payload
// (miroir de l'Edge Function push-dispatch et de public/sw.js),
// mapping urgency, et flux opt-in complet en mode démo.
import { describe, it, expect, afterEach } from "vitest";
import { setDemo } from "../../../lib/storage.js";
import {
  urlBase64ToUint8Array, bauePushPayload, pushUrgency,
  pushSupport, getPushStatus, subscribeToPush, unsubscribeFromPush, DEMO_ENDPOINT,
} from "../push.js";
import { notificationsRepository, _resetDemo } from "../repository.js";

afterEach(() => { setDemo(false); _resetDemo(); });

describe("urlBase64ToUint8Array — clé VAPID base64url → octets", () => {
  it("décode un base64 simple", () => {
    expect([...urlBase64ToUint8Array("AQID")]).toEqual([1, 2, 3]);
  });
  it("gère l'alphabet url-safe (-/_) et le padding manquant", () => {
    // [0xFF, 0xEF] = "/+8=" en base64 classique → "_-8" en base64url sans padding
    expect([...urlBase64ToUint8Array("_-8")]).toEqual([255, 239]);
  });
  it("chaîne vide/absente → tableau vide (pas d'exception)", () => {
    expect(urlBase64ToUint8Array("").length).toBe(0);
    expect(urlBase64ToUint8Array(undefined).length).toBe(0);
  });
  it("une clé publique VAPID réaliste (87 caractères) donne 65 octets (point P-256 non compressé)", () => {
    const key = "B" + "A".repeat(86); // même longueur qu'une vraie clé
    expect(urlBase64ToUint8Array(key).length).toBe(65);
  });
});

describe("bauePushPayload — format ALIGNÉ sur push-dispatch et sw.js", () => {
  it("construit titel/text/url/id/prioritaet/tag", () => {
    const p = bauePushPayload({ id: "abc", titel: "Neue Schicht", text: "Mi 06:00", prioritaet: "wichtig" });
    expect(p).toEqual({
      titel: "Neue Schicht", text: "Mi 06:00", url: "/?notif=abc",
      id: "abc", prioritaet: "wichtig", tag: "josan-abc",
    });
  });
  it("replis : titre par défaut, texte vide, prioritaet info", () => {
    const p = bauePushPayload({ id: "x1" });
    expect(p.titel).toBe("Josan Cockpit");
    expect(p.text).toBe("");
    expect(p.prioritaet).toBe("info");
    expect(p.url).toBe("/?notif=x1");
  });
  it("reste sérialisable en JSON (payload du push chiffré)", () => {
    const p = bauePushPayload({ id: "j", titel: "T", prioritaet: "kritisch" });
    expect(JSON.parse(JSON.stringify(p))).toEqual(p);
  });
});

describe("pushUrgency — priorité §5 → urgency Web Push", () => {
  it("kritisch → high, wichtig → normal, info → low", () => {
    expect(pushUrgency("kritisch")).toBe("high");
    expect(pushUrgency("wichtig")).toBe("normal");
    expect(pushUrgency("info")).toBe("low");
    expect(pushUrgency(undefined)).toBe("low");
  });
});

describe("flux démo — banc de recette sans navigateur push ni serveur", () => {
  it("hors démo, en environnement sans navigateur : no-op propre", async () => {
    expect(pushSupport()).toBe("unsupported");
    expect(await subscribeToPush()).toEqual({ ok: false, grund: "unsupported" });
  });
  it("démo : activer → aktiv, désactiver → inaktiv", async () => {
    setDemo(true);
    expect(await getPushStatus()).toBe("inaktiv");
    expect(await subscribeToPush()).toEqual({ ok: true, demo: true });
    expect(await getPushStatus()).toBe("aktiv");
    expect(await notificationsRepository.hatPushSubscription(DEMO_ENDPOINT)).toBe(true);
    expect(await unsubscribeFromPush()).toEqual({ ok: true, demo: true });
    expect(await getPushStatus()).toBe("inaktiv");
  });
});
