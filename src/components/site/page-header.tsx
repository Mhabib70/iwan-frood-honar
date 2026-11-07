import { Container } from "./container";
import { ArchOutline } from "./arch";
import { Reveal } from "./reveal";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  lead?: string;
}

/** Compact editorial header used by interior views. */
export function PageHeader({ eyebrow, title, lead }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-white">
      <ArchOutline
        className="pointer-events-none absolute -top-24 start-4 h-[420px] w-[300px] text-brand/[0.07]"
        strokeWidth={1.2}
      />
      <Container className="relative py-12 lg:py-16">
        <Reveal>
          <p className="flex items-center gap-2.5 text-sm font-semibold text-brand">
            <span className="inline-block h-px w-8 bg-gold" />
            {eyebrow}
          </p>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold leading-[1.5] text-ink md:text-[2.6rem] md:leading-[1.45]">
            {title}
          </h1>
          {lead ? (
            <p className="mt-5 max-w-2xl text-[15px] leading-8 text-ink-soft md:text-base">
              {lead}
            </p>
          ) : null}
        </Reveal>
      </Container>
    </section>
  );
}
