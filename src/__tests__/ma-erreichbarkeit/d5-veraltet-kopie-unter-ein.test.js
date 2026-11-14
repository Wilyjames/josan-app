// ============================================================
//  D5 (train 39) · condition du chef-39 (…auih) — la règle du 38 « VERALTET SE
//  JUGE PAR PERSONNE, sur la COPIE ENVOYÉE » (hotfix plan senden du 07.11.2026)
//  tient AUSSI sous l'interrupteur mae:client EIN. Ce fichier allume la clé et
//  rejoue, tels quels, les bancs du 38 qui portent cette règle.
// ============================================================
import { vi } from "vitest";
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => true }));
await import("../hotfix-plansenden/kopie-pro-person.test.js");
await import("../plan-mineurs/homme-retire-garde-sa-copie.test.js");
