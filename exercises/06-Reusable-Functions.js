// =============================================================================
// DAY 6: REUSABLE FUNCTIONS
// =============================================================================
// In Edifecs MapBuilder, you can define helper functions that get reused
// across multiple maps or within complex guidelines. These keep your
// map scripts clean, testable, and maintainable.
// =============================================================================

var ec_VariableHelper = {
    _store: {},
    GetVariable: function(n) { return this._store[n] !== undefined ? this._store[n] : null; },
    SetVariable: function(n, v) { this._store[n] = v; return this; }
};
var ec_ResultHelper = {
    _results: {},
    ReportResultByIndex: function(i, v) { this._results[i] = v; console.log("  → Out[" + i + "]='" + v + "'"); },
    ClearResults: function() { this._results = {}; }
};

console.log("=== DAY 6: REUSABLE FUNCTIONS ===\n");

// ─────────────────────────────────────────────────────────────────────────────
// PATTERN 1: Safe Value Helper
// ─────────────────────────────────────────────────────────────────────────────
console.log("--- Pattern 1: safeValue() ---");

function safeValue(value) {
    if (value == null || value == "") return "";
    return value.trim();
}

console.log("safeValue(null):", "'" + safeValue(null) + "'");
console.log("safeValue(''):", "'" + safeValue("") + "'");
console.log("safeValue('  hello  '):", "'" + safeValue("  hello  ") + "'");

// ─────────────────────────────────────────────────────────────────────────────
// PATTERN 2: Safe Number Helper
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Pattern 2: safeNumber() ---");

function safeNumber(value, defaultVal) {
    if (value == null || String(value).trim() == "") return defaultVal || 0;
    var num = parseFloat(String(value).trim());
    return isNaN(num) ? (defaultVal || 0) : num;
}

console.log("safeNumber('123.45'):", safeNumber("123.45"));
console.log("safeNumber(''):", safeNumber("", 0));
console.log("safeNumber('ABC'):", safeNumber("ABC", -1));
console.log("safeNumber(null, 100):", safeNumber(null, 100));

// ─────────────────────────────────────────────────────────────────────────────
// PATTERN 3: Read + Safe combo
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Pattern 3: getAndTrim() ---");

function getAndTrim(name) {
    var value = ec_VariableHelper.GetVariable(name);
    return safeValue(value);
}

ec_VariableHelper.SetVariable("ProvID", "  123ABC  ");
ec_VariableHelper.SetVariable("NPI", null);
ec_VariableHelper.SetVariable("TIN", "");

console.log("ProvID:", "'" + getAndTrim("ProvID") + "'");
console.log("NPI:", "'" + getAndTrim("NPI") + "'");
console.log("TIN:", "'" + getAndTrim("TIN") + "'");

// ─────────────────────────────────────────────────────────────────────────────
// PATTERN 4: Recordset helper with safe field access
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Pattern 4: processRecordset() ---");

function safeField(fields, index) {
    if (!fields || index >= fields.length) return "";
    return safeValue(fields[index]);
}

function processRecordset(rs) {
    var results = [];
    rs.last();
    while (rs.getRow() > 0) {
        var fields = rs.getFields();
        var psid = safeField(fields, 0);
        var reject = safeField(fields, 1);
        if (psid != "" && reject != "") {
            results.push({ psid: psid, reject: reject });
        }
        rs.previous();
    }
    return results;
}

function createRecordset(data) {
    return {
        _data: data || [], _cursor: -1,
        last: function() { this._cursor = this._data.length - 1; },
        previous: function() { if (this._cursor >= 0) this._cursor--; },
        getRow: function() { return (this._cursor < 0 || this._cursor >= this._data.length) ? 0 : this._cursor + 1; },
        getFields: function() { return this._data[this._cursor] || []; }
    };
}

var rs = createRecordset([
    ["PSID001", "A1"],
    ["PSID002", null],
    ["PSID003", "45"]
]);
var processed = processRecordset(rs);
console.log("Processed rows:", JSON.stringify(processed));

// ─────────────────────────────────────────────────────────────────────────────
// PATTERN 5: Crosswalk Wrapper
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Pattern 5: crosswalkRejectCode() ---");

var crosswalkTable = {
    "A1": "U4:487:Accepted",
    "37": "U4:487:Accepted With Edits",
    "45": "R3:487:Rejected For Duplicate"
};

function Crosswalk(code) {
    return crosswalkTable[code] || "U4:487:Unknown";
}

function crosswalkRejectCode(rejectCode) {
    var clean = safeValue(rejectCode).toUpperCase();
    if (clean == "") return "";
    return Crosswalk(clean);
}

console.log("crosswalkRejectCode(' a1 '):", crosswalkRejectCode(" a1 "));
console.log("crosswalkRejectCode(''):", "'" + crosswalkRejectCode("") + "'");
console.log("crosswalkRejectCode('ZZZ'):", crosswalkRejectCode("ZZZ"));

// ─────────────────────────────────────────────────────────────────────────────
// PATTERN 6: Full Pipeline Function
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Pattern 6: Full Pipeline ---");

function process277caRow(psid, rejectCode) {
    psid = safeValue(psid);
    rejectCode = safeValue(rejectCode);
    if (psid == "" || rejectCode == "") return null;

    var stc = crosswalkRejectCode(rejectCode);
    return { psid: psid, rejectCode: rejectCode, stc: stc };
}

function map277ca(rs) {
    var results = [];
    rs.last();
    while (rs.getRow() > 0) {
        var fields = rs.getFields();
        var row = process277caRow(
            safeField(fields, 0),
            safeField(fields, 1)
        );
        if (row) results.push(row);
        rs.previous();
    }
    // Return in original order (we read backward)
    return results.reverse();
}

rs = createRecordset([
    ["PSID001", "A1"],
    ["PSID002", "45"],
    ["PSID003", "37"]
]);

var finalOutput = map277ca(rs);
for (var i = 0; i < finalOutput.length; i++) {
    var r = finalOutput[i];
    console.log("Row", (i + 1), "→", r.psid, "|", r.rejectCode, "|", r.stc);
    ec_ResultHelper.ReportResultByIndex(i * 3, r.psid);
    ec_ResultHelper.ReportResultByIndex(i * 3 + 1, r.rejectCode);
    ec_ResultHelper.ReportResultByIndex(i * 3 + 2, r.stc);
}

// ─────────────────────────────────────────────────────────────────────────────
// YOUR TURN: Practice Exercises
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n=== YOUR TURN ===");

// TODO 1: Write function truncateTo(value, maxLength) that safely truncates
//         a string to maxLength. Use it on TRN02 values (max 50 chars).

// TODO 2: Write function extractSubstring(value, keyword) that finds
//         everything after "keyword:" in value. E.g.:
//         extractSubstring("COE: A1 rejected", "COE") → "A1 rejected"

// TODO 3: Write function formatClaimID(claimID) that strips hyphens from
//         a claim ID and uppercases it. E.g. "abc-123-def" → "ABC123DEF"

// TODO 4: Create a reusable utility object 'EdifecsUtils' containing:
//         - safeValue()
//         - safeNumber()
//         - safeField()
//         - crosswalkAndReport()
//         Use it in your Day 7 project.