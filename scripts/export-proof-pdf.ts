import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const reportText = readFileSync(join(process.cwd(), "agentic-proof-report.txt"), "utf8");

const html = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Agentic AI Proof Document</title>
    <style>
      body {
        font-family: Arial, Helvetica, sans-serif;
        margin: 0;
        padding: 32px;
        background: #f4f7fb;
        color: #1f2937;
      }
      .page {
        width: 794px;
        min-height: 1123px;
        margin: 0 auto;
        background: white;
        border: 1px solid #dfe7f3;
        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
        padding: 32px 36px;
        box-sizing: border-box;
      }
      .title {
        text-align: center;
        font-size: 26px;
        font-weight: 700;
        letter-spacing: 0.04em;
        margin-bottom: 18px;
        color: #111827;
      }
      .subtitle {
        text-align: center;
        font-size: 12px;
        color: #475569;
        margin-bottom: 22px;
      }
      .panel {
        border: 1px solid #dbe3ee;
        border-radius: 10px;
        padding: 14px 16px;
        margin: 18px 0;
        background: linear-gradient(180deg, #f8fbff 0%, #ffffff 100%);
      }
      .app-name {
        font-size: 16px;
        font-weight: 700;
        margin-bottom: 10px;
        color: #0f172a;
      }
      .report {
        white-space: pre-wrap;
        font-family: "Consolas", "Courier New", monospace;
        font-size: 12px;
        line-height: 1.5;
        color: #0f172a;
      }
      .metric {
        margin-top: 24px;
        border-collapse: collapse;
        width: 100%;
        font-size: 12px;
      }
      .metric th, .metric td {
        border: 1px solid #dbe3ee;
        text-align: center;
        padding: 8px;
      }
      .metric th {
        background: #eef4ff;
        font-weight: 700;
      }
      .badge {
        display: inline-block;
        padding: 4px 8px;
        border-radius: 999px;
        background: #dcfce7;
        color: #166534;
        font-weight: 700;
        font-size: 11px;
      }
    </style>
  </head>
  <body>
    <div class="page">
      <div class="title">AGENTIC AI TESTING SUITE</div>
      <div class="subtitle">Proof of Method and Execution Record</div>

      <div class="panel">
        <div class="app-name">Proof Summary</div>
        <div class="report">${reportText.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</div>
      </div>

      <table class="metric">
        <thead>
          <tr>
            <th>Metric</th>
            <th>MotionFarm</th>
            <th>Kidapay</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Total Tests</td>
            <td>3</td>
            <td>2</td>
          </tr>
          <tr>
            <td>Passed</td>
            <td>2 <span class="badge">✅</span></td>
            <td>2 <span class="badge">✅</span></td>
          </tr>
          <tr>
            <td>Failed</td>
            <td>1 <span class="badge">❌</span></td>
            <td>0 <span class="badge">❌</span></td>
          </tr>
          <tr>
            <td>Bugs Found</td>
            <td>1</td>
            <td>0</td>
          </tr>
        </tbody>
      </table>
    </div>
  </body>
</html>
`;

const htmlFile = join(process.cwd(), "agentic-proof-document.html");
writeFileSync(htmlFile, html, "utf8");

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ format: "A4" });
await page.setContent(html, { waitUntil: "load" });
const pdfPath = join(process.cwd(), "agentic-proof-document.pdf");
await page.pdf({ path: pdfPath, format: "A4", printBackground: true, margin: { top: "20px", right: "20px", bottom: "20px", left: "20px" } });
await browser.close();

console.log(`HTML proof document: ${htmlFile}`);
console.log(`PDF proof document: ${pdfPath}`);
