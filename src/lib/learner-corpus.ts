/**
 * Representative learner transcripts for threshold calibration.
 *
 * NOTE: these are written to imitate typical CEFR-band spoken descriptions
 * (length, error patterns, connector use) — they are NOT captured from real
 * users. Replace with genuine session transcripts once available.
 */
export type LearnerSample = {
  label: string;
  expected: "A1" | "A2" | "B1" | "B2" | "C1";
  text: string;
};

export const learnerCorpus: LearnerSample[] = [
  // ---- A1: single words / broken clauses, almost no verbs ----
  {
    label: "A1-1",
    expected: "A1",
    text: "Teacher. Book. Desk. Student sit.",
  },
  {
    label: "A1-2",
    expected: "A1",
    text: "This is classroom. Is a board. Many student here.",
  },
  {
    label: "A1-3",
    expected: "A1",
    text: "I see teacher and children. They have book and pen.",
  },
  {
    label: "A1-4",
    expected: "A1",
    text: "Classroom. The chair is brown. Teacher stand.",
  },

  // ---- A2: simple full sentences, present tense, basic vocab ----
  {
    label: "A2-1",
    expected: "A2",
    text: "The teacher is standing near the board and the students are sitting on their chairs. They have books on the desk.",
  },
  {
    label: "A2-2",
    expected: "A2",
    text: "In the classroom there is a big whiteboard. A student is writing in her notebook and the teacher is talking.",
  },
  {
    label: "A2-3",
    expected: "A2",
    text: "There are many desks. The children listen to the teacher. One boy raise his hand because he want to answer.",
  },
  {
    label: "A2-4",
    expected: "A2",
    text: "Teacher is at desk with a book. Students write notes. The room is bright and clean.",
  },

  // ---- B1: connected discourse, some subordination, wider vocab ----
  {
    label: "B1-1",
    expected: "B1",
    text: "The teacher is explaining the lesson while the students take notes in their notebooks. Some of them are raising their hands to answer questions, and there are posters on the wall behind the whiteboard.",
  },
  {
    label: "B1-2",
    expected: "B1",
    text: "This looks like a normal school classroom. The pupils are sitting at their desks with textbooks open, and the teacher is pointing at the board because she is explaining an exercise.",
  },
  {
    label: "B1-3",
    expected: "B1",
    text: "A group of students are working together on an assignment. The teacher walks between the desks and helps them when they have a question about the homework.",
  },
  {
    label: "B1-4",
    expected: "B1",
    text: "There is a lesson going on. The classroom has chairs, desks and a large board where the teacher wrote some notes, and the students are copying them into their books.",
  },

  // ---- B2: varied structures, precise vocabulary, clear cohesion ----
  {
    label: "B2-1",
    expected: "B2",
    text: "The teacher is presenting a lesson at the whiteboard while the students follow along attentively, taking notes in their notebooks. Although the classroom is quite crowded, everyone seems focused, and a few pupils are raising their hands to ask questions about the exercise.",
  },
  {
    label: "B2-2",
    expected: "B2",
    text: "In this classroom the atmosphere is calm and organised. Rows of desks face a large board where the teacher has written the topic of today's lesson, and the students are working through an assignment in their textbooks because they will be tested on it later.",
  },
  {
    label: "B2-3",
    expected: "B2",
    text: "A teacher is guiding a discussion with her class. Several students contribute answers while others write notes, and the shelves at the back are filled with books and educational posters that support the lesson.",
  },

  // ---- C1: dense, idiomatic, complex clause structure ----
  {
    label: "C1-1",
    expected: "C1",
    text: "The photograph captures a typical secondary school classroom during an ongoing lesson. The teacher, standing beside the whiteboard, is delivering an explanation of the curriculum topic, while the pupils remain attentive at their desks, taking detailed notes in their notebooks. Although a few students appear distracted, most are engaged, and the shelves of textbooks and the educational posters behind them suggest a well-resourced learning environment.",
  },
  {
    label: "C1-2",
    expected: "C1",
    text: "What strikes me first is how organised the classroom looks: the desks are arranged in neat rows facing the board, where the teacher has outlined the aims of the lesson. Since the students are all working on the same exercise, it seems they have just been given an assignment, and several of them are consulting their textbooks before writing an answer in their notebooks, whereas one pupil is raising a hand to ask the teacher for clarification.",
  },
];
