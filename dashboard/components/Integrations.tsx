export default function Integrations() {
  const integrations = [
    "Whitepages",
    "Spokeo",
    "BeenVerified",
    "TruthFinder",
    "Intelius",
    "PeopleFinder",
    "FastPeopleSearch",
    "TruePeopleSearch",
  ];

  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <h2 className="mb-4 font-heading text-4xl font-bold text-zinc-900">Data Brokers We Monitor</h2>
          <div className="mx-auto mb-6 h-1 w-24 rounded-full bg-oo-accent" />
          <p className="mx-auto max-w-2xl text-xl text-zinc-600">
            We continuously scan and remove your data from 150-800+ data broker sites
          </p>
        </div>

        <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:grid-cols-8">
          {integrations.map((integration, index) => (
            <div
              key={index}
              className="group flex flex-col items-center justify-center rounded-3xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-300 hover:shadow-sm"
            >
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-3xl border border-zinc-200 bg-white">
                <div className="flex h-12 w-12 items-center justify-center rounded border border-zinc-200 bg-white">
                  <span className="text-xs text-zinc-600">Logo</span>
                </div>
              </div>
              <span className="text-center text-xs font-medium text-zinc-700">{integration}</span>
            </div>
          ))}
        </div>

        <p className="mt-12 text-center text-zinc-600">
          And <span className="font-semibold text-zinc-900">150-800+ more</span> depending on your tier
        </p>
      </div>
    </section>
  );
}
