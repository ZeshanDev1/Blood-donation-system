'use client';

import { useCallback, useEffect, useState } from 'react';
import { API_BASE } from '@/lib/api';
import { useAdminAuth } from '@/lib/adminAuthContext';

type Account = { _id: string; username: string; revokedAt?: string; permissions: string[] };

export default function Accounts() {
  const { token } = useAdminAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [sections, setSections] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const url = API_BASE + '/api/admin/accounts';
  const load = useCallback(async () => {
    const res = await fetch(url, { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' });
    if (!res.ok) throw Error('Cannot load accounts.');
    const data = await res.json();
    setAccounts(data.accounts);
    setSections(data.sections);
  }, [token, url]);
  useEffect(() => { load().catch(err => setMessage(err.message)); }, [load]);

  async function revoke(account: Account) {
    if (!window.confirm('Revoke access for ' + account.username + '? This blocks sign-in and existing sessions. The account is preserved.')) return;
    setBusy(true);
    try {
      const res = await fetch(url + '/' + account._id + '/revoke', {
        method: 'PATCH', headers: { Authorization: 'Bearer ' + token },
      });
      if (!res.ok) throw Error();
      setAccounts(current => current.map(item => item._id === account._id
        ? { ...item, revokedAt: new Date().toISOString() } : item));
      setMessage('Staff access revoked.');
    } catch {
      setMessage('Could not confirm revocation. Reload to check access.');
    } finally { setBusy(false); }
  }

  async function save(form: HTMLFormElement, id?: string) {
    const data = new FormData(form);
    setBusy(true);
    try {
      const res = await fetch(url + (id ? '/' + id : ''), {
        method: id ? 'PATCH' : 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: data.get('username'), password: data.get('password'), permissions: data.getAll('permissions') })
      });
      if (!res.ok) throw Error((await res.json()).error || 'Cannot save permissions.');
      if (!id) form.reset();
      setMessage('Access saved.');
      await load();
    } catch (err: any) { setMessage(err.message); }
    finally { setBusy(false); }
  }

  return <div className="space-y-5">
    <h1 className="text-3xl font-bold">Portal Access</h1>
    <p>Select the sections each staff member can manage. Revoke access to block sign-in and existing sessions without deleting the account.</p>
    <p role="status" className="text-red-800">{message}</p>
    {[null, ...accounts].map(account => (
      account?.revokedAt ? (
        <div key={account._id} className="rounded-2xl border bg-white p-5">
          <h2 className="break-all text-xl font-bold">{account.username}</h2>
          <p className="text-rose-800">Access revoked</p>
        </div>
      ) : <form key={account?._id ?? 'new'} className="space-y-5 rounded-2xl border bg-white p-4 sm:p-6 shadow-sm"
        onSubmit={e => { e.preventDefault(); save(e.currentTarget, account?._id); }}>
        <h2 className="font-bold break-all text-xl tracking-tight">{account?.username ?? 'Create staff account'}</h2>
        {!account && <div className="form-grid">
          <input className="rounded-xl border px-4 h-12 min-w-0" aria-label="Username" name="username" required pattern="[a-zA-Z0-9_]{3,50}" placeholder="Username" />
          <input className="rounded-xl border px-4 h-12 min-w-0" aria-label="Password" type="password" autoComplete="new-password" name="password" required minLength={12} placeholder="Password (12+ characters)" />
        </div>}
        <div className="grid grid-cols-1 min-[380px]:grid-cols-2 xl:grid-cols-4 gap-2">{sections.map(section =>
          <label key={section} className="flex items-center gap-2 min-h-12 px-3 text-sm font-medium rounded-xl border cursor-pointer capitalize has-checked:bg-rose-50 has-checked:border-rose-200 has-checked:text-primary"><input className="size-4 shrink-0 accent-primary" type="checkbox" name="permissions" value={section}
            defaultChecked={account?.permissions.includes(section) ?? false} /> {section === 'history' ? 'Donation history' : section}</label>)}</div>
        <div className="flex flex-wrap gap-3">
          <button disabled={busy || !sections.length} className="rounded-full bg-primary px-5 py-3 text-white disabled:opacity-50">{account ? 'Save access' : 'Create account'}</button>
          {account && <button type="button" disabled={busy} onClick={() => revoke(account)}
            className="rounded-full border border-rose-300 px-5 py-3 text-rose-800 hover:bg-rose-50 disabled:opacity-50">Revoke access</button>}
        </div>
      </form>
    ))}
  </div>;
}
