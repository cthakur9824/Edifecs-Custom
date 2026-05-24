// =============================================================================
// DAY 1: VARIABLES AND NULL SAFETY
// =============================================================================
// In Edifecs, variables come from the EDI data context - segments, loops,
// or earlier map stages. They can be null/empty, so ALWAYS check first.
//
// Edifecs API used:
//   ec_VariableHelper.GetVariable(name)  → Get a variable
//   ec_VariableHelper.SetVariable(name, value) → Set a variable
// =============================================================================

// Test harness: comment out before running in Edifecs
var ec_VariableHelper = {
    _store: {},
    GetVariable: function(name) { return this._store[name] !== undefined ? this._store[name] : null; },
    SetVariable: function(name, value) { this._store[name] = value; return this; }
};

console.log("=== DAY 1: VARIABLES AND NULL SAFETY ===\n");

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISE 1: Basic null-safe read
// ─────────────────────────────────────────────────────────────────────────────
// Problem: Read "RejectCD" from context. If null/empty, default to "".
//          Otherwise trim whitespace.
console.log("--- Exercise 1: Basic Null Safe Read ---");

ec_VariableHelper.SetVariable("RejectCD", "  A1  ");

var rejectCD = ec_VariableHelper.GetVariable("RejectCD");
if (rejectCD == null || rejectCD == "") {
    rejectCD = "";
} else {
    rejectCD = rejectCD.trim();
}
console.log("RejectCD:", "'" + rejectCD + "'"); // Expected: 'A1'

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISE 2: Multiple variable reads with null safety
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Exercise 2: Multiple Variables ---");

ec_VariableHelper
    .SetVariable("PSID", "123456789")
    .SetVariable("RejectCD", "R001")
    .SetVariable("TRN02", null);

var psid = ec_VariableHelper.GetVariable("PSID");
psid = (psid == null || psid == "") ? "" : psid.trim();

var rejectCode = ec_VariableHelper.GetVariable("RejectCD");
rejectCode = (rejectCode == null || rejectCode == "") ? "" : rejectCode.trim();

var trn02 = ec_VariableHelper.GetVariable("TRN02");
trn02 = (trn02 == null || trn02 == "") ? "" : trn02.trim();

console.log("PSID:", "'" + psid + "'");
console.log("RejectCD:", "'" + rejectCode + "'");
console.log("TRN02:", "'" + trn02 + "'"); // Should be empty string

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISE 3: Default values for missing variables
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Exercise 3: Default Values ---");

function getVariableSafe(name, defaultValue) {
    var value = ec_VariableHelper.GetVariable(name);
    if (value == null || value == "") {
        return defaultValue !== undefined ? defaultValue : "";
    }
    return value.trim();
}

ec_VariableHelper.SetVariable("PayerName", ""); // Empty
ec_VariableHelper.SetVariable("ClaimCount", "5");

console.log("PayerName:", "'" + getVariableSafe("PayerName", "UNKNOWN") + "'"); // 'UNKNOWN'
console.log("ClaimCount:", "'" + getVariableSafe("ClaimCount", "0") + "'");      // '5'
console.log("MissingVar:", "'" + getVariableSafe("MissingVar", "N/A") + "'");    // 'N/A'

// ─────────────────────────────────────────────────────────────────────────────
// YOUR TURN: Practice Exercises
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n=== YOUR TURN ===");

// TODO 1: Read "NM109" (provider ID). If null or empty, log "MISSING PROVIDER".
//         Otherwise log the trimmed value.

// TODO 2: Read "CLM01" (claim ID), "CLM02" (amount), "CLM05" (POS code).
//         For each, default to "" if null. Trim all values. Log them.

// TODO 3: Create a function getAndTrim(name) that returns "" for null/empty,
//         otherwise returns the trimmed string. Test it with 3 variables.