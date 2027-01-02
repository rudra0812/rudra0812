# Keyline · Property enquiry routing
A small Google Apps Script webhook for a private Google Sheet. Test with fictional leads first.

1. Create a restricted spreadsheet with a blank Leads tab. In Apps Script paste Code.gs. Set script properties SHEET_ID, AGENTS (comma-separated names beginning with a letter, e.g. Amina,Omar) and TOKEN (a long random secret).
2. Deploy as a web app for an authorised sender. Keep credentials server-side. Your CRM or automation adapter should send HTTPS POST JSON like the example below. Never embed the token in a public form.
3. Check the JSON response for ok, even on HTTP 200. On retry:true resend the same event ID with backoff. Review other failures before retrying.
4. Run node test.cjs locally to check the routing function. No live portal, spreadsheet or WhatsApp account is connected.

Example payload:
    {"token":"REPLACE_ON_SERVER","source":"form","event":"test-1","phone":"0500000000","listing":"DXB-12"}

Replaying an event writes nothing. A fresh enquiry for the same phone and listing within 24 hours retains the agent and records a repeat. New enquiries rotate through the roster. Keep the sheet unsorted and append-only. Local UAE mobile numbers and international numbers are supported. This prototype reads the full sheet under a lock. For production volume use a database with unique event keys, access controls and a retention policy. Portal adapters, messaging permissions and CRM field mappings require separate configuration.
