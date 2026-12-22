import { B, zeig, leise } from "./lib.mjs";
for (const d of ["fuhrpark", "berichte", "verwaltung", "kraftstoff", "antraege", "material", "zwilling"]) {
  const o = B[d].m.objekte.find((x) => x.zustand === "blockiert") || B[d].m.objekte.find((x) => x.zustand === "offen"); console.log("== " + d, Object.keys(o).join(",")); zeig(o, 1500);
}
