export default function Background() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none bg-zinc-950">
      <div
        className="absolute inset-x-0 top-0 h-80"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(20, 184, 166, 0.08), transparent 70%)",
        }}
      />
    </div>
  );
}
