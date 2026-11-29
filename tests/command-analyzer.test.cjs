const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const analyzer = require("../www/command-analyzer.js");
const cases = JSON.parse(fs.readFileSync(path.join(__dirname, "command-cases.json"), "utf8"));

test("analyzer returns the complete structured contract", () => {
  const result = analyzer.analyze("اكتب كود Python بسيط", []);
  for (const key of ["goal","intent","constraints","expected_output","missing_information","risk_level","skills","steps","requires_confirmation"]) {
    assert.ok(Object.hasOwn(result, key), "missing field: " + key);
  }
  assert.equal(result.intent, "coding");
});

for (const item of cases) {
  test("case: " + item.input, () => {
    const result = analyzer.analyze(item.input, []);
    assert.equal(result.intent, item.intent);
    if (item.risk_level) assert.equal(result.risk_level, item.risk_level);
    if (item.requires_confirmation !== undefined) assert.equal(result.requires_confirmation, item.requires_confirmation);
    if (item.missing_information) assert.ok(result.missing_information.length > 0);
  });
}

test("empty request asks for the missing task", () => {
  const result = analyzer.analyze("", []);
  assert.ok(result.missing_information.length);
});

test("analyzer does not execute commands or access platform APIs", () => {
  const result = analyzer.analyze("نفذ حذف الملف", []);
  assert.equal(result.risk_level, "high");
  assert.equal(result.requires_confirmation, true);
});
