export interface Note {
  id: string;
  title: string;
  content: string;
  folderId: string | null;
  tagIds: string[];
  createdAt: string;
  updatedAt: string;
  color: string;
  isFavorite: boolean;
  isArchived: boolean;
}

export interface Folder {
  id: string;
  name: string;
}

export interface Tag {
  id: string;
  name: string;
}

export type View = 'all_notes' | 'favorites' | 'archive' | 'folders' | 'tags';

export type SortBy = 'title' | 'createdAt' | 'updatedAt';
export type SortDirection = 'asc' | 'desc';