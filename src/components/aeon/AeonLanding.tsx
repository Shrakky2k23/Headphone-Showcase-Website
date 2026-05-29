import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HeroCanvas } from "./HeroCanvas";
import { AudioVisualizer } from "./AudioVisualizer";
import { PreorderDialog, ContactDialog } from "./Dialogs";
import { subscribeNewsletter } from "@/lib/forms.functions";
import headphonesHero from "@/assets/headphones-hero.jpg";
import headphonesExploded from "@/assets/headphones-exploded.jpg";

gsap.registerPlugin(ScrollTrigger);

const FEATURES = [
  { icon: "🎯", name: "Adaptive ANC", desc: "AI-driven noise cancellation that adapts in real-time to your environment.", tag: "-42dB isolation" },
  { icon: "🌐", name: "Spatial Audio", desc: "360° head-tracked sound field. Feel the concert hall around you.", tag: "24-bit / 96kHz" },
  { icon: "⚡", name: "40H Battery", desc: "Three days of immersive listening. 10-min charge = 4 hours play.", tag: "Fast Charge" },
  { icon: "🎸", name: "Ultra Bass", desc: "Custom 40mm dynamic drivers tuned for reference-grade deep bass response.", tag: "20Hz – 40kHz" },
  { icon: "🤖", name: "AI Assistant", desc: "Built-in neural processing for hands-free AI voice commands. Always ready.", tag: "On-device AI" },
  { icon: "🔗", name: "Multi-Device", desc: "Seamlessly switch between 4 paired devices. One tap, instant connection.", tag: "Bluetooth 5.4" },
];

const PARTS = [
  ["Titanium Headband", "Grade-5 Titanium"],
  ["40mm Drivers", "Beryllium Diaphragm"],
  ["Memory Foam", "Protein Leather"],
  ["Neural Chip", "7nm Process"],
  ["4000mAh Cell", "Graphene Battery"],
  ["6-Mic Array", "MEMS Microphones"],
  ["USB-C / 3.5mm", "Hi-Fi Analog"],
  ["Haptic Motor", "Precision Linear"],
];

const COLORS = [
  { id: "black", name: "VOID BLACK", swatch: "linear-gradient(135deg, #1a1a1a, #2a2a35)", filter: "none" },
  { id: "white", name: "ARCTIC WHITE", swatch: "linear-gradient(135deg, #e8e8ec, #c8c8d0)", filter: "brightness(1.5) saturate(0.3) hue-rotate(20deg)" },
  { id: "silver", name: "TITAN SILVER", swatch: "linear-gradient(135deg, #8a9bb0, #c8d4e0)", filter: "brightness(1.1) saturate(0.6) hue-rotate(190deg)" },
  { id: "purple", name: "AEON PURPLE", swatch: "linear-gradient(135deg, #7c5cfc, #c084fc)", filter: "saturate(1.3) hue-rotate(-10deg)" },
];

const TESTIMONIALS = [
  { initials: "MR", name: "Marcus R.", role: "Music Producer, LA", text: "The spatial audio completely changed how I mix. I can hear every detail in the stereo field. These headphones paid for themselves in the first week." },
  { initials: "SL", name: "Sophie L.", role: "Software Engineer", text: "The ANC is genuinely incredible. I can code in a coffee shop and it feels like a private studio. Battery life is absolutely insane." },
  { initials: "JK", name: "James K.", role: "Audiophile Reviewer", text: "I've reviewed 200+ headphones. The AEON has the best tuning I've ever heard under $500. The bass extension is reference quality." },
  { initials: "AT", name: "Aisha T.", role: "Podcast Host", text: "The microphone array is studio quality. My listeners noticed immediately. The comfort over 4-hour sessions is unmatched." },
];

const TIERS = [
  {
    name: "Essentials" as const, tier: "ESSENTIALS", price: 249, emi: "$21/mo × 12",
    features: ["30H battery life", "Hybrid ANC (-35dB)", "40mm Dynamic drivers", "Bluetooth 5.2", "USB-C charging"],
    featured: false,
  },
  {
    name: "Signature" as const, tier: "SIGNATURE", price: 349, emi: "$29/mo × 12",
    features: ["40H battery + fast charge", "AI Adaptive ANC (-42dB)", "Beryllium drivers", "Spatial 360° audio", "6-mic array", "Neural AI chip"],
    featured: true,
  },
  {
    name: "Studio Pro" as const, tier: "STUDIO PRO", price: 549, emi: "$46/mo × 12",
    features: ["Everything in Signature", "Titanium build", "Detachable cable", "Studio EQ profiles", "Carry case included", "2-year warranty"],
    featured: false,
  },
];

export function AeonLanding() {
  const [scrolled, setScrolled] = useState(false);
  const [activeColor, setActiveColor] = useState(COLORS[3]);
  const [preorderTier, setPreorderTier] = useState<typeof TIERS[number]["name"] | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [emailVal, setEmailVal] = useState("");
  const [subLoading, setSubLoading] = useState(false);
  const subscribe = useServerFn(subscribeNewsletter);

  const heroTitleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero entrance
      gsap.from(".hero-anim", { y: 40, opacity: 0, duration: 1, stagger: 0.12, ease: "power3.out", delay: 0.2 });

      // Title word stagger
      const words = heroTitleRef.current?.querySelectorAll(".word");
      if (words) {
        gsap.from(words, { y: 80, opacity: 0, duration: 1, stagger: 0.1, ease: "power4.out", delay: 0.4 });
      }

      // Feature cards on scroll
      gsap.utils.toArray<HTMLElement>(".feature-card").forEach((el, i) => {
        gsap.from(el, {
          y: 40, opacity: 0, duration: 0.7, delay: (i % 3) * 0.08, ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 85%" },
        });
      });

      // Section titles
      gsap.utils.toArray<HTMLElement>(".section-anim").forEach((el) => {
        gsap.from(el, {
          y: 30, opacity: 0, duration: 0.9, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 85%" },
        });
      });
    });
    return () => ctx.revert();
  }, []);

  const onSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailVal) return;
    setSubLoading(true);
    const res = await subscribe({ data: { email: emailVal } }).catch(() => ({ ok: false, error: "Network error" }));
    setSubLoading(false);
    if (res.ok) {
      toast.success("Welcome to AEON. Check your inbox.");
      setEmailVal("");
    } else {
      toast.error(res.error || "Could not subscribe");
    }
  };

  return (
    <div className="relative bg-background text-foreground min-h-screen">
      {/* NAV */}
      <nav
        className={`fixed top-0 inset-x-0 z-50 px-6 md:px-16 py-5 flex items-center justify-between transition-all duration-500 ${
          scrolled ? "bg-background/80 backdrop-blur-xl border-b border-border" : ""
        }`}
      >
        <a href="#" className="font-display font-extrabold text-xl tracking-[0.25em]">AEON</a>
        <div className="hidden md:flex gap-10 text-sm tracking-wide text-silver">
          <a href="#features" className="hover:text-foreground transition-colors">Features</a>
          <a href="#colors" className="hover:text-foreground transition-colors">Colors</a>
          <a href="#sound" className="hover:text-foreground transition-colors">Sound</a>
          <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
        </div>
        <button
          onClick={() => setPreorderTier("Signature")}
          className="bg-primary/15 border border-primary/40 text-foreground px-5 py-2 rounded-full text-sm hover:bg-primary hover:border-primary transition-all"
        >
          Buy Now
        </button>
      </nav>

      {/* HERO */}
      <section id="hero" className="relative h-screen flex items-center px-6 md:px-24 overflow-hidden">
        <HeroCanvas />
        <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-transparent to-background pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <div className="hero-anim inline-flex items-center gap-2 bg-primary/10 border border-primary/30 rounded-full px-4 py-1.5 text-xs tracking-[0.2em] text-accent-2 mb-6">
            <span className="w-1.5 h-1.5 bg-primary rounded-full animate-aeon-pulse" />
            NEXT-GEN AUDIO — 2026
          </div>
          <h1 ref={heroTitleRef} className="font-display text-6xl md:text-8xl font-extrabold leading-[0.95] mb-6">
            <span className="block overflow-hidden"><span className="word inline-block">Feel</span></span>
            <span className="block overflow-hidden"><span className="word inline-block text-gradient">Every</span></span>
            <span className="block overflow-hidden"><span className="word inline-block">Beat.</span></span>
          </h1>
          <p className="hero-anim text-lg text-silver max-w-md mb-10 font-light leading-relaxed">
            Immersive sound engineered for the future. Where physics meets the extraordinary.
          </p>
          <div className="hero-anim flex flex-wrap gap-4">
            <button
              onClick={() => setPreorderTier("Signature")}
              className="bg-gradient-primary text-primary-foreground px-8 py-3.5 rounded-full font-medium glow hover:glow-strong transition-all hover:-translate-y-0.5"
            >
              Buy Now — $349
            </button>
            <a href="#features" className="border border-border text-foreground px-8 py-3.5 rounded-full font-medium hover:bg-primary/10 hover:border-primary/50 transition-all">
              Explore Features ↓
            </a>
          </div>
        </div>
        <div className="hero-anim absolute bottom-12 left-6 md:left-24 right-6 md:right-24 flex flex-wrap gap-8 md:gap-16 z-10">
          {[
            ["40h", "BATTERY LIFE"],
            ["-42dB", "NOISE CANCEL"],
            ["360°", "SPATIAL AUDIO"],
            ["0.5ms", "LATENCY"],
          ].map(([n, l]) => (
            <div key={l}>
              <div className="font-display text-3xl font-extrabold">{n}</div>
              <div className="text-xs text-silver tracking-[0.15em] mt-1">{l}</div>
            </div>
          ))}
        </div>
        <div className="hero-anim absolute bottom-12 right-6 md:right-24 hidden md:flex flex-col items-center gap-2 z-10">
          <div className="w-px h-16 bg-gradient-to-b from-primary to-transparent animate-scroll-line origin-top" />
          <div className="text-[10px] tracking-[0.3em] text-silver [writing-mode:vertical-rl]">SCROLL</div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="bg-deep py-32 px-6 md:px-16">
        <div className="max-w-6xl mx-auto">
          <div className="section-anim text-xs tracking-[0.3em] text-accent-2 mb-3">CAPABILITIES</div>
          <h2 className="section-anim font-display text-4xl md:text-6xl font-extrabold leading-tight mb-4">
            Engineering at<br />the edge of possible.
          </h2>
          <p className="section-anim text-silver max-w-lg font-light">
            Every component refined over 3 years of acoustic research. Precision meets performance.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-16">
            {FEATURES.map((f) => (
              <div
                key={f.name}
                className="feature-card group relative bg-card border border-border rounded-2xl p-7 overflow-hidden hover:-translate-y-1 hover:border-primary/40 transition-all"
              >
                <div className="absolute inset-0 bg-glow opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative">
                  <div className="text-3xl mb-3">{f.icon}</div>
                  <h3 className="font-display text-lg font-bold mb-2">{f.name}</h3>
                  <p className="text-sm text-silver leading-relaxed">{f.desc}</p>
                  <div className="inline-block mt-4 text-[11px] tracking-[0.1em] text-accent-2 bg-primary/10 rounded-full px-3 py-1">
                    {f.tag}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EXPLODED */}
      <section className="bg-background py-32 px-6 md:px-16">
        <div className="max-w-6xl mx-auto">
          <div className="section-anim text-xs tracking-[0.3em] text-accent-2 mb-3">ENGINEERING</div>
          <h2 className="section-anim font-display text-4xl md:text-6xl font-extrabold mb-4">
            Every part. <span className="text-gradient">Perfected.</span>
          </h2>
          <p className="section-anim text-silver max-w-lg font-light">
            Precision-engineered components assembled with aerospace-grade tolerances.
          </p>
          <div className="section-anim mt-12 rounded-3xl overflow-hidden border border-border bg-deep">
            <img src={headphonesExploded} alt="Exploded view of AEON headphones internals" width={1600} height={900} loading="lazy" className="w-full h-auto object-cover" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-8">
            {PARTS.map(([name, mat]) => (
              <div key={name} className="bg-card border border-border rounded-xl p-4 text-center hover:border-primary/30 hover:bg-primary/5 transition-all">
                <div className="text-sm font-medium mb-1">{name}</div>
                <div className="text-xs text-silver">{mat}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COLORS */}
      <section id="colors" className="bg-deep py-32 px-6 md:px-16">
        <div className="max-w-6xl mx-auto">
          <div className="section-anim text-xs tracking-[0.3em] text-accent-2 mb-3">COLORWAYS</div>
          <h2 className="section-anim font-display text-4xl md:text-6xl font-extrabold mb-4">
            Express <span className="text-gradient">yourself.</span>
          </h2>
          <p className="section-anim text-silver max-w-lg font-light mb-8">
            Four signature finishes. Each one unique. All of them extraordinary.
          </p>
          <div className="flex gap-4 mb-6">
            {COLORS.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveColor(c)}
                aria-label={c.name}
                className={`w-12 h-12 rounded-full transition-all border-2 ${
                  activeColor.id === c.id ? "border-foreground scale-110" : "border-transparent hover:scale-105"
                }`}
                style={{ background: c.swatch }}
              />
            ))}
          </div>
          <div className="relative rounded-3xl overflow-hidden border border-border bg-background h-[500px] flex items-center justify-center">
            <div className="absolute inset-0 bg-glow opacity-50" />
            <img
              src={headphonesHero}
              alt={`AEON in ${activeColor.name}`}
              width={1024}
              height={1024}
              loading="lazy"
              className="relative max-h-full w-auto object-contain transition-all duration-700"
              style={{ filter: activeColor.filter }}
            />
            <div className="absolute bottom-6 left-6 font-display text-2xl font-extrabold tracking-[0.2em]">
              {activeColor.name}
            </div>
          </div>
        </div>
      </section>

      {/* VISUALIZER */}
      <section id="sound" className="bg-background py-32 px-6 md:px-16 overflow-hidden">
        <div className="max-w-6xl mx-auto">
          <div className="section-anim text-xs tracking-[0.3em] text-accent-2 mb-3">ACOUSTIC PERFORMANCE</div>
          <h2 className="section-anim font-display text-4xl md:text-6xl font-extrabold mb-4">
            Sound, <span className="text-gradient">visualized.</span>
          </h2>
          <p className="section-anim text-silver max-w-lg font-light mb-10">
            Real-time frequency response. AEON delivers studio reference accuracy across the entire spectrum.
          </p>
          <div className="rounded-3xl overflow-hidden border border-border bg-deep relative">
            <div className="absolute inset-0 bg-glow opacity-40 pointer-events-none" />
            <AudioVisualizer />
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-deep py-32 overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 md:px-16 mb-12">
          <div className="section-anim text-xs tracking-[0.3em] text-accent-2 mb-3">WHAT PEOPLE SAY</div>
          <h2 className="section-anim font-display text-4xl md:text-6xl font-extrabold">
            Loved by <span className="text-gradient">audiophiles.</span>
          </h2>
        </div>
        <div className="relative">
          <div className="flex gap-6 animate-marquee" style={{ width: "fit-content" }}>
            {[...TESTIMONIALS, ...TESTIMONIALS].map((t, i) => (
              <div key={i} className="w-[360px] shrink-0 bg-card border border-border rounded-2xl p-7">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center font-display font-bold text-primary-foreground">
                    {t.initials}
                  </div>
                  <div>
                    <div className="font-medium">{t.name}</div>
                    <div className="text-xs text-silver">{t.role}</div>
                  </div>
                </div>
                <div className="text-amber-400 text-sm mb-3 tracking-widest">★★★★★</div>
                <p className="text-sm text-silver leading-relaxed font-light">"{t.text}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="bg-background py-32 px-6 md:px-16">
        <div className="max-w-6xl mx-auto">
          <div className="section-anim text-xs tracking-[0.3em] text-accent-2 mb-3">PRICING</div>
          <h2 className="section-anim font-display text-4xl md:text-6xl font-extrabold mb-4">
            Choose your <span className="text-gradient">AEON.</span>
          </h2>
          <p className="section-anim text-silver max-w-lg font-light mb-16">
            Transparent pricing. No subscriptions. One-time purchase, lifetime of extraordinary sound.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TIERS.map((t) => (
              <div
                key={t.name}
                className={`relative rounded-3xl p-8 border transition-all hover:-translate-y-1 ${
                  t.featured
                    ? "bg-gradient-to-br from-primary/15 to-accent-2/8 border-primary/40 glow"
                    : "bg-card border-border hover:border-primary/30"
                }`}
              >
                {t.featured && (
                  <div className="absolute top-6 -right-9 bg-primary text-primary-foreground text-[10px] font-semibold tracking-[0.15em] py-1 px-12 rotate-[40deg]">
                    MOST POPULAR
                  </div>
                )}
                <div className="text-[11px] tracking-[0.2em] text-accent-2 mb-3">{t.tier}</div>
                <div className="font-display text-5xl font-extrabold mb-1">
                  <span className="text-2xl align-top">$</span>{t.price}
                </div>
                <div className="text-sm text-silver mb-8">or {t.emi} months</div>
                <ul className="space-y-3 mb-8 border-t border-border pt-6">
                  {t.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-silver">
                      <span className="text-accent-2 mt-0.5">✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => setPreorderTier(t.name)}
                  className={`w-full py-3 rounded-full font-medium transition-all hover:-translate-y-0.5 ${
                    t.featured
                      ? "bg-gradient-primary text-primary-foreground glow"
                      : "border border-primary/40 text-foreground hover:bg-primary/10"
                  }`}
                >
                  Order Now
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-deep border-t border-border pt-20 pb-10 px-6 md:px-16">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
          <div className="col-span-2">
            <div className="font-display text-3xl font-extrabold tracking-[0.25em] mb-4">AEON</div>
            <p className="text-silver text-sm leading-relaxed max-w-xs mb-6 font-light">
              Immersive sound engineered for the future. Where physics meets the extraordinary.
            </p>
            <form onSubmit={onSubscribe} className="flex max-w-sm">
              <input
                type="email"
                required
                maxLength={255}
                value={emailVal}
                onChange={(e) => setEmailVal(e.target.value)}
                placeholder="your@email.com"
                className="flex-1 bg-input border border-border rounded-l-full px-5 py-2.5 text-sm outline-none focus:border-primary text-foreground placeholder:text-silver"
              />
              <button
                type="submit"
                disabled={subLoading}
                className="bg-primary text-primary-foreground rounded-r-full px-5 py-2.5 text-sm font-medium hover:opacity-90 disabled:opacity-50"
              >
                {subLoading ? "..." : "Subscribe"}
              </button>
            </form>
          </div>
          <div>
            <h4 className="font-display font-bold text-sm tracking-[0.1em] mb-4">PRODUCTS</h4>
            <ul className="space-y-2 text-sm text-silver">
              <li><a href="#pricing" className="hover:text-foreground">AEON Signature</a></li>
              <li><a href="#pricing" className="hover:text-foreground">AEON Studio Pro</a></li>
              <li><a href="#pricing" className="hover:text-foreground">AEON Essentials</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-display font-bold text-sm tracking-[0.1em] mb-4">SUPPORT</h4>
            <ul className="space-y-2 text-sm text-silver">
              <li><button onClick={() => setContactOpen(true)} className="hover:text-foreground">Contact</button></li>
              <li><button onClick={() => setContactOpen(true)} className="hover:text-foreground">Help Center</button></li>
              <li><button onClick={() => setContactOpen(true)} className="hover:text-foreground">Warranty</button></li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto border-t border-border pt-6 text-xs text-silver flex justify-between items-center">
          <div>© 2026 AEON Audio. All rights reserved.</div>
          <div>Built with ♥ for sound</div>
        </div>
      </footer>

      {/* DIALOGS */}
      {preorderTier && (
        <PreorderDialog
          open={!!preorderTier}
          onOpenChange={(v) => !v && setPreorderTier(null)}
          tier={preorderTier}
        />
      )}
      <ContactDialog open={contactOpen} onOpenChange={setContactOpen} />
    </div>
  );
}
