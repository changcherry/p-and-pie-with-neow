import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { parseArgs } from "node:util";

const sourceUrl = "https://165dashboard.tw/city-case-summary";
const endpoint = new URL("/CIB_DWS_API/api/CaseSummary/GetCaseSummaryList", sourceUrl);
const pageSize = 50;

function readRows(payload) {
  const { body, isSuccess, message } = payload ?? {};
  if (isSuccess !== true || !Array.isArray(body?.Detail) || !Number.isInteger(body.TotalPages)) {
    throw new Error(`165 回傳異常：${typeof message === "string" && message ? message : "無法辨識案例格式"}`);
  }
  return body;
}

async function main() {
  const { values } = parseArgs({
    options: {
      pages: { type: "string", default: "1" },
      keyword: { type: "string" },
      output: { type: "string", default: "data/165-cases.json" },
      help: { type: "boolean" },
    },
  });
  if (values.help) {
    console.log('node scripts/fetch-165-cases.mjs [--pages 1] [--keyword "假投資"] [--output data/165-cases.json]');
    return;
  }
  const pages = Number(values.pages);
  if (!Number.isSafeInteger(pages) || pages < 1) throw new Error("--pages 必須是正整數。");
  const keyword = values.keyword?.trim() || null;
  const output = resolve(values.output);
  const cases = new Map();

  for (let page = 1; page <= pages; page++) {
    if (page > 1) await delay(1500);
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { accept: "application/json", "content-type": "application/json", referer: sourceUrl },
      body: JSON.stringify({
        UsingPaging: true,
        NumberOfPerPage: pageSize,
        PageIndex: page,
        SortOrderInfos: [{ SortField: "CaseDate", SortOrder: "DESC" }],
        SearchTermInfos: [],
        Keyword: keyword,
        CityId: null,
        CaseDate: null,
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error(`第 ${page} 頁取得失敗（HTTP ${response.status}）。`);
    const { Detail, TotalPages } = readRows(await response.json());
    for (const row of Detail) {
      if (typeof row?.Id !== "string" || typeof row.Summary !== "string" || typeof row.CaseTitle !== "string") {
        throw new Error(`第 ${page} 頁出現無法辨識的案例。`);
      }
      cases.set(row.Id, {
        id: row.Id,
        title: row.CaseTitle,
        date: row.CaseDate ?? null,
        city: row.CityName ?? null,
        summary: row.Summary,
      });
    }
    if (page >= TotalPages || Detail.length === 0) break;
  }

  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, JSON.stringify({ sourceUrl, fetchedAt: new Date().toISOString(), keyword, cases: [...cases.values()] }, null, 2) + "\n", { flag: "wx" });
  console.log(`已匯出 ${cases.size} 筆案例至 ${output}`);
}

main().catch((error) => {
  console.error(error.code === "EEXIST" ? "輸出檔已存在，請用 --output 指定新的檔名。" : error.message);
  process.exitCode = 1;
});
