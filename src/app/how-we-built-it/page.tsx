export default function HowWeBuiltIt() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 md:px-12 py-32 text-center">
        <p className="text-foreground-muted text-xs tracking-[0.3em] uppercase mb-6">
          How We Built It
        </p>
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-light tracking-tight leading-[1.1] max-w-4xl">
          From question
          <br />
          <span className="text-foreground-muted">to feeling.</span>
        </h1>
        <p className="mt-8 text-foreground-muted text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
          We started with a question: what would it feel like to hear
          what a tree hears? Then we went outside and tried to find out.
        </p>
      </section>

      {/* Process */}
      <section className="px-6 md:px-12 lg:px-24 py-24 md:py-32 max-w-6xl mx-auto">
        <div className="space-y-24">
          {/* Bodystorming */}
          <div className="max-w-2xl">
            <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-4">
              Step 1
            </div>
            <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
              Bodystorming
            </h2>
            <p className="text-foreground-muted leading-relaxed text-lg">
              Before we touched any technology, we went to the trees. We
              stood next to them, walked around them, reached toward them.
              We asked ourselves: what feels natural here? What would a
              person instinctively do? We discovered that the most powerful
              interactions came from the simplest gestures &mdash; stillness,
              looking, reaching out with an open hand. We didn&apos;t want to
              design an interface. We wanted to discover one.
            </p>
          </div>

          {/* TouchDesigner */}
          <div className="max-w-2xl ml-auto">
            <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-4">
              Step 2
            </div>
            <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
              Prototyping in TouchDesigner
            </h2>
            <p className="text-foreground-muted leading-relaxed text-lg">
              To understand what this experience could feel like before it
              existed in the real world, we built interactive prototypes in
              TouchDesigner. This let us explore the visual language of
              bioluminescent particles, test cursor-as-light metaphors, and
              feel the responsiveness of sound reacting to movement. It
              gave us a truly interactive canvas where we could iterate on
              the feeling, not just the function.
            </p>
          </div>
        </div>
      </section>

      {/* Key interaction moments */}
      <section className="px-6 md:px-12 lg:px-24 py-24 md:py-32 border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-16 text-center">
            Key interaction moments
          </h2>

          <div className="grid md:grid-cols-2 gap-16 md:gap-24">
            <div>
              <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-4">
                Approach
              </div>
              <h3 className="text-xl md:text-2xl font-light tracking-tight mb-4">
                Be still
              </h3>
              <p className="text-foreground-muted leading-relaxed">
                Walk up to a tree. Wait. The interaction begins with
                stillness &mdash; you have to be present before the tree
                begins to sound. This deliberate pause is not a limitation.
                It is the experience.
              </p>
            </div>

            <div>
              <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-4">
                Listen
              </div>
              <h3 className="text-xl md:text-2xl font-light tracking-tight mb-4">
                Looking is listening
              </h3>
              <p className="text-foreground-muted leading-relaxed">
                The tree hums &mdash; a low, whole sound. Where you look
                matters. Like spatial audio, the sound adjusts to the
                position of your head. Move your attention up and the tone
                lifts. Look down and you hear the roots.
              </p>
            </div>

            <div>
              <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-4">
                Explore
              </div>
              <h3 className="text-xl md:text-2xl font-light tracking-tight mb-4">
                Palm up to isolate
              </h3>
              <p className="text-foreground-muted leading-relaxed">
                Hold your palm up and move through the tree. You can isolate
                different portions of the sound by moving your hand over
                different parts &mdash; roots, trunk, canopy. Each layer has
                its own character.
              </p>
            </div>

            <div>
              <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-4">
                Select
              </div>
              <h3 className="text-xl md:text-2xl font-light tracking-tight mb-4">
                Close your fist
              </h3>
              <p className="text-foreground-muted leading-relaxed">
                Close your palm into a fist to start selecting. Drag up or
                down to expand your selection. To cancel, open your hand
                and push it off to the side &mdash; the way you&apos;d brush
                something away in the real world.
              </p>
            </div>

            <div>
              <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-4">
                Connect
              </div>
              <h3 className="text-xl md:text-2xl font-light tracking-tight mb-4">
                Tree to tree
              </h3>
              <p className="text-foreground-muted leading-relaxed">
                Release your selection into an open palm and carry that
                connection to another tree. Connect different trees &mdash;
                or different sections of trees &mdash; to compose music on
                the spot. This is yours to keep.
              </p>
            </div>

            <div>
              <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-4">
                Capture
              </div>
              <h3 className="text-xl md:text-2xl font-light tracking-tight mb-4">
                Hand to heart
              </h3>
              <p className="text-foreground-muted leading-relaxed">
                When you&apos;re ready, stand at the center of your creation.
                The sound strings roll into a sphere. Hand to heart captures
                it. Revisit your compositions on the sonified map &mdash; a
                spatial record of what you made, where you made it.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What's next */}
      <section className="px-6 md:px-12 lg:px-24 py-24 md:py-32 border-t border-white/[0.06]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-8">
            What comes next
          </h2>
          <p className="text-foreground-muted leading-relaxed text-lg">
            We don&apos;t know yet what technology will house the final
            visualization. We would like to wait for technology to catch
            up to the idea. We are hoping to connect with people who can
            bring this concept to reality &mdash; to talk about making
            this into an installation, to collaborate with artists like
            Skooby Laposky who have already begun listening to trees. We
            don&apos;t know what shape it will take or where it goes from
            here. We just hope it changed something in you.
          </p>
        </div>
      </section>
    </div>
  );
}
