// Copyright (c) 2026 PaperAxis. All rights reserved.
import { useState } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import PasswordInput from './PasswordInput.jsx';

// Self-service account deletion (DELETE /api/auth/account). Two steps: the
// first button only reveals the confirmation form.
export default function DeleteAccount({ onError }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [secret, setSecret] = useState('');
  const [busy, setBusy] = useState(false);
  const withPassword = user.hasPassword !== false;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/api/auth/account', {
        method: 'DELETE',
        body: withPassword ? { password: secret } : { confirm: secret },
      });
      logout();
    } catch (err) {
      onError(err);
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h3>Hesabı sil</h3>
      <p className="muted mb-1">
        Hesabın, konum geçmişin, kayıtlı yerlerin, mesajların ve arkadaşlıkların kalıcı olarak
        silinir. Sahibi olduğun aileler de tüm üyeleri için silinir. Bu işlem geri alınamaz.
      </p>
      {!open ? (
        <button type="button" className="danger" onClick={() => setOpen(true)}>
          Hesabı sil
        </button>
      ) : (
        <>
          <div className="field">
            <label htmlFor="delete-confirm">
              {withPassword ? 'Onay için şifren' : `Onay için kullanıcı adın (${user.username})`}
            </label>
            {withPassword ? (
              <PasswordInput
                id="delete-confirm"
                autoComplete="current-password"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                required
              />
            ) : (
              <input
                id="delete-confirm"
                autoComplete="off"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                required
              />
            )}
          </div>
          <div className="row">
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setOpen(false);
                setSecret('');
              }}
            >
              Vazgeç
            </button>
            <button type="submit" className="danger" disabled={busy || !secret} aria-busy={busy}>
              Hesabımı kalıcı olarak sil
            </button>
          </div>
        </>
      )}
    </form>
  );
}
