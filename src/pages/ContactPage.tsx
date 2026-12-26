import React, { useState } from 'react';
import { CheckCircle2, Github, Instagram, Mail, MessageSquare, Send, Youtube } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import { siteConfig } from '../config/site';
import { buildBreadcrumbSchema } from '../utils/seo';

type ContactTopic = 'Bug Report' | 'Content Request' | 'Collaboration';

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<ContactTopic>('Content Request');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = (): FormErrors => {
    const errs: FormErrors = {};
    if (name.trim().length < 2) {
      errs.name = 'Please enter at least 2 characters for your name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 10) {
      errs.message = 'Please include at least 10 characters describing your question or feedback.';
    }
    return errs;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setSubmitted(true);
  };

  return (
    <>
      <SEOHead
        title="Contact verilog.code"
        description="Send bug reports, Verilog/VLSI topic requests, or educational collaborations to @verilog.code."
        structuredData={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Contact', path: '/contact' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'ContactPage',
            name: 'Contact verilog.code',
            url: `${siteConfig.url}/contact`,
          },
        ]}
      />

      <section className="py-12 bg-surface border-b border-edge">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-accent">
            Get in Touch
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink mt-1">
            Contact verilog.code
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary mt-2 max-w-2xl">
            Spotted a tricky RTL edge case, want a specific semiconductor interview deep dive, or interested in collaborating? Reach out below.
          </p>
        </div>
      </section>

      <div className="py-12 bg-primary min-h-screen">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Form */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl border border-edge bg-surface">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-accent mx-auto" />
                <h2 className="text-2xl font-bold text-ink">Message Validated &amp; Prepared!</h2>
                <p className="text-sm text-ink-secondary max-w-md mx-auto">
                  Thanks, <span className="font-semibold text-ink">{name}</span>. Because verilog.code is 100% static without server tracking, click below to open your email client pre-filled or message us on Instagram DM.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <a
                    href={`mailto:${siteConfig.email}?subject=${encodeURIComponent(`[verilog.code ${topic}] from ${name}`)}&body=${encodeURIComponent(`${message}\n\nReply-To: ${email}`)}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-accent text-accent-ink"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Open Email Client</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setEmail('');
                      setMessage('');
                    }}
                    aria-label="Send another message"
                    className="px-5 py-2.5 rounded-xl text-xs font-bold bg-elevated text-ink border border-edge"
                  >
                    Reset Form
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <h2 className="text-xl font-bold text-ink flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-accent" />
                  <span>Send a Message</span>
                </h2>

                <div>
                  <label htmlFor="contact-name" className="block text-xs font-mono font-semibold text-ink mb-1.5">
                    Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ananya Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-primary border border-edge focus:border-accent focus:outline-none text-sm text-ink placeholder:text-ink-muted"
                  />
                  {errors.name && <p className="text-xs text-rose-400 mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-mono font-semibold text-ink mb-1.5">
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="engineer@university.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-primary border border-edge focus:border-accent focus:outline-none text-sm text-ink placeholder:text-ink-muted"
                  />
                  {errors.email && <p className="text-xs text-rose-400 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <span className="block text-xs font-mono font-semibold text-ink mb-1.5">Topic *</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(['Bug Report', 'Content Request', 'Collaboration'] as ContactTopic[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTopic(t)}
                        aria-label={`Select contact topic ${t}`}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors duration-150 ${
                          topic === t
                            ? 'bg-accent text-accent-ink border-accent'
                            : 'bg-elevated text-ink-secondary hover:text-ink border-edge'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-mono font-semibold text-ink mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe the RTL topic, bug report, or collaboration idea..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-primary border border-edge focus:border-accent focus:outline-none text-sm text-ink placeholder:text-ink-muted resize-y"
                  />
                  {errors.message && <p className="text-xs text-rose-400 mt-1">{errors.message}</p>}
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-accent hover:bg-accent-hover text-accent-ink transition-colors duration-150"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Message</span>
                </button>
              </form>
            )}
          </div>

          {/* Direct Channels Sidebar */}
          <aside className="lg:col-span-5 space-y-4">
            <div className="p-6 rounded-2xl border border-edge bg-surface space-y-4">
              <h3 className="text-base font-bold text-ink">Direct Community Channels</h3>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Want fast feedback on Verilog interview prep or reel requests? Message us directly on Instagram or write to our editorial inbox.
              </p>

              <div className="space-y-3 pt-2">
                <a
                  href={siteConfig.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3.5 rounded-xl bg-primary hover:bg-elevated border border-edge transition-colors duration-150"
                >
                  <Instagram className="w-5 h-5 text-accent shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-ink">Instagram DM</div>
                    <div className="text-xs font-mono text-ink-muted">{siteConfig.instagramHandle}</div>
                  </div>
                </a>

                <a
                  href={`mailto:${siteConfig.email}`}
                  className="flex items-center gap-3 p-3.5 rounded-xl bg-primary hover:bg-elevated border border-edge transition-colors duration-150"
                >
                  <Mail className="w-5 h-5 text-signal shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-ink">Email Inbox</div>
                    <div className="text-xs font-mono text-ink-muted">{siteConfig.email}</div>
                  </div>
                </a>

                <a
                  href={siteConfig.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3.5 rounded-xl bg-primary hover:bg-elevated border border-edge transition-colors duration-150"
                >
                  <Youtube className="w-5 h-5 text-accent shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-ink">YouTube Community</div>
                    <div className="text-xs font-mono text-ink-muted">{siteConfig.youtubeHandle}</div>
                  </div>
                </a>

                <a
                  href={siteConfig.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3.5 rounded-xl bg-primary hover:bg-elevated border border-edge transition-colors duration-150"
                >
                  <Github className="w-5 h-5 text-signal shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-ink">GitHub Profile</div>
                    <div className="text-xs font-mono text-ink-muted">github.com/{siteConfig.githubHandle}</div>
                  </div>
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
};

export default ContactPage;
