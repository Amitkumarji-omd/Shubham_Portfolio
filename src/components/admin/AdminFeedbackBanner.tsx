import { AlertCircle, CheckCircle2 } from 'lucide-react';

export interface FeedbackState {
  type: 'success' | 'error';
  message: string;
}

export function AdminFeedbackBanner({
  feedback,
}: {
  feedback: FeedbackState | null;
}) {
  if (!feedback) return null;

  const isError = feedback.type === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-2xl border p-4 text-sm ${
        isError
          ? 'border-red-500/40 bg-red-500/10 text-red-200'
          : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
      }`}
    >
      {isError ? (
        <AlertCircle
          className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
          aria-hidden="true"
        />
      ) : (
        <CheckCircle2
          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
          aria-hidden="true"
        />
      )}
      <span>{feedback.message}</span>
    </div>
  );
}
