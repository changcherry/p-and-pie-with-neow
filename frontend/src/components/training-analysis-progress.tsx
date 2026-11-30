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
      <ul><li>看這次對話說了什麼</li><li>找出裡面的警訊</li><li>整理可以怎麼做</li></ul>
      <small>整理好會自動顯示，請先不要離開這一頁。</small>
    </section>
  );
}
