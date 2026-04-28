# BebeRehber Web

BebeRehber ebeveyn rehberi uygulamasının web platformu. Dört modül içerir:

1. **Dashboard** — Bebek bakım verilerinin grafik ve analiz paneli
2. **Sosyal Medya Yönetimi** — İçerik planlama ve paylaşım takibi
3. **Topluluk Portalı** — Ebeveyn topluluğu ve deneyim paylaşımı
4. **Admin Panel** — Kullanıcı, içerik, abonelik yönetimi

**Ana proje:** [BebeRehber](https://github.com/dnzilkay/BebeRehber)

## Teknolojiler

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui
- Zustand (state management)
- Docker

## Çalıştırma

```bash
git clone https://github.com/dnzilkay/BebeRehber-web.git
cd BebeRehber-web
cp .env.example .env
docker-compose up --build
```

Uygulama: <http://localhost:3000>

## Lokal (Docker olmadan)

```bash
npm install --legacy-peer-deps
npm run dev
```

## Renk Paleti

| Token | Hex |
|-------|-----|
| sage | #7BA393 |
| peach | #F4C2A6 |
| serene | #A8B8D0 |
| sun | #F9DE9C |
| cashmere | #FDFBF7 |
| ink | #1F1F1F |
