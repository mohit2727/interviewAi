// Question bank for the text interview. An AI provider can be plugged in here later to write follow-ups.
const GENERAL: Record<string, string[]> = {
  technical: [
    'Walk me through a technical problem you solved recently. What was hard about it?',
    'How do you decide how to structure a new feature so it stays easy to change?',
    'Tell me about a bug that was hard to find. How did you track it down?',
    'How do you make sure your code works before it reaches users?',
    'What trade-offs did you weigh in your last design decision?',
  ],
  hr: [
    'Tell me about yourself and why you are interested in this role.',
    'What are your main strengths, and what are you still working on?',
    'Why do you want to leave your current situation?',
    'Where do you see yourself in three years?',
    'What kind of team do you do your best work in?',
  ],
  behavioral: [
    'Tell me about a time you disagreed with a teammate. What happened?',
    'Describe a time you missed a deadline. What did you do?',
    'Tell me about a time you took the lead without being asked.',
    'Describe a time you received hard feedback. How did you respond?',
    'Tell me about a time you had to learn something quickly.',
  ],
};

export const TOTAL_QUESTIONS = 5;

export function questionFor(
  type: string,
  topics: string[],
  role: string,
  index: number
): { question: string; topic: string } {
  if (index === 0) {
    return {
      topic: 'Introduction',
      question: `Welcome. To start, please tell me a little about yourself and why you are aiming for the ${role} role.`,
    };
  }
  const topicIdx = index - 1;
  if (topics.length > 0 && topicIdx < topics.length && type !== 'hr') {
    const t = topics[topicIdx];
    return { topic: t, question: `Let's talk about ${t}. Explain how it works and describe a time you used it in practice.` };
  }
  const pool = type === 'mixed' ? [...GENERAL.technical, ...GENERAL.behavioral] : GENERAL[type] || GENERAL.technical;
  return { topic: 'General', question: pool[index % pool.length] };
}
