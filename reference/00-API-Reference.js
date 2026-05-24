// =============================================================================
// EDIFECS MAPBUILDER JAVASCRIPT - COMPLETE API REFERENCE
// =============================================================================
// Run this file: node reference/00-API-Reference.js
// =============================================================================

// =============================================================================
// 1. VARIABLE HELPER - ec_VariableHelper
// =============================================================================
// In Edifecs, guidelines/maps use variables to pass data between stages.
// These functions read/write to the Edifecs variable context.

// GetVariable(name)   - Read a variable from the current context
// SetVariable(name, value) - Write/update a variable
// GetProperty(name)   - Read a property (map-level config)
// SetProperty(name, value) - Write a property

function demo_VariableHelper() {
    console.log("=== ec_VariableHelper Demo ===");

    // In Edifecs you'd call:
    // var rejectCode = ec_VariableHelper.GetVariable("RejectCD");
    // ec_VariableHelper.SetVariable("ProcessedFlag", "Y");

    // For local testing, we simulate the behavior:
    var context = {}; // Simulates Edifecs variable context

    function GetVariable(name) {
        var value = context[name];
        return value !== undefined ? value : null;
    }

    function SetVariable(name, value) {
        context[name] = value;
    }

    SetVariable("RejectCD", "A1");
    SetVariable("PSID", "123456789");
    SetVariable("TRN02", "REF12345");

    console.log("RejectCD:", GetVariable("RejectCD"));
    console.log("PSID:", GetVariable("PSID"));
    console.log("TRN02:", GetVariable("TRN02"));
}

// =============================================================================
// 2. RESULT HELPER - ec_ResultHelper
// =============================================================================
// Used to output values from a map/guideline back to Edifecs.
// This is how mapping results feed into X12 segments.

// ReportResultByIndex(index, value) - Output at position index
// ReportResult(name, value) - Output by name
// ClearResults() - Reset all results

function demo_ResultHelper() {
    console.log("\n=== ec_ResultHelper Demo ===");

    var results = {}; // Simulates Edifecs output buffer

    function ReportResultByIndex(index, value) {
        results[index] = value;
        // In Edifecs: maps to output segment element at index
    }

    function ReportResult(name, value) {
        results[name] = value;
    }

    function getResults() {
        return results;
    }

    // Scenario: mapping PSID + Reject Code + STC result to output
    var psid = "123456789";
    var rejectCode = "R001";
    var stcValue = "U4:487:Accepted";

    ReportResultByIndex(0, psid);       // → Output element 1
    ReportResultByIndex(1, rejectCode); // → Output element 2
    ReportResultByIndex(2, stcValue);   // → Output element 3

    console.log("Results:", getResults());
    // In a real map, these feed the X12 output segments
}

// =============================================================================
// 3. RECORDSET (rs) OBJECT
// =============================================================================
// Recordsets represent repeating data sources (loops/segments from input).
// The rs object is automatically available in Edifecs guidelines.

// CRITICAL METHODS:
// rs.last()      - Move cursor to last row
// rs.getRow()    - Get current row number (1-based)
// rs.getFields() - Get array of field values in current row
// rs.previous()  - Move cursor up one row
// rs.first()     - Move cursor to first row
// rs.next()      - Move cursor down one row
// rs.eof()       - True if past last row
// rs.bof()       - True if before first row
// rs.count()     - Total number of rows

// CRITICAL PATTERN - Backward loop (most common in Edifecs):
//   rs.last();
//   var row = rs.getRow();
//   while (row > 0) {
//       var fields = rs.getFields();
//       // process fields[0], fields[1], etc.
//       rs.previous();
//       row = rs.getRow();
//   }

function demo_Recordset() {
    console.log("\n=== Recordset Demo ===");

    // Simulating Edifecs recordset
    var data = [
        ["PSID001", "R001", "COE A1 rejected"],
        ["PSID002", "R002", "COE B2 rejected"],
        ["PSID003", "R003", "COE C3 rejected"]
    ];

    // Edifecs-style rs simulator
    var rs = {
        _data: data,
        _cursor: -1,

        last: function() {
            this._cursor = this._data.length - 1;
        },
        first: function() {
            this._cursor = 0;
        },
        next: function() {
            this._cursor++;
        },
        previous: function() {
            this._cursor--;
        },
        getRow: function() {
            // In Edifecs: 1-based, 0 = no row
            if (this._cursor < 0 || this._cursor >= this._data.length) return 0;
            return this._cursor + 1;
        },
        getFields: function() {
            return this._data[this._cursor];
        },
        get eof() {
            return this._cursor >= this._data.length;
        },
        get bof() {
            return this._cursor < 0;
        },
        get count() {
            return this._data.length;
        }
    };

    // PATTERN 1: Backward loop (standard Edifecs pattern)
    console.log("--- Backward Loop ---");
    rs.last();
    while (rs.getRow() > 0) {
        var fields = rs.getFields();
        console.log("Row", rs.getRow(), ":", fields[0], fields[1], fields[2]);
        rs.previous();
    }

    // PATTERN 2: Forward loop
    console.log("\n--- Forward Loop ---");
    rs.first();
    while (!rs.eof) {
        var fields = rs.getFields();
        console.log("Row", rs.getRow(), ":", fields[0], fields[1], fields[2]);
        rs.next();
    }

    // PATTERN 3: Count + process
    console.log("\n--- Total Rows:", rs.count, "---");
}

// =============================================================================
// 4. CROSSWALK
// =============================================================================
// Crosswalks are Edifecs lookup tables (like database reference tables).
// They map input codes to output values.

// Crosswalk(tableName, inputValue) - Simple lookup
// CrosswalkEx(tableName, inputValue, defaultValue) - With default

function demo_Crosswalk() {
    console.log("\n=== Crosswalk Demo ===");

    // Simulating Edifecs crosswalk tables
    var crosswalkTables = {
        "RejectToSTC": {
            "A1": "U4:487:Accepted",
            "37": "U4:487:Accepted With Edits",
            "45": "R3:487:Rejected",
            "R001": "U4:487:Accepted",
            "R002": "R3:487:Rejected For Invalid Data"
        },
        "PayerIDtoName": {
            "12345": "Medicare Part B",
            "67890": "Blue Cross Blue Shield"
        }
    };

    function Crosswalk_Sim(table, input) {
        if (crosswalkTables[table] && crosswalkTables[table][input]) {
            return crosswalkTables[table][input];
        }
        return ""; // Not found
    }

    console.log("Crosswalk A1 →", Crosswalk_Sim("RejectToSTC", "A1"));
    console.log("Crosswalk 45 →", Crosswalk_Sim("RejectToSTC", "45"));
    console.log("Crosswalk UNKNOWN → '" + Crosswalk_Sim("RejectToSTC", "ZZZ") + "'");
}

// =============================================================================
// 5. STRING HELPER - ec_StringHelper
// =============================================================================

// ec_StringHelper.PadLeft(value, totalWidth, paddingChar)
// ec_StringHelper.PadRight(value, totalWidth, paddingChar)
// ec_StringHelper.Format(format, args...)

function demo_StringHelper() {
    console.log("\n=== String Helper Patterns ===");

    // Simulated helpers
    function PadLeft(value, width, padChar) {
        value = String(value);
        while (value.length < width) value = padChar + value;
        return value;
    }
    function PadRight(value, width, padChar) {
        value = String(value);
        while (value.length < width) value += padChar;
        return value;
    }

    console.log("PadLeft '123' to 8 with '0':", PadLeft("123", 8, '0'));
    console.log("PadRight 'ABC' to 10 with ' ':", "'" + PadRight("ABC", 10, ' ') + "'");
}

// =============================================================================
// 6. DATE HELPER - ec_DateHelper
// =============================================================================

// ec_DateHelper.FormatDate(date, format) - Format a date
// ec_DateHelper.GetCurrentDate() - Get current date
// ec_DateHelper.ParseDate(dateString, format) - Parse a date string

function demo_DateHelper() {
    console.log("\n=== Date Helper Patterns ===");

    // Common X12 date formats in Edifecs:
    // CCYYMMDD - X12 date format (e.g., 20260115)
    // HHMM     - X12 time format
    // DTP segments use these heavily

    function formatDateX12(year, month, day) {
        return PadLeft(year, 4, '0') + PadLeft(month, 2, '0') + PadLeft(day, 2, '0');
    }

    console.log("X12 Date (CCYYMMDD):", formatDateX12(2026, 1, 15));
}

// =============================================================================
// 7. LOG HELPER - ec_LogHelper
// =============================================================================

// ec_LogHelper.Log(message)
// ec_LogHelper.LogError(message)
// Used for debugging Edifecs maps at runtime

function demo_LogHelper() {
    console.log("\n=== Log Helper Pattern ===");
    // In Edifecs: ec_LogHelper.Log("Processing PSID: " + psid);
    console.log("[LOG] Processing started at:", new Date().toISOString());
}

// =============================================================================
// 8. COMMON EDI ENVELOPE ACCESS
// =============================================================================
// These access the X12 envelope structure:

// Interchange (ISA):     ec_EdiHelper or context.ISA
// Group (GS):            context.GS
// Transaction (ST):      context.ST

function demo_EnvelopeAccess() {
    console.log("\n=== EDI Envelope Access Patterns ===");

    // In Edifecs maps, you commonly see patterns like:
    // var isa06 = ec_EnvelopeHelper.GetValue("ISA06"); // Interchange Sender ID
    // var gs02 = ec_EnvelopeHelper.GetValue("GS02");   // Application Sender Code
    // var isa09 = ec_EnvelopeHelper.GetValue("ISA09");  // Interchange Date

    console.log("ISA06 → Interchange Sender ID");
    console.log("GS02  → Application Sender Code");
    console.log("ST01  → Transaction Set Identifier (e.g., 837, 277)");
}

// =============================================================================
// 9. ec_MathHelper
// =============================================================================

// ec_MathHelper.Round(value, decimals)
// ec_MathHelper.Truncate(value, decimals)
// ec_MathHelper.Abs(value)

// =============================================================================
// 10. ERROR HANDLING IN EDIFECS MAPS
// =============================================================================

function demo_ErrorHandling() {
    console.log("\n=== Error Handling Patterns ===");

    // Pattern: Null-safe variable access
    function safeGet(varName) {
        // Simulating: ec_VariableHelper.GetVariable(varName)
        var value = null; // simulate null
        if (value === null || value === undefined) {
            // ec_LogHelper.Log("WARNING: " + varName + " is null");
            return "";
        }
        return String(value).trim();
    }

    // Pattern: Safe field access from recordset
    function safeField(fields, index) {
        if (!fields || index >= fields.length) return "";
        var val = fields[index];
        return (val === null || val === undefined) ? "" : String(val).trim();
    }

    console.log("safeGet('MissingVar'): '" + safeGet("MissingVar") + "'");
    console.log("safeField test:", safeField(["a", "b"], 5));
}

// =============================================================================
// RUN ALL DEMOS
// =============================================================================
demo_VariableHelper();
demo_ResultHelper();
demo_Recordset();
demo_Crosswalk();
demo_StringHelper();
demo_DateHelper();
demo_LogHelper();
demo_EnvelopeAccess();
demo_ErrorHandling();