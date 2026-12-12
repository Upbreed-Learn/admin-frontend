import { Card, CardTitle, Segmented, ago, money } from '@/components/dash';
import { https } from '@/lib/https';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, PlayCircle } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';

type Status = 'IN_REVIEW' | 'CHANGES_REQUESTED' | 'APPROVED' | 'DRAFT';
type ReviewCourse = {
  id: number;
  title: string;
  description: string | null;
  thumbnail: string | null;
  priceNgn: number | null;
  priceUsd: number | null;
  earlyPriceNgn: number | null;
  earlyBirdEndsAt: string | null;
  reviewNote: string | null;
  submittedAt: string | null;
  approvedAt: string | null;
  isLive: boolean;
  noEnrolled: number;
  createdAt: string;
  lessons: number;
  creator: { displayName: string; slug: string; email: string };
};

const CREATE_URL = (import.meta.env.VITE_CREATE_URL as string | undefined) ?? 'https://create.upbreedlearn.com';

const TABS: { value: Status; label: string }[] = [
  { value: 'IN_REVIEW', label: 'Waiting for review' },
  { value: 'CHANGES_REQUESTED', label: 'Changes asked' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'DRAFT', label: 'Drafts' },
];

const EMPTY: Record<Status, string> = {
  IN_REVIEW: 'Nothing is waiting for review.',
  CHANGES_REQUESTED: 'No course is waiting on its creator.',
  APPROVED: 'No creator course has been approved yet.',
  DRAFT: 'No creator is building a course right now.',
};

function ReviewRow({ course, status }: { course: ReviewCourse; status: Status }) {
  const qc = useQueryClient();
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState('');
  const done = (msg: string) => {
    toast.success(msg);
    setAsking(false);
    setNote('');
    qc.invalidateQueries({ queryKey: ['creator-review'] });
  };
  const fail = (e: unknown) => {
    const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
    toast.error(msg || 'That did not work. Try again.');
  };
  const approve = useMutation({
    mutationFn: () => https.post(`/creator/review/${course.id}/approve`),
    onSuccess: () => done(`“${course.title}” is live. We emailed the creator.`),
    onError: fail,
  });
  const changes = useMutation({
    mutationFn: () => https.post(`/creator/review/${course.id}/request-changes`, { note: note.trim() }),
    onSuccess: () => done('Sent. The creator can fix it and submit again.'),
    onError: fail,
  });
  const busy = approve.isPending || changes.isPending;
  const canReview = status === 'IN_REVIEW' || status === 'APPROVED';

  return (
    <li className="flex flex-col gap-4 py-5 sm:flex-row">
      <div className="aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-[#EEF2EC] sm:w-48">
        {course.thumbnail ? <img src={course.thumbnail} alt="" className="size-full object-cover" /> : <div className="grid size-full place-items-center text-xs text-[#5E6B63]">No cover</div>}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="text-base font-semibold text-[#00230F]">{course.title}</h3>
          <span className="text-[13px] text-[#5E6B63]">
            {status === 'IN_REVIEW' && course.submittedAt ? `Sent ${ago(course.submittedAt)}` : status === 'APPROVED' && course.approvedAt ? `Approved ${ago(course.approvedAt)}` : `Started ${ago(course.createdAt)}`}
          </span>
        </div>
        <p className="text-[13px] text-[#5E6B63]">
          By{' '}
          <a href={`${CREATE_URL}/c/${course.creator.slug}`} target="_blank" rel="noreferrer" className="font-semibold text-[#00230F] hover:underline">
            {course.creator.displayName}
          </a>{' '}
          ·{' '}
          <a href={`mailto:${course.creator.email}`} className="hover:underline">
            {course.creator.email}
          </a>
        </p>
        {course.description && <p className="line-clamp-3 text-sm text-[#2B3A31]">{course.description}</p>}
        <p className="text-[13px] text-[#2B3A31]">
          {course.priceNgn != null ? money(course.priceNgn, 'NGN') : 'No naira price'}
          {course.priceUsd != null && ` · ${money(course.priceUsd, 'USD')}`}
          {course.earlyPriceNgn != null && ` · early bird ${money(course.earlyPriceNgn, 'NGN')}`} · {course.lessons} {course.lessons === 1 ? 'lesson' : 'lessons'}
          {status === 'APPROVED' && ` · ${course.noEnrolled} sold`}
        </p>
        {course.reviewNote && status === 'CHANGES_REQUESTED' && (
          <p className="rounded-lg bg-[#FFF6E5] px-3 py-2 text-[13px] text-[#6B4A00]">
            <span className="font-semibold">What we asked for:</span> {course.reviewNote}
          </p>
        )}
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <Link to={`/projects/${course.id}`} className="flex items-center gap-1.5 rounded-full border border-[#E3EAE1] px-3.5 py-1.5 text-[13px] font-semibold">
            <PlayCircle className="size-4" /> Watch lessons
          </Link>
          <a href={`${CREATE_URL}/course/${course.id}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-full border border-[#E3EAE1] px-3.5 py-1.5 text-[13px] font-semibold">
            <ExternalLink className="size-4" /> See the sales page
          </a>
          {canReview && !asking && (
            <>
              {status === 'IN_REVIEW' && (
                <button onClick={() => approve.mutate()} disabled={busy} className="cursor-pointer rounded-full bg-[#00230F] px-4 py-1.5 text-[13px] font-semibold text-[#D0EA50] disabled:opacity-50">
                  {approve.isPending ? 'Approving…' : 'Approve and publish'}
                </button>
              )}
              <button onClick={() => setAsking(true)} disabled={busy} className="cursor-pointer rounded-full border border-[#E3EAE1] px-4 py-1.5 text-[13px] font-semibold disabled:opacity-50">
                {status === 'APPROVED' ? 'Take down and ask for changes' : 'Ask for changes'}
              </button>
            </>
          )}
        </div>
        {asking && (
          <div className="flex flex-col gap-2 rounded-xl border border-[#E3EAE1] p-3">
            <label className="text-[13px] font-semibold" htmlFor={`note-${course.id}`}>
              What should the creator fix? They will see this in an email and in their studio.
            </label>
            <textarea
              id={`note-${course.id}`}
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={3}
              className="rounded-lg border border-[#E3EAE1] p-2 text-sm outline-none focus:border-[#305B43]"
              placeholder="For example: the audio in lesson 3 is too quiet, and the cover needs to be your own photo."
            />
            <div className="flex gap-2">
              <button
                onClick={() => changes.mutate()}
                disabled={busy || note.trim().length < 5}
                className="cursor-pointer rounded-full bg-[#00230F] px-4 py-1.5 text-[13px] font-semibold text-[#D0EA50] disabled:opacity-50"
              >
                {changes.isPending ? 'Sending…' : 'Send to creator'}
              </button>
              <button onClick={() => setAsking(false)} className="cursor-pointer px-3 text-[13px] text-[#5E6B63]">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </li>
  );
}

export default function CreatorReview() {
  const [status, setStatus] = useState<Status>('IN_REVIEW');
  const list = useQuery({
    queryKey: ['creator-review', status],
    queryFn: () => https.get('/creator/review', { params: { status } }).then(r => r.data.data as ReviewCourse[]),
  });
  const n = list.data?.length ?? 0;

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#00230F]">Upbreed Create</h1>
          <p className="text-sm text-[#5E6B63]">Courses made by outside creators. Nothing goes on sale until you approve it.</p>
        </div>
        <Segmented label="Show" value={status} options={TABS} onChange={setStatus} />
      </div>
      <Card>
        <CardTitle
          title={list.isPending ? TABS.find(t => t.value === status)!.label : `${n} ${n === 1 ? 'course' : 'courses'}`}
          note={status === 'IN_REVIEW' ? 'Oldest first, so no one waits too long.' : undefined}
        />
        {list.isError ? (
          <p className="text-sm text-[#B42318]">Could not load the courses.</p>
        ) : list.isPending ? (
          <p className="text-sm text-[#5E6B63]">Loading…</p>
        ) : !n ? (
          <p className="text-sm text-[#5E6B63]">{EMPTY[status]}</p>
        ) : (
          <ul className="divide-y divide-[#EEF2EC]">
            {list.data.map(c => (
              <ReviewRow key={c.id} course={c} status={status} />
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
