import type { ReactNode } from "react";

type ScenarioMarkProps = { slug: string };

const marks: Record<string, ReactNode> = {
  "family-loan": <>
    <path d="M27 27.5c1.2-1.3 3.2-1.3 4.5 0l4.2 4.2c1.3 1.3 1.3 3.3 0 4.6l-2.4 2.4c2.5 4.2 5.9 7.6 10.1 10.1l2.4-2.4c1.3-1.3 3.3-1.3 4.6 0l4.2 4.2c1.3 1.3 1.3 3.3 0 4.5l-2 2c-1.8 1.8-4.6 2.3-7 1.2-10.7-4.9-19-13.2-23.9-23.9-1.1-2.4-.6-5.2 1.2-7l2.1-1.9Z" />
    <path className="scenario-mark-accent" d="m48 23 3.4 3.4 6.8-7" />
  </>,
  "fake-investment": <>
    <path d="M22 55h37" />
    <path d="M27 50V39h8v11M38 50V31h8v19M49 50V25h8v25" />
    <circle className="scenario-mark-fill" cx="27" cy="25" r="8" />
    <path d="M27 21v8m-2.5-6h4a2 2 0 0 1 0 4h-3" />
  </>,
  "fake-prosecutor": <>
    <path d="m40 17 18 7v14c0 12-7.3 21-18 26-10.7-5-18-14-18-26V24l18-7Z" />
    <path className="scenario-mark-accent" d="m32 39 5.5 5.5L48 33" />
    <path d="M40 17v9" />
  </>,
  "romance-scam": <>
    <path d="M40 57S19 45.2 19 31.5C19 24.6 24 20 30.2 20c4.4 0 7.8 2.4 9.8 6 2-3.6 5.4-6 9.8-6C56 20 61 24.6 61 31.5 61 45.2 40 57 40 57Z" />
    <path className="scenario-mark-accent" d="M40 33v12m-5.5-6H46" />
  </>,
};

export function ScenarioMark({ slug }: ScenarioMarkProps) {
  return <svg className={`scenario-mark scenario-mark-${slug}`} viewBox="0 0 80 80" fill="none" aria-hidden="true">
    <circle className="scenario-mark-ground" cx="40" cy="40" r="31" />
    <g className="scenario-mark-drawing" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      {marks[slug] ?? marks["family-loan"]}
    </g>
  </svg>;
}
