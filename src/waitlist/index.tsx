import { Card, CardTitle, Segmented, ago, num } from '@/components/dash';
import { downloadCsv } from '@/components/save-report';
import { https } from '@/lib/https';
import { cn } from '@/lib/utils';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Search } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

type Signup = { id: number; email: string; createdAt: string };
type Message = { id: number; firstName: string; lastName: string; email: string; message: string; isRead: boolean; createdAt: string };
type Page<T> = { data: T[]; meta: { total: number; page: number; limit: number; totalPages: number } };
type Tab = 'waitlist' | 'messages';

const LIMIT = 50;
const date = (iso: string) => new Date(iso).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' });

function Pager({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (p: number) => void }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-end gap-3 text-[13px] text-[#5E6B63]">
      <button className="cursor-pointer disabled:cursor-default disabled:opacity-40" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Previous
      </button>
      <span>
        Page {page} of {totalPages}
      </span>
      <button className="cursor-pointer disabled:cursor-default disabled:opacity-40" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
        Next
      </button>
    </div>
  );
}

function WaitlistTab() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const list = useQuery({
    queryKey: ['waitlist', { page, search }],
    queryFn: () => https.get('/waitlist', { params: { page, limit: LIMIT, search: search || undefined } }).then(r => r.data as Page<Signup>),
    placeholderData: keepPreviousData,
  });
  const total = list.data?.meta.total ?? 0;

  const exportAll = async () => {
    setSaving(true);
    try {
      const rows: Signup[] = [];
      for (let p = 1; ; p++) {
        const res = (await https.get('/waitlist', { params: { page: p, limit: 500 } })).data as Page<Signup>;
        rows.push(...res.data);
        if (p >= res.meta.totalPages) break;
      }
      downloadCsv('upbreed-waitlist', [['Email', 'Joined'], ...rows.map(r => [r.email, new Date(r.createdAt).toISOString()])]);
    } catch {
      toast.error('Could not download the list. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardTitle
        title={list.isPending ? 'Waitlist' : `${num(total)} ${total === 1 ? 'person' : 'people'} on the waitlist`}
        note="Everyone who joined from www.upbreedlearn.com, newest first."
        right={
          <button onClick={exportAll} disabled={saving || !total} className="flex cursor-pointer items-center gap-2 rounded-full border border-[#E3EAE1] px-4 py-2 text-[13px] font-semibold disabled:opacity-40">
            <Download className="size-4" /> {saving ? 'Preparing…' : 'Download CSV'}
          </button>
        }
      />
      <label className="flex items-center gap-2 rounded-full border border-[#E3EAE1] px-4 py-2">
        <Search className="size-4 text-[#5E6B63]" />
        <input
          value={search}
          onChange={e => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search by email"
          className="w-full bg-transparent text-sm outline-none"
        />
      </label>
      {list.isError ? (
        <p className="text-sm text-[#B42318]">Could not load the waitlist.</p>
      ) : list.isPending ? (
        <p className="text-sm text-[#5E6B63]">Loading…</p>
      ) : !list.data.data.length ? (
        <p className="text-sm text-[#5E6B63]">{search ? 'No email matches that search.' : 'No one has joined yet.'}</p>
      ) : (
        <ul className="divide-y divide-[#EEF2EC]">
          {list.data.data.map(s => (
            <li key={s.id} className="flex items-center justify-between gap-4 py-3 text-sm">
              <a href={`mailto:${s.email}`} className="truncate hover:underline">
                {s.email}
              </a>
              <span className="shrink-0 text-[13px] text-[#5E6B63]" title={date(s.createdAt)}>
                {ago(s.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} totalPages={list.data?.meta.totalPages ?? 1} onPage={setPage} />
    </Card>
  );
}

function MessagesTab() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [show, setShow] = useState<'false' | 'true'>('false');
  const list = useQuery({
    queryKey: ['contacts', { page, show }],
    queryFn: () => https.get('/contact', { params: { page, limit: 20, isRead: show } }).then(r => r.data as Page<Message>),
    placeholderData: keepPreviousData,
  });
  const mark = useMutation({
    mutationFn: ({ id, isRead }: { id: number; isRead: boolean }) => https.patch(`/contact/${id}`, { isRead }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['contacts'] }),
    onError: () => toast.error('Could not update the message.'),
  });

  return (
    <Card>
      <CardTitle
        title="Messages"
        note="Sent from the contact form on the website."
        right={
          <Segmented
            label="Show"
            value={show}
            options={[
              { value: 'false', label: 'New' },
              { value: 'true', label: 'Read' },
            ]}
            onChange={v => {
              setShow(v);
              setPage(1);
            }}
          />
        }
      />
      {list.isError ? (
        <p className="text-sm text-[#B42318]">Could not load messages.</p>
      ) : list.isPending ? (
        <p className="text-sm text-[#5E6B63]">Loading…</p>
      ) : !list.data.data.length ? (
        <p className="text-sm text-[#5E6B63]">{show === 'false' ? 'No new messages.' : 'No read messages yet.'}</p>
      ) : (
        <ul className="divide-y divide-[#EEF2EC]">
          {list.data.data.map(m => (
            <li key={m.id} className="flex flex-col gap-2 py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-semibold">
                  {m.firstName} {m.lastName !== '-' && m.lastName}{' '}
                  <a href={`mailto:${m.email}`} className="font-normal text-[#5E6B63] hover:underline">
                    {m.email}
                  </a>
                </p>
                <span className="text-[13px] text-[#5E6B63]" title={date(m.createdAt)}>
                  {ago(m.createdAt)}
                </span>
              </div>
              <p className="text-sm whitespace-pre-line text-[#2B3A31]">{m.message}</p>
              <div className="flex gap-4 text-[13px] font-semibold">
                <a href={`mailto:${m.email}?subject=${encodeURIComponent('Re: your message to Upbreed Learn')}`} className="hover:underline">
                  Reply
                </a>
                <button className="cursor-pointer hover:underline" disabled={mark.isPending} onClick={() => mark.mutate({ id: m.id, isRead: !m.isRead })}>
                  {m.isRead ? 'Mark as new' : 'Mark as read'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} totalPages={list.data?.meta.totalPages ?? 1} onPage={setPage} />
    </Card>
  );
}

const Waitlist = () => {
  const [tab, setTab] = useState<Tab>('waitlist');
  return (
    <div className="flex flex-col gap-6">
      <h1>Waitlist</h1>
      <div className="flex items-center gap-2">
        {(['waitlist', 'messages'] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn('cursor-pointer rounded-full px-4 py-2 text-sm font-semibold', tab === t ? 'bg-[#00230F] text-[#D0EA50]' : 'text-[#5E6B63] hover:text-black')}
          >
            {t === 'waitlist' ? 'Waitlist' : 'Messages'}
          </button>
        ))}
      </div>
      {tab === 'waitlist' ? <WaitlistTab /> : <MessagesTab />}
    </div>
  );
};

export default Waitlist;
