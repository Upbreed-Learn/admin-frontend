import { https } from '@/lib/https';
import { cn } from '@/lib/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export type Pricing = {
  saleMode: 'SUBSCRIPTION' | 'PURCHASE';
  priceNgn: number | null;
  priceUsd: number | null;
  earlyPriceNgn: number | null;
  earlyPriceUsd: number | null;
  earlyBirdEndsAt: string | null;
  usdCheckoutOn: boolean;
};
type Code = {
  id: number;
  code: string;
  percentOff: number;
  courseId: number | null;
  courseTitle: string | null;
  subscribersOnly: boolean;
  isActive: boolean;
  expiresAt: string | null;
  maxUses: number | null;
  uses: number;
};
type Buyer = { id: number; at: string; currency: string; amount: string; discountCode: string | null; email: string; fname: string; lname: string };

const errorMessage = (e: unknown) => {
  const m = (e as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
  return (Array.isArray(m) ? m.join(', ') : m) || (e as Error)?.message || 'Something went wrong';
};
const num = (v: string) => (v.trim() === '' ? null : Number(v.replace(/,/g, '')));
const show = (n: number | null) => (n == null ? '' : String(n));
/** ISO → value for <input type="datetime-local"> in the admin's own time zone. */
const toLocal = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};
const money = (n: number, c: string) => `${c === 'NGN' ? '₦' : '$'}${n.toLocaleString('en', { maximumFractionDigits: 2 })}`;

const field = 'w-full rounded-lg border border-[#D9D9D9] bg-white px-3 py-2 text-sm outline-none focus:border-[#305B43]';
const label = 'flex flex-col gap-1 text-xs font-semibold text-[#5E6B63]';

/** Selling this course on its own: prices, early bird, discount codes and buyers. Saves separately from the form above. */
export default function CourseSales({ courseId, pricing }: { courseId: number; pricing?: Pricing }) {
  const qc = useQueryClient();
  const [mode, setMode] = useState<Pricing['saleMode']>('SUBSCRIPTION');
  const [v, setV] = useState({ priceNgn: '', priceUsd: '', earlyPriceNgn: '', earlyPriceUsd: '', earlyBirdEndsAt: '' });

  useEffect(() => {
    if (!pricing) return;
    setMode(pricing.saleMode);
    setV({
      priceNgn: show(pricing.priceNgn),
      priceUsd: show(pricing.priceUsd),
      earlyPriceNgn: show(pricing.earlyPriceNgn),
      earlyPriceUsd: show(pricing.earlyPriceUsd),
      earlyBirdEndsAt: toLocal(pricing.earlyBirdEndsAt),
    });
  }, [pricing]);

  const save = useMutation({
    mutationFn: () =>
      https.patch(`/course/${courseId}`, {
        saleMode: mode,
        ...(mode === 'PURCHASE'
          ? {
              priceNgn: num(v.priceNgn),
              priceUsd: num(v.priceUsd),
              earlyPriceNgn: num(v.earlyPriceNgn),
              earlyPriceUsd: num(v.earlyPriceUsd),
              earlyBirdEndsAt: v.earlyBirdEndsAt ? new Date(v.earlyBirdEndsAt).toISOString() : null,
            }
          : {}),
      }),
    onSuccess: () => {
      toast.success('Price saved');
      qc.invalidateQueries({ queryKey: ['course'] });
    },
    onError: e => toast.error('Could not save the price', { description: errorMessage(e) }),
  });

  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV(s => ({ ...s, [k]: e.target.value }));

  return (
    <section className="mt-7 mb-12 flex flex-col gap-6 rounded-lg bg-[#A1A1A10F] px-7 py-8">
      <div>
        <h2 className="text-lg font-semibold">Selling this course</h2>
        <p className="mt-1 text-[13px] text-[#5E6B63]">Saved separately from the course details above.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['SUBSCRIPTION', 'Included with subscription'],
            ['PURCHASE', 'Sold on its own'],
          ] as const
        ).map(([m, text]) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={cn('cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold', mode === m ? 'border-[#00230F] bg-[#00230F] text-[#D0EA50]' : 'border-[#D9D9D9] text-[#5E6B63]')}
          >
            {text}
          </button>
        ))}
      </div>

      {mode === 'PURCHASE' && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <label className={label}>
              Regular price (₦)
              <input className={field} inputMode="decimal" value={v.priceNgn} onChange={set('priceNgn')} placeholder="45000" />
            </label>
            <label className={label}>
              Regular price ($)
              <input className={field} inputMode="decimal" value={v.priceUsd} onChange={set('priceUsd')} placeholder="59" />
            </label>
            <label className={label}>
              Early-bird price (₦)
              <input className={field} inputMode="decimal" value={v.earlyPriceNgn} onChange={set('earlyPriceNgn')} placeholder="25000" />
            </label>
            <label className={label}>
              Early-bird price ($)
              <input className={field} inputMode="decimal" value={v.earlyPriceUsd} onChange={set('earlyPriceUsd')} placeholder="29" />
            </label>
            <label className={cn(label, 'col-span-2 sm:col-span-1')}>
              Early bird ends (your time)
              <input className={field} type="datetime-local" value={v.earlyBirdEndsAt} onChange={set('earlyBirdEndsAt')} />
            </label>
          </div>
          <p className="text-[13px] text-[#5E6B63]">
            The early-bird price shows until that moment, then the regular price takes over by itself. Leave the early-bird boxes empty for no early bird.
            {pricing && !pricing.usdCheckoutOn && ' Paying in dollars is off until USD cards are switched on for the payment account, so for now everyone pays in naira.'}
          </p>
        </>
      )}

      <div>
        <button
          type="button"
          disabled={save.isPending}
          onClick={() => save.mutate()}
          className="cursor-pointer rounded-full bg-[#00230F] px-5 py-2.5 text-sm font-semibold text-[#D0EA50] disabled:opacity-50"
        >
          {save.isPending ? 'Saving…' : 'Save price'}
        </button>
      </div>

      {pricing?.saleMode === 'PURCHASE' && (
        <>
          <DiscountCodes courseId={courseId} />
          <Buyers courseId={courseId} />
        </>
      )}
    </section>
  );
}

function DiscountCodes({ courseId }: { courseId: number }) {
  const qc = useQueryClient();
  const codes = useQuery({ queryKey: ['discount-codes'], queryFn: () => https.get('/purchase/discount-codes').then(r => r.data.data as Code[]) });
  const [form, setForm] = useState({ code: '', percentOff: '20', subscribersOnly: true, thisCourseOnly: true, expiresAt: '', maxUses: '' });
  const relevant = (codes.data ?? []).filter(c => c.courseId == null || c.courseId === courseId);

  const create = useMutation({
    mutationFn: () =>
      https.post('/purchase/discount-codes', {
        code: form.code,
        percentOff: Number(form.percentOff),
        courseId: form.thisCourseOnly ? courseId : null,
        subscribersOnly: form.subscribersOnly,
        expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
        maxUses: form.maxUses ? Number(form.maxUses) : null,
      }),
    onSuccess: () => {
      toast.success('Code created');
      setForm(f => ({ ...f, code: '' }));
      qc.invalidateQueries({ queryKey: ['discount-codes'] });
    },
    onError: e => toast.error('Could not create the code', { description: errorMessage(e) }),
  });
  const toggle = useMutation({
    mutationFn: (c: Code) => https.patch(`/purchase/discount-codes/${c.id}`, { isActive: !c.isActive }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['discount-codes'] }),
    onError: e => toast.error('Could not update the code', { description: errorMessage(e) }),
  });

  return (
    <div className="flex flex-col gap-3 border-t border-[#0000001A] pt-6">
      <h3 className="font-semibold">Discount codes</h3>
      {relevant.length ? (
        <ul className="divide-y divide-[#EEF2EC] rounded-lg bg-white">
          {relevant.map(c => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
              <span>
                <b className={cn(!c.isActive && 'line-through opacity-50')}>{c.code}</b> · {c.percentOff}% off
                {c.subscribersOnly && ' · subscribers only'}
                {c.courseId == null && ' · all courses'}
                {c.expiresAt && ` · until ${new Date(c.expiresAt).toLocaleDateString('en', { day: 'numeric', month: 'short' })}`}
                <span className="text-[#5E6B63]">
                  {' '}
                  · used {c.uses}
                  {c.maxUses ? ` of ${c.maxUses}` : ''}
                </span>
              </span>
              <button type="button" className="cursor-pointer text-[13px] font-semibold hover:underline" onClick={() => toggle.mutate(c)}>
                {c.isActive ? 'Switch off' : 'Switch on'}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-[#5E6B63]">No codes yet.</p>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className={label}>
          Code
          <input className={field} value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="MEMBERS20" />
        </label>
        <label className={label}>
          % off
          <input className={field} inputMode="numeric" value={form.percentOff} onChange={e => setForm(f => ({ ...f, percentOff: e.target.value }))} />
        </label>
        <label className={label}>
          Ends (optional)
          <input className={field} type="datetime-local" value={form.expiresAt} onChange={e => setForm(f => ({ ...f, expiresAt: e.target.value }))} />
        </label>
        <label className={label}>
          Max uses (optional)
          <input className={field} inputMode="numeric" value={form.maxUses} onChange={e => setForm(f => ({ ...f, maxUses: e.target.value }))} />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-5 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.subscribersOnly} onChange={e => setForm(f => ({ ...f, subscribersOnly: e.target.checked }))} /> Subscribers only
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.thisCourseOnly} onChange={e => setForm(f => ({ ...f, thisCourseOnly: e.target.checked }))} /> This course only
        </label>
        <button
          type="button"
          disabled={!form.code || create.isPending}
          onClick={() => create.mutate()}
          className="cursor-pointer rounded-full border border-[#00230F] px-4 py-2 font-semibold disabled:opacity-40"
        >
          {create.isPending ? 'Creating…' : 'Create code'}
        </button>
      </div>
    </div>
  );
}

function Buyers({ courseId }: { courseId: number }) {
  const buyers = useQuery({ queryKey: ['course-buyers', courseId], queryFn: () => https.get(`/purchase/course/${courseId}/buyers`).then(r => r.data.data as Buyer[]) });
  const list = buyers.data ?? [];
  const totals = list.reduce<Record<string, number>>((t, b) => ({ ...t, [b.currency]: (t[b.currency] ?? 0) + Number(b.amount) }), {});
  return (
    <div className="flex flex-col gap-3 border-t border-[#0000001A] pt-6">
      <h3 className="font-semibold">
        Buyers {list.length > 0 && <span className="font-normal text-[#5E6B63]">· {list.length} · {Object.entries(totals).map(([c, n]) => money(n, c)).join(' + ')}</span>}
      </h3>
      {list.length ? (
        <ul className="divide-y divide-[#EEF2EC] rounded-lg bg-white">
          {list.map(b => (
            <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
              <span>
                {b.fname} {b.lname} <span className="text-[#5E6B63]">{b.email}</span>
              </span>
              <span className="text-[#5E6B63]">
                {money(Number(b.amount), b.currency)}
                {b.discountCode && ` · ${b.discountCode}`} · {new Date(b.at).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-[#5E6B63]">No one has bought it yet.</p>
      )}
    </div>
  );
}
