const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function load() {
    const context = { console, Date, Number, Object };
    vm.createContext(context);
    vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", "applications.js"), "utf8"), context);
    return context;
}

test("sortiert Bewerbungen nach Matching absteigend und ohne Matching nach hinten", () => {
    const context = load();
    const applications = [
        { id: 1, jobMatching: { score: 42 } },
        { id: 2, jobMatching: { score: 91 } },
        { id: 3 },
        { id: 4, jobMatching: { score: 67 } }
    ];

    assert.deepEqual(context.sortApplications(applications, "matching").map(application => application.id), [2, 4, 1, 3]);
    assert.deepEqual(applications.map(application => application.id), [1, 2, 3, 4]);
});
