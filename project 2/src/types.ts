export type Episode = {
  id: string;
  episode_number: number;
  title: string;
  description: string;
  audio_url: string | null;
  cover_url: string | null;
  duration: string;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type EpisodeComment = {
  id: string;
  episode_id: string;
  display_name: string;
  body: string;
  approved: boolean;
  created_at: string;
};

export type EpisodeForm = {
  episode_number: string;
  title: string;
  description: string;
  duration: string;
  audio_url: string | null;
  cover_url: string | null;
};
