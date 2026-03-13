export interface WebPage {
  id: string;
  name: string;
  url: string;
  iconUrl: string | null;
  order: number;
  category: string | null;
  memo: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWebPageInput {
  name: string;
  url: string;
  iconUrl?: string;
  category?: string;
  memo?: string;
}

export interface UpdateWebPageInput {
  name?: string;
  url?: string;
  iconUrl?: string;
  order?: number;
  category?: string;
  memo?: string;
}
