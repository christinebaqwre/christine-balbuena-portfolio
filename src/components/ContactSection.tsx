import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Check, Copy, Mail, Send } from 'lucide-react';
import { portfolioConfig } from '../config/portfolioData';
import { portfolioEase, riseReveal, staggerReveal } from '../lib/motion';

interface FormValues {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export function ContactSection() {
  const prefersReduced = useReducedMotion();
  const [values, setValues] = useState<FormValues>({
    fullName: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [preparedDraft, setPreparedDraft] = useState<FormValues | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const hasConfiguredEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    portfolioConfig.contact.email.trim(),
  );
  const mailtoRecipient = hasConfiguredEmail ? portfolioConfig.contact.email.trim() : '';

  const buildMailtoHref = (draft: FormValues) =>
    `mailto:${mailtoRecipient}?subject=${encodeURIComponent(
      draft.subject,
    )}&body=${encodeURIComponent(
      `Hi Christine,\n\n${draft.message}\n\n— ${draft.fullName} (${draft.email})`,
    )}`;

  const validate = (fields: FormValues): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!fields.fullName.trim() || fields.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!fields.email.trim() || !emailPattern.test(fields.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!fields.subject.trim() || fields.subject.trim().length < 3) {
      nextErrors.subject = 'Please add a short subject (at least 3 characters).';
    }
    if (!fields.message.trim() || fields.message.trim().length < 10) {
      nextErrors.message = 'Please write a brief message (at least 10 characters).';
    }
    return nextErrors;
  };

  const handleChange = (field: keyof FormValues, val: string) => {
    const updated = { ...values, [field]: val };
    setValues(updated);
    if (touched[field]) {
      setErrors(validate(updated));
    }
  };

  const handleBlur = (field: keyof FormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validate(values));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched({ fullName: true, email: true, subject: true, message: true });
    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      const cleanDraft: FormValues = {
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
      };
      setPreparedDraft(cleanDraft);

      if (hasConfiguredEmail) {
        window.location.href = buildMailtoHref(cleanDraft);
      }
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(portfolioConfig.contact.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleCopyDraft = async () => {
    if (!preparedDraft) return;
    const text = `From: ${preparedDraft.fullName} (${preparedDraft.email})\nSubject: ${preparedDraft.subject}\n\n${preparedDraft.message}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedDraft(true);
      setTimeout(() => setCopiedDraft(false), 2200);
    } catch {
      setCopiedDraft(false);
    }
  };

  const mailtoHref = preparedDraft
    ? buildMailtoHref(preparedDraft)
    : `mailto:${mailtoRecipient}`;

  return (
    <section
      id="contact"
      className="relative py-20 md:py-28 bg-[#EFEBF8] bg-paper-grain"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <motion.div
          variants={staggerReveal}
          initial={prefersReduced ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: false, amount: 0.15 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start"
        >
          {/* Left Column: Direct Invitation & Links */}
          <motion.div variants={riseReveal} className="lg:col-span-5 space-y-8 min-w-0">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="font-mono-tabular text-sm font-semibold text-[#4A4650]">
                  07
                </span>
                <span className="h-[1px] w-6 bg-[#29272C]/35" aria-hidden="true" />
                <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[#4A4650]">
                  {portfolioConfig.contact.sectionLabel}
                </p>
              </div>

              <h2 className="font-sans-display font-extrabold text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] tracking-tight text-[#29272C] text-balance">
                {portfolioConfig.contact.heading}
              </h2>

              <p className="text-base leading-relaxed text-[#29272C] max-w-md">
                {portfolioConfig.contact.description}
              </p>
            </div>

            {/* Email Address Row (Preserves Placeholder) */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#FAF8F3] border border-[#29272C]/15 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-[#C9B8F0]/60 flex items-center justify-center text-[#29272C] shrink-0">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold uppercase tracking-wider text-[#4A4650]">
                    Email Address
                  </p>
                  <p className="text-base font-semibold text-[#29272C] truncate">
                    {portfolioConfig.contact.email}
                  </p>
                </div>
              </div>

              {hasConfiguredEmail && (
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-[#F1EEE7] hover:bg-[#C5D2B9]/65 border border-[#29272C]/15 text-sm font-semibold text-[#29272C] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Contact Details & Profile Placeholders */}
            <div className="divide-y divide-[#29272C]/14 border-y border-[#29272C]/14">
              {portfolioConfig.contact.details.map((detail) =>
                detail.href ? (
                  <a
                    key={detail.id}
                    href={detail.href}
                    target={detail.href.startsWith('http') ? '_blank' : undefined}
                    rel={detail.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="group min-h-[56px] py-4 flex items-center justify-between gap-4 hover:px-1.5 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C] rounded-md"
                  >
                    <div className="min-w-0">
                      <p className="text-base font-bold text-[#29272C]">{detail.label}</p>
                      <p className="text-sm text-[#4A4650] mt-0.5 break-words">{detail.value}</p>
                    </div>
                    <ArrowUpRight
                      className="w-5 h-5 text-[#4A4650] group-hover:text-[#29272C] transition-colors shrink-0"
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  <div
                    key={detail.id}
                    className="py-4 flex flex-wrap items-center justify-between gap-2 sm:gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-base font-bold text-[#29272C]">{detail.label}</p>
                      <p className="text-sm text-[#4A4650] mt-0.5 break-words">{detail.value}</p>
                    </div>
                    {(detail.id === 'linkedin' || detail.id === 'github') && (
                      <span className="px-2.5 py-1 rounded-md bg-[#FAF8F3] border border-[#29272C]/14 text-sm font-medium text-[#4A4650] shrink-0">
                        Link coming soon
                      </span>
                    )}
                  </div>
                ),
              )}
            </div>
          </motion.div>

          {/* Right Column: Validated Message Form */}
          <motion.div variants={riseReveal} className="lg:col-span-7 min-w-0">
            <div className="rounded-xl bg-[#FAF8F3] border border-[#29272C]/15 p-5 sm:p-9">
              <AnimatePresence mode="wait" initial={false}>
              {preparedDraft ? (
                <motion.div
                  key="message-draft"
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.28, ease: portfolioEase }}
                  className="space-y-6"
                >
                  <div className="p-5 rounded-xl bg-[#C5D2B9]/55 border border-[#29272C]/15">
                    <p className="text-sm font-semibold uppercase tracking-wider text-[#29272C]">
                      Message Draft Ready
                    </p>
                    <h3 className="font-sans-display font-bold text-xl sm:text-2xl text-[#29272C] mt-1">
                      {hasConfiguredEmail
                        ? 'Ready to send via your email app'
                        : 'Email will be added soon'}
                    </h3>
                    <p className="text-base text-[#29272C] mt-1.5 leading-relaxed">
                      {hasConfiguredEmail
                        ? 'Your email app should open automatically. You can also reopen or copy the message below.'
                        : 'The contact email address will be added soon. Your mailto draft is still prepared below so you can copy it or preview it in your email app.'}
                    </p>
                  </div>

                  <div className="p-5 rounded-xl bg-[#F1EEE7] border border-[#29272C]/12 space-y-2.5 text-base">
                    <p className="break-words">
                      <span className="font-semibold text-[#4A4650]">From:</span>{' '}
                      <span className="text-[#29272C]">
                        {preparedDraft.fullName} ({preparedDraft.email})
                      </span>
                    </p>
                    <p className="break-words">
                      <span className="font-semibold text-[#4A4650]">Subject:</span>{' '}
                      <span className="text-[#29272C]">{preparedDraft.subject}</span>
                    </p>
                    <p className="pt-3 border-t border-[#29272C]/12 text-[#29272C] whitespace-pre-wrap break-words">
                      {preparedDraft.message}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#29272C] hover:bg-[#3A3740] text-[#FAF8F3] text-sm sm:text-[15px] font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
                    >
                      <Mail className="w-4 h-4 text-[#C9B8F0]" aria-hidden="true" />
                      <span>Open in Email App</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#F1EEE7] hover:bg-[#C9B8F0]/40 border border-[#29272C]/20 text-[#29272C] text-sm sm:text-[15px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
                    >
                      {copiedDraft ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" aria-hidden="true" />
                          <span>Copy Message</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setPreparedDraft(null)}
                      className="min-h-[44px] px-5 py-2.5 rounded-lg border border-[#29272C]/20 hover:bg-[#F1EEE7] text-sm sm:text-[15px] font-semibold text-[#29272C] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
                    >
                      Edit Message
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="contact-form"
                  onSubmit={handleSubmit}
                  noValidate
                  variants={staggerReveal}
                  initial={prefersReduced ? false : 'hidden'}
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.1 }}
                  className="space-y-5"
                >
                  <motion.div variants={riseReveal} className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#29272C]/12">
                    <h3 className="font-sans-display font-bold text-xl sm:text-2xl text-[#29272C]">
                      Send a Message
                    </h3>
                    <span className="text-sm font-medium text-[#4A4650]">
                      All fields required
                    </span>
                  </motion.div>

                  <motion.div variants={staggerReveal} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <motion.div variants={riseReveal} className="min-w-0">
                      <label
                        htmlFor="contact-fullname"
                        className="block text-sm font-semibold text-[#29272C] mb-2"
                      >
                        Full Name
                      </label>
                      <input
                        id="contact-fullname"
                        name="fullName"
                        type="text"
                        value={values.fullName}
                        onChange={(e) => handleChange('fullName', e.target.value)}
                        onBlur={() => handleBlur('fullName')}
                        placeholder="Your full name"
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={errors.fullName ? 'error-fullname' : undefined}
                        className={`w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#F1EEE7]/75 border text-base text-[#29272C] placeholder:text-[#5A5561] transition-colors focus:outline-2 focus:outline-offset-1 focus:outline-[#29272C] focus:bg-[#FAF8F3] ${
                          errors.fullName
                            ? 'border-[#922940]'
                            : 'border-[#29272C]/20'
                        }`}
                      />
                      {errors.fullName && (
                        <motion.p initial={prefersReduced ? false : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: prefersReduced ? 0 : 0.18 }} id="error-fullname" className="text-sm font-medium text-[#922940] mt-1.5">
                          {errors.fullName}
                        </motion.p>
                      )}
                    </motion.div>

                    <motion.div variants={riseReveal} className="min-w-0">
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-semibold text-[#29272C] mb-2"
                      >
                        Email
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        value={values.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                        onBlur={() => handleBlur('email')}
                        placeholder="you@example.com"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'error-email' : undefined}
                        className={`w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#F1EEE7]/75 border text-base text-[#29272C] placeholder:text-[#5A5561] transition-colors focus:outline-2 focus:outline-offset-1 focus:outline-[#29272C] focus:bg-[#FAF8F3] ${
                          errors.email
                            ? 'border-[#922940]'
                            : 'border-[#29272C]/20'
                        }`}
                      />
                      {errors.email && (
                        <motion.p initial={prefersReduced ? false : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: prefersReduced ? 0 : 0.18 }} id="error-email" className="text-sm font-medium text-[#922940] mt-1.5">
                          {errors.email}
                        </motion.p>
                      )}
                    </motion.div>
                  </motion.div>

                  <motion.div variants={riseReveal}>
                    <label
                      htmlFor="contact-subject"
                      className="block text-sm font-semibold text-[#29272C] mb-2"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      value={values.subject}
                      onChange={(e) => handleChange('subject', e.target.value)}
                      onBlur={() => handleBlur('subject')}
                      placeholder="Internship, project inquiry, or hello"
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby={errors.subject ? 'error-subject' : undefined}
                      className={`w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#F1EEE7]/75 border text-base text-[#29272C] placeholder:text-[#5A5561] transition-colors focus:outline-2 focus:outline-offset-1 focus:outline-[#29272C] focus:bg-[#FAF8F3] ${
                        errors.subject
                          ? 'border-[#922940]'
                          : 'border-[#29272C]/20'
                      }`}
                    />
                    {errors.subject && (
                      <motion.p initial={prefersReduced ? false : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: prefersReduced ? 0 : 0.18 }} id="error-subject" className="text-sm font-medium text-[#922940] mt-1.5">
                        {errors.subject}
                      </motion.p>
                    )}
                  </motion.div>

                  <motion.div variants={riseReveal}>
                    <div className="flex items-center justify-between mb-2">
                      <label
                        htmlFor="contact-message"
                        className="block text-sm font-semibold text-[#29272C]"
                      >
                        Message
                      </label>
                      <span className="font-mono-tabular text-sm font-medium text-[#4A4650]">
                        {values.message.length} chars
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      value={values.message}
                      onChange={(e) => handleChange('message', e.target.value)}
                      onBlur={() => handleBlur('message')}
                      placeholder="Write your message..."
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'error-message' : undefined}
                      className={`w-full px-4 py-3 rounded-lg bg-[#F1EEE7]/75 border text-base text-[#29272C] placeholder:text-[#5A5561] transition-colors focus:outline-2 focus:outline-offset-1 focus:outline-[#29272C] focus:bg-[#FAF8F3] resize-y ${
                        errors.message
                          ? 'border-[#922940]'
                          : 'border-[#29272C]/20'
                      }`}
                    />
                    {errors.message && (
                      <motion.p initial={prefersReduced ? false : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: prefersReduced ? 0 : 0.18 }} id="error-message" className="text-sm font-medium text-[#922940] mt-1.5">
                        {errors.message}
                      </motion.p>
                    )}
                  </motion.div>

                  <motion.div variants={riseReveal} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                    <p className="text-sm text-[#4A4650]">
                      {hasConfiguredEmail
                        ? 'Opens your email app with your message ready.'
                        : 'Prepares your message so you can review and copy it.'}
                    </p>
                    <button
                      type="submit"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-lg bg-[#29272C] hover:bg-[#3A3740] text-[#FAF8F3] text-base font-semibold transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
                    >
                      <span>Prepare Message</span>
                      <Send className="w-4 h-4 text-[#C9B8F0]" aria-hidden="true" />
                    </button>
                  </motion.div>
                </motion.form>
              )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
