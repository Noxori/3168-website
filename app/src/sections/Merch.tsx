import { FIRST_DROP } from "@/data/content";
import Reveal, { MaskTitle, SectionTag } from "@/components/Reveal";
import TiltCard from "@/components/TiltCard";
import JoinList from "@/components/JoinList";

export default function Merch() {
  return (
    <section id="merch" className="relative bg-black" aria-label="Merch">
      <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
        <SectionTag label="The Goods" />

        <div className="mt-10 grid grid-cols-1 gap-12 md:mt-14 md:grid-cols-24 md:gap-x-5">
          <div className="md:col-span-14">
            <MaskTitle
              className="text-[clamp(2.8rem,7vw,6.5rem)]"
              lines={[
                "NOT FOR SALE",
                <span key="g">
                  <span className="text-outline-gold">YET</span>
                  <span className="text-blood">.</span>
                </span>,
              ]}
            />
          </div>
          <Reveal className="md:col-span-8 md:col-start-17 md:pt-6" delay={0.15}>
            <p className="max-w-md text-sm leading-relaxed text-white/60 md:text-base">
              Nothing here is for sale yet. Three pieces are in sample on the table in front
              of us, and they stay there until the fabric, the print and the pressing are
              right. Leave your address and you'll see the drop before the store opens.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 md:mt-24 md:gap-7 lg:grid-cols-3">
          {FIRST_DROP.map((piece, i) => (
            <Reveal as="article" key={piece.id} delay={i * 0.1} y={44}>
              <TiltCard strength={5} lift={6} className="h-full">
                <div className="group flex h-full flex-col border border-coal-line bg-coal/40 transition-colors duration-500 hover:border-gold/35">
                  <div className="relative overflow-hidden">
                    <img
                      src={piece.image}
                      alt={piece.alt}
                      loading="lazy"
                      className="aspect-square w-full object-cover opacity-90 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <span className="absolute left-4 top-4 bg-black/75 px-3 py-1.5 font-sub text-[9px] font-bold uppercase tracking-[0.28em] text-gold backdrop-blur-sm">
                      Coming soon
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5 md:p-6">
                    <span className="font-sub text-[10px] font-bold uppercase tracking-[0.3em] text-white/35">
                      {piece.line}
                    </span>
                    <h3 className="font-display mt-2 text-3xl leading-none text-white md:text-4xl">
                      {piece.name}
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-white/55">{piece.detail}</p>
                    <p className="mt-auto border-t border-coal-line pt-4 font-sub text-[10px] font-bold uppercase tracking-[0.24em] text-gold/80">
                      {piece.spec}
                    </p>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-16 md:mt-20" y={30}>
          <div className="grid grid-cols-1 gap-8 border border-coal-line p-6 md:grid-cols-12 md:items-center md:gap-10 md:p-10">
            <div className="md:col-span-5">
              <h3 className="font-display text-4xl text-white md:text-5xl">
                THE DROP LIST<span className="text-blood">.</span>
              </h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/55">
                One email when the store opens, 48 hours before it goes public. No restocks,
                no noise.
              </p>
            </div>
            <div className="md:col-span-7">
              <JoinList context="drop" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
