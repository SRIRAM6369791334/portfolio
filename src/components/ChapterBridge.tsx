export function ChapterBridge({
  act,
  tamil,
  line,
}: {
  act: string;
  tamil: string;
  line: string;
}) {
  return (
    <div className="chapter-bridge" data-bridge>
      <span
        className="chapter-bridge-stem chapter-bridge-stem--top"
        aria-hidden="true"
      />
      <div className="chapter-bridge-core">
        <span className="chapter-bridge-act">{act}</span>
        <span className="chapter-bridge-diamond" aria-hidden="true">
          ✦
        </span>
        <span className="chapter-bridge-ta" lang="ta">
          {tamil}
        </span>
        <p className="chapter-bridge-line">{line}</p>
      </div>
      <span
        className="chapter-bridge-stem chapter-bridge-stem--bottom"
        aria-hidden="true"
      />
    </div>
  );
}
