"use client";
import { useEffect, useState } from "react";
import useAuthGuard from "@/hooks/useAuthGuard";
import { apiRequest } from "@/lib/api";

export default function MailBoxPage() {
  useAuthGuard();
  const [mails, setMails] = useState<any[]>([]);

  useEffect(() => {
    apiRequest("/mailbox", "GET").then(setMails).catch(e => alert(e.message));
  }, []);

  return (
    <div>
      <h1 className="text-2xl mb-4">Mailbox</h1>
      {mails.length === 0 ? <p>No messages yet.</p> : (
        <ul className="space-y-3">
          {mails.map(m => (
            <li key={m.id} className="border p-3 rounded">
              <div className="text-sm text-gray-600 mb-1">{new Date(m.sentAt).toLocaleString()}</div>
              <div className="font-semibold">{m.subject}</div>
              <div className="text-sm">{m.body}</div>
              <div className="text-xs text-gray-500 mt-1">To: {m.to}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
