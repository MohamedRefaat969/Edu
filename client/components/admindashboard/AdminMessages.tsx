import { Link } from "react-router-dom";

interface Message {
  id: string;
  name: string;
  avatar: string;
  avatarColor: string;
  message: string;
  time: string;
}

const messages: Message[] = [
  {
    id: "1",
    name: "Mr.ahmed",
    avatar: "MA",
    avatarColor: "hsl(25, 95%, 53%)",
    message: "we need an update soon !",
    time: "00:34 am",
  },
  {
    id: "2",
    name: "mr.mohamed",
    avatar: "Mm",
    avatarColor: "hsl(330, 81%, 60%)",
    message: "i will upload some pdfs ...",
    time: "12:30 pm",
  },
  {
    id: "3",
    name: "Joshua Ashiru",
    avatar: "JA",
    avatarColor: "hsl(160, 84%, 39%)",
    message: "Hey Ayo, i need a fast check i think there ia a problem ...",
    time: "15:59 pm",
  },
];

export function AdminMessages() {
  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-foreground">Messages</h2>
        <Link to="/messages" className="text-sm text-primary hover:underline">
          View All
        </Link>
      </div>

      <div className="space-y-4">
        {messages.map((msg) => (
          <Link
            to="/messages"
            key={msg.id}
            className="flex items-start gap-3 p-3 rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer"
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0"
              style={{ backgroundColor: msg.avatarColor }}
            >
              {msg.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between mb-1">
                <h3 className="text-sm font-medium text-foreground">
                  {msg.name}
                </h3>
                <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                  {msg.time}
                </span>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-1">
                {msg.message}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
