// R3.3 · zwei kleine Funde des zweiten Audits.
//  ① RechnungAbgleich : die Von/Bis-Vorbelegung hing am Wochen-OBJEKT. Jede
//    Neulesung des Plans liefert ein neues Objekt — der vom Manager gewählte
//    Zeitraum sprang auf die ganze Woche zurück. Sie hängt jetzt an week.tag.
//  ② Datencenter Nachweis-Paket : « vollständig » trug die Klasse « gruen »,
//    die es nicht gibt (nur .wchip.green) — der Chip blieb farblos.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

it("① die Vorbelegung des Zeitraums folgt der Woche, nicht dem Objekt", () => {
  const src = lies("../components/RechnungAbgleich.jsx");
  expect(src).toMatch(/\}, \[zrNr, week \? week\.tag : ""\]\);/);
  expect(src).not.toMatch(/\}, \[zrNr, week\]\);/);
});

it("② der Paket-Chip nutzt eine Klasse, die das Stylesheet kennt", () => {
  const src = lies("../../datencenter/components/DatencenterNachweisPaket.jsx");
  expect(src).toMatch(/wchip \$\{m\.vollstaendig \? "green" : "amber"\}/);
  expect(src).not.toMatch(/"gruen"/);
  expect(lies("../../../styles.js")).toMatch(/\.wchip\.green\{/);
});
