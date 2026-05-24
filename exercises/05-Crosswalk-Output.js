// =============================================================================
// DAY 5: PSID + REJECT CODE + CROSSWALK OUTPUT
// =============================================================================
// This is the core 277CA mapping pattern. You take PSID and reject code
// from input, crosswalk the reject code to an STC value, and output
// all three together. This directly maps to the 277CA 2000C/STC loop.
// =============================================================================

var ec_ResultHelper = {
    _results: {},
    ReportResultByIndex: function(idx, val) {
        this._results[idx] = val;
        console.log("  → Output[" + idx + "] = '" + val + "'");
    },
    ClearResults: function() { this._results = {}; }
};

console.log("=== DAY 5: PSID + REJECT CODE + CROSSWALK OUTPUT ===\n");

// ─────────────────────────────────────────────────────────────────────────────
// SETUP: Crosswalk table (simulates Edifecs Crosswalk())
// ─────────────────────────────────────────────────────────────────────────────
var crosswalkTable = {
    "A1":   "U4:487:Accepted",
    "37":   "U4:487:Accepted With Edits",
    "45":   "R3:487:Rejected For Duplicate",
    "R001": "U4:487:Accepted",
    "R002": "R3:487:Rejected For Invalid Patient",
    "R003": "R3:487:Rejected For Invalid Provider",
    "R004": "U4:487:Accepted With Validation"
};

function Crosswalk(code) {
    return crosswalkTable[code] || "U4:487:Unknown";
}

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISE 1: Single row crosswalk output
// ─────────────────────────────────────────────────────────────────────────────
console.log("--- Exercise 1: Single Row ---");

var psid = "1234567890";
var rejectCode = "A1";
var stcResult = Crosswalk(rejectCode);

ec_ResultHelper.ReportResultByIndex(0, psid);
ec_ResultHelper.ReportResultByIndex(1, rejectCode);
ec_ResultHelper.ReportResultByIndex(2, stcResult);

console.log("\nExpected 277CA STC segment:", stcResult);

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISE 2: Recordset with crosswalk (the full 277CA pattern)
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Exercise 2: Recordset + Crosswalk (277CA Pattern) ---");

function createRecordset(data) {
    return {
        _data: data || [],
        _cursor: -1,
        last: function() { this._cursor = this._data.length - 1; },
        previous: function() { if (this._cursor >= 0) this._cursor--; },
        getRow: function() {
            if (this._cursor < 0 || this._cursor >= this._data.length) return 0;
            return this._cursor + 1;
        },
        getFields: function() { return this._data[this._cursor] || []; },
        get count() { return this._data.length; }
    };
}

var rs = createRecordset([
    ["PSID001", "A1"],
    ["PSID002", "45"],
    ["PSID003", "37"],
    ["PSID004", "R002"],
    ["PSID005", ""]
]);

function safeField(fields, index) {
    if (!fields || index >= fields.length) return "";
    var val = fields[index];
    return (val == null) ? "" : String(val).trim();
}

rs.last();
while (rs.getRow() > 0) {
    var fields = rs.getFields();
    var psid = safeField(fields, 0);
    var rejectCode = safeField(fields, 1);

    if (psid != "" && rejectCode != "") {
        var stcResult = Crosswalk(rejectCode);
        console.log("Row", rs.getRow(), "→", psid, "|", rejectCode, "|", stcResult);

        ec_ResultHelper.ReportResultByIndex(0, psid);
        ec_ResultHelper.ReportResultByIndex(1, rejectCode);
        ec_ResultHelper.ReportResultByIndex(2, stcResult);
    }
    rs.previous();
}

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISE 3: Crosswalk with normalized input
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Exercise 3: Normalize Before Crosswalk ---");

function normalizeRejectCode(code) {
    if (code == null || code == "") return "";
    return code.trim().toUpperCase();
}

var messyCodes = [" a1 ", "45", null, "r002", "A1", " 37 "];
var seen = {};

for (var i = 0; i < messyCodes.length; i++) {
    var normalized = normalizeRejectCode(messyCodes[i]);
    if (normalized == "") continue;
    if (seen[normalized]) continue; // Dedup

    seen[normalized] = true;
    var stcResult = Crosswalk(normalized);
    console.log("Code:", "'" + normalized + "'", "→", stcResult);

    ec_ResultHelper.ReportResultByIndex(i * 2, normalized);
    ec_ResultHelper.ReportResultByIndex(i * 2 + 1, stcResult);
}

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISE 4: Crosswalk with default fallback
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Exercise 4: Crosswalk with Default ---");

function CrosswalkWithDefault(code, defaultValue) {
    var result = Crosswalk(code);
    if (result == "U4:487:Unknown" && defaultValue !== undefined) {
        return defaultValue;
    }
    return result;
}

var codesToTest = ["A1", "ZZZ", "45", "UNKNOWN"];
for (var i = 0; i < codesToTest.length; i++) {
    var result = CrosswalkWithDefault(codesToTest[i], "U4:487:Default");
    console.log(codesToTest[i], "→", result);
}

// ─────────────────────────────────────────────────────────────────────────────
// YOUR TURN: Practice Exercises
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n=== YOUR TURN ===");

// TODO 1: Add more codes to the crosswalk table. Add codes for your
//         organization's common reject reasons. Test with Crosswalk().

// TODO 2: Create a recordset with fields [PSID, RejectCode, ClaimType].
//         Use a different crosswalk table based on ClaimType (e.g.,
//         "Professional" vs "Institutional"). Process each row accordingly.

// TODO 3: Build an array of stcResults from a recordset. Then output
//         only unique STC values (no duplicate STC segments in 277CA).