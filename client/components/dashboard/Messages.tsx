import { Link } from "react-router-dom";

interface MessageEntry {
  text: string;
  time: string;
}

interface Conversation {
  id: string;
  name: string;
  avatar: string;
  avatarColor: string;
  messages: MessageEntry[];
}

const conversations: Conversation[] = [
  {
    id: "1",
    name: "Mr.ahmed",
    avatar: "MA",
    avatarColor: "hsl(25, 95%, 53%)",
    messages: [
      { text: "we need an update soon !", time: "00:34 am" },
      { text: "please check the latest version", time: "08:15 am" },
      { text: "the students are waiting for feedback", time: "09:30 am" },
      { text: "can you review the new module?", time: "10:00 am" },
      { text: "i've uploaded the corrected files", time: "10:45 am" },
      { text: "let me know if anything needs changes", time: "11:20 am" },
      { text: "the deadline is approaching fast", time: "12:00 pm" },
      { text: "great work on the last update", time: "13:00 pm" },
      { text: "we need to prepare the report", time: "14:00 pm" },
      { text: "i'll send the draft by tonight", time: "14:30 pm" },
      { text: "did you see the new guidelines?", time: "15:00 pm" },
      { text: "we should schedule a meeting", time: "15:30 pm" },
      { text: "i've added comments to the document", time: "16:00 pm" },
      { text: "please review and confirm", time: "16:30 pm" },
      { text: "the team is doing great progress", time: "17:00 pm" },
      { text: "reminder: meeting tomorrow at 9am", time: "07:30 am" },
      { text: "i've finalized the quarterly report", time: "08:00 am" },
      { text: "please review the attached document", time: "08:30 am" },
    ],
  },
  {
    id: "2",
    name: "mr.mohamed",
    avatar: "Mm",
    avatarColor: "hsl(330, 81%, 60%)",
    messages: [
      { text: "i will upload some pdfs ...", time: "12:30 pm" },
      { text: "the chemistry notes are ready", time: "08:00 am" },
      { text: "can you check the lab report?", time: "08:45 am" },
      { text: "i've finished the experiment", time: "09:30 am" },
      { text: "the results are interesting", time: "10:15 am" },
      { text: "i need help with the graph", time: "11:00 am" },
      { text: "the data shows a clear pattern", time: "11:45 am" },
      { text: "i'll write the conclusion now", time: "12:30 pm" },
      { text: "can you proofread my draft?", time: "13:00 pm" },
      { text: "the reference list is complete", time: "13:45 pm" },
      { text: "i found a useful research paper", time: "14:30 pm" },
      { text: "sharing the link now", time: "15:00 pm" },
      { text: "we should cite this in our work", time: "15:30 pm" },
      { text: "the professor approved our method", time: "16:00 pm" },
      { text: "submitting the final version today", time: "16:30 pm" },
      { text: "i've started the next chapter", time: "07:00 am" },
      { text: "do you have the practice problems?", time: "07:30 am" },
      { text: "the exam is scheduled for next monday", time: "08:00 am" },
    ],
  },
  {
    id: "3",
    name: "Joshua Ashiru",
    avatar: "JA",
    avatarColor: "hsl(160, 84%, 39%)",
    messages: [
      { text: "Hey Ayo, i need a fast check i think there ia a problem ...", time: "15:59 pm" },
      { text: "the system is not responding", time: "08:30 am" },
      { text: "i can't access the portal", time: "09:00 am" },
      { text: "it keeps showing an error message", time: "09:30 am" },
      { text: "i've tried clearing the cache", time: "10:00 am" },
      { text: "still not working unfortunately", time: "10:30 am" },
      { text: "can you open a ticket for this?", time: "11:00 am" },
      { text: "the IT team is looking into it", time: "11:30 am" },
      { text: "they fixed the issue on their end", time: "12:00 pm" },
      { text: "i can login now, thank you!", time: "12:30 pm" },
      { text: "also the printer is jammed", time: "13:00 pm" },
      { text: "maintenance is scheduled for tomorrow", time: "13:30 pm" },
      { text: "thanks for the quick help", time: "14:00 pm" },
      { text: "i'll keep you posted if anything else comes up", time: "14:30 pm" },
      { text: "everything is working fine now", time: "15:00 pm" },
      { text: "can you confirm the backup schedule?", time: "07:00 am" },
      { text: "the new system update is ready to deploy", time: "07:30 am" },
    ],
  },
];

export function Messages() {
  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-foreground">Messages</h2>
          <span className="bg-primary text-white text-xs font-bold rounded-full px-2 py-0.5">8</span>
        </div>
        <Link to="/messages" className="text-sm text-primary hover:underline">
          View All
        </Link>
      </div>

      <div className="space-y-4">
        {conversations.map((conv) => {
          const last = conv.messages[conv.messages.length - 1];
          return (
            <Link
              to="/messages"
              key={conv.id}
              className="flex items-start gap-3 p-3 rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer"
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0"
                style={{ backgroundColor: conv.avatarColor }}
              >
                {conv.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-1">
                  <h3 className="text-sm font-medium text-foreground">
                    {conv.name}
                  </h3>
                  <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                    {last.time}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-1">
                  {last.text}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}