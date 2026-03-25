export default function AboutUs() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 md:px-12 py-32 text-center">
        <p className="text-foreground-muted text-xs tracking-[0.3em] uppercase mb-6">
          About Us
        </p>
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-light tracking-tight leading-[1.1] max-w-4xl">
          We make people think.
        </h1>
        <p className="mt-8 text-foreground-muted text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
          We are designers who like to create things that change the way
          you see the world. Things that make you question something, that
          make you reassess your understanding of what&apos;s around you.
        </p>
      </section>

      {/* About Leela */}
      <section className="px-6 md:px-12 lg:px-24 py-16 max-w-4xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
          About Leela
        </h2>
        <p className="text-foreground-muted leading-relaxed text-lg">
          Leela (l&#x12B;l&#x101;) in Sanskrit means &ldquo;play,&rdquo;
          &ldquo;sport,&rdquo; or &ldquo;pastime.&rdquo; It refers to the
          divine play of the cosmos, describing the universe as a joyful,
          spontaneous creation rather than a forced effort. As a name, it
          implies grace, spontaneity, and a carefree nature. It means
          &ldquo;the play of the universe.&rdquo;
        </p>
        <p className="text-foreground-muted leading-relaxed text-lg mt-6">
          We chose this name because the project is about exactly that:
          the playfulness of existence, the way everything around you
          influences you and you influence everything. Something that
          cannot be measured, only felt.
        </p>
      </section>

      {/* Team */}
      <section className="px-6 md:px-12 lg:px-24 py-24 md:py-32 max-w-4xl mx-auto">
        <div className="space-y-20">
          <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
            The Creators
          </h2>

          <div className="grid md:grid-cols-2 gap-16">
            <div>
              <h3 className="text-2xl md:text-3xl font-light tracking-tight mb-4">
                Katerina
              </h3>
              <p className="text-foreground-muted leading-relaxed text-lg">
                MHCID, University of Washington
              </p>
            </div>

            <div>
              <h3 className="text-2xl md:text-3xl font-light tracking-tight mb-4">
                Chandana
              </h3>
              <p className="text-foreground-muted leading-relaxed text-lg">
                MHCID, University of Washington
              </p>
            </div>
          </div>

          <div className="max-w-3xl mx-auto">
            <p className="text-foreground-muted leading-relaxed text-lg">
              We are students in the Master of Human-Computer Interaction
              and Design program at the University of Washington. We are
              passionate about designing experiences that don&apos;t just
              function well but make people feel something.
              Experiences that shift perspective, even slightly.
            </p>
            <p className="text-foreground-muted leading-relaxed text-lg mt-6">
              Leela started as a question in a studio class and became
              something we couldn&apos;t stop thinking about. We haven&apos;t
              built the final thing yet. We&apos;ve bodystormed the
              interaction, explored what feels natural in nature, and
              prototyped the experience in TouchDesigner to make it feel
              real before it is real. The idea is simple: reveal what is
              already there so that people can experience it.
            </p>
            <p className="text-foreground-muted leading-relaxed text-lg mt-6">
              We are looking for collaborators, researchers, technologists,
              and anyone who shares the belief that the relationship between
              humans and the living world can be deeper, richer, and more
              present. If this resonates with you, we&apos;d love to hear
              from you.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
