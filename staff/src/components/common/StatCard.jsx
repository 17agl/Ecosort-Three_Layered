export default function StatCard({ title, value, unit = "", subtitle, icon: IconComponent, color = "#1b5e20", trend }) {
  return (
    <div
      className="card"
      style={{
        padding: "16px 18px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        minWidth: "140px"
      }}
    >
      <div>
        <p
          style={{
            fontSize: "12px",
            fontWeight: "600",
            color: "var(--text-secondary)",
            textTransform: "uppercase",
            letterSpacing: "0.03em",
            marginBottom: "4px"
          }}
        >
          {title}
        </p>
        <div style={{ display: "flex", alignItems: "baseline", gap: "4px" }}>
          <span
            style={{
              fontSize: "24px",
              fontWeight: "800",
              color: "var(--text-main)",
              letterSpacing: "-0.02em"
            }}
          >
            {value}
          </span>
          {unit && (
            <span style={{ fontSize: "12px", fontWeight: "600", color: "var(--text-muted)" }}>
              {unit}
            </span>
          )}
        </div>
        {subtitle && (
          <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
            {subtitle}
          </p>
        )}
      </div>

      {IconComponent && (
        <div
          style={{
            width: "42px",
            height: "42px",
            borderRadius: "12px",
            backgroundColor: `${color}15`,
            color: color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0
          }}
        >
          <IconComponent size={22} color={color} />
        </div>
      )}
    </div>
  );
}
