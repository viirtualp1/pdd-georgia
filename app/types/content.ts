export type FigureKind = 'sign' | 'light' | 'officer' | 'junction' | 'road';
export type TopicStage = 'yard' | 'city' | 'exam';
export type TrainerId = 'junction' | 'officer' | 'braking';
export type SignGroup = 'warning' | 'priority' | 'prohibition' | 'mandatory' | 'regime' | 'service' | 'plate' | 'vehicle';

export interface Figure {
  kind: FigureKind;
  svg: string;
}

export interface Fact {
  value: string;
  label: string;
}

export interface SignRow {
  code: string;
  text: string;
}

export interface LessonCard {
  /** Unique within its topic. */
  id: string;
  title: string;
  text: string;
  items?: string[];
  signs?: SignRow[];
  figures: Figure[];
  facts: Fact[];
}

export interface LessonQuestion {
  id: string;
  text: string;
  /** The first option is the correct one. */
  options: string[];
  explanation: string;
  source: string;
  figures: Figure[];
}

export interface Topic {
  id: string;
  title: string;
  stage: TopicStage;
  trainer: TrainerId | null;
  icon: Figure;
  signCode: string | null;
  cards: LessonCard[];
  questions: LessonQuestion[];
}

export interface Sign {
  code: string;
  title: string;
  note: string;
  group: SignGroup;
  svg: string;
}

export interface Ticket {
  number: number;
  topic: string;
  /** The lesson card that explains the answer. */
  card: string;
  text: string;
  options: string[];
  answer: number;
  photoHeight?: number;
}

export interface QuestionPhoto {
  src: string;
  width: number;
  height: number;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  answer: number;
  figures: Figure[];
  ticketNumber?: number;
  photo?: QuestionPhoto;
  explanation?: string;
  rule?: LessonCard;
  source?: string;
}
