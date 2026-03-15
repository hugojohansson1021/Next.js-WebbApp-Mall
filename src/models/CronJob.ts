import { Schema, Document, model, models } from "mongoose";

export interface IArticleSuggestion {
  _id?: string;
  prompt: string;
  keyword?: string;
  category: string;
  status: 'pending' | 'scheduled' | 'generating' | 'completed' | 'failed';
  scheduledFor?: Date;
  generatedArticleId?: string;
  usedKeyword?: string;
  error?: string;
  createdAt: Date;
  completedAt?: Date;
}

export interface ICronJob extends Document {
  name: string;
  type: 'auto-articles';
  enabled: boolean;
  intervalMinutes: number;
  lastRun?: Date;
  nextRun?: Date;
  articleSuggestions: IArticleSuggestion[];
  settings: {
    author: string;
    defaultStatus: 'draft' | 'published';
    openaiModel: string;
    language: string;
  };
  runHistory: {
    runAt: Date;
    status: 'success' | 'failed';
    message: string;
    articleId?: string;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const ArticleSuggestionSchema = new Schema<IArticleSuggestion>({
  prompt: { type: String, required: true, trim: true },
  keyword: { type: String, trim: true },
  category: {
    type: String,
    required: true,
    enum: [
      'Data Breach', 'Privacy', 'OSINT Tools', 'Security Tips',
      'Identity Protection', 'Cyber Threats', 'Digital Forensics', 'Social Media OSINT'
    ]
  },
  status: {
    type: String,
    enum: ['pending', 'scheduled', 'generating', 'completed', 'failed'],
    default: 'pending'
  },
  scheduledFor: { type: Date },
  generatedArticleId: { type: String },
  usedKeyword: { type: String },
  error: { type: String },
  createdAt: { type: Date, default: Date.now },
  completedAt: { type: Date }
});

const CronJobSchema = new Schema<ICronJob>({
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: ['auto-articles'], required: true },
  enabled: { type: Boolean, default: false },
  intervalMinutes: { type: Number, default: 1440, min: 10 },
  lastRun: { type: Date },
  nextRun: { type: Date },
  articleSuggestions: [ArticleSuggestionSchema],
  settings: {
    author: { type: String, default: 'AI Redaktion' },
    defaultStatus: { type: String, enum: ['draft', 'published'], default: 'draft' },
    openaiModel: { type: String, default: 'gpt-4o' },
    language: { type: String, default: 'sv' }
  },
  runHistory: [{
    runAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['success', 'failed'] },
    message: { type: String },
    articleId: { type: String }
  }],
}, { timestamps: true });

const CronJob = models.CronJob || model<ICronJob>("CronJob", CronJobSchema, "cronjobs");
export default CronJob;
