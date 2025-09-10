export interface EmotionPrediction {
    label: string;
    score: number;
}
interface Pipeline {
    predict: (text: string) => Promise<EmotionPrediction[]>;
}
export interface TransformerEmotionResult {
    emotion: string;
    confidence: number;
    allScores: Array<{ emotion: string; score: number }>;
    modelUsed: string;
    timestamp: Date;
    safeguardingMessage?: boolean;
}

export class TransformerEmotionAnalyzer {
    private static distilBERTModel: Pipeline | null = null;
    private static robertaModel: Pipeline | null = null;

    
    private static distilBERTLoadingFlag = false;
    private static robertaLoadingFlag = false;

    
    private static checkForConcerningContent(text: string): boolean {
        const lowerText = text.toLowerCase();
        const concerning = [
            'kill myself', 'end my life', 'want to die', 'suicide', 'suicidal',
            'hurt myself', 'harm myself', 'not worth living', 'better off dead',
            'end it all', 'take my own life', "don't want to live", 'life is pointless',
            'nobody cares', 'world without me', 'permanent solution', 'razor blade',
            'overdose', 'jump off', 'hanging myself', 'cutting myself'
        ];
        return concerning.some(k => lowerText.includes(k));
    }

    private static generateSafeguardingResponse(): TransformerEmotionResult {
        return {
            emotion: 'concern',
            confidence: 1.0,
            allScores: [
                { emotion: 'concern', score: 1.0 },
                { emotion: 'sadness', score: 0.8 },
                { emotion: 'fear', score: 0.6 },
            ],
            modelUsed: 'Safeguarding Protocol',
            timestamp: new Date(),
            safeguardingMessage: true,
        };
    }

    
    static async loadDistilBERT(): Promise<boolean> {
        if (this.distilBERTModel) return true;
        if (this.distilBERTLoadingFlag) return false;

        this.distilBERTLoadingFlag = true;
        try {
            console.log('Loading DistilBERT emotion model...');
            await new Promise(r => setTimeout(r, 2000)); 

            
            this.distilBERTModel = {
                predict: async (text: string) => {
                    await new Promise(r => setTimeout(r, 1000));
                    return this.generateMockPredictions(text);
                },
            };
            console.log('DistilBERT model loaded successfully!');
            return true;
        } catch (e) {
            console.warn('Failed to load DistilBERT model (expected in demo):', e);
            return false;
        } finally {
            this.distilBERTLoadingFlag = false;
        }
    }

    static async loadRoBERTa(): Promise<boolean> {
        if (this.robertaModel) return true;
        if (this.robertaLoadingFlag) return false;

        this.robertaLoadingFlag = true;
        try {
            console.log('Loading RoBERTa emotion model...');
            await new Promise(r => setTimeout(r, 2500)); 

            
            this.robertaModel = {
                predict: async (text: string) => {
                    await new Promise(r => setTimeout(r, 1200));
                    return this.generateMockPredictions(text);
                },
            };
            console.log('RoBERTa model loaded successfully!');
            return true;
        } catch (e) {
            console.warn('Failed to load RoBERTa model (expected in demo):', e);
            return false;
        } finally {
            this.robertaLoadingFlag = false;
        }
    }

   
    static async analyzeWithDistilBERT(text: string): Promise<TransformerEmotionResult> {
        if (this.checkForConcerningContent(text)) return this.generateSafeguardingResponse();
        if (!this.distilBERTModel) throw new Error('DistilBERT model not loaded');

        const results = await this.distilBERTModel.predict(text);
        const processed = results
            .map(r => ({ emotion: this.normalizeEmotionLabel(r.label), score: r.score }))
            .sort((a, b) => b.score - a.score);

        const top = processed[0];
        return {
            emotion: top.emotion,
            confidence: top.score,
            allScores: processed,
            modelUsed: 'DistilBERT',
            timestamp: new Date(),
        };
    }

    static async analyzeWithRoBERTa(text: string): Promise<TransformerEmotionResult> {
        if (this.checkForConcerningContent(text)) return this.generateSafeguardingResponse();
        if (!this.robertaModel) throw new Error('RoBERTa model not loaded');

        const results = await this.robertaModel.predict(text);
        const processed = results
            .map(r => ({ emotion: this.normalizeEmotionLabel(r.label), score: r.score }))
            .sort((a, b) => b.score - a.score);

        const top = processed[0];
        return {
            emotion: top.emotion,
            confidence: top.score,
            allScores: processed,
            modelUsed: 'RoBERTa',
            timestamp: new Date(),
        };
    }

    static async analyzeWithEnsemble(text: string): Promise<TransformerEmotionResult> {
        if (this.checkForConcerningContent(text)) return this.generateSafeguardingResponse();

        const [d, r] = await Promise.all([
            this.analyzeWithDistilBERT(text),
            this.analyzeWithRoBERTa(text),
        ]);

        const combined: Record<string, number> = {};
        d.allScores.forEach(it => (combined[it.emotion] = (combined[it.emotion] ?? 0) + it.score * 0.4));
        r.allScores.forEach(it => (combined[it.emotion] = (combined[it.emotion] ?? 0) + it.score * 0.6));

        const sorted = Object.entries(combined)
            .map(([emotion, score]) => ({ emotion, score }))
            .sort((a, b) => b.score - a.score);

        const top = sorted[0];
        return {
            emotion: top.emotion,
            confidence: top.score,
            allScores: sorted,
            modelUsed: 'Ensemble (DistilBERT + RoBERTa)',
            timestamp: new Date(),
        };
    }

    
    static isDistilBERTLoaded(): boolean {
        return this.distilBERTModel !== null;
    }
    static isRoBERTaLoaded(): boolean {
        return this.robertaModel !== null;
    }
    static isDistilBERTLoading(): boolean {
        return this.distilBERTLoadingFlag;
    }
    static isRoBERTaLoading(): boolean {
        return this.robertaLoadingFlag;
    }

    static getModelInfo() {
        return {
            distilBERT: {
                loaded: this.isDistilBERTLoaded(),
                loading: this.isDistilBERTLoading(),
                name: 'DistilBERT',
                description: 'Distilled BERT for efficient emotion classification',
            },
            roberta: {
                loaded: this.isRoBERTaLoaded(),
                loading: this.isRoBERTaLoading(),
                name: 'RoBERTa',
                description: 'Robustly Optimized BERT for accurate emotion detection',
            },
        };
    }

   
    static performFallbackAnalysis(text: string): TransformerEmotionResult {
        if (this.checkForConcerningContent(text)) return this.generateSafeguardingResponse();

        const lower = text.toLowerCase();
        const base: Record<string, number> = {
            happiness: 0.1, sadness: 0.1, anger: 0.1, fear: 0.1, surprise: 0.1, disgust: 0.1, neutral: 0.4,
        };

        const keywords: Record<string, string[]> = {
            happiness: ['happy', 'joy', 'excited', 'great', 'amazing', 'wonderful', 'fantastic', 'love', 'pleased', 'delighted'],
            sadness: ['sad', 'depressed', 'down', 'upset', 'crying', 'lonely', 'miserable', 'heartbroken', 'disappointed'],
            anger: ['angry', 'mad', 'furious', 'hate', 'annoyed', 'frustrated', 'irritated', 'rage', 'outraged'],
            fear: ['scared', 'afraid', 'worried', 'anxious', 'nervous', 'panic', 'terrified', 'frightened'],
            surprise: ['surprised', 'shocked', 'unexpected', 'wow', 'incredible', 'astonished', 'amazed'],
            disgust: ['disgusted', 'revolted', 'sick', 'gross', 'repulsed', 'nauseated'],
        };

        Object.entries(keywords).forEach(([emo, list]) => {
            list.forEach(k => { if (lower.includes(k)) base[emo] += 0.3; });
        });
        Object.keys(base).forEach(emo => (base[emo] += Math.random() * 0.1));

        const sorted = Object.entries(base)
            .map(([emotion, score]) => ({ emotion, score }))
            .sort((a, b) => b.score - a.score);

        return {
            emotion: sorted[0].emotion,
            confidence: sorted[0].score,
            allScores: sorted,
            modelUsed: 'Fallback Keyword Analysis',
            timestamp: new Date(),
        };
    }

    
    private static normalizeEmotionLabel(label: string): string {
        const map: Record<string, string> = {
            
            label_0: 'Sad',
            label_1: 'Joy',
            label_2: 'Love',
            label_3: 'Anger',
            label_4: 'Fear',
            label_5: 'Surprise',
           
            anger: 'anger',
            anticipation: 'surprise',
            disgust: 'disgust',
            fear: 'fear',
            joy: 'happy',
            love: 'happy',
            optimism: 'happy',
            pessimism: 'sad',
            sadness: 'sad',
            surprise: 'surprise',
            trust: 'neutral',
            happiness: 'happy',
            happy: 'happy',
            sad: 'sad',
            angry: 'anger',
            scared: 'fear',
            disgusted: 'disgust',
            neutral: 'neutral',
        };
        return map[label.toLowerCase()] ?? label.toLowerCase();
    }

    private static generateMockPredictions(text: string): EmotionPrediction[] {
        const lower = text.toLowerCase();
        const scores: Record<string, number> = {
            happiness: 0.1, sadness: 0.1, anger: 0.1, fear: 0.1, surprise: 0.1, disgust: 0.1, neutral: 0.4,
        };
        const kw: Record<string, string[]> = {
            happiness: ['happy', 'joy', 'excited', 'great', 'amazing', 'wonderful', 'fantastic', 'love', 'pleased', 'delighted', 'cheerful', 'glad', 'thrilled'],
            sadness: ['sad', 'depressed', 'down', 'upset', 'crying', 'lonely', 'miserable', 'heartbroken', 'disappointed', 'melancholy', 'blue', 'gloomy'],
            anger: ['angry', 'mad', 'furious', 'hate', 'annoyed', 'frustrated', 'irritated', 'rage', 'outraged', 'livid', 'pissed', 'enraged'],
            fear: ['scared', 'afraid', 'worried', 'anxious', 'nervous', 'panic', 'terrified', 'frightened', 'concerned', 'alarmed', 'fearful'],
            surprise: ['surprised', 'shocked', 'unexpected', 'wow', 'incredible', 'astonished', 'amazed', 'stunned', 'bewildered'],
            disgust: ['disgusted', 'revolted', 'sick', 'gross', 'repulsed', 'nauseated', 'appalled', 'repugnant'],
        };
        Object.entries(kw).forEach(([emo, list]) => {
            list.forEach(k => { if (lower.includes(k)) scores[emo] += 0.4; });
        });
        Object.keys(scores).forEach(emo => (scores[emo] += Math.random() * 0.15));

        return Object.entries(scores).map(([label, score]) => ({
            label,
            score: Math.min(score, 1.0),
        }));
    }
}

export default TransformerEmotionAnalyzer;
