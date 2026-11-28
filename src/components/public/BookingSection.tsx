import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  Phone,
  Send,
  Sparkles,
} from 'lucide-react';
import type {
  BookingFormData,
  SiteSettings,
  SocialLink,
} from '../../types/portfolio';
import {
  BOOKING_EVENT_TYPES,
  bookingSchema,
  type BookingSchemaValues,
} from '../../schemas/bookingSchema';
import { SectionHeading } from '../common/SectionHeading';
import { Button } from '../common/Button';
import { SocialSection } from './SocialSection';

interface BookingSectionProps {
  settings: SiteSettings;
  socialLinks: SocialLink[];
  onSubmitBooking?: (data: BookingFormData) => Promise<void>;
}

const BOOKING_CATEGORIES = [
  'College Festivals',
  'Corporate Events',
  'Comedy Lineups',
  'Private Shows',
  'Collaborations',
];

export function BookingSection({
  settings,
  socialLinks,
  onSubmitBooking,
}: BookingSectionProps) {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(
    null
  );
  const [submitState, setSubmitState] = useState<{
    status: 'idle' | 'success' | 'error' | 'mailto_ready';
    message: string;
    mailtoHref?: string;
    whatsappHref?: string;
    senderName?: string;
  }>({ status: 'idle', message: '' });

  useEffect(() => {
    try {
      const existing = localStorage.getItem('shubham_booking_inquiries');
      if (!existing || JSON.parse(existing).length === 0) {
        localStorage.setItem(
          'shubham_booking_inquiries',
          JSON.stringify([
            {
              id: 'inq-initial-amit',
              created_at: new Date().toISOString(),
              sender_name: 'Amit',
              sender_email: 'iamak.182007@gmail.com',
              sender_phone: '9717785040',
              event_type: 'Private Show',
              message: 'Looking to book Shubham for a comedy lineup spot or private show.',
              status: 'new',
            },
          ])
        );
      }
    } catch {
      // LocalStorage access fallback
    }
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookingSchemaValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      sender_name: '',
      sender_email: '',
      sender_phone: '',
      event_type: 'College Festival',
      event_date: '',
      location: '',
      message: '',
    },
  });

  const handleCopy = async (value: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Clipboard fallback
    }
  };

  const buildMailtoHref = (values: BookingSchemaValues) => {
    const subject = encodeURIComponent(
      `Booking Inquiry: ${values.event_type} — ${values.sender_name}`
    );
    const body = encodeURIComponent(
      [
        `Name: ${values.sender_name}`,
        `Email: ${values.sender_email}`,
        `Phone: ${values.sender_phone || 'Not provided'}`,
        `Event Type: ${values.event_type}`,
        `Preferred Date: ${values.event_date || 'Flexible / TBD'}`,
        `Venue / City: ${values.location || 'Not provided'}`,
        '',
        'Event Details:',
        values.message,
      ].join('\n')
    );
    return `mailto:${settings.booking_email}?subject=${subject}&body=${body}`;
  };

  const buildWhatsAppHref = (values: BookingSchemaValues) => {
    const cleanPhone = settings.booking_phone.replace(/[^\d]/g, '');
    const text = encodeURIComponent(
      `Hi Shubham! I would like to book you for a ${values.event_type}.\n\nName: ${values.sender_name}\nEmail: ${values.sender_email}${values.sender_phone ? `\nPhone: ${values.sender_phone}` : ''}\n\nEvent Details:\n${values.message}`
    );
    return `https://wa.me/${cleanPhone}?text=${text}`;
  };

  const onFormSubmit = async (values: BookingSchemaValues) => {
    setSubmitState({ status: 'idle', message: '' });

    const payload: BookingFormData = {
      sender_name: values.sender_name,
      sender_email: values.sender_email,
      sender_phone: values.sender_phone || undefined,
      event_type: values.event_type,
      event_date: values.event_date || undefined,
      location: values.location || undefined,
      message: values.message,
    };

    const mailto = buildMailtoHref(values);
    const whatsapp = buildWhatsAppHref(values);

    try {
      if (onSubmitBooking) {
        await onSubmitBooking(payload);
      }
      reset();
      setSubmitState({
        status: 'success',
        message:
          'Booking inquiry submitted successfully! Your details have been recorded.',
        mailtoHref: mailto,
        whatsappHref: whatsapp,
        senderName: values.sender_name,
      });
    } catch (err) {
      setSubmitState({
        status: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Unable to save your inquiry right now. Please email or call directly.',
      });
    }
  };

  return (
    <section id="contact" className="scroll-mt-16 py-10 sm:py-14 lg:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Live Bookings &amp; Inquiries"
          title={settings.booking_heading}
          subtitle={settings.booking_message}
        />

        {/* Category Pills */}
        <div className="mb-6 flex flex-wrap gap-2">
          {BOOKING_CATEGORIES.map((category) => (
            <span
              key={category}
              className="inline-flex items-center gap-1 rounded-full border border-borderSubtle bg-surface/80 px-3 py-1 text-xs font-medium text-ivory/90 sm:text-xs"
            >
              <Sparkles className="h-2.5 w-2.5 text-accent" />
              <span>{category}</span>
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Direct Contact Cards */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            {/* Direct Email Card */}
            <div className="group rounded-2xl border border-borderSubtle bg-surface p-4 transition-all duration-300 hover:border-accent">
              <div className="flex items-center justify-between gap-3">
                <a
                  href={`mailto:${settings.booking_email}`}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent shadow-inner">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-accent">
                      Direct Email
                    </p>
                    <p className="truncate font-display text-sm font-bold text-ivory sm:text-base">
                      {settings.booking_email}
                    </p>
                  </div>
                </a>

                <button
                  type="button"
                  onClick={() => handleCopy(settings.booking_email, 'email')}
                  aria-label="Copy booking email"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-borderSubtle bg-charcoal text-muted transition hover:border-accent hover:text-accent"
                >
                  {copiedField === 'email' ? (
                    <Check className="h-3.5 w-3.5 text-accent" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Direct Phone Card */}
            <div className="group rounded-2xl border border-borderSubtle bg-surface p-4 transition-all duration-300 hover:border-accent">
              <div className="flex items-center justify-between gap-3">
                <a
                  href={`tel:${settings.booking_phone.replace(/\s+/g, '')}`}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent shadow-inner">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-accent">
                      Phone &amp; WhatsApp
                    </p>
                    <p className="font-display text-sm font-bold text-ivory sm:text-base">
                      {settings.booking_phone}
                    </p>
                  </div>
                </a>

                <button
                  type="button"
                  onClick={() => handleCopy(settings.booking_phone, 'phone')}
                  aria-label="Copy booking phone number"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-borderSubtle bg-charcoal text-muted transition hover:border-accent hover:text-accent"
                >
                  {copiedField === 'phone' ? (
                    <Check className="h-3.5 w-3.5 text-accent" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-borderSubtle/60 bg-surface/50 p-4 text-xs text-muted">
              <p className="font-semibold text-ivory">Quick turnaround</p>
              <p className="mt-1 leading-relaxed">
                Available for 15-minute showcase spots, 30-minute college headlines, and customized corporate comedy.
              </p>
            </div>
          </div>

          {/* Booking Inquiry Form */}
          <div className="rounded-2xl border border-borderSubtle bg-surface p-5 shadow-xl sm:p-6 lg:col-span-7">
            <h3 className="font-display text-lg font-bold text-ivory">
              Send a Booking Inquiry
            </h3>

            <form
              onSubmit={handleSubmit(onFormSubmit)}
              noValidate
              className="mt-4 space-y-3.5"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="sender_name"
                    className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-muted"
                  >
                    Your Name *
                  </label>
                  <input
                    id="sender_name"
                    type="text"
                    placeholder="Enter your name"
                    {...register('sender_name')}
                    className="min-h-[40px] w-full rounded-xl border border-borderSubtle bg-charcoal px-3 text-xs text-ivory placeholder:text-muted/60 focus:border-accent focus:ring-1 focus:ring-accent/40 focus:outline-none"
                  />
                  {errors.sender_name ? (
                    <p className="mt-1 text-[11px] text-accent">
                      {errors.sender_name.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="sender_email"
                    className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-muted"
                  >
                    Email Address *
                  </label>
                  <input
                    id="sender_email"
                    type="email"
                    placeholder="Enter your email address"
                    {...register('sender_email')}
                    className="min-h-[40px] w-full rounded-xl border border-borderSubtle bg-charcoal px-3 text-xs text-ivory placeholder:text-muted/60 focus:border-accent focus:ring-1 focus:ring-accent/40 focus:outline-none"
                  />
                  {errors.sender_email ? (
                    <p className="mt-1 text-[11px] text-accent">
                      {errors.sender_email.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="sender_phone"
                    className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-muted"
                  >
                    Phone Number
                  </label>
                  <input
                    id="sender_phone"
                    type="tel"
                    placeholder="Phone or WhatsApp number (optional)"
                    {...register('sender_phone')}
                    className="min-h-[40px] w-full rounded-xl border border-borderSubtle bg-charcoal px-3 text-xs text-ivory placeholder:text-muted/60 focus:border-accent focus:ring-1 focus:ring-accent/40 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="event_type"
                    className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-muted"
                  >
                    Event Category *
                  </label>
                  <select
                    id="event_type"
                    {...register('event_type')}
                    className="min-h-[40px] w-full rounded-xl border border-borderSubtle bg-charcoal px-3 text-xs text-ivory focus:border-accent focus:ring-1 focus:ring-accent/40 focus:outline-none"
                  >
                    {BOOKING_EVENT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-muted"
                >
                  Event Details *
                </label>
                <textarea
                  id="message"
                  rows={3}
                  placeholder="Share details about the event, location, preferred date, audience size, or required set duration..."
                  {...register('message')}
                  className="w-full rounded-xl border border-borderSubtle bg-charcoal px-3 py-2.5 text-xs text-ivory placeholder:text-muted/60 focus:border-accent focus:ring-1 focus:ring-accent/40 focus:outline-none"
                />
                {errors.message ? (
                  <p className="mt-1 text-[11px] text-accent">
                    {errors.message.message}
                  </p>
                ) : null}
              </div>

              {submitState.status === 'success' ? (
                <div
                  role="status"
                  className="space-y-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs text-emerald-200"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <div>
                      <p className="font-bold text-emerald-300">
                        Inquiry Recorded Successfully!
                      </p>
                      <p className="mt-0.5 text-emerald-200/90 leading-relaxed">
                        {submitState.message}
                      </p>
                    </div>
                  </div>

                  {submitState.mailtoHref || submitState.whatsappHref ? (
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-emerald-500/20">
                      {submitState.mailtoHref ? (
                        <a
                          href={submitState.mailtoHref}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/30 transition border border-emerald-500/30"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>Send via Email App</span>
                        </a>
                      ) : null}
                      {submitState.whatsappHref ? (
                        <a
                          href={submitState.whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-charcoal hover:bg-emerald-400 transition"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          <span>Send via WhatsApp</span>
                        </a>
                      ) : null}
                      <div className="ml-auto flex items-center gap-3">
                        <Link
                          to="/admin/login"
                          className="text-[11px] font-semibold text-accent hover:underline"
                        >
                          View in Admin Inbox &rarr;
                        </Link>
                        <button
                          type="button"
                          onClick={() => setSubmitState({ status: 'idle', message: '' })}
                          className="text-[11px] text-muted hover:text-ivory underline py-1"
                        >
                          Submit another
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {submitState.status === 'error' ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  <span>{submitState.message}</span>
                </div>
              ) : null}

              {submitState.status === 'mailto_ready' && submitState.mailtoHref ? (
                <div
                  role="status"
                  className="space-y-2 rounded-xl border border-accent/40 bg-accent/10 p-3 text-xs text-ivory"
                >
                  <p className="leading-relaxed">{submitState.message}</p>
                  <a
                    href={submitState.mailtoHref}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-charcoal shadow-sm transition hover:bg-[#ff703d]"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Launch Pre-filled Email</span>
                  </a>
                </div>
              ) : null}

              <div className="pt-1">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full justify-center sm:w-auto"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isSubmitting ? 'Sending Request...' : 'Submit Booking Request'}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Social Media Section */}
        <SocialSection socialLinks={socialLinks} />
      </div>
    </section>
  );
}
