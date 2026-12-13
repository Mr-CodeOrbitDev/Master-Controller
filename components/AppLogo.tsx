export default function AppLogo({ logo, name, size = 44 }: { logo: string | null; name: string; size?: number }) {
  const box = { width: size, height: size };
  if (logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logo} alt="" style={box} className="flex-none rounded-xl object-cover" />;
  }
  return (
    <span
      style={{ ...box, fontSize: size * 0.42 }}
      className="flex flex-none items-center justify-center rounded-xl bg-gradient-to-br from-brand to-[#7c6cff] font-display font-semibold text-white"
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}
