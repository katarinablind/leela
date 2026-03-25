export default function WhyThisMatters() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 md:px-12 py-32 text-center">
        <p className="text-foreground-muted text-xs tracking-[0.3em] uppercase mb-6">
          Why This Matters
        </p>
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-light tracking-tight leading-[1.1] max-w-4xl">
          Everything speaks.
          <br />
          <span className="text-foreground-muted">
            We just forgot how to listen.
          </span>
        </h1>
      </section>

      {/* Content */}
      <section className="px-6 md:px-12 lg:px-24 py-24 md:py-32 max-w-6xl mx-auto">
        <div className="space-y-24">
          {/* The language problem */}
          <div className="max-w-2xl">
            <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
              &ldquo;The woods&rdquo;
            </h2>
            <p className="text-foreground-muted leading-relaxed text-lg">
              We call a clump of trees &ldquo;the woods.&rdquo; A single word
              that reduces living, communicating entities to material,
              things to be measured, harvested, walked through. But what if a
              tree isn&apos;t a thing? Peter Wohlleben writes about trees that
              nurse their sick neighbors, that share nutrients through
              underground networks, that grieve when companions fall. Suzanne
              Simard discovered that mother trees recognize their own kin and
              send them extra carbon through fungal pathways. These are not
              metaphors. These are measured, documented behaviors happening
              beneath every forest floor, right now.
            </p>
          </div>

          {/* Interconnection */}
          <div className="max-w-2xl ml-auto">
            <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
              Nothing exists alone
            </h2>
            <p className="text-foreground-muted leading-relaxed text-lg">
              This is not just about trees. It&apos;s about the fact that we
              forget how interconnected everything is, how your
              environment isn&apos;t something around you, but something that
              runs through you. David George Haskell sat beneath a single
              square meter of forest for a year and found entire worlds of
              relationship: fungi, bacteria, insects, weather, light, all
              shaping each other continuously. Rebecca Tamas writes about the
              strangeness of being human among non-human others, how
              our separateness is an illusion we maintain out of habit.
            </p>
          </div>

          {/* Silence doesn't exist */}
          <div className="max-w-2xl">
            <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
              Does silence exist?
            </h2>
            <p className="text-foreground-muted leading-relaxed text-lg">
              John Cage, one of the most influential composers of the 20th
              century, walked into an anechoic chamber, a room
              designed to be completely silent, and heard two sounds:
              his nervous system and his blood circulating. He concluded that
              silence is impossible. Sound is never absent. There is always
              a voice. We are simply not paying attention. This is the
              premise of Leela: not to create something new, but to
              reveal what was already there.
            </p>
          </div>

          {/* Leela */}
          <div className="max-w-2xl ml-auto">
            <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
              Leela
            </h2>
            <p className="text-foreground-muted leading-relaxed text-lg">
              In Sanskrit, leela means the playful, spontaneous unfolding of
              existence. The play of the universe. Not performance,
              not entertainment, but the joyful way that everything
              participates in everything else. The wind moves the leaves,
              the leaves scatter the light, the light feeds the soil. This
              project is our way of making that play audible. Of showing
              that your presence matters, that your movement through a
              space changes it, that something that cannot be measured can
              still be felt.
            </p>
          </div>

          {/* Hidden Life */}
          <div className="max-w-2xl">
            <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
              The hidden life
            </h2>
            <p className="text-foreground-muted leading-relaxed text-lg">
              Skooby Laposky&apos;s{" "}
              <a
                href="https://hiddenliferadio.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline underline-offset-4 decoration-foreground-muted/30 hover:decoration-foreground/50 transition-colors"
              >
                Hidden Life Radio
              </a>{" "}
              has been sonifying trees since 2021, attaching sensors
              to capture bioelectrical signals and transforming them into
              continuous, generative music that responds to weather, season,
              and time of day. The trees are not subjects being observed.
              They are collaborators. Lucy Jones writes in{" "}
              <em>Losing Eden</em> that our minds need the wild, that
              disconnection from nature is not just an ecological crisis but
              a psychological one. We believe the first step back is
              learning to listen.
            </p>
          </div>

          {/* What we hope */}
          <div className="max-w-2xl ml-auto">
            <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
              Your presence is the instrument
            </h2>
            <p className="text-foreground-muted leading-relaxed text-lg">
              We are designers who like to make people think, to
              create things that change the way you experience something,
              that make you question what you thought you knew. This project
              is not about anthropomorphizing nature. It is about showing
              that everything plays a part and influences everything else,
              and that your existence makes a difference too. The sound
              changes with movement of people. That place will sound
              different every time you go back. That&apos;s the beauty
              of it.
            </p>
          </div>
        </div>
      </section>

      {/* Reading list */}
      <section className="px-6 md:px-12 lg:px-24 py-24 md:py-32 border-t border-white/[0.06]">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-10 text-center">
            Further reading
          </h2>
          <ul className="space-y-4 text-foreground-muted text-lg leading-relaxed">
            <li>
              <em>The Hidden Life of Trees</em> by Peter Wohlleben
            </li>
            <li>
              <em>Finding the Mother Tree</em> by Suzanne Simard
            </li>
            <li>
              <em>The Songs of Trees</em> by David George Haskell
            </li>
            <li>
              <em>The Overstory</em> by Richard Powers
            </li>
            <li>
              <em>Losing Eden: Why Our Minds Need the Wild</em> by Lucy
              Jones
            </li>
            <li>
              <em>Strangers: Essays on the Human and Nonhuman</em> by
              Rebecca Tamas
            </li>
            <li>
              <em>Thoreau and the Language of Trees</em> by Richard
              Higgins
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
