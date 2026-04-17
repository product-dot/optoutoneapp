export default function TargetAudience() {
  const personas = [
    {
      title: "The Exposed Individual",
      description: "Just Googled yourself and saw your address? Get it removed quickly and effectively.",
      emoji: "🔍",
    },
    {
      title: "The Head of Household",
      description: "Worried about your spouse and kids? Set and forget solution for the whole family with proof.",
      emoji: "👨‍👩‍👧‍👦",
    },
    {
      title: "The Creator / Executive",
      description: "High risk of doxxing? Need DMCA takedowns for stolen content. Get dedicated human support.",
      emoji: "👔",
    },
  ];

  return (
    <section className="bg-oo-warm py-12 sm:py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center sm:mb-12 md:mb-16">
          <h2 className="mb-3 font-heading text-2xl font-bold text-zinc-900 sm:mb-4 sm:text-3xl md:text-4xl">For Who?</h2>
          <div className="mx-auto mb-4 h-1 w-24 rounded-full bg-oo-accent sm:mb-6" />
          <p className="mx-auto max-w-2xl px-4 text-base text-zinc-600 sm:text-lg md:text-xl">
            OptOutOne is designed for anyone who values their privacy
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 sm:gap-8 md:grid-cols-3">
          {personas.map((persona, index) => (
            <div key={index} className="group flex h-full flex-col text-center">
              <div className="relative mb-6">
                <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-full border border-zinc-200 bg-white shadow-sm transition-transform duration-300 group-hover:scale-105 sm:h-40 sm:w-40">
                  <div className="text-4xl transition-transform duration-300 group-hover:scale-110 sm:text-6xl">
                    {persona.emoji}
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm transition-colors group-hover:border-zinc-300 sm:p-6">
                <h3 className="mb-2 font-heading text-lg font-semibold text-zinc-900 sm:mb-3 sm:text-xl">
                  {persona.title}
                </h3>
                <p className="flex-1 text-sm text-zinc-600 sm:text-base">{persona.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
