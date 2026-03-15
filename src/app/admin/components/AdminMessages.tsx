// app/admin/components/AdminMessages.tsx
"use client";
import { useEffect, useState } from "react";
import { 
  ChevronDown, 
  ChevronUp, 
  Trash2, 
  Mail, 
  Check, 
  RotateCcw,
  Clock,
  Loader2,
  User
} from "lucide-react";
import React from "react";

type Message = {
  _id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  unread: boolean;
};

export default function AdminMessagesTable() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [selectedMessageName, setSelectedMessageName] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMessages();
  }, []);

  async function fetchMessages() {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/messages");
      const data = await res.json();
      setMessages(data.messages || []);
      setError(null);
    } catch (error) {
      console.error("Failed to fetch messages:", error);
      setError("Kunde inte hämta meddelanden. Försök igen senare.");
    } finally {
      setLoading(false);
    }
  }

  const toggleExpand = async (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
    
    // Mark as read (unread: false) only when expanding
    const msg = messages.find(m => m._id === id);
    if (msg && msg.unread && expandedId !== id) {
      await updateMessageReadStatus(id, false);
    }
  };

  const updateMessageReadStatus = async (id: string, unreadStatus: boolean) => {
    try {
      setIsSubmitting(true);
      const res = await fetch(`/api/admin/messages/${id}/unread`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ unread: unreadStatus }),
      });

      if (!res.ok) {
        throw new Error("Failed to update message status");
      }

      setMessages(prev =>
        prev.map(m =>
          m._id === id ? { ...m, unread: unreadStatus } : m
        )
      );
      setError(null);
    } catch (error) {
      console.error("Error updating message status:", error);
      setError("Kunde inte uppdatera meddelandets status.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClick = (message: Message) => {
    setSelectedMessageId(message._id);
    setSelectedMessageName(message.name);
    setShowDeleteModal(true);
  };

  const confirmDeleteMessage = async () => {
    if (!selectedMessageId) return;
    
    try {
      setIsSubmitting(true);
      const res = await fetch(`/api/admin/messages/${selectedMessageId}`, {
        method: "DELETE",
      });
      
      if (!res.ok) {
        throw new Error("Failed to delete message");
      }
      
      setMessages(prev => prev.filter(m => m._id !== selectedMessageId));
      setError(null);
      
      // Om det borttagna meddelandet var expanderat, stäng det
      if (expandedId === selectedMessageId) {
        setExpandedId(null);
      }
    } catch (error) {
      console.error("Error deleting message:", error);
      setError("Kunde inte ta bort meddelandet.");
    } finally {
      setShowDeleteModal(false);
      setSelectedMessageId(null);
      setIsSubmitting(false);
    }
  };

  // Formatera datum på ett mer läsbart sätt
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('sv-SE', options);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-col items-center">
          <Loader2 size={30} className="animate-spin text-emerald-600 mb-2" />
          <p className="text-gray-500">Laddar meddelanden...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-sm rounded-lg overflow-hidden">
      {error && (
        <div className="bg-red-50 p-4 border-l-4 border-red-500">
          <p className="text-red-700">{error}</p>
        </div>
      )}
      
      <div className="flex justify-between items-center p-4 border-b">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Alla meddelanden ({messages.length})</h2>
        </div>
        <div className="text-sm text-gray-600">
          <span className="mr-4 flex items-center">
            <span className="inline-block w-3 h-3 rounded-full bg-yellow-500 mr-1"></span> Olästa: {messages.filter(m => m.unread).length}
          </span>
        </div>
      </div>

      {messages.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          <Mail size={40} className="mx-auto text-gray-300 mb-3" />
          <p>Inga meddelanden hittades</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full table-auto">
            <thead>
              <tr className="text-left text-gray-500 bg-gray-50">
                <th className="py-3 px-4 font-medium">Namn</th>
                <th className="py-3 px-4 font-medium">E-post</th>
                <th className="py-3 px-4 font-medium">Datum</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-center w-20">Åtgärder</th>
              </tr>
            </thead>
            <tbody>
              {messages.map((msg) => (
                <React.Fragment key={msg._id}>
                  <tr
                    className={`text-sm border-t hover:bg-gray-50 transition-colors ${msg.unread ? "font-medium bg-yellow-50" : ""}`}
                  >
                    <td 
                      className="py-3 px-4 cursor-pointer"
                      onClick={() => toggleExpand(msg._id)}
                    >
                      <div className="flex items-center">
                        <User size={16} className="text-gray-400 mr-2" />
                        {msg.name}
                      </div>
                    </td>
                    <td 
                      className="py-3 px-4 cursor-pointer"
                      onClick={() => toggleExpand(msg._id)}
                    >
                      {msg.email}
                    </td>
                    <td 
                      className="py-3 px-4 whitespace-nowrap cursor-pointer"
                      onClick={() => toggleExpand(msg._id)}
                    >
                      <div className="flex items-center">
                        <Clock size={16} className="text-gray-400 mr-2" />
                        {formatDate(msg.createdAt)}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          updateMessageReadStatus(msg._id, !msg.unread);
                        }}
                        disabled={isSubmitting}
                        className={`px-3 py-1 rounded-full text-xs flex items-center ${
                          msg.unread
                            ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                            : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        } transition-colors`}
                      >
                        {msg.unread ? (
                          <>
                            <Check size={12} className="mr-1" />
                            Markera som läst
                          </>
                        ) : (
                          <>
                            <RotateCcw size={12} className="mr-1" />
                            Markera som oläst
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex justify-center items-center space-x-2">
                        <button 
                          onClick={() => toggleExpand(msg._id)}
                          className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100"
                        >
                          {expandedId === msg._id ? (
                            <ChevronUp size={18} />
                          ) : (
                            <ChevronDown size={18} />
                          )}
                        </button>
                        <button
                          onClick={() => handleDeleteClick(msg)}
                          className="text-gray-400 hover:text-red-600 transition-colors p-1 rounded-full hover:bg-red-50"
                          title="Ta bort meddelande"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                  {expandedId === msg._id && (
                    <tr className="bg-gray-50 border-t">
                      <td colSpan={5} className="py-6 px-6">
                        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                          <h3 className="text-md font-semibold text-gray-800 mb-2 border-b pb-2">
                            Meddelandeinnehåll
                          </h3>
                          <div className="text-gray-700 whitespace-pre-line">
                            {msg.message}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-lg p-6 shadow-lg w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4 text-center">Ta bort meddelande</h2>
            <p className="mb-6 text-center">
              Är du säker på att du vill ta bort meddelandet från <span className="font-medium">{selectedMessageName}</span>?
              <br />
              <span className="text-sm text-red-600">Detta kan inte ångras.</span>
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium transition-colors disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                Avbryt
              </button>
              <button
                onClick={confirmDeleteMessage}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium transition-colors flex items-center disabled:bg-red-400 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin mr-2" />
                    Tar bort...
                  </>
                ) : (
                  "Ta bort"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}