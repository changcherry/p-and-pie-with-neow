export const dashboardSource = "https://165dashboard.tw/city-case-summary";

export const simulationCases = [
  {
    slug: "fake-investment",
    interfaceId: "investment",
    appName: "模擬投資 App",
    title: "查看投資帳戶",
    context: "你想把投資群組推薦的平台上顯示的獲利領出來。",
    preview: "帳面獲利　NT$8,000",
    openLabel: "申請出金",
    promptTitle: "出金審核",
    prompt: "平台通知你，必須先另外繳一筆費用，才能提領畫面上的獲利。",
    riskyLabel: "繼續辦理繳費",
    verifyLabel: "暫停並聯絡銀行查證",
    riskyFeedback: "先停在這一步。帳面數字可以由平台自行更改；要求另外付費才能出金，是這個案例的警訊。",
    safeFeedback: "你在付款前停下來查證了。可以保留出金要求的截圖，向銀行或 165 說明情況。",
    warning: "平台要求先另外付款，才肯讓你提領帳面獲利。",
    sourceName: "165 臺南市假投資案例（成大醫院轉載）",
    sourceUrl: "https://ga.hosp.ncku.edu.tw/p/404-1035-270920.php?Lang=zh-tw",
  },
  {
    slug: "phishing-sms",
    interfaceId: "sms",
    appName: "模擬簡訊 App",
    title: "收到帳號通知",
    context: "你平常用購物 App 幫家裡買東西。晚上剛下單，手機就收到一則自稱是平台寄來的帳號通知。",
    preview: "【帳號通知】偵測到你的帳號有異常登入。請於今晚完成帳號驗證，以免影響剛送出的訂單。",
    openLabel: "開啟簡訊中的頁面",
    promptTitle: "帳號驗證",
    prompt: "這個頁面要求提供帳號密碼及簡訊驗證碼。",
    riskyLabel: "繼續驗證",
    verifyLabel: "自行打開原本使用的 App 查詢",
    riskyFeedback: "先停在這一步。陌生頁面索取密碼和驗證碼，可能讓別人接管帳號。",
    safeFeedback: "你從自己熟悉的入口查詢。模擬 App 裡沒有待驗證通知，請勿在簡訊開啟的頁面交出資料。",
    warning: "自稱官方的通知把你帶到索取密碼及驗證碼的頁面。",
    sourceName: "165 臺南市騙取個人資料案例（成大醫院轉載）",
    sourceUrl: "https://ga.hosp.ncku.edu.tw/p/404-1035-273074.php?Lang=zh-tw",
  },
];

type BaseSimulation = (typeof simulationCases)[number];

type DashboardExercise = BaseSimulation & {
  caseId: string;
  caseTitle: string;
  caseDate: string;
  description: string;
  emailSubject?: string;
  safeActions: string[];
};

export const dashboardExercises: DashboardExercise[] = [
  {
    ...simulationCases[0],
    caseId: "385646427713310720",
    caseTitle: "投資群組推薦的 App：出金要先繳稅",
    caseDate: "2026-11-29",
    description: "短影音把你帶進投資群組，App 上的獲利看起來很可觀，直到你想提領。",
    context: "你看了理財短影音後加入投資群組。群組推薦的 App 顯示帳面獲利，今天你想試著出金。",
    promptTitle: "出金暫停",
    prompt: "你送出申請後，客服通知你：這筆出金需要先另外繳一筆稅金，才能解鎖。",
    riskyLabel: "依客服指示繼續繳稅",
    riskyFeedback: "練習停在付款前。原案例中，當事人繳了對方要求的稅金，仍然領不出款項，後來也無法聯絡對方。",
    warning: "客服要求另外繳稅才能解鎖出金；帳面獲利也無法證明資金可以領回。",
    safeActions: ["停止付款，保留群組對話和出金通知。", "自行從官方管道確認平台身分和稅務要求。", "若已付款，聯絡銀行並撥 165 查詢。"],
    sourceName: "165 打詐儀錶板 · 臺北市假投資案例",
    sourceUrl: dashboardSource,
  },
  {
    ...simulationCases[1],
    caseId: "385646427713310739",
    interfaceId: "email",
    appName: "模擬電子郵件",
    caseTitle: "電子發票載具歸戶通知",
    emailSubject: "請確認電子發票載具歸戶",
    caseDate: "2026-11-29",
    description: "一則通知說你的發票載具還沒歸戶，點開後卻要求輸入信用卡資訊。",
    context: "你最近把幾張電子發票存在載具裡。打開手機信箱時，看見一封提醒你辦理載具歸戶的郵件。",
    preview: "【載具通知】您的電子發票載具尚未完成歸戶。請開啟通知確認，以免影響發票權益。",
    openLabel: "開啟歸戶通知",
    promptTitle: "載具資料確認",
    prompt: "頁面要求你填寫個人資料與信用卡資訊，接著再輸入手機收到的驗證碼。",
    riskyLabel: "依頁面要求繼續驗證",
    verifyLabel: "另開官方電子發票服務查詢",
    riskyFeedback: "練習停在填寫資料前。原案例中，當事人交出卡片資訊和驗證碼後，收到銀行扣款通知。",
    safeFeedback: "你改從官方入口查詢載具狀態，可以避開通知導向的陌生驗證頁。",
    warning: "載具通知把你帶到要求信用卡資訊和簡訊驗證碼的陌生頁面。",
    safeActions: ["關閉陌生網頁，先別輸入卡片資訊或驗證碼。", "自行開啟財政部電子發票服務確認載具狀態。", "已輸入卡片資料時，盡快聯絡發卡銀行。"],
    sourceName: "165 打詐儀錶板 · 臺北市釣魚連結案例",
    sourceUrl: dashboardSource,
  },
  {
    ...simulationCases[1],
    caseId: "385646427713310737",
    interfaceId: "email",
    appName: "模擬電子郵件",
    caseTitle: "訂單付款失敗：客服要求共享畫面",
    emailSubject: "訂單付款失敗通知",
    caseDate: "2026-11-29",
    description: "收到付款失敗通知，點開客服後，對方要求你分享手機畫面。",
    context: "你最近在網路上買了東西。下午收到一封寫著「付款失敗」的郵件，說需要聯絡客服確認訂單。",
    preview: "您的訂單付款未完成。請開啟客服對話，客服人員將協助核對訂單。",
    openLabel: "開啟模擬客服對話",
    promptTitle: "客服要求共享畫面",
    prompt: "客服說需要查看你的手機畫面才能確認付款情況，請你開啟畫面共享。",
    riskyLabel: "依照要求共享畫面",
    verifyLabel: "自行打開購物 App 查詢訂單",
    riskyFeedback: "練習停在共享前。原案例中，當事人在對方指示下操作銀行 App，事後發現帳戶餘額減少。",
    safeFeedback: "你自行回到購物 App 查證，避開了郵件連結提供的假客服。",
    warning: "付款異常郵件將你導向陌生客服，對方再要求共享畫面。",
    safeActions: ["關閉陌生客服對話，避免開啟畫面共享。", "自行打開購物 App，從訂單頁查詢付款狀態。", "若已依指示操作銀行帳戶，立即聯絡銀行。"],
    sourceName: "165 打詐儀錶板 · 臺北市釣魚連結案例",
    sourceUrl: dashboardSource,
  },
];

export type SimulationExercise = (BaseSimulation & { caseId?: never }) | DashboardExercise;

export function findSimulationCase(slug: string | null, caseId?: string | null): SimulationExercise | undefined {
  if (caseId) return dashboardExercises.find((item) => item.slug === slug && item.caseId === caseId);
  return simulationCases.find((item) => item.slug === slug);
}
