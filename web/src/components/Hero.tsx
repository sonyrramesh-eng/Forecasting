interface HeroProps {
  eyebrow: string;
  title: string;
  subtitle: string;
}

export function Hero({ eyebrow, title, subtitle }: HeroProps) {
  return (
    <section
      className="relative mb-6 overflow-hidden rounded-[22px] border border-[rgba(66,232,245,0.28)] px-6 py-6 shadow-[0_18px_55px_rgba(0,0,0,0.25),inset_0_1px_rgba(255,255,255,0.05)] sm:px-8 sm:py-7"
      style={{
        background: 'linear-gradient(115deg, rgba(19, 48, 79, 0.95), rgba(26, 31, 67, 0.92))',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-14 -top-28 h-60 w-60 rounded-full bg-[rgba(66,232,245,0.13)] blur-xl"
      />
      <div className="relative z-10">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#54eaf3]">
          {eyebrow}
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-white sm:text-[34px] sm:leading-tight">
          <span aria-hidden="true" className="mr-2">
            🦟
          </span>
          {title}
        </h1>
        <p className="mt-1.5 max-w-3xl text-[13px] leading-relaxed text-[#a9c5e6]">
          {subtitle}
        </p>
      </div>
    </section>
  );
}
