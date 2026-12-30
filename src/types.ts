export type Video = {
  id: string;
  youtubeId: string;
  url: string;
  title: string;
  addedAt: string;
  lastWatchedAt?: string;
  completed: boolean;
};
export type Assignment = {
  id: string;
  title: string;
  receivedAt: string;
  fileName: string;
  videoIds: string[];
};
export type Profile = { name: string; className: string; createdAt: string };
export type AppData = { profile: Profile | null; videos: Video[]; assignments: Assignment[] };
export const EMPTY_DATA: AppData = { profile: null, videos: [], assignments: [] };
