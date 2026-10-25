import schoolContent from "@/content/school.json";
import type { Scene } from "@/content/types";

/** Classroom scene from the School category — the fixture all cases run against. */
export const classroomScene = (schoolContent as unknown as { scenes: Scene[] })
  .scenes[0]!;

export type ScoringTestCase = {
  label: string;
  text: string;
};

export const scoringTestCases: ScoringTestCase[] = [
  {
    label: "Beginner-ish",
    text: "Teacher is at desk. Student have book. Chair is there.",
  },
  {
    label: "Intermediate-ish",
    text: "The teacher is explaining a lesson to the students while they take notes and answer questions.",
  },
  {
    label: "Advanced-ish",
    text: "The teacher is delivering a lecture on the curriculum, and the students remain attentive, taking detailed notes because they anticipate an assignment on this subject.",
  },
  { label: "Too short", text: "Teacher desk book." },
  { label: "Off topic", text: "I like pizza and my dog is very big and funny." },
];
