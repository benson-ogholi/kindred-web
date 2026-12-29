import { Icon, ICONS, PlayButton, WebAppButton, YELLOW } from "./shared";
import { LINE, PAPER, Small, Wrap } from "./editorial";

const guides = [
  {
    icon: ICONS.android,
    title: "Android phone",
    steps: [
      "Tap “Get it on Android” to open Google Play.",
      "Tap Install.",
      "Open Kokohor and sign in, or create your account.",
      "Prefer the web? Open Kokohor in Chrome, tap ⋮, then “Add to Home screen”.",
    ],
  },
  {
    icon: ICONS.mobile,
    title: "iPhone or iPad",
    steps: [
      "Open Kokohor on the web in Safari.",
      "Tap the Share button. If you don’t see it, tap ••• first.",
      "Choose “Add to Home Screen”, then tap Add.",
      "Open it from your home screen, sign in, and turn on Notifications in Profile.",
    ],
  },
  {
    icon: ICONS.monitor,
    title: "Computer",
    steps: [
      "Open Kokohor on the web in Chrome or Edge.",
      "Click the install icon at the right of the address bar.",
      "Click Install. Kokohor opens in its own window.",
    ],
  },
];

export default function Install() {
  return (
    <section
      id="install"
      style={{ background: PAPER }}
      className="pb-24 pt-20 text-neutral-900 md:pt-28"
    >
      <Wrap>
        <p className="text-xs font-medium">/INSTALL/</p>
        <div className="mt-6 grid gap-8 md:grid-cols-[1.5fr_1fr] md:items-end">
          <h2 className="text-4xl font-semibold leading-[1.04] tracking-[-0.045em] sm:text-6xl">
            Get Kokohor on{" "}
            <span className="inline-block px-2" style={{ background: YELLOW }}>
              any device.
            </span>
          </h2>
          <div>
            <Small className="max-w-sm">
              Use the Android app, or open Kokohor in your browser and add it to
              your home screen. Your account works on both.
            </Small>
            <div className="mt-6 flex flex-wrap gap-3">
              <PlayButton />
              <WebAppButton />
            </div>
          </div>
        </div>

        <div className={`mt-14 grid gap-10 border-t pt-10 md:grid-cols-3 ${LINE}`}>
          {guides.map((g) => (
            <div key={g.title}>
              <h3 className="flex items-center gap-3 text-lg font-semibold tracking-[-0.02em]">
                <Icon d={g.icon} /> {g.title}
              </h3>
              <ol className="mt-5 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-neutral-700">
                {g.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </Wrap>
    </section>
  );
}
