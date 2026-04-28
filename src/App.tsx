import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

type ConfettiPiece = {
  id: number;
  left: number;
  color: string;
  delay: number;
  duration: number;
  size: number;
  drift: number;
  spin: number;
};

const excuses = [
  "My brain stopped working",
  "Mercury was in retrograde",
  "I temporarily forgot I have common sense",
  "It was not me, it was my evil twin",
];

const bribes = [
  "🍕 Unlimited pizza (within financial limits 😅)",
  "☕ Chai/coffee on me (multiple times, no questions asked)",
  "🎮 I’ll let you win next time (no promises though)",
  "🤝 Lifetime loyalty subscription",
];

const memories = [
  {
    icon: "📸",
    title: "Classic Evidence",
    text: "Remember when we… [insert funny moment] and somehow still acted like responsible adults?",
  },
  {
    icon: "😎",
    title: "Vibe Captain",
    text: "That one time Zargham Bhai carried the whole vibe 😎 while everyone else was buffering.",
  },
  {
    icon: "🤝",
    title: "Brotherhood Archive",
    text: "Every random laugh, roast, and rescue mission is stored safely in the friendship database.",
  },
  {
    icon: "😂",
    title: "Laugh File 404",
    text: "The exact joke is missing, but the memory of us laughing too hard is definitely still installed.",
  },
];

const floatingEmojis = [
  { symbol: "😭", left: "7%", top: "18%", size: "2.4rem", delay: "0s", duration: "9s", x: "18px", y: "-34px", rotate: "8deg" },
  { symbol: "💛", left: "18%", top: "74%", size: "2.1rem", delay: "-2s", duration: "10s", x: "-20px", y: "-28px", rotate: "-12deg" },
  { symbol: "🚨", left: "78%", top: "16%", size: "2.5rem", delay: "-4s", duration: "8s", x: "-16px", y: "-32px", rotate: "15deg" },
  { symbol: "🥺", left: "85%", top: "65%", size: "2.7rem", delay: "-1s", duration: "11s", x: "22px", y: "-38px", rotate: "-10deg" },
  { symbol: "🤦", left: "11%", top: "48%", size: "2rem", delay: "-6s", duration: "12s", x: "24px", y: "-26px", rotate: "14deg" },
  { symbol: "✨", left: "58%", top: "82%", size: "2.2rem", delay: "-3s", duration: "9s", x: "-18px", y: "-30px", rotate: "18deg" },
  { symbol: "🍕", left: "66%", top: "28%", size: "2rem", delay: "-5s", duration: "10s", x: "16px", y: "-24px", rotate: "-18deg" },
];

const confettiColors = ["#facc15", "#fb7185", "#60a5fa", "#34d399", "#c084fc", "#f97316"];

function vibrate(pattern: number | number[]) {
  if ("vibrate" in navigator) {
    navigator.vibrate(pattern);
  }
}

function makeConfetti(): ConfettiPiece[] {
  return Array.from({ length: 96 }, (_, index) => ({
    id: Date.now() + index,
    left: Math.random() * 100,
    color: confettiColors[index % confettiColors.length],
    delay: Math.random() * 0.5,
    duration: 2.5 + Math.random() * 1.7,
    size: 7 + Math.random() * 8,
    drift: -120 + Math.random() * 240,
    spin: 180 + Math.random() * 540,
  }));
}

export default function App() {
  const [excuseIndex, setExcuseIndex] = useState<number | null>(null);
  const [madTapCount, setMadTapCount] = useState(0);
  const [forgiven, setForgiven] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const [noSpot, setNoSpot] = useState({ x: 64, y: 62 });
  const [noCount, setNoCount] = useState(0);
  const [musicOn, setMusicOn] = useState(false);
  const [cozyNight, setCozyNight] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const musicTimerRef = useRef<number | null>(null);
  const noteIndexRef = useRef(0);

  const currentExcuse = useMemo(() => {
    if (excuseIndex === null) {
      return "Tap the button for today’s totally valid, lawyer-reviewed excuse.";
    }

    return excuses[excuseIndex];
  }, [excuseIndex]);

  useEffect(() => {
    return () => {
      if (musicTimerRef.current) {
        window.clearInterval(musicTimerRef.current);
      }

      audioContextRef.current?.close();
    };
  }, []);

  const pageTone = cozyNight
    ? "bg-[#151223] text-amber-50"
    : "bg-[#fff7ec] text-slate-900";

  function handleMadTap() {
    setMadTapCount((count) => count + 1);
    vibrate(25);

    window.setTimeout(() => {
      document.getElementById("confession")?.scrollIntoView({ behavior: "smooth" });
    }, 380);
  }

  function generateExcuse() {
    setExcuseIndex((previous) => {
      const next = Math.floor(Math.random() * excuses.length);

      if (next === previous) {
        return (next + 1) % excuses.length;
      }

      return next;
    });
    vibrate(15);
  }

  function moveNoButton() {
    setNoCount((count) => count + 1);
    setNoSpot({
      x: 22 + Math.random() * 56,
      y: 28 + Math.random() * 48,
    });
    vibrate([20, 30, 20]);
  }

  function handleForgive() {
    setForgiven(true);
    setConfetti(makeConfetti());
    vibrate([35, 45, 35]);
  }

  function playTinyApologyNote() {
    const context = audioContextRef.current;
    if (!context) return;

    const notes = [329.63, 392, 493.88, 440, 392, 329.63, 261.63];
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;

    oscillator.type = "sine";
    oscillator.frequency.value = notes[noteIndexRef.current % notes.length];
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.36);
    noteIndexRef.current += 1;
  }

  function stopMusic() {
    if (musicTimerRef.current) {
      window.clearInterval(musicTimerRef.current);
      musicTimerRef.current = null;
    }

    setMusicOn(false);
  }

  async function toggleMusic() {
    if (musicOn) {
      stopMusic();
      return;
    }

    const AudioConstructor =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioConstructor) return;

    const context = audioContextRef.current ?? new AudioConstructor();
    audioContextRef.current = context;

    if (context.state === "suspended") {
      await context.resume();
    }

    setMusicOn(true);
    playTinyApologyNote();
    musicTimerRef.current = window.setInterval(playTinyApologyNote, 560);
  }

  return (
    <div className={`min-h-screen overflow-hidden transition-colors duration-500 ${pageTone}`}>
      <div className="fixed right-3 top-3 z-50 flex gap-2 sm:right-5 sm:top-5">
        <button
          type="button"
          onClick={toggleMusic}
          className={`min-h-12 rounded-full px-4 text-sm font-bold shadow-lg transition hover:-translate-y-0.5 active:scale-95 ${
            cozyNight ? "bg-amber-200 text-slate-950 shadow-amber-950/20" : "bg-white text-slate-900 shadow-pink-200/70"
          }`}
          aria-pressed={musicOn}
        >
          {musicOn ? "Music on 🎵" : "Tiny music 🎵"}
        </button>
        <button
          type="button"
          onClick={() => setCozyNight((value) => !value)}
          className={`min-h-12 rounded-full px-4 text-sm font-bold shadow-lg transition hover:-translate-y-0.5 active:scale-95 ${
            cozyNight ? "bg-white/15 text-amber-50 shadow-black/20" : "bg-slate-900 text-white shadow-slate-300/60"
          }`}
          aria-pressed={cozyNight}
        >
          {cozyNight ? "Soft day ☀️" : "Cozy night 🌙"}
        </button>
      </div>

      <main>
        <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-24 text-center sm:px-8">
          <div
            className={`absolute inset-0 ${
              cozyNight
                ? "bg-[radial-gradient(circle_at_20%_20%,rgba(250,204,21,0.22),transparent_30%),radial-gradient(circle_at_80%_18%,rgba(192,132,252,0.24),transparent_32%),linear-gradient(135deg,#211a3a,#2b1838_42%,#3a2441)]"
                : "bg-[radial-gradient(circle_at_18%_18%,rgba(251,113,133,0.24),transparent_30%),radial-gradient(circle_at_82%_22%,rgba(96,165,250,0.22),transparent_32%),linear-gradient(135deg,#fff1c9,#ffd6e7_45%,#d7f3ff)]"
            }`}
          />
          <div className="absolute inset-0 opacity-70" aria-hidden="true">
            {floatingEmojis.map((emoji) => (
              <span
                key={`${emoji.symbol}-${emoji.left}`}
                className="floaty absolute select-none"
                style={
                  {
                    left: emoji.left,
                    top: emoji.top,
                    fontSize: emoji.size,
                    animationDelay: emoji.delay,
                    animationDuration: emoji.duration,
                    "--float-x": emoji.x,
                    "--float-y": emoji.y,
                    "--float-rotate": emoji.rotate,
                  } as CSSProperties
                }
              >
                {emoji.symbol}
              </span>
            ))}
          </div>
          <div
            className={`absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t to-transparent ${
              cozyNight ? "from-[#151223]" : "from-[#fff7ec]"
            }`}
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto max-w-5xl">
            <h1 className="mx-auto max-w-5xl text-balance text-5xl font-black leading-[0.95] tracking-tight text-slate-950 drop-shadow-sm sm:text-7xl lg:text-8xl">
              🚨 Zargham Bhai Please Don’t Be Mad 🚨
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg font-semibold text-slate-700 sm:text-2xl">
              I messed up… and this is my official apology website.
            </p>
            <button
              type="button"
              onClick={handleMadTap}
              className="wiggle mt-10 min-h-14 rounded-full bg-slate-950 px-7 py-4 text-base font-black text-white shadow-2xl shadow-pink-400/40 transition hover:-translate-y-1 hover:bg-pink-600 active:scale-95 sm:px-9 sm:text-lg"
            >
              Tap if you’re still mad 😭
            </button>
            <p className="mt-5 min-h-6 text-sm font-bold text-slate-700" aria-live="polite">
              {madTapCount > 0 ? "Emergency apology mode activated. Please proceed with dramatic caution." : ""}
            </p>
          </div>
        </section>

        <section id="confession" className="px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-4xl text-center">
            <p className={`text-sm font-black uppercase tracking-[0.28em] ${cozyNight ? "text-amber-200" : "text-pink-500"}`}>
              Confession Department
            </p>
            <h2 className="mt-4 text-4xl font-black tracking-tight sm:text-6xl">🤦 The official dumb moment report</h2>
            <p className={`mx-auto mt-6 max-w-2xl text-xl leading-relaxed sm:text-2xl ${cozyNight ? "text-amber-50/80" : "text-slate-700"}`}>
              Okay Zargham Bhai… listen… I said something dumb. Like… legendary-level dumb.
            </p>

            <div
              className={`mx-auto mt-10 max-w-2xl rounded-[2rem] p-5 transition sm:p-8 ${
                cozyNight ? "bg-white/10 ring-1 ring-white/15" : "bg-white/70 ring-1 ring-pink-100"
              }`}
            >
              <div className="flex flex-wrap items-center justify-center gap-3 text-4xl" aria-hidden="true">
                <span className="reaction-pop">🤯</span>
                <span className="reaction-pop delay-150">🫠</span>
                <span className="reaction-pop delay-300">🙏</span>
              </div>
              <button
                type="button"
                onClick={generateExcuse}
                className="mt-7 min-h-14 rounded-full bg-pink-500 px-7 py-4 text-base font-black text-white shadow-xl shadow-pink-500/25 transition hover:-translate-y-1 hover:bg-pink-600 active:scale-95 sm:text-lg"
              >
                Excuse Generator
              </button>
              <p
                className={`mx-auto mt-6 rounded-3xl px-5 py-4 text-lg font-black sm:text-2xl ${
                  cozyNight ? "bg-slate-950/35 text-amber-100" : "bg-yellow-100 text-slate-900"
                }`}
                aria-live="polite"
              >
                “{currentExcuse}”
              </p>
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden px-5 py-20 sm:px-8 sm:py-28">
          <div className="glow-orb absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-yellow-300/30 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto max-w-3xl text-center">
            <h2 className="text-4xl font-black tracking-tight sm:text-6xl">💔 Real apology mode</h2>
            <p className={`mt-7 text-pretty text-2xl font-semibold leading-relaxed sm:text-3xl ${cozyNight ? "text-amber-50/85" : "text-slate-700"}`}>
              Jokes aside Zargham Bhai, I’m really sorry. I didn’t mean to hurt you. You matter to me more than my ego (and that’s saying something).
            </p>
          </div>
        </section>

        <section className="px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-5xl text-center">
            <h2 className="text-4xl font-black tracking-tight sm:text-6xl">🎮 Forgiveness simulator</h2>
            <p className={`mx-auto mt-5 max-w-2xl text-lg font-semibold ${cozyNight ? "text-amber-50/75" : "text-slate-600"}`}>
              Scientific fact: the “No” button has very weak commitment skills.
            </p>

            <div
              className={`relative mx-auto mt-10 min-h-[320px] max-w-3xl overflow-hidden rounded-[2rem] p-5 sm:min-h-[360px] ${
                cozyNight ? "bg-white/10 ring-1 ring-white/15" : "bg-blue-50 ring-1 ring-blue-100"
              }`}
            >
              <button
                type="button"
                onClick={handleForgive}
                className="absolute left-1/2 top-20 min-h-14 -translate-x-1/2 rounded-full bg-emerald-500 px-7 py-4 text-base font-black text-white shadow-xl shadow-emerald-500/25 transition hover:-translate-y-1 hover:bg-emerald-600 active:scale-95 sm:text-lg"
              >
                I forgive you 😌
              </button>
              <button
                type="button"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") moveNoButton();
                }}
                onPointerDown={moveNoButton}
                className="absolute min-h-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-950 px-7 py-4 text-base font-black text-white shadow-xl shadow-slate-950/20 transition-[left,top,transform,background-color] duration-300 active:scale-95 sm:text-lg"
                style={{ left: `${noSpot.x}%`, top: `${noSpot.y}%` }}
              >
                No 😤
              </button>
              <p className={`absolute inset-x-5 bottom-6 text-sm font-bold sm:text-base ${cozyNight ? "text-amber-50/75" : "text-slate-600"}`} aria-live="polite">
                {noCount > 0 ? "The No button has entered witness protection." : "Try pressing No if you enjoy impossible side quests."}
              </p>
            </div>

            {forgiven && (
              <div className="friendship-restored mx-auto mt-8 max-w-2xl rounded-[2rem] bg-yellow-300 px-6 py-5 text-xl font-black text-slate-950 shadow-2xl shadow-yellow-300/40" aria-live="polite">
                Zargham Bhai is the best! Friendship restored 💛
              </div>
            )}
          </div>
        </section>

        <section className="px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div>
              <h2 className="text-4xl font-black tracking-tight sm:text-6xl">Bribes for Zargham Bhai 💼</h2>
              <p className={`mt-5 text-lg font-semibold ${cozyNight ? "text-amber-50/75" : "text-slate-600"}`}>
                Totally ethical, legally questionable, emotionally necessary compensation.
              </p>
            </div>
            <ul className="space-y-4">
              {bribes.map((bribe, index) => (
                <li
                  key={bribe}
                  className={`bribe-row rounded-[1.5rem] px-5 py-5 text-lg font-black leading-snug sm:text-2xl ${
                    cozyNight ? "bg-white/10 text-amber-50" : "bg-white/75 text-slate-900"
                  }`}
                  style={{ animationDelay: `${index * 120}ms` }}
                >
                  {bribe}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="py-20 sm:py-28">
          <div className="px-5 text-center sm:px-8">
            <h2 className="text-4xl font-black tracking-tight sm:text-6xl">📸 Memory evidence</h2>
            <p className={`mx-auto mt-5 max-w-2xl text-lg font-semibold ${cozyNight ? "text-amber-50/75" : "text-slate-600"}`}>
              Swipe the friendship archive. It is extremely official and not at all biased.
            </p>
          </div>
          <div className="no-scrollbar mt-10 flex snap-x gap-4 overflow-x-auto px-5 pb-4 sm:px-8 lg:px-[max(2rem,calc((100vw-72rem)/2))]">
            {memories.map((memory) => (
              <article
                key={memory.title}
                className={`min-w-[82%] snap-center rounded-[2rem] p-6 sm:min-w-[360px] sm:p-8 ${
                  cozyNight ? "bg-white/10 ring-1 ring-white/15" : "bg-white/80 ring-1 ring-orange-100"
                }`}
              >
                <div className="text-5xl" aria-hidden="true">{memory.icon}</div>
                <h3 className="mt-6 text-2xl font-black">{memory.title}</h3>
                <p className={`mt-4 text-lg font-semibold leading-relaxed ${cozyNight ? "text-amber-50/75" : "text-slate-600"}`}>{memory.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="px-5 py-24 text-center sm:px-8 sm:py-32">
          <div className="mx-auto max-w-4xl">
            <h2 className="text-5xl font-black tracking-tight sm:text-7xl">🥺 Please forgive me?</h2>
            <p className={`mx-auto mt-8 max-w-3xl text-2xl font-semibold leading-relaxed sm:text-4xl ${cozyNight ? "text-amber-50/85" : "text-slate-700"}`}>
              Zargham Bhai, you’re my favorite human. Things feel off when you’re upset with me.
            </p>
            <p className="mt-8 text-3xl font-black text-yellow-500 sm:text-5xl">Please forgive me? 🥺</p>
            <p className={`mt-10 text-lg font-bold sm:text-2xl ${cozyNight ? "text-amber-100" : "text-slate-800"}`}>
              – Your slightly dumb but always loyal friend 💛
            </p>
          </div>
        </section>
      </main>

      {confetti.length > 0 && (
        <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
          {confetti.map((piece) => (
            <span
              key={piece.id}
              className="confetti-piece absolute top-0 rounded-sm"
              style={
                {
                  left: `${piece.left}%`,
                  width: `${piece.size}px`,
                  height: `${piece.size * 1.45}px`,
                  backgroundColor: piece.color,
                  animationDelay: `${piece.delay}s`,
                  animationDuration: `${piece.duration}s`,
                  "--confetti-drift": `${piece.drift}px`,
                  "--confetti-spin": `${piece.spin}deg`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}