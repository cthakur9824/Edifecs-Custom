// =============================================================================
// DAY 4: RECORDSET LOOPING
// =============================================================================
// The recordset (rs) is the most important Edifecs object for handling
// repeating data. Whenever your input has multiple rows (loops/segments),
// the rs object lets you iterate through them.
//
// CRITICAL PATTERN (backward loop):
//   rs.last();
//   var row = rs.getRow();
//   while (row > 0) {
//       var fields = rs.getFields();
//       // ... process fields[0], fields[1], etc.
//       rs.previous();
//       row = rs.getRow();
//   }
//
// WHY BACKWARD? Edifecs recordsets are often consumed backward-safe.
// Many maps use backward iteration to avoid cursor issues.
// =============================================================================

console.log("=== DAY 4: RECORDSET LOOPING ===\n");

// Simulated Edifecs recordset
function createRecordset(data) {
    return {
        _data: data || [],
        _cursor: -1,

        last: function() {
            this._cursor = this._data.length - 1;
        },
        first: function() {
            this._cursor = 0;
        },
        next: function() {
            if (this._cursor < this._data.length) this._cursor++;
        },
        previous: function() {
            if (this._cursor >= 0) this._cursor--;
        },
        getRow: function() {
            if (this._cursor < 0 || this._cursor >= this._data.length) return 0;
            return this._cursor + 1;
        },
        getFields: function() {
            return this._data[this._cursor] || [];
        },
        get eof() { return this._cursor >= this._data.length; },
        get bof() { return this._cursor < 0; },
        get count() { return this._data.length; }
    };
}

var rs;

// ─────────────────────────────────────────────────────────────────────────────
// PATTERN 1: Backward loop (most common in Edifecs)
// ─────────────────────────────────────────────────────────────────────────────
console.log("--- Pattern 1: Backward Loop ---");

rs = createRecordset([
    ["PSID001", "A1", "COE missing"],
    ["PSID002", "37", "COE invalid"],
    ["PSID003", "45", "COE duplicate"]
]);

rs.last();
while (rs.getRow() > 0) {
    var f = rs.getFields();
    console.log("Row", rs.getRow(), "→ PSID:", f[0], "| Reject:", f[1], "| Msg:", f[2]);
    rs.previous();
}

// ─────────────────────────────────────────────────────────────────────────────
// PATTERN 2: Forward loop (use when order matters)
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Pattern 2: Forward Loop ---");

rs = createRecordset([
    ["PSID001", "A1"],
    ["PSID002", "37"],
    ["PSID003", "45"]
]);

rs.first();
while (!rs.eof) {
    var f = rs.getFields();
    console.log("Row", rs.getRow(), "→ PSID:", f[0], "| Reject:", f[1]);
    rs.next();
}

// ─────────────────────────────────────────────────────────────────────────────
// PATTERN 3: Count-first processing
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Pattern 3: Count-First ---");

rs = createRecordset([
    ["837", "P", "001"],
    ["837", "P", "002"],
    ["837", "P", "003"]
]);

var totalRows = rs.count;
console.log("Total rows:", totalRows);

rs.last();
while (rs.getRow() > 0) {
    var f = rs.getFields();
    console.log("Transaction:", f[0], "| Type:", f[1], "| Seq:", f[2]);
    rs.previous();
}

// ─────────────────────────────────────────────────────────────────────────────
// PATTERN 4: Safe field access in recordset
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Pattern 4: Safe Field Access ---");

function safeField(fields, index) {
    if (!fields || index >= fields.length) return "";
    var val = fields[index];
    return (val == null) ? "" : String(val).trim();
}

var ec_ResultHelper = {
    _results: {},
    ReportResultByIndex: function(idx, val) {
        this._results[idx] = val;
        console.log("  → Output[" + idx + "] = '" + val + "'");
    },
    ClearResults: function() { this._results = {}; }
};

rs = createRecordset([
    ["PSID001", "A1"],
    [null, "37"],
    ["PSID003", null]
]);

rs.last();
while (rs.getRow() > 0) {
    var fields = rs.getFields();
    var psid = safeField(fields, 0);
    var reject = safeField(fields, 1);

    console.log("Row", rs.getRow(), "→ PSID:", "'" + psid + "'", "| Reject:", "'" + reject + "'");

    // Only process rows that have data
    if (psid != "" && reject != "") {
        ec_ResultHelper.ReportResultByIndex(0, psid);
    }
    rs.previous();
}

// ─────────────────────────────────────────────────────────────────────────────
// PATTERN 5: Processing with output index calculation
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n--- Pattern 5: Multi-Output Indexing ---");

rs = createRecordset([
    ["PSID001", "A1"],
    ["PSID002", "45"]
]);

rs.last();
while (rs.getRow() > 0) {
    var f = rs.getFields();
    var psid = safeField(f, 0);
    var reject = safeField(f, 1);

    if (psid != "" && reject != "") {
        var baseIndex = rs.getRow() * 3;
        ec_ResultHelper.ReportResultByIndex(baseIndex, psid);
        ec_ResultHelper.ReportResultByIndex(baseIndex + 1, reject);
        ec_ResultHelper.ReportResultByIndex(baseIndex + 2, "Crosswalk: " + reject);
    }
    rs.previous();
}

// ─────────────────────────────────────────────────────────────────────────────
// YOUR TURN: Practice Exercises
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n=== YOUR TURN ===");

// TODO 1: Create a recordset with 5 rows: [PSID, RejectCode, Amount].
//         Process with backward loop. Only output rows where Amount > 100.

// TODO 2: Given a recordset with fields [PatientLastName, PatientFirstName, DOB],
//         build an array of full names ("LastName, FirstName"). Log the array.

// TODO 3: Create a recordset with 4 rows of [ClaimID, StatusCode].
//         Use a forward loop. Count how many have StatusCode = "P" (paid).
//         Log: "X of Y claims are paid."