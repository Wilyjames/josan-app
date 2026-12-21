import { describe, expect, it } from "vitest";
import {
  CLEAN_EMPLOYEE_BACKUP,
  CLEAN_MATERIAL_BACKUP,
  CLEAN_VEHICLE_BACKUP,
  buildFactoryState,
  isTestLabel,
  sanitizeOrphanVehicleAssignments,
  sanitizeVehicles,
} from "../../scripts/production-factory-reset.mjs";

const row = (value, version = 1) => ({ value: JSON.stringify(value), version });

describe("production factory reset", () => {
  it("recognizes test labels without matching real P and T names", () => {
    for (const value of ["P-KETTE-1", "P-R01-VOLLZEIT", "T14-MA-B", "FINALTEST Auto", "Neuer Mitarbeiter", "P"])
      expect(isTestLabel(value), value).toBe(true);
    for (const value of ["Patherson Yonkeu", "Piotr Kowal", "Linus Tannreich", "Thomas William Bassett"])
      expect(isTestLabel(value), value).toBe(false);
  });

  it("keeps only the clean master lists and real access profiles", () => {
    const employee = { id: "real-1", name: "Real Employee", sprache: "de" };
    const rows = {
      "app:stammdaten": row({
        mitarbeiter: [employee, { id: "test-1", name: "P-KETTE-MA" }],
        kunden: ["Customer"], rollen: ["administrator"], austritte: [{ id: "old" }],
      }),
      [CLEAN_EMPLOYEE_BACKUP]: row({ mitarbeiter: [employee] }),
      "state:fuhrpark": row({
        fahrzeuge: [
          { id: "car-1", kennzeichen: "DA-AB 1", mitarbeiterId: "test-1", status: "unterwegs" },
          { id: "car-2", kennzeichen: "FINALTEST 1" },
        ],
        einstellungen: { auto: 8 }, dokumente: [{ id: "doc" }],
      }),
      [CLEAN_VEHICLE_BACKUP]: row({ fahrzeuge: [{ id: "car-1" }, { id: "car-2" }] }),
      "state:material": row({
        inventar: [{ id: "mat-1", name: "Hammer" }, { id: "mat-2", name: "P-TEST-MAT" }],
        bewegungen: [{ id: "move" }], qrEinzelKategorien: ["geraet"],
      }),
      [CLEAN_MATERIAL_BACKUP]: row({ inventar: [{ id: "mat-1" }, { id: "mat-2" }] }),
      "state:dispoprofiles": row({
        "real@example.com": { drole: "master" },
        "p-rolle-master@josan-test.invalid": { drole: "master" },
      }),
      "file:doc": row("binary"),
      "backup:old": row({ secret: true }),
      "demo:state:test": row({}),
    };

    const plan = buildFactoryState(rows);
    expect(plan.values["app:stammdaten"].mitarbeiter).toEqual([employee]);
    expect(plan.values["app:stammdaten"].kunden).toEqual([]);
    expect(plan.values["app:stammdaten"].austritte).toEqual([]);
    expect(plan.values["state:fuhrpark"].fahrzeuge).toHaveLength(1);
    expect(plan.values["state:fuhrpark"].fahrzeuge[0]).toMatchObject({
      id: "car-1", kennzeichen: "DA-AB 1", status: "unterwegs",
    });
    expect(plan.values["state:fuhrpark"].fahrzeuge[0]).not.toHaveProperty("mitarbeiterId");
    expect(plan.values["state:fuhrpark"].dokumente).toEqual([]);
    expect(plan.values["state:material"].inventar).toHaveLength(1);
    expect(plan.values["state:material"].bewegungen).toEqual([]);
    expect(Object.keys(plan.values["state:dispoprofiles"])).toEqual(["real@example.com"]);
    expect(plan.counts).toMatchObject({ documents: 1, backups: 4, demoKeys: 1 });
  });

  it("removes direct employee assignments without mutating the source list", () => {
    const vehicles = [{ id: "car-1", mitarbeiterId: "P-KETTE-1", status: "unterwegs" }];
    expect(sanitizeVehicles(vehicles)).toEqual([{ id: "car-1", status: "unterwegs" }]);
    expect(vehicles[0]).toHaveProperty("mitarbeiterId", "P-KETTE-1");
  });

  it("removes only orphan vehicle assignments", () => {
    const vehicles = [
      { id: "car-1", mitarbeiterId: "real-1", status: "unterwegs" },
      { id: "car-2", mitarbeiterId: "P-KETTE-1", status: "unterwegs" },
    ];
    expect(sanitizeOrphanVehicleAssignments(vehicles, new Set(["real-1"]))).toEqual([
      vehicles[0],
      { id: "car-2", status: "unterwegs" },
    ]);
  });
});
