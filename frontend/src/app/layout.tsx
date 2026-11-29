import type { Metadata } from "next";
import "./globals.css";
import "./design-refresh.css";
export const metadata:Metadata={title:"善盾｜長者防詐情境練習",description:"先認識常見詐騙，再用生活化對話練習查證與求助。",openGraph:{title:"善盾｜長者防詐情境練習",description:"先認識常見詐騙，再練習安全應對。",type:"website"},other:{"page-type":"software","site-kind":"software"}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="zh-Hant" data-type="software" data-radius="soft" data-buttons="solid" className="m-enter"><body>{children}</body></html>}
