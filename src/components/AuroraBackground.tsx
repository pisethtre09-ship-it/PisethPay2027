export function AuroraBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#060913]"
    >
      {/* Subtle radial top vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.09),transparent_55%)]" />

      {/* Drifting Aurora Mesh Orbs */}
      <div
        className="aurora-orb-1 absolute -top-[18%] -left-[10%] h-[560px] w-[560px] rounded-full opacity-35 blur-[130px] will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(16,185,129,0.55) 0%, rgba(6,95,70,0.2) 55%, transparent 75%)",
        }}
      />

      <div
        className="aurora-orb-2 absolute top-[12%] -right-[12%] h-[620px] w-[620px] rounded-full opacity-30 blur-[140px] will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(37,99,235,0.5) 0%, rgba(30,58,138,0.22) 55%, transparent 75%)",
        }}
      />

      <div
        className="aurora-orb-3 absolute -bottom-[20%] left-[25%] h-[540px] w-[540px] rounded-full opacity-25 blur-[140px] will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(99,102,241,0.45) 0%, rgba(15,118,110,0.2) 55%, transparent 75%)",
        }}
      />

      {/* Crisp dark fine grid texture */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />
    </div>
  );
}
