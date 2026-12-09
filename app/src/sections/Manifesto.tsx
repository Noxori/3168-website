import { STATS } from "@/data/content";
import Reveal, { MaskTitle, SectionTag } from "@/components/Reveal";
import JoinList from "@/components/JoinList";

const STATEMENT =
  "Luxury is not a price tag. It is the discipline to release nothing until it deserves the number on the door.";

const CREED = [
  {
    index: "01",
    heading: "Concrete",
    body: [
      "Concrete is the part nobody photographs: the pour, the cure, the form boards left up because the seams are proof it was built by hand. Our records start there — a structure that has to hold before anything is allowed on top of it.",
      "Drums first, always. If a song can't stand in a room with nothing but its low end and its voice, no string arrangement will save it later. We have shelved finished records for this. It is the least popular rule we have and the only one we don't argue about.",
    ],
  },
  {
    index: "02",
    heading: "Gold leaf",
    body: [
      "Gold leaf goes on by hand, a sheet at a time, and it takes the shape of whatever is under it. It does not hide a bad surface — it exaggerates one. So the finish is a test, not a decoration: nine records out of ten are not ready for it, and they don't get it.",
      "The tenth gets everything. Strings tracked in a room with the heat off, brass where the sample would have been cheaper, a mix that sits for a month before anyone touches it again. What sounds expensive is time, spent visibly.",
    ],
  },
  {
    index: "03",
    heading: "Sound like material",
    body: [
      "Most music is content. Ours is stock — cut, measured, polished, set. That means knowing what a record weighs: how long the silence before a drop should last, how much low end a car can take before it turns to mud, where the gold line falls on the sleeve.",
      "It also means releasing less. Twelve records in two years is not slow. It is roughly the speed at which something gets finished — and finishing is the whole argument.",
    ],
  },
  {
    index: "04",
    heading: "The standard",
    body: [
      "One standard, four artists, no open calls. Nobody on this roster was signed to fill a slot. Every record that leaves this building gets played in a car, in a club and on a phone speaker before it is approved — and if it only works in one of them, it isn't done.",
    ],
  },
];

export default function Manifesto() {
  return (
    <section id="manifesto" className="relative bg-coal" aria-label="Manifesto">
      <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
        <SectionTag label="Manifesto" />

        <p className="font-display mt-14 max-w-5xl text-[clamp(2.1rem,5vw,4.6rem)] leading-[1.02] text-white md:mt-20">
          {STATEMENT.split(" ").map((word, i) => (
            <span key={i} className="inline-block whitespace-pre">
              {word}{" "}
            </span>
          ))}
        </p>

        <div className="mt-20 border-t border-coal-line md:mt-28">
          {CREED.map((section, i) => (
            <Reveal key={section.index} as="article" delay={0.04} y={40}>
              <div className="grid grid-cols-1 gap-6 border-b border-coal-line py-10 md:grid-cols-24 md:gap-x-5 md:py-14">
                <div className="md:col-span-7">
                  <span className="font-sub text-[11px] font-bold tracking-[0.3em] text-gold/70 tabular-nums">
                    {section.index}
                  </span>
                  <h3 className="font-display mt-2 text-4xl leading-none text-white md:text-5xl">
                    {section.heading}
                    <span className="text-blood">.</span>
                  </h3>
                </div>
                <div className={i % 2 === 0 ? "md:col-span-14 md:col-start-11" : "md:col-span-14 md:col-start-11"}>
                  {section.body.map((paragraph, j) => (
                    <p
                      key={j}
                      className={`text-sm leading-relaxed text-white/65 md:text-base ${
                        j > 0 ? "mt-4" : ""
                      }`}
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-16 grid grid-cols-2 border-l border-t border-coal-line md:mt-24 md:grid-cols-4">
          {STATS.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 0.08} y={30}>
              <div className="border-b border-r border-coal-line p-6 md:p-10">
                <span className="font-display block text-5xl text-gold tabular-nums md:text-7xl">
                  {stat.value}
                </span>
                <span className="mt-3 block font-sub text-[10px] font-bold uppercase tracking-[0.3em] text-white/50 md:text-[11px]">
                  {stat.label}
                </span>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-16 grid grid-cols-1 gap-8 md:mt-24 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <MaskTitle
              className="text-[clamp(2.4rem,5vw,4rem)]"
              lines={["GET IN BEFORE", <span key="g" className="text-outline-gold">IT OPENS</span>]}
            />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/55">
              Release dates, drop access and the occasional unreleased cut — one email when
              it matters.
            </p>
          </div>
          <div className="md:col-span-6">
            <JoinList context="general" />
          </div>
        </div>
      </div>
    </section>
  );
}
