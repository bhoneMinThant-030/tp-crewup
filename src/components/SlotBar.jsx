// Thin bar showing how many slots are filled, e.g. filled=1 total=3 -> one third full
const SlotBar = ({ filled, total }) => {
  const percent = total === 0 ? 0 : Math.round((filled / total) * 100);
  const isFull = filled >= total;

  return (
    <div
      role="progressbar"
      aria-valuenow={filled}
      aria-valuemin={0}
      aria-valuemax={total}
      className="h-1.5 w-full overflow-hidden rounded-full bg-subtle"
    >
      {/* inner bar: width = percent filled; green when full, blue otherwise */}
      <div
        className={`h-full rounded-full ${isFull ? "bg-build" : "bg-cobalt"}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
};

export default SlotBar;
