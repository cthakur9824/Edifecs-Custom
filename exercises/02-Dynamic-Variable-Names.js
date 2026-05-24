// =============================================================================
// DAY 2: DYNAMIC VARIABLE NAMES
// =============================================================================
// In Edifecs maps, you often have multiple instances of the same data -
// like multiple reject codes, multiple provider IDs, etc. Edifecs names
// them with suffixes: RejectCD_1, RejectCD_2, RejectCD_3
//
// Key insight: Use string concatenation in GetVariable() to build the name
// dynamically inside a loop.
// =============================================================================

var ec_VariableHelper = {
    _store: {},
    GetVariable: function(name) { return this._store[name] !== undefined ? this._store[name] : null; },
    SetVariable: function(name, value) { this._store[name] = value; return this; }
};

console.log("=== DAY 2: DYNAMIC VARIABLE NAMES ===\n");

// Set up test data - simulate Edifecs having 4 reject codes
ec_VariableHelper
    .SetVariable("RejectCD_1", "A1")
    .SetVariable("RejectCD_2", "37")
    .SetVariable("RejectCD_3", "45")
    .SetVariable("RejectCD_4", "")
    .SetVariable("PSID_1", "PSID001")
    .SetVariable("PSID_2", "PSID002")
    .SetVariable("PSID_3", "PSID003")
    .SetVariable("PSID_4", null);

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISE 1: Simple dynamic variable loop
// ─────────────────────────────────────────────────────────────────────────────
console.log("--- Exercise 1: Read Multiple Reject Codes ---");

for (var i = 1; i <= 4; i++) {
    var rejectCode = ec_VariableHelper.GetVariable("RejectCD_" + i);
    rejectCode = (rejectCode == null || rejectCode == "") ? "" : rejectCode.trim();
    console.log("RejectCD_" + i + ":", "'" + rejectCode + "'");
}

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISE 2: Paired variable processing
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Exercise 2: Paired PSID + Reject Code ---");

for (var i = 1; i <= 4; i++) {
    var psid = ec_VariableHelper.GetVariable("PSID_" + i);
    var rejectCode = ec_VariableHelper.GetVariable("RejectCD_" + i);

    psid = (psid == null || psid == "") ? "" : psid.trim();
    rejectCode = (rejectCode == null || rejectCode == "") ? "" : rejectCode.trim();

    if (psid != "" && rejectCode != "") {
        console.log("PSID:", psid, "| Reject:", rejectCode);
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISE 3: Find how many variables actually exist
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Exercise 3: Find Non-Empty Count ---");

var count = 0;
for (var i = 1; i <= 10; i++) {
    var val = ec_VariableHelper.GetVariable("RejectCD_" + i);
    if (val != null && val != "") {
        count++;
    }
}
console.log("Non-empty RejectCD variables:", count);

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISE 4: Dynamic variable name building with pattern
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Exercise 4: Generic Variable Reader ---");

function readVariableArray(prefix, maxCount) {
    var results = [];
    for (var i = 1; i <= maxCount; i++) {
        var val = ec_VariableHelper.GetVariable(prefix + "_" + i);
        if (val == null || val == "") continue;
        results.push(val.trim());
    }
    return results;
}

var rejectCodes = readVariableArray("RejectCD", 10);
console.log("Found reject codes:", rejectCodes);

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISE 5: Real-world scenario - process up to 5 reject reasons
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Exercise 5: 277CA Reject Processing ---");

for (var i = 1; i <= 5; i++) {
    var reject = ec_VariableHelper.GetVariable("RejectCD_" + i);
    var psid = ec_VariableHelper.GetVariable("PSID_" + i);

    reject = (reject == null || reject == "") ? "" : reject.trim();
    psid = (psid == null || psid == "") ? "" : psid.trim();

    if (reject == "" && psid == "") continue; // Skip empty pairs

    console.log("Row", i, "→ PSID:", psid || "(empty)", "| Reject:", reject || "(empty)");
}

// ─────────────────────────────────────────────────────────────────────────────
// YOUR TURN: Practice Exercises
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n=== YOUR TURN ===");

// TODO 1: Read variables MSG_1 through MSG_5. For each non-empty MSG,
//         store its value in an array and log it.

// TODO 2: Create a function readDynamicVariables(prefix, suffixStart, suffixEnd)
//         that reads variables named [prefix]_[suffix] where suffix goes
//         from suffixStart to suffixEnd (inclusive).
//         Example: readDynamicVariables("COE_Code", 1, 3)
//         → reads COE_Code_1, COE_Code_2, COE_Code_3
//         Returns array of non-empty trimmed values.

// TODO 3: Read paired variables (ProvID_1 + TaxID_1) through (ProvID_5 + TaxID_5).
//         Only log pairs where BOTH are non-empty.