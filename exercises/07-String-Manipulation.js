// =============================================================================
// DAY 7+ : STRING MANIPULATION SCENARIOS
// =============================================================================
// All 12 Edifecs string scenarios from the training plan, fully fleshed out.
// These represent the most common string operations in EDI mapping.
// =============================================================================

console.log("=== STRING MANIPULATION SCENARIOS ===\n");

// ─────────────────────────────────────────────────────────────────────────────
// SCENARIO 1: Basic substring()
// Extract first 4 characters after "COE "
// ─────────────────────────────────────────────────────────────────────────────
console.log("--- Scenario 1: Basic substring() ---");

var msg = "COE ABCD rejected";
var code = msg.substring(4, 8);
console.log("Message:", "'" + msg + "'");
console.log("Extracted code (positions 4-8):", "'" + code + "'"); // 'ABCD'

// ─────────────────────────────────────────────────────────────────────────────
// SCENARIO 2: Safe substring()
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Scenario 2: Safe substring() ---");

function safeSubstring(value, start, end) {
    if (value == null || value == "") return "";
    value = value.trim();
    if (value.length < end) return "";
    return value.substring(start, end);
}

console.log("safeSubstring('COE ABCD', 4, 8):", "'" + safeSubstring("COE ABCD", 4, 8) + "'");
console.log("safeSubstring(null, 0, 5):", "'" + safeSubstring(null, 0, 5) + "'");
console.log("safeSubstring('AB', 0, 5):", "'" + safeSubstring("AB", 0, 5) + "'"); // too short

// ─────────────────────────────────────────────────────────────────────────────
// SCENARIO 3: Extract Date from DCN (Document Control Number)
// X12 DCN format often starts with CCYYMMDD
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Scenario 3: Extract Date from DCN ---");

var dcn = "20260115ABC12345";
var dcnDate = dcn.substring(0, 8);
console.log("DCN:", dcn);
console.log("Date extracted:", dcnDate); // 20260115

// Edifecs real-world: Use this to populate DTP segment
function extractDateFromDCN(dcn) {
    if (dcn == null || dcn.length < 8) return "";
    return dcn.substring(0, 8);
}

console.log("extractDateFromDCN('20260228XYZ'):", extractDateFromDCN("20260228XYZ"));
console.log("extractDateFromDCN('short'):", "'" + extractDateFromDCN("short") + "'");

// ─────────────────────────────────────────────────────────────────────────────
// SCENARIO 4: Extract After Keyword
// Use indexOf() + substring() to find values after a keyword
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Scenario 4: Extract After Keyword ---");

function extractAfterKeyword(msg, keyword) {
    if (msg == null || keyword == null) return "";
    msg = msg.trim();
    var idx = msg.indexOf(keyword);
    if (idx == -1) return "";
    return msg.substring(idx + keyword.length).trim();
}

console.log("extractAfterKeyword('CODE: A1', 'CODE:'):",
            "'" + extractAfterKeyword("CODE: A1", "CODE:") + "'");
console.log("extractAfterKeyword('REJECT: 45 - Duplicate', 'REJECT:'):",
            "'" + extractAfterKeyword("REJECT: 45 - Duplicate", "REJECT:") + "'");

// Edifecs use: Parse MSG segments that contain structured text
var msgSegment = "COE: A1|Severity: Reject|Reason: Duplicate";
var coeCode = extractAfterKeyword(msgSegment, "COE:");
console.log("COE code from MSG:", coeCode);

// ─────────────────────────────────────────────────────────────────────────────
// SCENARIO 5: split('|')
// Pipe-delimited data is common in EDI processing
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Scenario 5: split('|') ---");

var row = "PSID001|R001|A1|Accepted";
var parts = row.split("|");
console.log("Full row:", row);
console.log("Parts:", parts);
console.log("PSID:", parts[0]);    // PSID001
console.log("Reject:", parts[1]);  // R001
console.log("Code:", parts[2]);    // A1
console.log("Status:", parts[3]);  // Accepted

// ─────────────────────────────────────────────────────────────────────────────
// SCENARIO 6: Dynamic Multiple Rows (Array of pipe-delimited)
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Scenario 6: Dynamic Multiple Rows ---");

var rows = [
    "PSID001|R001|A1|Accepted",
    "PSID002|R002|45|Rejected",
    "PSID003|R003|37|Accepted With Edits"
];

for (var i = 0; i < rows.length; i++) {
    var parts = rows[i].split("|");
    var psid = parts[0];
    var rejectCode = parts[1];
    var stcCode = parts[2];
    var status = parts[3];

    console.log("Row", (i + 1), "→", psid, "|", rejectCode, "|", stcCode, "|", status);
}

// ─────────────────────────────────────────────────────────────────────────────
// SCENARIO 7: replace() - Clean up strings
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Scenario 7: replace() ---");

var trn = "ABC-123-DEF";
var cleanTrn = trn.replace(/-/g, "");
console.log("Original TRN:", trn);
console.log("Cleaned TRN:", cleanTrn); // ABC123DEF

// More cleanup examples
function cleanClaimID(claimID) {
    if (claimID == null) return "";
    return claimID.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
}

console.log("cleanClaimID('CLM-001/ABC'):", cleanClaimID("CLM-001/ABC"));
console.log("cleanClaimID('837P.REF.01'):", cleanClaimID("837P.REF.01"));

// ─────────────────────────────────────────────────────────────────────────────
// SCENARIO 8: limitLength() - Truncate to X12 element limits
// X12 segments have defined max lengths (e.g., TRN02 max 50 chars)
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Scenario 8: limitLength() ---");

function limitLength(value, maxLength) {
    if (value == null) return "";
    value = value.trim();
    if (value.length <= maxLength) return value;
    return value.substring(0, maxLength);
}

console.log("limitLength('ABCDE', 3):", "'" + limitLength("ABCDE", 3) + "'");
console.log("limitLength('ABC', 3):", "'" + limitLength("ABC", 3) + "'");

// Edifecs real-world element length limits:
var ediLimits = {
    "NM109": 80,  // Provider ID
    "REF02": 50,  // Reference ID
    "TRN02": 50,  // Reference ID
    "AMT02": 18,  // Monetary Amount
    "QTY02": 15,  // Quantity
};

console.log("\nEDI Element Length Limits:");
for (var elem in ediLimits) {
    console.log("  " + elem + ": max " + ediLimits[elem] + " chars");
}

// ─────────────────────────────────────────────────────────────────────────────
// SCENARIO 9: startsWith() Alternative
// Edifecs JavaScript may not support startsWith(). Use indexOf().
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Scenario 9: startsWith() Alternative ---");

function startsWith(str, prefix) {
    if (str == null || prefix == null) return false;
    str = str.trim();
    return str.indexOf(prefix) === 0;
}

console.log("startsWith('COE ABCD', 'COE'):", startsWith("COE ABCD", "COE")); // true
console.log("startsWith('MSG: reject', 'COE'):", startsWith("MSG: reject", "COE")); // false

// ─────────────────────────────────────────────────────────────────────────────
// SCENARIO 10: Dynamic Variable Extraction
// Read MSG_1, MSG_2, MSG_3 and store results
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Scenario 10: Dynamic Variable Extraction ---");

var ec_VariableHelper = {
    _store: { MSG_1: "COE: A1|Desc: Missing Info", MSG_2: "COE: 45|Desc: Duplicate", MSG_3: "" },
    GetVariable: function(n) { return this._store[n] !== undefined ? this._store[n] : null; }
};

function extractCOECodes(maxMsgs) {
    var codes = [];
    for (var i = 1; i <= maxMsgs; i++) {
        var msg = ec_VariableHelper.GetVariable("MSG_" + i);
        if (msg == null || msg == "") continue;

        msg = msg.trim();
        var idx = msg.indexOf("COE:");
        if (idx != -1) {
            var code = msg.substring(idx + 4).trim();
            var pipeIdx = code.indexOf("|");
            if (pipeIdx != -1) {
                code = code.substring(0, pipeIdx).trim();
            }
            codes.push(code);
        }
    }
    return codes;
}

var coeCodes = extractCOECodes(3);
console.log("Extracted COE codes:", coeCodes);

// ─────────────────────────────────────────────────────────────────────────────
// SCENARIO 11: Crosswalk-Ready Cleanup
// Normalize codes before passing to Crosswalk()
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Scenario 11: Crosswalk-Ready Cleanup ---");

function normalizeForCrosswalk(code) {
    if (code == null || code == "") return "";
    return code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

var messyInputs = [" a1 ", " 45 ", "r-002", "A1!", "(37)", null, "  "];
for (var i = 0; i < messyInputs.length; i++) {
    var normalized = normalizeForCrosswalk(messyInputs[i]);
    console.log("'" + messyInputs[i] + "' → '" + normalized + "'");
}

// ─────────────────────────────────────────────────────────────────────────────
// SCENARIO 12: Advanced Dynamic Mapping
// Full pipeline: parse rows → extract → normalize → crosswalk → output
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Scenario 12: Advanced Dynamic Mapping ---");

var crosswalkTable = {
    "A1": "U4:487:Accepted",
    "37": "U4:487:Accepted With Edits",
    "45": "R3:487:Rejected For Duplicate",
    "R001": "U4:487:Accepted",
    "R002": "R3:487:Rejected For Invalid Data"
};

function Crosswalk(code) {
    return crosswalkTable[code] || "U4:487:Unknown";
}

var inputData = [
    "PSID001|R001|A1|COE: A1 - Missing info",
    "PSID002|R002|45|COE: 45 - Duplicate claim",
    "PSID003|R003|37|COE: 37 - Invalid date"
];

console.log("Processing", inputData.length, "input rows...\n");

for (var i = 0; i < inputData.length; i++) {
    // Step 1: Split the pipe-delimited row
    var parts = inputData[i].split("|");
    var psid = parts[0].trim();
    var rejectCode = normalizeForCrosswalk(parts[1]);
    var stcCode = normalizeForCrosswalk(parts[2]);

    // Step 2: Extract COE code from MSG
    var msg = parts[3] || "";
    var coeValue = extractAfterKeyword(msg, "COE:");

    // If coeValue itself has more content, take just the code
    if (coeValue.indexOf(" - ") != -1) {
        coeValue = coeValue.split(" - ")[0].trim();
    }

    // Step 3: Crosswalk
    var stcResult = Crosswalk(stcCode);

    // Step 4: Log
    console.log("Row", (i + 1) + ":");
    console.log("  PSID:", psid);
    console.log("  Reject Code:", rejectCode, "(normalized)");
    console.log("  STC Code:", stcCode);
    console.log("  COE Value:", coeValue);
    console.log("  Crosswalk Result:", stcResult);
    console.log("");
}

// ─────────────────────────────────────────────────────────────────────────────
// YOUR TURN: Practice Exercises
// ─────────────────────────────────────────────────────────────────────────────
console.log("=== YOUR TURN ===");

// TODO 1: Write a function parseMSG(msg) that extracts all key-value
//         pairs from a pipe-delimited MSG like "COE: A1|Severity: Reject|Action: Deny"
//         Return an object { COE: "A1", Severity: "Reject", Action: "Deny" }

// TODO 2: Write a function cleanAndCrosswalkArray(codes) that takes an
//         array of messy codes, normalizes each, crosswalks it, and
//         returns an array of { original, normalized, stc } objects.

// TODO 3: Build a recordset from these pipe-delimited rows. Process with
//         a backward loop. Output PSID, normalized reject, and crosswalk result.