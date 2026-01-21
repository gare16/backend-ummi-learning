// Feedback messages based on score ranges
export const FEEDBACK_EXCELLENT =
  "Mashaa Allah! Bacaan sangat baik dan sempurna. {{pokokBahasan}} sudah dibaca dengan benar.";
export const FEEDBACK_GOOD =
  "Alhamdulillah, bacaan sudah sangat baik! Perhatikan sedikit lagi pada makhraj dan tajwid.";
export const FEEDBACK_AVERAGE =
  "Bacaan sudah baik. Perhatikan {{pokokBahasan}} dengan lebih teliti.";
export const FEEDBACK_NEEDS_WORK =
  "Bacaan cukup baik, perlu latihan lebih lanjut. Fokus pada tajwid dan makhraj huruf.";
export const FEEDBACK_POOR =
  "Terus berlatih! Dengarkan contoh bacaan yang benar dan ulangi dengan perlahan.";

// Feedback mapping by score range
export interface FeedbackInfo {
  message: string;
}

export const getFeedbackByScore = (
  score: number,
  pokokBahasan: string = "",
): string => {
  let feedbackMessage = "";

  if (score >= 90) {
    feedbackMessage = FEEDBACK_EXCELLENT;
  } else if (score >= 80) {
    feedbackMessage = FEEDBACK_GOOD;
  } else if (score >= 70) {
    feedbackMessage = FEEDBACK_AVERAGE;
  } else if (score >= 60) {
    feedbackMessage = FEEDBACK_NEEDS_WORK;
  } else {
    feedbackMessage = FEEDBACK_POOR;
  }

  // Replace placeholder in feedback message
  return feedbackMessage.replace("{{pokokBahasan}}", pokokBahasan);
};

// Default feedback when no score is available
export const DEFAULT_FEEDBACK =
  "Belum ada hasil evaluasi. Silakan lakukan evaluasi terlebih dahulu.";
