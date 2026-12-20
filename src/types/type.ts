interface Title {
  romaji: string;
  english: string | null;
}

interface CoverImage {
  large: string | null;
}

interface User {
  id: number;
  name: string;
  role: number;
}

interface Manhwa {
  id: number; // было string
  title: Title;
  description: string;
  coverImage: CoverImage;
  episodes: number | null;
  averageScore: number | null;
  genres: string[];
}

type MyManhwa = Manhwa & {
  owned: number;
  total: number;
};

interface Cards {
  id: number; // было string
  collectionId: number; // было string
  number: number;
  image: string;
}

interface Collections {
  id: number; // было string
  manhwaId: number; // было string
  releaseDate: string; // ГГГГ-ММ-ДД, по нему сортируются коллекции
  title: string;
  description: string;
  cards: number;
  image: string | null; // было string: у коллекции может не быть картинки
}

interface UserCard {
  id: number;
  collectionId: number; // было string
  manhwaId: number; // было string
  userId: number;
  cardId: number; // было string
  count: number;
}

type LoginResponse = {
  accessToken: string;
  user: User;
};

export type { Cards, Collections, LoginResponse, Manhwa, MyManhwa, User, UserCard };

