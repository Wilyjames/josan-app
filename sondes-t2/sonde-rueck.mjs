const { r7RueckPlan } = await import(process.argv[2] + "/scripts/reparatur/r7-ist-maid.mjs");
const faelle = [{ key: "W_0_0_0", maId: "id-a" }];
// Après R7, l'app (écrivain de coord/ist-maid) réécrit la case : nouvelle heure, MÊME maId (celui de la cellule).
const ist = { W_0_0_0: { von: "07:00", bis: "16:45", ts: "2026-11-20T10:00:00Z", maId: "id-a" } };
console.log(JSON.stringify(r7RueckPlan(ist, faelle)));
