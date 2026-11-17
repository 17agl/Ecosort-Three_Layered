export default function PriorityBadge({ priority }) {
  const norm = (priority || "").toLowerCase();

  let className = "badge badge-p3";
  let label = priority || "P3 - Standard";

  if (norm.includes("p1") || norm.includes("immediate") || norm.includes("critical")) {
    className = "badge badge-p1";
    label = "P1 Immediate";
  } else if (norm.includes("p2") || norm.includes("high")) {
    className = "badge badge-p2";
    label = "P2 High";
  } else if (norm.includes("p3") || norm.includes("standard") || norm.includes("medium")) {
    className = "badge badge-p3";
    label = "P3 Standard";
  }

  return (
    <span className={className}>
      {label}
    </span>
  );
}
