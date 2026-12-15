import { Link } from 'react-router-dom';

// Product imprint: "© 2026 PaperAxis · PaperMap v0.1.0". The version comes
// from package.json (vite.config.js), the end year from the clock. The legal
// links are required in-app by Google Play (privacy policy, account deletion).
const START_YEAR = 2026;

export default function Credit() {
  const year = new Date().getFullYear();
  const years = year > START_YEAR ? `${START_YEAR}–${year}` : `${START_YEAR}`;
  return (
    <p className="credit">
      © {years} PaperAxis · PaperMap v{__APP_VERSION__}
      <br />
      <Link to="/gizlilik">Gizlilik politikası</Link> · <Link to="/hesap-silme">Hesap silme</Link>
    </p>
  );
}
