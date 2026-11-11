import { equipment } from "@/data/equipment";

export default function EquipmentPage() {
  return (
    <main className="bg-brand-light flex-1 px-4 py-12">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-brand-dark text-3xl font-bold">Equipment</h1>
        <p className="text-foreground/80 mt-2 max-w-2xl">
          Browse the hardware available in the lab.
        </p>

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {equipment.map((item) => (
            <li
              key={item.slug}
              className="border-brand flex flex-col rounded-lg border-t-4 bg-white p-6 shadow-sm"
            >
              <p className="text-accent text-xs font-semibold uppercase tracking-widest">
                {item.category}
              </p>
              <h2 className="text-brand-dark mt-2 text-lg font-semibold">
                {item.name}
              </h2>
              <p className="text-foreground/70 mt-2 flex-1 text-sm">
                {item.description}
              </p>

              <dl className="text-foreground/70 mt-4 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <dt className="font-semibold uppercase">Units</dt>
                  <dd className="text-brand-dark text-base font-semibold">
                    {item.quantity}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold uppercase">Max</dt>
                  <dd className="text-brand-dark text-base font-semibold">
                    {item.maxHours}h
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold uppercase">Where</dt>
                  <dd className="text-brand-dark text-sm font-semibold">
                    {item.location}
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
