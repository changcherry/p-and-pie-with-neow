import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { scenarios } from "@/lib/demo-data";
import { dashboardExercises, findSimulationCase } from "@/lib/simulation-cases";

const interfaces = [
  { id: "chat", title: "LINE 類型聊天室", symbol: "聊", tone: "sage", description: "閱讀對方傳來的訊息，選擇你會怎麼回覆。" },
  { id: "investment", title: "投資 App", symbol: "股", tone: "warm", description: "查看投資帳戶，操作出金並判斷平台的要求。" },
  { id: "sms", title: "簡訊收件匣", symbol: "訊", tone: "rose", description: "查看收到的簡訊，決定要開啟通知還是另行查證。" },
  { id: "email", title: "電子郵件", symbol: "信", tone: "sage", description: "查看郵件主旨和寄件者，決定要開啟連結還是另行查證。" },
];

export default async function Page({ searchParams }: {
  searchParams: Promise<{ interface?: string | string[] }>;
}) {
  const selectedId = (await searchParams).interface;
  const selected = interfaces.find(({ id }) => id === selectedId) ?? interfaces[0];
  const matchingScenarios = scenarios.filter(
    ({ slug }) => (findSimulationCase(slug)?.interfaceId ?? "chat") === selected.id,
  );

  return (
    <AppShell current="情境練習">
      <div className="inner scam-guide">
        <header className="page-title compact">
          <h1>情境練習</h1>
          <p>先選擇要操作的 App，再選一個情境開始練習。</p>
        </header>
        <nav className="scam-type-picker" aria-label="選擇練習介面">
          {interfaces.map((item) => (
            <Link key={item.id} href={`/scenarios?interface=${item.id}`}
              aria-current={item.id === selected.id ? "true" : undefined}>
              {item.title}
            </Link>
          ))}
        </nav>
        <article className="scam-guide-card">
          <div className="scam-guide-heading">
            <span className={`symbol ${selected.tone}`} aria-hidden="true">{selected.symbol}</span>
            <div>
              <h2>{selected.title}</h2>
              <p>{selected.description}</p>
            </div>
          </div>
          <section aria-labelledby="practice-scenarios">
            <h3 id="practice-scenarios">可練習的情境</h3>
            {matchingScenarios.map(({ slug, title, description }) => (
              <Link className="practice-scenario-link" key={slug} href={`/training?scenario=${slug}`}>
                <div>
                  <strong>{title}</strong>
                  <p>{description}</p>
                </div>
                <span aria-hidden="true">→</span>
              </Link>
            ))}
            {dashboardExercises.filter(({ interfaceId }) => interfaceId === selected.id).map((exercise) => (
              <Link className="practice-scenario-link" key={exercise.caseId}
                href={`/training?scenario=${exercise.slug}&case=${exercise.caseId}`}>
                <div><strong>{exercise.caseTitle}</strong><p>{exercise.description}</p><small>165 案例改編</small></div>
                <span aria-hidden="true">→</span>
              </Link>
            ))}
          </section>
        </article>
      </div>
    </AppShell>
  );
}
