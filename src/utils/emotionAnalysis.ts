
export type EmotionLabel =
    | 'neutral' | 'happiness' | 'surprise' | 'sadness' | 'anger' | 'disgust' | 'fear' | 'contempt';

export const EMOJI: Record<EmotionLabel, string> = {
    happiness: '😊', sadness: '😢', anger: '😠', fear: '😨', surprise: '😲', disgust: '🤢', contempt: '😤', neutral: '😐'
};
export const COLORS: Record<EmotionLabel, string> = {
    happiness: '#10B981', sadness: '#3B82F6', anger: '#EF4444', fear: '#8B5CF6',
    surprise: '#F59E0B', disgust: '#84CC16', contempt: '#6B7280', neutral: '#6B7280'
};
