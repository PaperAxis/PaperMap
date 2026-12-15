import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Wrench, Star } from 'lucide-react';
import { api, apiUpload, API_BASE } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { FONTS, FONT_CATEGORIES, resolveFontId } from '../lib/appearance/fonts.js';
import { ICON_STYLES } from '../lib/iconStyles.js';
import Avatar from '../components/Avatar.jsx';
import ThemePicker from '../components/ThemePicker.jsx';
import Credit from '../components/Credit.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import LinkedAccounts from '../components/LinkedAccounts.jsx';
import DeleteAccount from '../components/DeleteAccount.jsx';
import { SSO_LABELS } from '../lib/sso.js';

const STATUS_PRESETS = ['Evdeyim', 'Yoldayım', 'İşteyim', 'Müsait değilim'];

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const fileRef = useRef(null);
  const avatarFileRef = useRef(null);

  const [displayName, setDisplayName] = useState(user.displayName);
  const [username, setUsername] = useState(user.username);
  const [avatarColor, setAvatarColor] = useState(user.avatarColor);
  const [statusText, setStatusText] = useState(user.statusText || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [privacyPeople, setPrivacyPeople] = useState([]);
  const [shareLinks, setShareLinks] = useState([]);

  useEffect(() => {
    api('/api/privacy/people')
      .then((d) => setPrivacyPeople(d.people))
      .catch(() => {});
    api('/api/sharelinks')
      .then((d) => setShareLinks(d.links))
      .catch(() => {});
  }, []);

  async function createShareLink(minutes) {
    try {
      const d = await api('/api/sharelinks', {
        method: 'POST',
        body: { durationMinutes: minutes },
      });
      setShareLinks((prev) => [d.link, ...prev]);
      flash('Konum bağlantısı oluşturuldu.');
    } catch (err) {
      fail(err);
    }
  }

  async function copyShareLink(token) {
    const url = `${API_BASE}/s/${token}`;
    try {
      await navigator.clipboard.writeText(url);
      flash('Bağlantı panoya kopyalandı.');
    } catch {
      flash(url);
    }
  }

  async function revokeShareLink(id) {
    try {
      await api(`/api/sharelinks/${id}`, { method: 'DELETE' });
      setShareLinks((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      fail(err);
    }
  }

  async function togglePrivacy(personId, hidden) {
    setPrivacyPeople((prev) =>
      prev.map((p) => (p.id === personId ? { ...p, hidden } : p)),
    );
    try {
      await api(`/api/privacy/hidden/${personId}`, {
        method: 'PUT',
        body: { hidden },
      });
    } catch (err) {
      setPrivacyPeople((prev) =>
        prev.map((p) => (p.id === personId ? { ...p, hidden: !hidden } : p)),
      );
      fail(err);
    }
  }

  // Return from linking Google / PaperApp (SsoReturn -> /profile?linked=…)
  const [searchParams, setSearchParams] = useSearchParams();
  useEffect(() => {
    const linked = searchParams.get('linked');
    if (!linked) return;
    setInfo(`${SSO_LABELS[linked] || 'Hesap'} bağlandı.`);
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  function flash(msg) {
    setInfo(msg);
    setError('');
  }
  function fail(err) {
    setError(err.message || 'Bir hata oluştu');
    setInfo('');
  }

  async function patchProfile(patch) {
    const d = await api('/api/auth/profile', { method: 'PATCH', body: patch });
    setUser(d.user);
  }

  async function saveInfo(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await patchProfile({ displayName, username, avatarColor });
      flash('Profil bilgileri kaydedildi.');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  async function resendVerify() {
    setVerifyBusy(true);
    try {
      await api('/api/auth/verify/resend', { method: 'POST' });
      flash('Doğrulama e-postası gönderildi.');
    } catch (err) {
      fail(err);
    } finally {
      setVerifyBusy(false);
    }
  }

  async function saveStatus(value) {
    try {
      await patchProfile({ statusText: value });
      setStatusText(value);
      flash(value ? 'Durum güncellendi.' : 'Durum temizlendi.');
    } catch (err) {
      fail(err);
    }
  }

  async function changeAppearance(patch) {
    try {
      await patchProfile(patch);
      flash('Görünüm güncellendi.');
    } catch (err) {
      fail(err);
    }
  }

  async function onBannerSelected(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('banner', file);
      const d = await apiUpload('/api/auth/profile/banner', fd);
      setUser(d.user);
      flash('Banner güncellendi.');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  async function removeBanner() {
    setBusy(true);
    try {
      const d = await api('/api/auth/profile/banner', { method: 'DELETE' });
      setUser(d.user);
      flash('Banner kaldırıldı.');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  async function onAvatarSelected(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('avatar', file);
      const d = await apiUpload('/api/auth/profile/avatar', fd);
      setUser(d.user);
      flash('Profil fotoğrafı güncellendi.');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  async function removeAvatar() {
    setBusy(true);
    try {
      const d = await api('/api/auth/profile/avatar', { method: 'DELETE' });
      setUser(d.user);
      flash('Profil fotoğrafı kaldırıldı.');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/api/auth/password', {
        method: 'POST',
        body: user.hasPassword === false ? { newPassword } : { currentPassword, newPassword },
      });
      setCurrentPassword('');
      setNewPassword('');
      if (user.hasPassword === false) setUser({ ...user, hasPassword: true });
      flash(user.hasPassword === false ? 'Şifre belirlendi.' : 'Şifre değiştirildi.');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  const bannerUrl = user.bannerPath ? `${API_BASE}${user.bannerPath}` : null;

  return (
    <div className="page">
      <div className="page-header">
        <span className="page-title">Profil</span>
        <button type="button" className="link-btn" onClick={logout}>
          Çıkış yap
        </button>
      </div>

      {user.isAdmin && (
        <Link to="/admin" className="admin-link">
          <Wrench size={18} />
          Yönetim paneli
        </Link>
      )}

      <div className="card card-flush">
        <div
          className="profile-banner"
          style={bannerUrl ? { backgroundImage: `url(${bannerUrl})` } : undefined}
        >
          <div className="profile-avatar">
            <Avatar
              name={user.displayName}
              color={user.avatarColor}
              avatarPath={user.avatarPath}
              size={72}
            />
          </div>
        </div>
        <div className="banner-actions">
          <button
            type="button"
            className="small secondary"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
          >
            Banner yükle
          </button>
          {user.bannerPath && (
            <button
              type="button"
              className="small secondary"
              disabled={busy}
              onClick={removeBanner}
            >
              Kaldır
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={onBannerSelected}
          />
        </div>
      </div>

      {error && <div className="error">{error}</div>}
      {info && <div className="badge">{info}</div>}

      {!user.emailVerified && (
        <div className="card">
          <h3>E-posta doğrulama</h3>
          <p className="muted mb-1">
            E-posta adresin ({user.email}) henüz doğrulanmadı. Doğrulama
            bağlantısını e-postandan onayla.
          </p>
          <button type="button" disabled={verifyBusy} onClick={resendVerify}>
            {verifyBusy ? 'Gönderiliyor…' : 'Doğrulama e-postası gönder'}
          </button>
        </div>
      )}

      <form className="card" onSubmit={saveInfo}>
        <h3>Profil bilgileri</h3>
        <div className="field">
          <label>Profil fotoğrafı</label>
          <div className="color-row">
            <Avatar
              name={user.displayName}
              color={user.avatarColor}
              avatarPath={user.avatarPath}
              size={56}
            />
            <button
              type="button"
              className="small secondary"
              disabled={busy}
              onClick={() => avatarFileRef.current?.click()}
            >
              Fotoğraf yükle
            </button>
            {user.avatarPath && (
              <button
                type="button"
                className="small secondary"
                disabled={busy}
                onClick={removeAvatar}
              >
                Kaldır
              </button>
            )}
            <input
              ref={avatarFileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={onAvatarSelected}
            />
          </div>
        </div>
        <div className="field">
          <label>Görünen ad</label>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label>Kullanıcı adı</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase())}
            autoCapitalize="none"
            autoCorrect="off"
            pattern="[a-z0-9_]{3,20}"
            title="3-20 karakter: küçük harf, rakam ve alt çizgi"
            required
          />
          <span className="field-hint">
            Arkadaşların seni @{username} ile bulur.
          </span>
        </div>
        {!user.avatarPath && (
          <div className="field">
            <label>Avatar rengi</label>
            <div className="color-row">
              <input
                type="color"
                value={avatarColor}
                onChange={(e) => setAvatarColor(e.target.value)}
              />
              <span className="muted">{avatarColor}</span>
              <Avatar name={displayName} color={avatarColor} size={36} />
            </div>
          </div>
        )}
        <button type="submit" disabled={busy}>
          Kaydet
        </button>
      </form>

      <div className="card">
        <h3>Durum</h3>
        <p className="muted mb-1">
          Arkadaşların ve aile üyelerin durumunu haritada ve kişi listesinde görür.
        </p>
        <div className="font-list mb-1">
          {STATUS_PRESETS.map((s) => (
            <button
              key={s}
              type="button"
              className={`font-option ${statusText === s ? 'selected' : ''}`}
              onClick={() => saveStatus(s)}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="field">
          <label>Özel durum</label>
          <input
            value={statusText}
            maxLength={60}
            onChange={(e) => setStatusText(e.target.value)}
            placeholder="Örn. Tatildeyim"
          />
        </div>
        <div className="row">
          <button
            type="button"
            className="secondary"
            onClick={() => saveStatus('')}
          >
            Temizle
          </button>
          <button type="button" onClick={() => saveStatus(statusText.trim())}>
            Kaydet
          </button>
        </div>
      </div>

      <div className="card">
        <h3>Görünüm</h3>
        <div className="field">
          <label>Tema</label>
          <ThemePicker
            value={user.theme}
            onSelect={(id) => changeAppearance({ theme: id })}
          />
        </div>
        <div className="field">
          <label>Yazı tipi</label>
          {FONT_CATEGORIES.map((cat) => (
            <div key={cat.key} className="font-group">
              <span className="pa-label">{cat.label}</span>
              <div className="font-list">
                {FONTS.filter((f) => f.category === cat.key).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={resolveFontId(user.fontPref) === f.id}
                    className={`font-option ${resolveFontId(user.fontPref) === f.id ? 'selected' : ''}`}
                    style={{ fontFamily: f.stack }}
                    onClick={() => changeAppearance({ fontPref: f.id })}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="field">
          <label>İkon stili</label>
          <div className="font-list">
            {ICON_STYLES.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`font-option ${user.iconStyle === s.id ? 'selected' : ''}`}
                onClick={() => changeAppearance({ iconStyle: s.id })}
              >
                <Star size={20} style={s.preview} />
                {s.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Konum gizliliği</h3>
        <p className="muted mb-1">
          İşareti kaldırdığın kişiler konumunu haritada göremez.
        </p>
        {privacyPeople.length === 0 ? (
          <p className="empty">Henüz arkadaşın ya da aile üyen yok.</p>
        ) : (
          <div className="list">
            {privacyPeople.map((p) => (
              <label key={p.id} className="list-item">
                <div className="li-left">
                  <Avatar
                    name={p.displayName}
                    color={p.avatarColor}
                    avatarPath={p.avatarPath}
                    size={40}
                  />
                  <div className="info">
                    <div className="name">{p.displayName}</div>
                    <div className="sub">
                      {p.hidden ? 'Konumunu göremez' : 'Konumunu görebilir'}
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={!p.hidden}
                  onChange={(e) => togglePrivacy(p.id, !e.target.checked)}
                />
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h3>Geçici konum bağlantısı</h3>
        <p className="muted mb-1">
          Uygulaması olmayan birine, süreli bir bağlantıyla canlı konumunu
          gösterebilirsin. Süre dolunca bağlantı kendiliğinden geçersizleşir.
        </p>
        <div className="row row-equal">
          <button type="button" onClick={() => createShareLink(60)}>
            1 saat
          </button>
          <button type="button" onClick={() => createShareLink(8 * 60)}>
            8 saat
          </button>
          <button type="button" onClick={() => createShareLink(24 * 60)}>
            24 saat
          </button>
        </div>
        {shareLinks.length > 0 && (
          <div className="list mt-2">
            {shareLinks.map((l) => (
              <div key={l.id} className="list-item">
                <div className="info">
                  <div className="name">Bağlantı</div>
                  <div className="sub">
                    Bitiş:{' '}
                    {new Date(l.expiresAt).toLocaleString('tr-TR', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
                <div className="actions">
                  <button
                    type="button"
                    className="small secondary"
                    onClick={() => copyShareLink(l.token)}
                  >
                    Kopyala
                  </button>
                  <button
                    type="button"
                    className="small danger"
                    onClick={() => revokeShareLink(l.id)}
                  >
                    İptal
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <LinkedAccounts onError={fail} onInfo={flash} />

      <form className="card" onSubmit={changePassword}>
        <h3>{user.hasPassword === false ? 'Şifre belirle' : 'Şifre değiştir'}</h3>
        {user.hasPassword === false ? (
          <p className="muted">
            Hesabını Google ya da PaperApp ile açtın. Şifre belirlersen kullanıcı adınla da
            giriş yapabilirsin.
          </p>
        ) : (
          <div className="field">
            <label>Mevcut şifre</label>
            <PasswordInput
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
        )}
        <div className="field">
          <label>Yeni şifre (en az 8 karakter)</label>
          <PasswordInput
            autoComplete="new-password"
            value={newPassword}
            minLength={8}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" disabled={busy}>
          {user.hasPassword === false ? 'Şifreyi belirle' : 'Şifreyi değiştir'}
        </button>
      </form>

      <DeleteAccount onError={fail} />
      <Credit />
    </div>
  );
}
