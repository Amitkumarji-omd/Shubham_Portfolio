import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Edit3, Eye, EyeOff, Plus, Save, Trash2, X } from 'lucide-react';
import type { EventItem } from '../../../types/portfolio';
import {
  eventSchema,
  type EventFormValues,
} from '../../../schemas/adminSchemas';
import {
  createEvent,
  deleteEvent,
  updateEvent,
} from '../../../services/adminService';
import { formatDisplayDate } from '../../../utils/url';
import { Button } from '../../common/Button';
import {
  AdminFeedbackBanner,
  type FeedbackState,
} from '../AdminFeedbackBanner';

interface EventsManagerProps {
  events: EventItem[];
  onSaved: () => Promise<void>;
}

export function EventsManager({ events, onSaved }: EventsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const todayIso = new Date().toISOString().slice(0, 10);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      event_name: '',
      venue: '',
      city: '',
      event_date: '',
      event_time: '',
      ticket_url: '',
      published: true,
    },
  });

  const startEdit = (evt: EventItem) => {
    setFeedback(null);
    setEditingId(evt.id);
    reset({
      event_name: evt.event_name,
      venue: evt.venue,
      city: evt.city,
      event_date: evt.event_date,
      event_time: evt.event_time,
      ticket_url: evt.ticket_url ?? '',
      published: evt.published,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    reset({
      event_name: '',
      venue: '',
      city: '',
      event_date: '',
      event_time: '',
      ticket_url: '',
      published: true,
    });
  };

  const onSubmit = async (values: EventFormValues) => {
    setFeedback(null);
    try {
      const payload = {
        event_name: values.event_name,
        venue: values.venue,
        city: values.city,
        event_date: values.event_date,
        event_time: values.event_time,
        ticket_url: values.ticket_url || null,
        published: values.published,
      };

      if (editingId) {
        await updateEvent(editingId, payload);
        setFeedback({ type: 'success', message: 'Show updated.' });
      } else {
        await createEvent(payload);
        setFeedback({ type: 'success', message: 'Show added.' });
      }
      cancelEdit();
      await onSaved();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save show.',
      });
    }
  };

  const handleTogglePublished = async (evt: EventItem) => {
    setFeedback(null);
    try {
      await updateEvent(evt.id, { published: !evt.published });
      await onSaved();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Update failed.',
      });
    }
  };

  const handleDelete = async (evt: EventItem) => {
    setFeedback(null);
    try {
      await deleteEvent(evt.id);
      if (editingId === evt.id) cancelEdit();
      await onSaved();
      setFeedback({ type: 'success', message: 'Show deleted.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Delete failed.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-borderSubtle bg-surface p-5 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-ivory">
              {editingId ? 'Edit Live Show' : 'Add Upcoming Show'}
            </h2>
            <p className="mt-1 text-sm text-muted">
              Past event dates are automatically hidden from the public Catch Me
              Live section.
            </p>
          </div>
          {editingId ? (
            <button
              type="button"
              onClick={cancelEdit}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-borderSubtle px-3.5 text-xs text-muted hover:text-ivory"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
          ) : null}
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="mt-6 space-y-4"
        >
          <AdminFeedbackBanner feedback={feedback} />

          <div>
            <label
              htmlFor="event_name"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Event Name *
            </label>
            <input
              id="event_name"
              type="text"
              placeholder="e.g. Friday Night Comedy Lineup"
              {...register('event_name')}
              className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
            />
            {errors.event_name ? (
              <p className="mt-1 text-xs text-accent">
                {errors.event_name.message}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="event_venue"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Venue *
              </label>
              <input
                id="event_venue"
                type="text"
                placeholder="e.g. The Habitat"
                {...register('venue')}
                className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
              />
              {errors.venue ? (
                <p className="mt-1 text-xs text-accent">
                  {errors.venue.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="event_city"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                City *
              </label>
              <input
                id="event_city"
                type="text"
                placeholder="e.g. Mumbai"
                {...register('city')}
                className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
              />
              {errors.city ? (
                <p className="mt-1 text-xs text-accent">
                  {errors.city.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="event_date"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Date *
              </label>
              <input
                id="event_date"
                type="date"
                {...register('event_date')}
                className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
              />
              {errors.event_date ? (
                <p className="mt-1 text-xs text-accent">
                  {errors.event_date.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="event_time"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Time *
              </label>
              <input
                id="event_time"
                type="text"
                placeholder="e.g. 8:00 PM"
                {...register('event_time')}
                className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
              />
              {errors.event_time ? (
                <p className="mt-1 text-xs text-accent">
                  {errors.event_time.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="ticket_url"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Ticket URL
              </label>
              <input
                id="ticket_url"
                type="url"
                placeholder="https://in.bookmyshow.com/..."
                {...register('ticket_url')}
                className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
              />
              {errors.ticket_url ? (
                <p className="mt-1 text-xs text-accent">
                  {errors.ticket_url.message}
                </p>
              ) : null}
            </div>
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-2xl border border-borderSubtle bg-charcoal px-4">
            <input
              type="checkbox"
              {...register('published')}
              className="h-4 w-4 accent-[#FF5A1F]"
            />
            <span className="text-sm font-medium text-ivory">
              Publish show on public schedule
            </span>
          </label>

          <Button type="submit" disabled={isSubmitting}>
            {editingId ? (
              <Save className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {isSubmitting
                ? 'Saving...'
                : editingId
                  ? 'Save Changes'
                  : 'Add Show'}
            </span>
          </Button>
        </form>
      </div>

      {/* Existing Events */}
      <div className="rounded-3xl border border-borderSubtle bg-surface p-5 sm:p-8">
        <h3 className="font-display text-lg font-bold text-ivory">
          All Events ({events.length})
        </h3>
        {events.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            No shows saved. Public visitors currently see &ldquo;No upcoming
            shows right now. Stay tuned for the next laugh.&rdquo;
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {events.map((evt) => {
              const isExpired = evt.event_date < todayIso;
              return (
                <div
                  key={evt.id}
                  className="flex flex-col gap-4 rounded-2xl border border-borderSubtle bg-charcoal p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-base font-bold text-ivory">
                        {evt.event_name}
                      </p>
                      {isExpired ? (
                        <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                          Expired (Hidden Publicly)
                        </span>
                      ) : null}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          evt.published
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-borderSubtle text-muted'
                        }`}
                      >
                        {evt.published ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted sm:text-sm">
                      {formatDisplayDate(evt.event_date)} &middot;{' '}
                      {evt.event_time} &middot; {evt.venue}, {evt.city}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleTogglePublished(evt)}
                      aria-label={
                        evt.published
                          ? `Unpublish ${evt.event_name}`
                          : `Publish ${evt.event_name}`
                      }
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-borderSubtle bg-surface hover:border-accent"
                    >
                      {evt.published ? (
                        <Eye className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <EyeOff className="h-4 w-4 text-muted" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(evt)}
                      aria-label={`Edit ${evt.event_name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-borderSubtle bg-surface text-ivory hover:border-accent"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(evt)}
                      aria-label={`Delete ${evt.event_name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-borderSubtle bg-surface text-red-300 hover:border-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
