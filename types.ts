
export interface StorySegment {
  text: string;
  text_urdu?: string;
  visual_prompt: string;
}

export interface ContentResponse {
  meta: {
    surah: string;
    verses: string;
    next_verse_range: string;
  };
  summary_video_prompt: string;
  content_kids: {
    title: string;
    story_segments: StorySegment[];
    interactive_action: string;
  };
  content_adults: {
    title: string;
    historical_context: string;
    translation_meaning: string;
    translation_meaning_urdu?: string;
    reflection_points: string[];
    visual_prompt_ai: string;
  };
  did_you_know: string;
  engagement: {
    cliffhanger_text: string;
    quiz_question: string;
  };
}

export type ExperienceMode = 'kids' | 'adults';
