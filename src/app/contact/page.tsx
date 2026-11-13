const contacts = [
  {
    name: "James Philp",
    role: "Lecturer",
    email: "j.m.n.philp1@rgu.ac.uk",
  },
];

export default function ContactPage() {
  return (
    <main className="bg-brand-light flex-1 px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-brand-dark text-3xl font-bold">Contact</h1>
        <p className="text-foreground/80 mt-2">
          Get in touch with the team below.
        </p>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {contacts.map((contact) => (
            <li
              key={contact.email}
              className="border-brand rounded-lg border-l-4 bg-white p-6 shadow-sm"
            >
              <h2 className="text-brand-dark text-lg font-semibold">
                {contact.name}
              </h2>
              <p className="text-foreground/70 text-sm">{contact.role}</p>
              <a
                href={`mailto:${contact.email}`}
                className="text-brand hover:text-accent mt-3 inline-block break-all hover:underline"
              >
                {contact.email}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
