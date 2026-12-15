// Copyright (c) 2026 PaperAxis. All rights reserved.
import { Link } from 'react-router-dom';
import Credit from '../components/Credit.jsx';

// Public account deletion page (Play Console "Delete account URL": /hesap-silme).
export default function AccountDeletion() {
  return (
    <div className="page legal">
      <h1>PaperMap hesabını silme</h1>

      <section>
        <h2>Uygulamadan</h2>
        <ol>
          <li>PaperMap'te oturum aç (web, Android ya da iOS).</li>
          <li>Profil sayfasını aç.</li>
          <li>
            En alttaki “Hesabı sil” bölümünde şifreni (Google ya da PaperApp ile açılan
            hesaplarda kullanıcı adını) yazıp silmeyi onayla.
          </li>
        </ol>
        <p>
          <Link to="/profile">Profil sayfasına git</Link>
        </p>
      </section>

      <section>
        <h2>Uygulamaya giremiyorsan</h2>
        <p>
          Hesabına kayıtlı e-posta adresinden{' '}
          <a href="mailto:kvkk@paperaxis.com?subject=PaperMap%20hesap%20silme">
            kvkk@paperaxis.com
          </a>{' '}
          adresine “PaperMap hesap silme” konulu bir e-posta gönder. Talebin 30 gün içinde
          sonuçlandırılır.
        </p>
      </section>

      <section>
        <h2>Neler silinir</h2>
        <p>
          Hesap bilgilerin, profil görsellerin, konumun ve konum geçmişin, mesajların, kayıtlı
          yerlerin, bölge uyarıların, buluşmaların, konum bağlantıların, arkadaşlıkların, aile
          üyeliklerin ve bildirim kimliklerin hemen ve kalıcı olarak silinir. Sahibi olduğun
          aileler tüm üyeleri için silinir. Silinen veriler geri getirilemez.
        </p>
        <p>
          Veritabanının şifreli yedekleri 7 gün tutulur; silinen verilerin bu yedeklerdeki
          kopyaları da en geç 7 gün içinde ortadan kalkar. Yedekler yalnızca arıza durumunda
          sistemi geri yüklemek için kullanılır.
        </p>
      </section>

      <Credit />
    </div>
  );
}
