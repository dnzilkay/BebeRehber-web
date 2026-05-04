export interface CommunityPost {
  id: string;
  author: string;
  authorInitial: string;
  category: "Uyku" | "Beslenme" | "Gelişim" | "Sağlık" | "Genel";
  title: string;
  excerpt: string;
  replies: number;
  likes: number;
  createdAt: string;
  expert?: boolean;
}

export const mockPosts: CommunityPost[] = [
  {
    id: "p1",
    author: "Zeynep K.",
    authorInitial: "Z",
    category: "Uyku",
    title: "3 aylık bebeklerde uyku düzeni nasıl oluşturulur?",
    excerpt:
      "Geceleri bebek çok sık uyanıyor. Sizin denediğiniz işe yarayan rutinler neler?",
    replies: 24,
    likes: 87,
    createdAt: "2 saat önce",
  },
  {
    id: "p2",
    author: "Dr. Ayşe Yılmaz",
    authorInitial: "A",
    category: "Sağlık",
    title: "Aşı takvimi: Pediatrist gözünden 0-12 ay",
    excerpt:
      "Sıkça sorulan aşı zamanlamaları ve yan etkileri hakkında pratik bilgiler.",
    replies: 12,
    likes: 156,
    createdAt: "4 saat önce",
    expert: true,
  },
  {
    id: "p3",
    author: "Mehmet T.",
    authorInitial: "M",
    category: "Beslenme",
    title: "Ek gıdaya geçişte tepenize binen sorular",
    excerpt:
      "6. ayda ek gıdaya başladık ve sebze pürelerini reddediyor. Tavsiye?",
    replies: 31,
    likes: 64,
    createdAt: "Dün",
  },
  {
    id: "p4",
    author: "Selin A.",
    authorInitial: "S",
    category: "Gelişim",
    title: "İlk dişin çıkma belirtileri",
    excerpt:
      "Bizimkinde aşırı salya ve huysuzluk başladı. Sizde ne kadar sürdü bu süreç?",
    replies: 18,
    likes: 42,
    createdAt: "Dün",
  },
];
