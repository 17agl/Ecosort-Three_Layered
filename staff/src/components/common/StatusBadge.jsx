export default function StatusBadge({ status }) {
  const norm = (status || "").toLowerCase();

  let className = "badge badge-pending";
  let label = status || "Pending";

  if (norm.includes("in-progress") || norm.includes("progress")) {
    className = "badge badge-in-progress";
    label = "In-Progress";
  } else if (norm.includes("resolved") || norm.includes("complete")) {
    className = "badge badge-resolved";
    label = "Completed";
  } else if (norm.includes("overdue")) {
    className = "badge badge-overdue";
    label = "Overdue";
  } else if (norm.includes("assigned")) {
    className = "badge badge-pending";
    label = "Assigned";
  }

  return (
    <span className={className}>
      <span
        style={{
          width: "6px",
          height: "6px",
          borderRadius: "50%",
          backgroundColor: "currentColor"
        }}
      />
      {label}
    </span>
  );
}
