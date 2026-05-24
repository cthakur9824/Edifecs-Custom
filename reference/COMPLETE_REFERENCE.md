# Edifecs MapBuilder JavaScript - Complete Reference

## Edifecs-Specific Objects

### 1. ec_VariableHelper
Read/write variables in the Edifecs map context.

| Method | Description |
|--------|-------------|
| `ec_VariableHelper.GetVariable(name)` | Read a variable by name. Returns `null` if not set. |
| `ec_VariableHelper.SetVariable(name, value)` | Write/set a variable. |
| `ec_VariableHelper.GetProperty(name)` | Read a map property (configuration-level). |
| `ec_VariableHelper.SetProperty(name, value)` | Write a map property. |

**Pattern:**
```javascript
var val = ec_VariableHelper.GetVariable("RejectCD");
if (val == null || val == "") { val = ""; }
else { val = val.trim(); }
```

**Dynamic names:**
```javascript
for (var i = 1; i <= 5; i++) {
    var code = ec_VariableHelper.GetVariable("RejectCD_" + i);
}
```

---

### 2. ec_ResultHelper
Output values from a script back into the map pipeline.

| Method | Description |
|--------|-------------|
| `ec_ResultHelper.ReportResultByIndex(index, value)` | Output value at positional index. Feeds X12 segment elements. |
| `ec_ResultHelper.ReportResult(name, value)` | Output named result. |
| `ec_ResultHelper.ClearResults()` | Reset all output results. |

**Pattern (277CA STC mapping):**
```javascript
ec_ResultHelper.ReportResultByIndex(0, psid);
ec_ResultHelper.ReportResultByIndex(1, rejectCode);
ec_ResultHelper.ReportResultByIndex(2, stcResult);
```

---

### 3. Recordset (rs)
Represents repeating input data (loops/segments).

| Method | Description |
|--------|-------------|
| `rs.last()` | Move cursor to last row |
| `rs.first()` | Move cursor to first row |
| `rs.next()` | Advance cursor by 1 |
| `rs.previous()` | Move cursor back by 1 |
| `rs.getRow()` | Current row number (1-based). Returns 0 if no row. |
| `rs.getFields()` | Array of field values in current row |
| `rs.eof` | `true` if past last row |
| `rs.bof` | `true` if before first row |
| `rs.count` | Total number of rows |

**Backward loop pattern (most common in Edifecs):**
```javascript
rs.last();
var row = rs.getRow();
while (row > 0) {
    var fields = rs.getFields();
    // process fields[0], fields[1], ...
    rs.previous();
    row = rs.getRow();
}
```

**Forward loop pattern:**
```javascript
rs.first();
while (!rs.eof) {
    var fields = rs.getFields();
    // process fields[0], fields[1], ...
    rs.next();
}
```

---

### 4. Crosswalk
Lookup tables that map input codes to output values.

| Method | Description |
|--------|-------------|
| `Crosswalk(tableName, inputValue)` | Simple code lookup. Returns value or empty string. |
| `CrosswalkEx(tableName, inputValue, defaultValue)` | Lookup with default fallback. |

**Pattern:**
```javascript
var stcResult = Crosswalk(rejectCode);
ec_ResultHelper.ReportResultByIndex(2, stcResult);
```

**Normalization before crosswalk (critical):**
```javascript
var clean = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
var result = Crosswalk(clean);
```

---

### 5. ec_StringHelper
| Method | Description |
|--------|-------------|
| `ec_StringHelper.PadLeft(value, width, char)` | Left-pad a string |
| `ec_StringHelper.PadRight(value, width, char)` | Right-pad a string |
| `ec_StringHelper.Format(format, args...)` | Format a string |

---

### 6. ec_DateHelper
| Method | Description |
|--------|-------------|
| `ec_DateHelper.FormatDate(date, format)` | Format a date |
| `ec_DateHelper.GetCurrentDate()` | Get current date |
| `ec_DateHelper.ParseDate(str, format)` | Parse a date string |

---

### 7. ec_LogHelper
| Method | Description |
|--------|-------------|
| `ec_LogHelper.Log(message)` | Log info message (debug tracing) |
| `ec_LogHelper.LogError(message)` | Log error message |

---

### 8. Envelope Helpers
Access X12 envelope data (ISA/GS/ST segments):
```javascript
var isa06 = ec_EnvelopeHelper.GetValue("ISA06");  // Sender ID
var gs02  = ec_EnvelopeHelper.GetValue("GS02");   // App Sender Code
var st01  = ec_EnvelopeHelper.GetValue("ST01");   // Transaction Set
```

---

## Essential JavaScript Patterns for Edifecs

### Null Safety
```javascript
function safeValue(value) {
    if (value == null || value == "") return "";
    return value.trim();
}
```

### Safe Field Access
```javascript
function safeField(fields, index) {
    if (!fields || index >= fields.length) return "";
    return safeValue(fields[index]);
}
```

### String Cleanup
```javascript
function normalizeForCrosswalk(code) {
    if (code == null || code == "") return "";
    return code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}
```

### Substring Extraction
```javascript
function extractAfterKeyword(msg, keyword) {
    if (msg == null || keyword == null) return "";
    var idx = msg.indexOf(keyword);
    if (idx == -1) return "";
    return msg.substring(idx + keyword.length).trim();
}
```

### Element Length Truncation
```javascript
function limitLength(value, maxLength) {
    if (value == null) return "";
    value = value.trim();
    if (value.length <= maxLength) return value;
    return value.substring(0, maxLength);
}
```

---

## Common X12 Element Length Limits (277CA)
| Segment.Element | Max Length | Description |
|-----------------|-----------|-------------|
| STC01-1 | 3 | Industry Code |
| STC01-2 | 3 | Claim Status Category Code |
| STC01-3 | 50 | Claim Status Description |
| TRN02 | 50 | Reference ID |
| NM109 | 80 | Provider ID |
| REF02 | 50 | Reference ID |
| AMT02 | 18 | Monetary Amount |
| QTY02 | 15 | Quantity |

---

## Standard Null Check Patterns

### Pattern A: Inline (for one-off reads)
```javascript
var val = ec_VariableHelper.GetVariable("X");
val = (val == null || val == "") ? "" : val.trim();
```

### Pattern B: Reusable function
```javascript
function getAndTrim(name) {
    var val = ec_VariableHelper.GetVariable(name);
    return (val == null || val == "") ? "" : val.trim();
}
```

### Pattern C: With default value
```javascript
function getVar(name, defaultVal) {
    var val = ec_VariableHelper.GetVariable(name);
    return (val == null || val == "") ? defaultVal : val.trim();
}
```