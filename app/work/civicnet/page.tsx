import type { Metadata } from "next";
import DemoButton from "@/components/demo-button";
import DemoDialog from "@/components/demo-dialog";
import Footer from "@/components/footer";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Image from "next/image";

const title = "CivicNet case study | Sufyan Kamil";
const description =
  "How I designed, built and shipped CivicNet, a Flutter app that matches people who need help with neighbours who can give it.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/work/civicnet" },
  openGraph: { type: "article", url: "/work/civicnet", siteName: "Sufyan Kamil", title, description, images: ["/opengraph-image"] },
  twitter: { card: "summary_large_image", title, description, images: ["/twitter-image"] },
};

const facts = [
  ["My role", "Everything: design, app, backend and release"],
  ["Status", "On the App Store since July 2026"],
  ["App", "Flutter, in English and Hindi"],
  ["Backend", "Supabase, Postgres with pgvector, Gemini, Firebase"],
];

const steps = [
  ["Ask", "Type or say what you need. AI can fill in the category and urgency."],
  ["Match", "The app suggests neighbours whose skills fit, and shows how far away they are."],
  ["Accept", "Helpers offer, and you choose one."],
  ["Finish", "Agree the details in chat, then leave a rating."],
];

const locationAccess = [
  ["Any signed-in neighbour", "A point rounded to about 110 m"],
  ["The helper you accept", "Your exact location"],
  ["Anyone you have blocked", "No alert"],
];

export default function CivicnetCaseStudy() {
  return (
    <div className="min-h-screen bg-background">
      <header className="container mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
        <a href="/#projects" className="flex items-center gap-2 font-semibold hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All projects
        </a>
        <ThemeToggle />
      </header>

      <main className="container mx-auto max-w-5xl px-4 pb-20">
        <div className="grid items-center gap-10 py-8 md:grid-cols-[1fr_auto] md:gap-16 md:py-14">
          <div>
            <h1 className="text-4xl font-black leading-[1.08] tracking-tight [text-wrap:balance] md:text-6xl">
              CivicNet: finding the neighbour who can help
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Moving two boxes, fixing a leaking tap, getting a router back online. Jobs like these are small for the right
              neighbour. The hard part is finding that person, so I built an app that does.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <DemoButton id="civicnet" />
              <OutLink href="https://apps.apple.com/app/id6761416586">App Store</OutLink>
              <OutLink href="https://www.civicnet.app">Website</OutLink>
            </div>
          </div>
          <Image
            src="/projects/civicnet_request.webp"
            alt="A CivicNet request, Need Help Shifting 2 Boxes, with its map, description and nearby helpers"
            width={400}
            height={869}
            priority
            className="mx-auto w-56 rounded-[2.2rem] border-[6px] border-zinc-800 shadow-2xl md:w-64"
          />
        </div>

        <dl className="grid gap-x-10 gap-y-6 border-y py-8 sm:grid-cols-2">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-semibold">{value}</dd>
            </div>
          ))}
        </dl>

        <Section title="How it works">
          <ol className="grid gap-6 sm:grid-cols-2">
            {steps.map(([name, text], i) => (
              <li key={name} className="flex gap-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary font-bold text-primary-foreground">{i + 1}</span>
                <div>
                  <h3 className="font-bold">{name}</h3>
                  <p className="mt-1 text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section title="Matching by meaning, not keywords">
          <p>
            People describe a problem, not the skill that solves it. Someone writes &ldquo;water is coming through my kitchen
            ceiling&rdquo;, while the neighbour who can help has listed &ldquo;plumbing&rdquo;. The two share no words, so a
            keyword search finds nothing.
          </p>
          <figure className="rounded-2xl border bg-card p-5 sm:p-6">
            <div className="grid items-center gap-3 text-center sm:grid-cols-[1fr_auto_1fr]">
              <p className="rounded-xl bg-muted px-4 py-4 font-medium">Water is coming through my kitchen ceiling</p>
              <p className="text-sm font-semibold text-primary">close in meaning</p>
              <p className="rounded-xl bg-muted px-4 py-4 font-medium">Plumbing, tiling</p>
            </div>
            <figcaption className="mt-4 text-sm text-muted-foreground">An example request and a helper&apos;s skills.</figcaption>
          </figure>
          <p>
            CivicNet turns both into embeddings with Gemini, which are lists of numbers that sit close together when the meaning
            is similar. Postgres compares them with pgvector and returns the closest helpers.
          </p>
          <p>
            I kept the embeddings in the main database instead of adding a separate vector service. One query can then compare
            meaning and skip closed requests, and a solo developer has one less system to run.
          </p>
        </Section>

        <Section title="Keeping AI costs and keys under control">
          <p>
            The app never talks to Gemini directly. Every AI call goes through one server function that checks who is asking,
            limits the size of the request and holds the key, so there is no AI key inside the app for anyone to extract.
          </p>
          <p>
            The same function enforces a monthly allowance on the assistant and other extras. Matching and sorting requests stay
            free and unlimited. If those ran out, people who hadn&apos;t paid would stop finding help, and the app would lose its
            purpose.
          </p>
        </Section>

        <Section title="Designing SOS for the worst moment">
          <p>
            SOS alerts neighbours within about 2 km. A mistake here could hurt someone, so I wrote the design down before any
            code. The local emergency number always comes first, and the alert needs a two-second hold so a pocket can&apos;t send
            it. Each person is limited to one alert every ten minutes and three a day.
          </p>
          <p>An SOS also has to share a location without showing it to everyone. The database decides who sees what:</p>
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b text-sm text-muted-foreground">
                <th className="py-3 pr-4 font-medium">Who</th>
                <th className="py-3 font-medium">What they get</th>
              </tr>
            </thead>
            <tbody>
              {locationAccess.map(([who, what]) => (
                <tr key={who} className="border-b">
                  <th scope="row" className="py-3 pr-4 font-semibold">{who}</th>
                  <td className="py-3">{what}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            The exact point sits in its own table, and the rule is enforced there instead of in the app, so a modified app
            can&apos;t get around it. SOS is also behind a switch, so no build can show the button before the server that sends
            the alerts is running.
          </p>
        </Section>

        <Section title="The bug that lost messages">
          <p>
            If you sent two chat messages quickly, the second could vanish. The app refused a new message while one was still
            sending, but it had already cleared the text box. Older messages also flickered, because every screen refresh opened a
            new live connection and started from an empty list.
          </p>
          <p>
            Messages now wait in an ordered queue, and one that fails doesn&apos;t block the next. The screen opens its connection
            once and keeps the last good list if the network drops. Both fixes have tests, among more than 250 in the app.
          </p>
        </Section>

        <Section title="What comes next">
          <p>
            New requests currently notify everyone, which won&apos;t scale past a few neighbourhoods. The location work behind SOS
            makes it possible to notify only people nearby. After that I plan an offers board, where neighbours post the time and
            skills they can give before anyone has to ask.
          </p>
        </Section>

        <div className="mt-16 flex flex-col items-start gap-5 rounded-3xl border bg-card p-6 sm:p-10">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">See the matching for yourself</h2>
          <p className="max-w-xl text-muted-foreground">
            The demo runs in your browser with made-up neighbours. If you&apos;re building something similar, I&apos;d like to hear
            about it.
          </p>
          <div className="flex flex-wrap gap-3">
            <DemoButton id="civicnet" />
            <Button asChild variant="outline" className="rounded-full"><a href="/#contact">Contact me</a></Button>
          </div>
        </div>
      </main>

      <Footer />
      <DemoDialog />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-16 grid gap-6 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] md:gap-12">
      <h2 className="text-2xl font-bold leading-tight tracking-tight [text-wrap:balance]">{title}</h2>
      <div className="max-w-[65ch] space-y-5 leading-relaxed">{children}</div>
    </section>
  );
}

function OutLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Button asChild variant="outline" className="rounded-full">
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children} <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
      </a>
    </Button>
  );
}
