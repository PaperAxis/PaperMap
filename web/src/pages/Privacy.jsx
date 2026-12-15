// Copyright (c) 2026 PaperAxis. All rights reserved.
import { Link } from 'react-router-dom';
import Credit from '../components/Credit.jsx';

// Public privacy policy (Play Console "Privacy policy" URL: /gizlilik).
// Describes what the code actually collects; keep it in step with
// server/prisma/schema.prisma and the native apps.
// Play target audience: 13+ (family location sharing, not a monitoring app).
export default function Privacy() {
  return (
    <div className="page legal">
      <h1>PaperMap gizlilik politikası</h1>
      <p className="muted">Son güncelleme: 15 Aralık 2026</p>

      <section>
        <h2>Kim sorumlu</h2>
        <p>
          PaperMap bir PaperAxis ürünüdür. Bu politika PaperMap web uygulaması ile Android ve
          iOS uygulamalarını kapsar. Kişisel verilerle ilgili her soru ve talep için:{' '}
          <a href="mailto:kvkk@paperaxis.com">kvkk@paperaxis.com</a>.
        </p>
      </section>

      <section>
        <h2>Topladığımız veriler</h2>
        <ul>
          <li>
            <strong>Hesap bilgileri:</strong> e-posta adresi, kullanıcı adı, görünen ad,
            şifrenin özeti (şifrenin kendisi saklanmaz), isteğe bağlı profil fotoğrafı ve
            kapak görseli, durum metni, görünüm tercihleri.
          </li>
          <li>
            <strong>Konum:</strong> konum paylaşımı açıkken cihazının konumu, doğruluk değeri,
            pil seviyesi ve şarj durumu. Android uygulaması, paylaşım açıkken ve bildirimde
            görünür bir hizmetle uygulama kapalıyken de konum gönderebilir; bunu
            uygulamadan ya da cihaz ayarlarından kapatabilirsin.
          </li>
          <li>
            <strong>Konum geçmişi:</strong> rotanı gösterebilmek için konum noktaları. 30
            günden eski noktalar otomatik silinir.
          </li>
          <li>
            <strong>Oluşturduğun içerik:</strong> mesajlar ve mesajla paylaşılan yerler,
            kayıtlı yerler, bölge (geofence) uyarıları, buluşmalar, yolculuk hedefi, süreli
            konum bağlantıları, arkadaşlık ve aile üyelikleri, gizleme tercihleri.
          </li>
          <li>
            <strong>Bildirim kimliği:</strong> anlık bildirim gönderebilmek için cihazının
            bildirim anahtarı.
          </li>
          <li>
            <strong>Bağlı hesaplar:</strong> Google ya da PaperApp ile giriş yaparsan o
            hesabın kimliği ve e-posta adresi.
          </li>
        </ul>
        <p>
          Reklam göstermeyiz, verini satmayız ve reklam ya da analiz amaçlı izleme yapmayız.
        </p>
      </section>

      <section>
        <h2>Verileri ne için kullanırız</h2>
        <p>
          Yalnızca uygulamanın işlevleri için: konumunu seçtiğin arkadaşlarına ve aile
          üyelerine göstermek, mesajları iletmek, bölge ve acil durum (SOS) bildirimlerini
          göndermek, hesabını güvenli tutmak ve hesapla ilgili e-postaları (doğrulama, şifre
          sıfırlama) göndermek.
        </p>
      </section>

      <section>
        <h2>Kimler görebilir</h2>
        <p>
          Konumunu yalnızca arkadaşların, aile üyelerin ve süresi dolmamış bir konum
          bağlantısını açan kişiler görür. Profilindeki “Konum gizliliği” ayarıyla kişileri
          tek tek gizleyebilirsin.
        </p>
        <p>Veriler şu hizmet sağlayıcılara yalnızca gerektiği kadar aktarılır:</p>
        <ul>
          <li>Google Firebase Cloud Messaging: anlık bildirimlerin cihazına iletilmesi.</li>
          <li>Google ve PaperApp: yalnızca bu yollarla giriş yapmayı seçersen.</li>
          <li>
            Google Fonts: yalnızca uygulamayla gelmeyen bir yazı tipini seçersen, yazı tipi
            dosyası Google'dan indirilir ve bu sırada IP adresin Google'a ulaşır.
          </li>
        </ul>
        <p>
          Harita, uydu ve yükseklik görüntüleri PaperAxis sunucuları üzerinden sunulur;
          baktığın bölge harita sağlayıcılarına iletilmez.
        </p>
        <p>
          Sunucularımız Türkiye'dedir ve Hosting Dünyam altyapısında barındırılır; hesap,
          konum ve mesaj verilerin Türkiye'de saklanır. Yurt dışına aktarım yalnızca yukarıda
          sayılan Google hizmetleri kullanıldığında, o hizmetin gerektirdiği kadar olur.
        </p>
      </section>

      <section>
        <h2>Saklama ve silme</h2>
        <p>
          Konum geçmişi 30 gün saklanır. Diğer veriler hesabın açık olduğu sürece saklanır.
          Veritabanının şifreli yedekleri 7 gün tutulur.
          Hesabını sildiğinde tüm veriler kalıcı olarak silinir; nasıl yapılacağı{' '}
          <Link to="/hesap-silme">hesap silme</Link> sayfasında.
        </p>
      </section>

      <section>
        <h2>Hakların</h2>
        <p>
          6698 sayılı KVKK ve geçerli diğer mevzuat kapsamında verilerine erişme, düzeltme,
          silme ve işlemeye itiraz etme hakkın var. Talebini{' '}
          <a href="mailto:kvkk@paperaxis.com">kvkk@paperaxis.com</a> adresine gönderebilirsin.
        </p>
      </section>

      <section>
        <h2>Çocuklar</h2>
        <p>
          PaperMap 13 yaş ve üzeri kullanıcılar için tasarlanmıştır. 13 yaşından küçük bir
          çocuk PaperMap'i yalnızca velisinin ya da vasisinin izniyle kullanabilir; bu
          durumda hesabı veli açar, çocuğun hangi kişilerle konum paylaştığını veli belirler
          ve yönetir. Velinin izni olmadan açıldığını öğrendiğimiz bir çocuk hesabını sileriz.
          Veli olarak bir talebin varsa{' '}
          <a href="mailto:kvkk@paperaxis.com">kvkk@paperaxis.com</a> adresine yazabilirsin.
        </p>
      </section>

      <Credit />
    </div>
  );
}
