export type Decision = { label: string; reply: string; feedback: string; safe: boolean };
export type Scenario = {
  slug: string;
  title: string;
  description: string;
  difficulty: string;
  symbol: string;
  tone: string;
  opening: string;
  pressure: string;
  phrases: string[];
  warnings: string[];
  safeActions: string[];
  sourceName: string;
  sourceUrl: string;
  updatedAt: string;
  interfaces: PracticeInterface[];
  decisions: Decision[];
};
export type PracticeInterface = "chat" | "investment" | "sms";

export const practiceInterfaces: { id: PracticeInterface; title: string; shortTitle: string; description: string; preview: string }[] = [
  { id: "chat", title: "聊天訊息", shortTitle: "聊天介面", description: "在熟悉的通訊對話裡，練習辨認親友、交友或客服話術。", preview: "像 LINE 對話的模擬畫面" },
  { id: "investment", title: "投資 APP", shortTitle: "投資介面", description: "查看虛構投資資訊與顧問訊息，練習辨認假投資邀約。", preview: "虛構行情與投資邀約" },
  { id: "sms", title: "簡訊收件匣", shortTitle: "簡訊介面", description: "在手機簡訊通知中，練習辨認假機關、假客服和釣魚連結。", preview: "手機簡訊列表模擬" },
];

const commonDecisionSet: Decision[] = [
  { label: "先停下來，找可信任的人一起確認", reply: "你先不要急著做決定，找家人一起確認。", feedback: "你先停止操作並找人商量，沒有獨自承受對方的壓力。", safe: true },
  { label: "用自己找到的官方電話或管道查證", reply: "我會自己找官方電話確認，不使用你給的聯絡方式。", feedback: "你透過自己找到的聯絡方式查證，降低被假客服或假機關帶著走的風險。", safe: true },
  { label: "拒絕提供資料或匯款，結束對話", reply: "我不會提供資料或匯款，現在先不談了。", feedback: "你拒絕交付資料或金錢，並停止受到催促。", safe: true },
  { label: "照對方說的繼續辦理", reply: "好，我現在就照你說的做。", feedback: "還沒有確認對方身分前，先不要依指示操作；可以停止對話並找人協助。", safe: false },
];

export const scenarios: Scenario[] = [
  {
    slug: "family-loan", title: "假冒親友借錢", description: "有人換了新電話，突然說急著借錢，還不讓你打原本的號碼。", difficulty: "入門 · 約 5 分鐘", symbol: "話", tone: "sage",
    opening: "阿姨，我是小杰，我換新手機了，現在有急事，可以先借我一筆錢嗎？", pressure: "我現在真的很趕，先不要打舊電話，也先別告訴家人。",
    phrases: ["我換了新號碼，你先加這個聯絡方式。", "我現在急用錢，先幫我匯過來。", "不要打原本的電話，也先別告訴其他人。"],
    warnings: ["突然改用新電話或通訊帳號", "聲稱有急事，催你立刻匯款", "阻止你用原本方式聯絡或找家人確認"],
    safeActions: ["先不要匯款或提供金融資料。", "用你原本存的電話回撥親友本人，或找另一位家人一起確認。", "有疑問時撥 165 詢問。"],
    sourceName: "內政部警政署－假親友換號借錢案例", sourceUrl: "https://police.npa.gov.tw/ch/app/data/doc?detailNo=1835&module=wg081&serno=dd792ceb-ea97-49cc-a487-4d43fb23ca0d", updatedAt: "2026-11-30", interfaces: ["chat", "sms"],
    decisions: commonDecisionSet,
  },
  {
    slug: "fake-investment", title: "假投資", description: "網友或群組保證賺錢、催你加入平台或加碼投資。", difficulty: "入門 · 約 5 分鐘", symbol: "利", tone: "warm",
    opening: "最近有個投資機會，老師說獲利很穩定，要不要加入群組看看？", pressure: "名額不多，先照客服給的帳戶入金，晚一點就來不及了。",
    phrases: ["保證獲利、穩賺不賠。", "加入投資群組，老師會帶你操作。", "先匯款入金、加碼，或用指定平台投資。", "帳面有獲利，但提領時又要再繳費。"],
    warnings: ["保證高獲利或宣稱穩賺不賠", "陌生人把你拉進投資群組或要求下載不明 App", "要求匯入指定帳戶或不斷加碼", "要領回本金時又要求先繳費"],
    safeActions: ["不要點陌生投資連結，也不要匯款或交出帳戶資料。", "自己查詢合法金融業者和投資資訊，別只相信群組截圖。", "先和家人、銀行或 165 確認。"],
    sourceName: "內政部警政署 165 全民防騙網－假投資詐騙手法", sourceUrl: "https://165.npa.gov.tw/article/9/9", updatedAt: "2026-11-30", interfaces: ["chat", "investment"],
    decisions: commonDecisionSet,
  },
  {
    slug: "fake-prosecutor", title: "假檢警", description: "有人假冒警察或檢察官，說你涉案，要你保密或交出錢財。", difficulty: "入門 · 約 5 分鐘", symbol: "警", tone: "rose",
    opening: "這裡是警察局，你的資料涉及案件，現在需要你配合確認。", pressure: "案件不能告訴家人，請依照電話指示處理帳戶。",
    phrases: ["你涉及刑案，現在要配合調查。", "這件事不能告訴家人，否則會影響辦案。", "把錢轉到安全帳戶，或依電話操作 ATM／網路銀行。"],
    warnings: ["用刑案或遭逮捕等說法讓你害怕", "要求保密、切斷親友聯繫或加入通訊群組", "要求轉帳、交出存摺或操作 ATM／網路銀行"],
    safeActions: ["公務機關不會要求把錢轉進所謂安全帳戶。", "掛斷電話，不回撥對方提供的號碼。", "自行撥 165 查證；有立即危險請撥 110。"],
    sourceName: "內政部警政署－常見詐欺六大手法", sourceUrl: "https://police.npa.gov.tw/ch/app/data/doc?detailNo=1183659903135256576&module=wg079&type=s", updatedAt: "2026-11-30", interfaces: ["chat", "sms"],
    decisions: commonDecisionSet,
  },
  {
    slug: "fake-customer-service", title: "假客服或網購退款", description: "有人假裝平台客服，說訂單或付款有問題，要你點連結或操作帳戶。", difficulty: "入門 · 約 5 分鐘", symbol: "購", tone: "sage",
    opening: "您好，我是購物平台客服，您的訂單付款設定好像有問題。", pressure: "為了幫您退款，請先點連結並依畫面指示操作網路銀行。",
    phrases: ["訂單設定錯誤，必須立刻處理。", "要退款請加入客服通訊帳號或點簡訊連結。", "依指示操作 ATM、網路銀行或提供驗證碼才能退款。"],
    warnings: ["陌生來電或訊息主動聯絡，稱訂單、付款設定有問題", "要求點連結、加私人通訊帳號或下載 App", "要求提供驗證碼、卡號，或操作 ATM／網路銀行"],
    safeActions: ["先不要點連結，也不要提供密碼、驗證碼或卡片資料。", "自己打開原本使用的購物平台或信用卡背面電話查詢。", "若已操作帳戶，立即聯絡銀行並撥 165。"],
    sourceName: "內政部警政署刑事警察局－假冒客服與解除分期詐騙", sourceUrl: "https://www.cib.npa.gov.tw/ch/app/news/view?id=1887&module=news&serno=19d0bb9c-908d-40fb-81fc-11a8e6522d57", updatedAt: "2026-11-30", interfaces: ["chat", "sms"],
    decisions: commonDecisionSet,
  },
  {
    slug: "phishing-sms", title: "釣魚簡訊", description: "簡訊假裝是政府或電信通知，催你點連結、補資料或繳費。", difficulty: "入門 · 約 5 分鐘", symbol: "訊", tone: "warm",
    opening: "您有一筆費用尚未處理，請點簡訊中的連結查看，避免服務受到影響。", pressure: "現在就要完成資料確認，點連結後輸入個人和信用卡資料即可。",
    phrases: ["假冒政府機關、電信業者或物流通知。", "用欠費、退費、帳戶異常催你立即處理。", "附上陌生連結，要求輸入個人或信用卡資料。"],
    warnings: ["訊息突然要求你處理欠費、領退款或解除異常", "連結網址看起來陌生或與官方網站不同", "要求輸入密碼、信用卡或其他個人資料"],
    safeActions: ["不要點連結、回覆訊息或提供個人資料。", "自行開啟官方 App 或輸入熟悉的官方網址查詢。", "不確定時撥 165 詢問；已輸入金融資料則聯絡銀行。"],
    sourceName: "內政部警政署 165 全民防騙網－如何辨識詐騙釣魚簡訊", sourceUrl: "https://165.npa.gov.tw/article/A/1514", updatedAt: "2026-11-30", interfaces: ["sms"],
    decisions: commonDecisionSet,
  },
  {
    slug: "romance-scam", title: "交友詐騙", description: "網路認識的人很快變親密，之後用急難或投資理由向你要錢。", difficulty: "入門 · 約 5 分鐘", symbol: "心", tone: "rose",
    opening: "認識你之後，我覺得我們特別投緣。最近我有一個投資機會想和你分享。", pressure: "我遇到一點急事，需要你幫忙匯款。先別跟家人說，他們不會了解。",
    phrases: ["短時間內說想交往、談結婚或說你是唯一懂他的人。", "以急難、旅費、包裹或投資為由借錢。", "要求保密、避免視訊或不讓你和親友討論。"],
    warnings: ["剛認識不久就快速建立親密關係", "沒見過面就以急難、投資等理由要求匯款", "不讓你查證身分，或要求對親友保密"],
    safeActions: ["不要匯款、買點數或提供帳戶資料。", "不要因為感情壓力保密；找信任的人討論並查證身分。", "保留對話紀錄，有疑問撥 165 詢問。"],
    sourceName: "內政部警政署刑事警察局－假愛情交友", sourceUrl: "https://www.cib.npa.gov.tw/ch/app/data/doc?detailNo=1909&module=wg116&serno=064fe6c9-ae2c-40d2-a7df-2e5a4223091f", updatedAt: "2026-11-30", interfaces: ["chat"],
    decisions: commonDecisionSet,
  },
];

export const dimensions = [["風險辨識",86],["冷靜判斷",78],["個資保護",92],["查證能力",84],["拒絕能力",76],["求助能力",74]] as const;
export const historyRecords = [{title:"假冒親友借錢",date:"2026 年 11 月 19 日",score:82,change:"+8"},{title:"假投資",date:"2026 年 11 月 16 日",score:74,change:"+5"},{title:"假檢警",date:"2026 年 11 月 12 日",score:69,change:"初次"}];
