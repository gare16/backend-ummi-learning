// Score thresholds
export const SCORE_EXCELLENT_THRESHOLD = 90;
export const SCORE_GOOD_THRESHOLD = 80;
export const SCORE_AVERAGE_THRESHOLD = 70;
export const SCORE_NEEDS_WORK_THRESHOLD = 60;

// Grade mappings
export const GRADE_A = "A";
export const GRADE_B = "B";
export const GRADE_C = "C";
export const GRADE_D = "D";
export const GRADE_E = "E";

// Grade classes for styling
export const CLASS_EXCELLENT = "excellent";
export const CLASS_GOOD = "good";
export const CLASS_AVERAGE = "average";
export const CLASS_NEEDS_WORK = "needs-work";
export const CLASS_POOR = "poor";

// Grade emojis
export const EMOJI_EXCELLENT = "🌟";
export const EMOJI_GOOD = "👍";
export const EMOJI_AVERAGE = "💪";
export const EMOJI_NEEDS_WORK = "📚";
export const EMOJI_POOR = "🔄";

// Grade texts
export const TEXT_EXCELLENT = "Luar Biasa!";
export const TEXT_GOOD = "Sangat Bagus!";
export const TEXT_AVERAGE = "Bagus!";
export const TEXT_NEEDS_WORK = "Terus Berlatih!";
export const TEXT_POOR = "Perlu Perbaikan";

// Score to grade mapping
export interface GradeInfo {
  grade: string;
  class: string;
  emoji: string;
  text: string;
}

export const getGradeInfo = (score: number): GradeInfo => {
  if (score >= SCORE_EXCELLENT_THRESHOLD) {
    return {
      grade: GRADE_A,
      class: CLASS_EXCELLENT,
      emoji: EMOJI_EXCELLENT,
      text: TEXT_EXCELLENT,
    };
  } else if (score >= SCORE_GOOD_THRESHOLD) {
    return {
      grade: GRADE_B,
      class: CLASS_GOOD,
      emoji: EMOJI_GOOD,
      text: TEXT_GOOD,
    };
  } else if (score >= SCORE_AVERAGE_THRESHOLD) {
    return {
      grade: GRADE_C,
      class: CLASS_AVERAGE,
      emoji: EMOJI_AVERAGE,
      text: TEXT_AVERAGE,
    };
  } else if (score >= SCORE_NEEDS_WORK_THRESHOLD) {
    return {
      grade: GRADE_D,
      class: CLASS_NEEDS_WORK,
      emoji: EMOJI_NEEDS_WORK,
      text: TEXT_NEEDS_WORK,
    };
  } else {
    return {
      grade: GRADE_E,
      class: CLASS_POOR,
      emoji: EMOJI_POOR,
      text: TEXT_POOR,
    };
  }
};

export const getGradeClass = (score: number): string => {
  if (score >= SCORE_EXCELLENT_THRESHOLD) {
    return CLASS_EXCELLENT;
  } else if (score >= SCORE_GOOD_THRESHOLD) {
    return CLASS_GOOD;
  } else if (score >= SCORE_AVERAGE_THRESHOLD) {
    return CLASS_AVERAGE;
  } else if (score >= SCORE_NEEDS_WORK_THRESHOLD) {
    return CLASS_NEEDS_WORK;
  } else {
    return CLASS_POOR;
  }
};

export const calculateCorrectAspects = (score: number): number => {
  return Math.min(5, Math.floor(score / 20));
};
