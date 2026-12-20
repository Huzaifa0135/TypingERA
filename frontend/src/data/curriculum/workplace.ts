export interface TextEntry {
  id: string;
  title: string;
  category: "workplace" | "programming" | "daily" | "academic";
  text: string;
}

export const workplaceTexts: TextEntry[] = [
  {
    id: "workplace-email-1",
    title: "Quarterly Report Email",
    category: "workplace",
    text: "Dear team, please find attached the quarterly report for your review. Let me know if you have any questions before Friday's meeting. I would also like to thank everyone for their hard work this quarter. Your dedication has made a real difference to our results.",
  },
  {
    id: "workplace-email-2",
    title: "Meeting Follow-Up",
    category: "workplace",
    text: "Thank you for joining today's call. As discussed, we will move forward with the new timeline and share the updated project plan by Wednesday. Please review the attached document and send your feedback before the end of the week.",
  },
  {
    id: "workplace-email-3",
    title: "Client Update",
    category: "workplace",
    text: "I hope this message finds you well. I am writing to provide an update on the project status. We have completed the first phase ahead of schedule and are now moving into the testing stage. We look forward to sharing the final results with you next month.",
  },
];

export function getWorkplaceText(id: string): TextEntry | undefined {
  return workplaceTexts.find((t) => t.id === id);
}