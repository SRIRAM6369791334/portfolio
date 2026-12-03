const grades = ["dawn", "muhurtham", "golden-hour", "night"] as const;

export function DayGrade() {
  return (
    <div className="day-grade" aria-hidden="true">
      {grades.map((grade) => (
        <div className="day-grade-layer" key={grade} data-color-grade={grade} />
      ))}
    </div>
  );
}
