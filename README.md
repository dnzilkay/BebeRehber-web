# BebeRehber Web

BebeRehber'in ortak FastAPI backend'ini kullanan Next.js web istemcisi.

[Ana proje](https://github.com/dnzilkay/BebeRehber) ·
[Canlı ürün vitrini](https://beberehber.dnzilkay.com) ·
[Backend](https://github.com/dnzilkay/BebeRehber-api) ·
[AI kullanım beyanı](AI_USAGE.md)

> Canlı bağlantı ürünün tanıtım vitrinidir. Bu repodaki oturum açmalı web
> uygulaması kaynak koddan yerel olarak çalıştırılır.

## Özellikler

- Kayıt, giriş ve ilk bebek onboarding akışı
- Günlük bakım özeti ve hızlı kayıt dashboard'u
- Dijital günlük, albümler ve medya yükleme
- Bakım, gelişim ve günlük girdilerini birleştiren timeline
- Hatırlatıcı, gelişim ve kişiselleştirilmiş öneri yüzeyleri
- Aile daveti ve paylaşım akışı
- Rehber listesi ve rehber detayları
- Topluluk gönderileri, detay ve yorum deneyimi
- Profil ve prototip Premium yükseltme ekranı
- İçerik, kullanıcı ve sosyal medya yönetim sayfaları

Uygulama App Router altında 18 sayfa rotası içerir.

## Ekranlar

| Dashboard | Dijital günlük | Topluluk |
|---|---|---|
| ![Web dashboard](docs/screenshots/dashboard.jpg) | ![Dijital günlük](docs/screenshots/journal.jpg) | ![Topluluk portalı](docs/screenshots/community.jpg) |

Görseller yerel demo verisiyle çalışan web istemcisinden alınmıştır.

## Teknolojiler

- Next.js 15 ve React 19
- TypeScript
- Tailwind CSS
- Zustand
- Lucide React
- Docker

## Hızlı başlangıç

Önce [BebeRehber API](https://github.com/dnzilkay/BebeRehber-api) servisini
çalıştırın. Ardından:

```bash
git clone https://github.com/dnzilkay/BebeRehber-web.git
cd BebeRehber-web
cp .env.example .env
docker compose up --build
```

Uygulama `http://localhost:3000` adresinde açılır.

### Docker olmadan

Gereksinim: Node.js 20+.

```bash
npm install --legacy-peer-deps
npm run dev
```

## Ortam değişkenleri

| Değişken | Varsayılan geliştirme değeri | Amaç |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | FastAPI taban adresi |
| `NEXT_PUBLIC_APP_NAME` | `BebeRehber` | Arayüzdeki ürün adı |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Web istemcisinin adresi |

Tarayıcıya gönderilen `NEXT_PUBLIC_*` değerlerine secret koymayın.

## Doğrulama

```bash
npm run build
npm run lint
```

## Sayfa grupları

```text
app/
├── login, register, onboarding
├── dashboard, journal, timeline
├── guides, community, profile
├── invite, upgrade, modules
└── admin, admin/guides, social
```

## Yayın notu

Premium/fiyatlandırma ekranları akademik ürün prototipinin parçasıdır; aktif
bir ticari abonelik veya ödeme sistemi sunmaz. Uygulama gerçek kullanıcı
verileriyle yayınlanmadan önce backend güvenlik ve veri politikalarıyla birlikte
üretim ortamına göre yapılandırılmalıdır.
