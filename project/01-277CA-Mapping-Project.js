// =============================================================================
// FINAL PROJECT: 277CA CLAIM STATUS MAPPING
// =============================================================================
// This project brings together everything: variables, recordsets,
// dynamic variable names, crosswalks, string manipulation, and output
// via ReportResultByIndex.
//
// SCENARIO:
//   You're mapping a 277CA (Claim Status Response). Input comes from
//   a recordset with fields: [PSID, RejectCode, COE_Message].
//   You need to:
//     1. Read all rows from the recordset
//     2. Normalize reject codes (trim, uppercase, strip special chars)
//     3. Crosswalk reject codes to STC values
//     4. Extract COE codes from MSG text
//     5. Output PSID, Reject, STC result, COE code
//     6. Handle null/empty data gracefully
//     7. TRN02 values must be truncated to 50 chars
// =============================================================================

console.log("=== FINAL PROJECT: 277CA MAPPING ===\n");

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 1: UTILITY FUNCTIONS (reusable helpers)
// ─────────────────────────────────────────────────────────────────────────────

function safeValue(value) {
    if (value == null || value == "") return "";
    return value.trim();
}

function safeNumber(value, defaultVal) {
    if (value == null || String(value).trim() == "") return defaultVal || 0;
    var num = parseFloat(String(value).trim());
    return isNaN(num) ? (defaultVal || 0) : num;
}

function safeField(fields, index) {
    if (!fields || index >= fields.length) return "";
    return safeValue(fields[index]);
}

function startsWith(str, prefix) {
    if (str == null || prefix == null) return false;
    str = str.trim();
    return str.indexOf(prefix) === 0;
}

function extractAfterKeyword(msg, keyword) {
    if (msg == null || keyword == null) return "";
    msg = msg.trim();
    var idx = msg.indexOf(keyword);
    if (idx == -1) return "";
    return msg.substring(idx + keyword.length).trim();
}

function normalizeRejectCode(code) {
    return safeValue(code).toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function limitLength(value, maxLength) {
    value = safeValue(value);
    if (value.length <= maxLength) return value;
    return value.substring(0, maxLength);
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 2: CROSSWALK TABLE
// ─────────────────────────────────────────────────────────────────────────────

var crosswalkTable = {
    "A1":    "U4:487:Accepted",
    "A2":    "U4:487:Accepted With Validation",
    "37":    "U4:487:Accepted With Edits",
    "45":    "R3:487:Rejected For Duplicate",
    "R001":  "U4:487:Accepted",
    "R002":  "R3:487:Rejected For Invalid Patient",
    "R003":  "R3:487:Rejected For Invalid Provider",
    "R004":  "U4:487:Accepted With Validation",
    "R005":  "R3:487:Rejected For Invalid Diagnosis",
    "R006":  "R3:487:Rejected For Service Not Covered",
    "R007":  "R3:487:Rejected For Timely Filing",
    "PD":    "U4:487:Pended For Documentation",
    "200":   "U4:487:Accepted",
    "201":   "U4:487:Accepted With Edits",
    "202":   "R3:487:Rejected"
};

function Crosswalk(code) {
    return crosswalkTable[code] || "U4:487:Unknown";
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 3: RECORDSET SETUP (simulates Edifecs input)
// ─────────────────────────────────────────────────────────────────────────────

function createRecordset(data) {
    return {
        _data: data || [], _cursor: -1,
        last: function() { this._cursor = this._data.length - 1; },
        first: function() { this._cursor = 0; },
        next: function() { if (this._cursor < this._data.length) this._cursor++; },
        previous: function() { if (this._cursor >= 0) this._cursor--; },
        getRow: function() { return (this._cursor < 0 || this._cursor >= this._data.length) ? 0 : this._cursor + 1; },
        getFields: function() { return this._data[this._cursor] || []; },
        get eof() { return this._cursor >= this._data.length; },
        get count() { return this._data.length; }
    };
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 4: INPUT DATA
// ─────────────────────────────────────────────────────────────────────────────

var inputData = [
    ["PSID20260101001", "A1",   "COE: A1 - Claim accepted"],
    ["PSID20260101002", "45",   "COE: 45 - Duplicate of PSID20260101001"],
    ["PSID20260101003", "R002", "COE: R002 - Invalid patient ID"],
    ["PSID20260101004", "37",   "COE: 37 - Diagnosis code invalid"],
    ["PSID20260101005", "PD",   "COE: PD - Pended for records"],
    ["PSID20260101006", null,   "COE: R006 - Missing info"],
    [null,              "A1",   "COE: A1 - No PSID"],
    ["PSID20260101008", "R007", ""],
    ["PSID20260101009", "ZZZ",  "COE: ZZZ - Unknown code"],
    ["PSID20260101010", "200",  "COE: 200 - Auto accepted"]
];

var rs = createRecordset(inputData);

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 5: MAIN PROCESSING
// ─────────────────────────────────────────────────────────────────────────────

console.log("--- Processing 277CA Rows (Backward Loop) ---\n");

var processedRows = [];
var skippedRows = 0;

rs.last();
while (rs.getRow() > 0) {
    var fields = rs.getFields();
    var rowNum = rs.getRow();

    // 5a: Read fields safely
    var psid = safeField(fields, 0);
    var rejectCode = safeField(fields, 1);
    var coeMsg = safeField(fields, 2);

    // 5b: Skip rows with missing critical data
    if (psid == "") {
        skippedRows++;
        console.log("[SKIP] Row", rowNum, ": missing PSID");
        rs.previous();
        continue;
    }
    if (rejectCode == "") {
        skippedRows++;
        console.log("[SKIP] Row", rowNum, ": PSID=" + psid + ", missing RejectCode");
        rs.previous();
        continue;
    }

    // 5c: Normalize the reject code
    var normalizedCode = normalizeRejectCode(rejectCode);
    if (normalizedCode == "") {
        skippedRows++;
        console.log("[SKIP] Row", rowNum, ": PSID=" + psid + ", reject code empty after normalization");
        rs.previous();
        continue;
    }

    // 5d: Crosswalk to STC value
    var stcResult = Crosswalk(normalizedCode);

    // 5e: Extract COE code from MSG
    var coeCode = "";
    if (coeMsg != "") {
        coeCode = extractAfterKeyword(coeMsg, "COE:");
        // If COE code has more content, extract just the code part
        if (coeCode.indexOf(" - ") != -1) {
            coeCode = coeCode.split(" - ")[0].trim();
        }
        // If COE code has more content after a space, take first word
        if (coeCode.indexOf(" ") != -1) {
            coeCode = coeCode.split(" ")[0].trim();
        }
    }

    // 5f: Truncate PSID if needed (simulating TRN02 length limit)
    var truncatedPsid = limitLength(psid, 50);

    // 5g: Store processed row
    processedRows.push({
        psid: truncatedPsid,
        rejectCode: normalizedCode,
        coeCode: coeCode,
        stcResult: stcResult
    });

    console.log("Row", rowNum + ":");
    console.log("  PSID:", truncatedPsid);
    console.log("  Reject:", rejectCode, "→ normalized:", normalizedCode);
    console.log("  COE:", coeCode);
    console.log("  STC:", stcResult);

    rs.previous();
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 6: OUTPUT RESULTS (simulating ReportResultByIndex)
// ─────────────────────────────────────────────────────────────────────────────

console.log("\n--- Output Results ---");
console.log("Processed:", processedRows.length, "| Skipped:", skippedRows);

var ec_ResultHelper = {
    _results: {},
    ReportResultByIndex: function(idx, val) {
        this._results[idx] = val;
    },
    ClearResults: function() { this._results = {}; }
};

// Output in original order (reading backward but we reverse)
processedRows.reverse();

for (var i = 0; i < processedRows.length; i++) {
    var r = processedRows[i];
    ec_ResultHelper.ReportResultByIndex(i * 4, r.psid);
    ec_ResultHelper.ReportResultByIndex(i * 4 + 1, r.rejectCode);
    ec_ResultHelper.ReportResultByIndex(i * 4 + 2, r.stcResult);
    ec_ResultHelper.ReportResultByIndex(i * 4 + 3, r.coeCode);
}

console.log("\nFinal output map:");
for (var key in ec_ResultHelper._results) {
    console.log("  [" + key + "]: '" + ec_ResultHelper._results[key] + "'");
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 7: SUMMARY REPORT
// ─────────────────────────────────────────────────────────────────────────────

console.log("\n--- Summary ---");
var stcCounts = {};
for (var i = 0; i < processedRows.length; i++) {
    var stc = processedRows[i].stcResult;
    stcCounts[stc] = (stcCounts[stc] || 0) + 1;
}

console.log("STC Result Distribution:");
for (var stc in stcCounts) {
    console.log("  " + stc + ": " + stcCounts[stc] + " claims");
}

console.log("\n=== PROJECT COMPLETE ===");
console.log("This pattern maps directly to 277CA 2000C/STC loops in Edifecs.");
console.log("In a real map, ReportResultByIndex feeds the X12 output segments.");