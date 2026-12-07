import { useState, type SubmitEvent } from 'react';
import {
  CheckCircle2,
  Sparkles,
  ArrowUpRight,
  Ghost,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { trackEvent } from '../lib/analytics';

interface FooterProps {
  endpoint?: string;
}

const GOOGLE_FORM_ENDPOINT =
  'https://docs.google.com/forms/d/e/1FAIpQLSfKe4rhUeGYfsXRT_FOVx3hgXiwm46_NRNJim2KKcngav1bwQ/formResponse';
const GOOGLE_FORM_EMAIL_ENTRY = 'entry.1511710147';
const GOOGLE_FORM_SNAP_ENTRY = 'entry.1860188855';

const NAV_COLUMNS = [
  {
    heading: 'Lens Studio & Web',
    links: [
      { label: 'Filter Lenses', href: '/filter-lenses' },
      { label: 'AR Track Lenses', href: '/ar-track-lenses' },
      { label: 'AR Game Lenses', href: '/ar-game-lenses' },
      { label: 'Game Lenses', href: '/game-lenses' },
      { label: 'Try Lenses (Shorts Feed)', href: '/try' },
    ],
  },
  {
    heading: 'Studio & Legal',
    links: [
      { label: 'Home Showcase', href: '/' },
      { label: 'Engineering Blog', href: '/blog' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
    ],
  },
];

const SOCIALS = [
  { label: 'Snapchat', href: 'https://www.snapchat.com/', icon: 'snapchat' },
  { label: 'GitHub', href: 'https://github.com/edgeloggerr', icon: 'github' },
  { label: 'Instagram', href: 'https://instagram.com/', icon: 'instagram' },
  { label: 'YouTube', href: 'https://youtube.com/', icon: 'youtube' },
  { label: 'X', href: 'https://x.com/', icon: 'x' },
] as const;

export default function Footer({ endpoint }: FooterProps) {
  const [email, setEmail] = useState('');
  const [snapUsername, setSnapUsername] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    const trimmedUser = snapUsername.trim().replace(/^@+/, '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (trimmedUser.length < 3) {
      setError('Please enter your Snapchat username (at least 3 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const targetEndpoint =
        endpoint || import.meta.env.PUBLIC_BETA_FORM_ENDPOINT || GOOGLE_FORM_ENDPOINT;

      if (targetEndpoint.includes('docs.google.com/forms')) {
        const formBody = new URLSearchParams({
          [GOOGLE_FORM_EMAIL_ENTRY]: trimmedEmail,
          [GOOGLE_FORM_SNAP_ENTRY]: trimmedUser,
        });
        await fetch(targetEndpoint, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          },
          body: formBody.toString(),
        });
      } else {
        const res = await fetch(targetEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: trimmedEmail,
            snapchatUsername: trimmedUser,
            source: 'snap-lenses-portfolio-footer',
            submittedAt: new Date().toISOString(),
          }),
        });
        if (!res.ok) {
          throw new Error('Could not save your invite right now. Try again shortly.');
        }
      }

      trackEvent('beta_squad_submit', {
        provider: targetEndpoint.includes('docs.google.com') ? 'google_forms' : 'custom_api',
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong. Please retry.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer className="relative border-t border-white/10 bg-[#0A0A0B] pt-20 pb-28 md:pb-14">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FFFC00]/50 to-transparent"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* VIP Beta Testers & Early Drops Card */}
        <div
          data-reveal
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#141416] p-6 sm:p-10 lg:p-12"
        >
          <div
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#FFFC00]/12 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FFFC00]/30 bg-[#FFFC00]/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#FFFC00] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                VIP Beta Testers &amp; Early Drops
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                Get unreleased Snapcodes before public launch.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                Join the Beta Squad — get private Snapcodes for unreleased AR games,
                beta test invites, and leaderboard challenge drops before anyone else.
              </p>
            </div>

            <div className="lg:col-span-6">
              {submitted ? (
                <div className="rounded-2xl border border-[#FFFC00]/30 bg-[#0A0A0B]/80 p-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#FFFC00]" />
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">
                        You&apos;re on the Beta Squad list!
                      </h3>
                      <p className="mt-1 text-sm text-zinc-300">
                        Confirmed for <span className="font-medium text-white">{email}</span>{' '}
                        (@{snapUsername.replace(/^@+/, '')}). Watch your inbox for
                        private Snapcode drops and Web Lens test builds.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setEmail('');
                          setSnapUsername('');
                        }}
                        className="mt-4 text-xs font-semibold text-[#FFFC00] underline underline-offset-4 hover:text-yellow-200 cursor-pointer"
                      >
                        Register another Snapchat handle
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="grid gap-3.5 sm:grid-cols-2"
                >
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">
                      Email Address
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      autoComplete="email"
                      className="h-12 rounded-xl border border-white/12 bg-[#0A0A0B] px-4 text-sm text-white placeholder:text-zinc-500 focus:border-[#FFFC00] focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">
                      Snapchat Username
                    </span>
                    <input
                      type="text"
                      required
                      value={snapUsername}
                      onChange={(e) => setSnapUsername(e.target.value)}
                      placeholder="@your_snap_handle"
                      autoComplete="username"
                      className="h-12 rounded-xl border border-white/12 bg-[#0A0A0B] px-4 text-sm text-white placeholder:text-zinc-500 focus:border-[#FFFC00] focus:outline-none"
                    />
                  </label>

                  {error && (
                    <p
                      role="alert"
                      className="sm:col-span-2 text-xs font-medium text-rose-400"
                    >
                      {error}
                    </p>
                  )}

                  <div className="sm:col-span-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      data-track-name="footer_beta_squad_submit"
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#FFFC00] px-6 text-sm font-bold text-[#0A0A0B] transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                    >
                      {submitting ? 'Joining Beta Squad...' : 'Join the Beta Squad'}
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                    <span className="text-xs text-zinc-500">
                      Zero spam. Only private Snapcodes &amp; game tests.
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* About Me + Navigation Columns */}
        <div className="mt-16 grid gap-10 border-t border-white/10 pt-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <a href="/" className="inline-flex">
              <BrandLogo />
            </a>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-400">
              Independent Snapchat Lens creator &amp; Web Lens game developer crafting
              cinematic camera filters, spatial face/hand tracking experiences, and
              instant 60fps HTML5 arcade games built for Snapchat.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {SOCIALS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#141416] px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-[#FFFC00]/50 hover:text-[#FFFC00]"
                >
                  {social.icon === 'snapchat' && <Ghost className="h-3.5 w-3.5" />}
                  {social.icon === 'github' && (
                    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.31 3.44 9.81 8.21 11.4.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.49.99.11-.78.42-1.3.76-1.6-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23.96-.27 1.98-.4 3-.4 1.02 0 2.04.14 3 .4 2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12.01 12.01 0 0 0 24 12.5C24 5.87 18.63.5 12 .5Z" />
                    </svg>
                  )}
                  {social.icon === 'instagram' && (
                    <svg className="h-3.5 w-3.5 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                    </svg>
                  )}
                  {social.icon === 'youtube' && (
                    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                    </svg>
                  )}
                  {social.icon === 'x' && (
                    <span className="font-display text-xs font-bold leading-none">𝕏</span>
                  )}
                  <span>{social.label}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-6">
            {NAV_COLUMNS.map((col) => (
              <div key={col.heading}>
                <h3 className="font-display text-xs font-bold tracking-widest text-zinc-400 uppercase">
                  {col.heading}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        className="text-sm text-zinc-300 transition-colors hover:text-[#FFFC00]"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SnapLens AR Studio. Built with Astro, React &amp; EasyLens CLI.</p>
          <p>Not affiliated with Snap Inc. Snapchat &amp; Snapcode are trademarks of Snap Inc.</p>
        </div>
      </div>
    </footer>
  );
}
