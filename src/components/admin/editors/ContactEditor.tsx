import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Calendar, Inbox, Mail, MapPin, Phone, Save, Trash2 } from 'lucide-react';
import type {
  BookingInquiry,
  BookingInquiryStatus,
  SiteSettings,
} from '../../../types/portfolio';
import {
  contactEditorSchema,
  type ContactEditorValues,
} from '../../../schemas/adminSchemas';
import {
  deleteInquiry,
  updateInquiryStatus,
  updateSiteSettings,
} from '../../../services/adminService';
import { formatDisplayDate } from '../../../utils/url';
import { Button } from '../../common/Button';
import {
  AdminFeedbackBanner,
  type FeedbackState,
} from '../AdminFeedbackBanner';

interface ContactEditorProps {
  settings: SiteSettings;
  inquiries: BookingInquiry[];
  onSaved: () => Promise<void>;
}

export function ContactEditor({
  settings,
  inquiries,
  onSaved,
}: ContactEditorProps) {
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [inquiryFeedback, setInquiryFeedback] = useState<FeedbackState | null>(
    null
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactEditorValues>({
    resolver: zodResolver(contactEditorSchema),
    defaultValues: {
      booking_heading: settings.booking_heading,
      booking_message: settings.booking_message,
      booking_email: settings.booking_email,
      booking_phone: settings.booking_phone,
    },
  });

  const onSubmit = async (values: ContactEditorValues) => {
    setFeedback(null);
    try {
      await updateSiteSettings(settings.id, values);
      await onSaved();
      setFeedback({
        type: 'success',
        message: 'Contact & booking settings saved.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to save contact info.',
      });
    }
  };

  const handleStatusChange = async (
    id: string,
    status: BookingInquiryStatus
  ) => {
    setInquiryFeedback(null);
    try {
      await updateInquiryStatus(id, status);
      await onSaved();
      setInquiryFeedback({
        type: 'success',
        message: 'Inquiry status updated.',
      });
    } catch (err) {
      setInquiryFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to update inquiry.',
      });
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    setInquiryFeedback(null);
    try {
      await deleteInquiry(id);
      await onSaved();
      setInquiryFeedback({
        type: 'success',
        message: 'Inquiry removed.',
      });
    } catch (err) {
      setInquiryFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to delete inquiry.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-borderSubtle bg-surface p-5 sm:p-8">
        <h2 className="font-display text-xl font-bold text-ivory">
          Contact &amp; Booking Settings
        </h2>
        <p className="mt-1 text-sm text-muted">
          Update the public booking headline, contact email, phone number, and
          pitch message.
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="mt-6 space-y-5"
        >
          <AdminFeedbackBanner feedback={feedback} />

          <div>
            <label
              htmlFor="booking_heading"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Booking Section Headline *
            </label>
            <input
              id="booking_heading"
              type="text"
              {...register('booking_heading')}
              className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
            />
            {errors.booking_heading ? (
              <p className="mt-1 text-xs text-accent">
                {errors.booking_heading.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="booking_message"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Booking Message *
            </label>
            <textarea
              id="booking_message"
              rows={3}
              {...register('booking_message')}
              className="w-full rounded-xl border border-borderSubtle bg-charcoal px-4 py-3 text-sm text-ivory focus:border-accent focus:outline-none"
            />
            {errors.booking_message ? (
              <p className="mt-1 text-xs text-accent">
                {errors.booking_message.message}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="booking_email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Booking Email *
              </label>
              <input
                id="booking_email"
                type="email"
                {...register('booking_email')}
                className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
              />
              {errors.booking_email ? (
                <p className="mt-1 text-xs text-accent">
                  {errors.booking_email.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="booking_phone"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Booking Phone *
              </label>
              <input
                id="booking_phone"
                type="tel"
                {...register('booking_phone')}
                className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
              />
              {errors.booking_phone ? (
                <p className="mt-1 text-xs text-accent">
                  {errors.booking_phone.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="pt-2">
            <Button type="submit" disabled={isSubmitting}>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{isSubmitting ? 'Saving...' : 'Save Contact Settings'}</span>
            </Button>
          </div>
        </form>
      </div>

      {/* Booking Inquiries Inbox */}
      <div className="rounded-3xl border border-borderSubtle bg-surface p-5 sm:p-8">
        <div className="flex items-center gap-2.5">
          <Inbox className="h-5 w-5 text-accent" aria-hidden="true" />
          <h3 className="font-display text-lg font-bold text-ivory">
            Booking Inquiries ({inquiries.length})
          </h3>
        </div>
        <p className="mt-1 text-sm text-muted">
          Messages submitted through your public booking form.
        </p>

        <div className="mt-4">
          <AdminFeedbackBanner feedback={inquiryFeedback} />
        </div>

        {inquiries.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-borderSubtle bg-charcoal/50 p-6 text-center text-sm text-muted">
            No booking inquiries received yet.
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {inquiries.map((inquiry) => (
              <div
                key={inquiry.id}
                className="rounded-2xl border border-borderSubtle bg-charcoal p-4 sm:p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-base font-bold text-ivory">
                        {inquiry.sender_name}
                      </p>
                      <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-semibold text-accent">
                        {inquiry.event_type}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                      <a
                        href={`mailto:${inquiry.sender_email}`}
                        className="inline-flex items-center gap-1 hover:text-ivory"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        {inquiry.sender_email}
                      </a>
                      {inquiry.sender_phone ? (
                        <a
                          href={`tel:${inquiry.sender_phone}`}
                          className="inline-flex items-center gap-1 hover:text-ivory"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          {inquiry.sender_phone}
                        </a>
                      ) : null}
                      {inquiry.event_date ? (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {formatDisplayDate(inquiry.event_date)}
                        </span>
                      ) : null}
                      {inquiry.location ? (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                          {inquiry.location}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Status for ${inquiry.sender_name}`}
                      value={inquiry.status}
                      onChange={(e) =>
                        void handleStatusChange(
                          inquiry.id,
                          e.target.value as BookingInquiryStatus
                        )
                      }
                      className="min-h-[38px] rounded-xl border border-borderSubtle bg-surface px-3 text-xs font-medium text-ivory focus:border-accent focus:outline-none"
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="archived">Archived</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => void handleDeleteInquiry(inquiry.id)}
                      aria-label={`Delete inquiry from ${inquiry.sender_name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-borderSubtle bg-surface text-red-300 transition hover:border-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 rounded-xl border border-borderSubtle/60 bg-surface/70 p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-accent">
                    Event Details &amp; Requirements
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ivory">
                    {inquiry.message}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 pt-2 border-t border-borderSubtle/40">
                  <a
                    href={`mailto:${inquiry.sender_email}?subject=${encodeURIComponent(`Re: Booking Inquiry — ${inquiry.event_type}`)}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-borderSubtle bg-surface px-3 py-1.5 text-xs font-semibold text-ivory hover:border-accent hover:text-accent transition"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Reply via Email</span>
                  </a>

                  {inquiry.sender_phone ? (
                    <a
                      href={`https://wa.me/${inquiry.sender_phone.replace(/[^\d]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      <span>Chat on WhatsApp</span>
                    </a>
                  ) : null}

                  {inquiry.created_at ? (
                    <span className="ml-auto text-[11px] text-muted">
                      Received: {new Date(inquiry.created_at).toLocaleDateString()}
                    </span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
