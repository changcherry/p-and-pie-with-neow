import Image from "next/image";

export function TrainingAnalysisProgress() {
  return (
    <section className="analysis-progress" role="status" aria-live="polite" aria-label="正在整理這次練習">
      <div className="analysis-progress-heading">
        <span className="analysis-cat" aria-hidden="true">
          {[1, 2, 3].map((frame) => (
            <Image key={frame} className="analysis-cat-frame" src={`/brand/waiting-cat-${frame}.png`} alt="" width={72} height={72} />
          ))}
        </span>
        <div>
          <strong>對話完成，正在整理練習回饋</strong>
          <p>稍等一下，馬上會看到這種情況的警訊和應對方法。</p>
        </div>
      </div>
      <div className="analysis-progress-track" role="progressbar" aria-label="回饋整理進度" aria-valuetext="處理中">
        <span className="analysis-progress-fill" />
        <span className="analysis-fish" aria-hidden="true">
          <Image src="/brand/loading-fish.png" alt="" width={84} height={49} />
        </span>
      </div>
      <ul><li>整理對話中出現的情況</li><li>對照資料中的主要警訊</li><li>準備安全處理方式</li></ul>
      <small>整理完成後會自動顯示結果，請先留在此頁面。</small>
    </section>
  );
}
