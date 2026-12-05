// A case study cannot be published without the client's recorded permission (lib/cases.js).
import { casePermissionErrors } from "../lib/cases.js";
let failed = 0; const check = (name, ok, detail = "") => { console.log(`  ${ok ? "ok  " : "FAIL"}  ${name}${ok || !detail ? "" : `  (${detail})`}`); if (!ok) failed++; };
const good = { type: "case", key: "case-x", permission: { granted: true, date: "2027-03-12", scope: "anonymised", grantedByRole: "CFO", evidence: "signed letter, engagement folder" } };
console.log("Cases");
check("a case with a complete permission record passes", casePermissionErrors(good).length === 0);
check("a case without permission, date, scope, role or evidence is refused, each named", casePermissionErrors({ type: "case", key: "case-y" }).length === 5 && casePermissionErrors({ ...good, permission: { ...good.permission, granted: false } }).length === 1 && casePermissionErrors({ ...good, permission: { ...good.permission, scope: "partly" } }).length === 1);
check("other insights are not affected", casePermissionErrors({ type: "note", key: "n" }).length === 0);
console.log(failed ? `\nFAILED: ${failed}` : "\nCases OK."); process.exit(failed ? 1 : 0);
