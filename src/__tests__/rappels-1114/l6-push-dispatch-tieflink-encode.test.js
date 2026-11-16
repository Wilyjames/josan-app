// AUDIT komm N2 (MINEURE, 11.11.2026) — partie SERVEUR : supabase/functions/push-dispatch/index.ts
// écrivait url: "/?notif=" + id sans encodage. Un id né d'un nom de Baustelle (« Gleis 3+4 », « Hbf A&B »,
// « Bf #2 ») ne se relisait pas (tieflinkLesen rendait un autre id). Le serveur encode maintenant ;
// le miroir client (src/modules/notifications/push.js:69, bauePushPayload) est une FAUTE client à part.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { tieflinkLesen } from "../../modules/notifications/logic.js";
import { materialGeplantId } from "../../modules/notifications/ereignisse.js";

const SRC = fs.readFileSync(path.join(process.cwd(), "supabase/functions/push-dispatch/index.ts"), "utf8");
const urlZeilen = SRC.split("\n").filter((l) => /url:\s*"\/\?notif="/.test(l));

describe("N2 serveur — push-dispatch encode l'id du lien profond", () => {
  it("les deux constructions de lien (l.91 et l.186) encodent l'id", () => {
    expect(urlZeilen).toHaveLength(2);
    for (const l of urlZeilen) expect(l).toMatch(/"\/\?notif=" \+ encodeURIComponent\(String\(/);
  });
  it("aller-retour : l'id relu est l'id envoyé (témoin simple + noms de Baustelle à + & #)", () => {
    const ids = ["abc-1", ...["Gleis 3+4", "Hbf A&B", "Bf #2"].map(materialGeplantId)];
    for (const id of ids) {
      expect(id).toBeTruthy();
      const url = "/?notif=" + encodeURIComponent(String(id));   // la forme écrite par push-dispatch
      expect(tieflinkLesen("https://app.erfunden.test" + url).id).toBe(id);
      expect(tieflinkLesen("https://app.erfunden.test/?notif=" + id)?.id === id).toBe(!/[+&#%]/.test(id));   // la forme d'avant : fausse dès qu'un + & # apparaît
    }
  });
});
