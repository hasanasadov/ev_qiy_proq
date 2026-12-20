import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { profiles, predict, changeProfile } from "./predict.js";
import data from "./data.js";
const [header, ...rows] = readFileSync("outputs/test_predictions.csv", "utf8")
  .trim()
  .split(/\r?\n/)
  .map((line) => line.split(","));
for (const p of profiles) {
  const actual = predict(changeProfile(p, {}));
  const row = rows.find((r) => +r[0] === p.id);
  for (const [m, v] of Object.entries(actual)) {
    assert.ok(Math.abs(v - row[header.indexOf(m)]) < 0.01, [m, v, row]);
  }
  for (const area of [35, 120, 400])
    for (const OverallQual of [1, 7, 10])
      for (const Neighborhood of Object.keys(data.districts).slice(1)) {
        const values = Object.values(
          predict(changeProfile(p, { area, OverallQual, Neighborhood })),
        );
        assert.ok(values.every((v) => Number.isFinite(v) && v > 0));
      }
  console.log(p.id, actual);
}
assert.equal(
  data.districts.all.hist.reduce((a, b) => a + b),
  1460,
);
assert.equal(data.residuals.length, 292);
assert.equal(rows.length, 1459);
console.log("All checks passed");
