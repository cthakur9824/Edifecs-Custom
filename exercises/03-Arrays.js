// =============================================================================
// DAY 3: ARRAYS
// =============================================================================
// Arrays are used to collect data before batch output. They're essential
// for processing multiple rows/records and feeding them into loops.
//
// Edifecs API used:
//   ec_ResultHelper.ReportResultByIndex(index, value)
//   ec_ResultHelper.ReportResult(name, value)
// =============================================================================

var ec_ResultHelper = {
    _results: {},
    ReportResultByIndex: function(index, value) {
        this._results[index] = value;
        console.log("[OUTPUT] Index", index, "→", "'" + value + "'");
    },
    ReportResult: function(name, value) {
        this._results[name] = value;
        console.log("[OUTPUT]", name, "→", "'" + value + "'");
    },
    ClearResults: function() { this._results = {}; }
};

console.log("=== DAY 3: ARRAYS ===\n");

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISE 1: Simple array iteration with output
// ─────────────────────────────────────────────────────────────────────────────
console.log("--- Exercise 1: Iterate and Output ---");

var rejectCodes = ["A1", "37", "45"];
for (var i = 0; i < rejectCodes.length; i++) {
    ec_ResultHelper.ReportResultByIndex(i, rejectCodes[i]);
}

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISE 2: Build array from variables, then output
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Exercise 2: Variables → Array → Output ---");

// Simulate reading variables (like from ec_VariableHelper)
function buildRejectArray() {
    var arr = [];
    var rawVars = ["A1", null, "45", "37", ""];

    for (var i = 0; i < rawVars.length; i++) {
        var val = rawVars[i];
        if (val != null && val != "") {
            arr.push(val.trim());
        }
    }
    return arr;
}

var validRejects = buildRejectArray();
console.log("Valid reject codes:", validRejects);

for (var i = 0; i < validRejects.length; i++) {
    ec_ResultHelper.ReportResultByIndex(i, validRejects[i]);
}

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISE 3: Transform array with crosswalk (simulated)
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Exercise 3: Array Transformation ---");

var crosswalkTable = {
    "A1": "Accepted",
    "37": "Accepted With Edits",
    "45": "Rejected"
};

function crosswalkSim(code) {
    return crosswalkTable[code] || "Unknown";
}

var inputCodes = ["A1", "37", "ZZZ", "45"];
for (var i = 0; i < inputCodes.length; i++) {
    var result = crosswalkSim(inputCodes[i]);
    ec_ResultHelper.ReportResultByIndex(i, result);
}

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISE 4: Array of objects (multiple fields per row)
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Exercise 4: Array of Records ---");

var records = [
    { psid: "PSID001", reject: "A1", msg: "COE missing" },
    { psid: "PSID002", reject: "37", msg: "COE invalid" },
    { psid: "PSID003", reject: "45", msg: "COE duplicate" }
];

for (var i = 0; i < records.length; i++) {
    var r = records[i];
    console.log("Row " + (i + 1) + ":",
                "PSID=" + r.psid,
                "| Reject=" + r.reject,
                "| Msg=" + r.msg);
    // In real Edifecs:
    // ec_ResultHelper.ReportResultByIndex(0, r.psid);
    // ec_ResultHelper.ReportResultByIndex(1, r.reject);
    // ec_ResultHelper.ReportResultByIndex(2, crosswalk(r.reject));
}

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISE 5: Filter + map pattern (real-world Edifecs)
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Exercise 5: Filter and Map ---");

var rawData = [
    { psid: "PSID001", reject: "A1",    active: true  },
    { psid: "PSID002", reject: "",      active: true  },
    { psid: "PSID003", reject: "45",    active: false },
    { psid: "PSID004", reject: "37",    active: true  }
];

// Filter: only active rows with a reject code
var activeRejects = [];
for (var i = 0; i < rawData.length; i++) {
    var row = rawData[i];
    if (row.active && row.reject != null && row.reject != "") {
        activeRejects.push(row);
    }
}

console.log("Active rejects to process:", activeRejects.length, "rows");

// Map: transform to output format
for (var i = 0; i < activeRejects.length; i++) {
    var r = activeRejects[i];
    var stcResult = crosswalkSim(r.reject);
    ec_ResultHelper.ReportResultByIndex(i * 3, r.psid);
    ec_ResultHelper.ReportResultByIndex(i * 3 + 1, r.reject);
    ec_ResultHelper.ReportResultByIndex(i * 3 + 2, stcResult);
}

// ─────────────────────────────────────────────────────────────────────────────
// YOUR TURN: Practice Exercises
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n=== YOUR TURN ===");

// TODO 1: Given these variable pairs (PSID_1..PSID_3 + RejectCD_1..RejectCD_3),
//         build an array of objects. Then output only pairs where reject
//         code is "A1" or "45" (not "37").
//         var pairs = [
//           { psid: "PSID001", reject: "A1" },
//           { psid: "PSID002", reject: "37" },
//           { psid: "PSID003", reject: "45" }
//         ];

// TODO 2: Create an array of stcCodes by crosswalking each reject code.
//         Output them using ReportResultByIndex.

// TODO 3: Take the rejectCodes array, sort it, deduplicate it, then output
//         each unique code with its crosswalk result.