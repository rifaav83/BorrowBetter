
import { useEffect, useRef, useState } from "react";
import socket from "../socket";

function Messages({ initialConversationId = null, currentRole = "borrower" }) {
  const [conversations, setConversations] = useState([]);
  const [selectedConversationId, setSelectedConversationId] = useState(
    initialConversationId
  );
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);

  const selectedConversation = conversations.find(
    (conversation) => conversation._id === selectedConversationId
  );

  // Get the other person's details
  const getOtherParticipant = (conversation) => {
    if (!conversation) return null;

    return currentRole === "borrower"
      ? conversation.lender
      : conversation.borrower;
  };

  // Check whether a message was sent by the logged-in user
  const isMyMessage = (message, conversation) => {
    if (!conversation) return false;

    const senderId =
      typeof message.sender === "object"
        ? message.sender?._id
        : message.sender;

    const myParticipant =
      currentRole === "borrower"
        ? conversation.borrower
        : conversation.lender;

    return senderId?.toString() === myParticipant?._id?.toString();
  };

  // Format message time
  const formatTime = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Fetch all conversations
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/chat/conversations",
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load conversations"
          );
        }

        const conversationList = data.conversations || [];

        setConversations(conversationList);

        if (initialConversationId) {
          const requestedConversation = conversationList.find(
            (conversation) =>
              conversation._id === initialConversationId
          );

          if (requestedConversation) {
            setSelectedConversationId(requestedConversation._id);
          } else if (conversationList.length > 0) {
            setSelectedConversationId(conversationList[0]._id);
          }
        } else if (conversationList.length > 0) {
          setSelectedConversationId(conversationList[0]._id);
        }
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, [initialConversationId]);

  // Fetch messages whenever a conversation is selected
  useEffect(() => {
    if (!selectedConversationId) {
      setMessages([]);
      return;
    }

    let isActive = true;

    const fetchMessages = async () => {
      setLoadingMessages(true);
      setError("");

      try {
        const response = await fetch(
          `http://localhost:5000/api/chat/${selectedConversationId}/messages`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load messages");
        }

        if (isActive) {
          setMessages(data.messages || []);
        }
      } catch (error) {
        if (isActive) {
          setError(error.message);
        }
      } finally {
        if (isActive) {
          setLoadingMessages(false);
        }
      }
    };

    fetchMessages();

    return () => {
      isActive = false;
    };
  }, [selectedConversationId]);

  // Connect to Socket.IO and listen for incoming messages
  useEffect(() => {
    socket.connect();

    const handleNewMessage = (data) => {
      const incomingConversationId =
        data.conversationId?.toString();

      setConversations((previousConversations) =>
        previousConversations.map((conversation) =>
          conversation._id === incomingConversationId
            ? {
                ...conversation,
                lastMessage: data.message.text,
                lastMessageAt: data.message.createdAt,
              }
            : conversation
        )
      );

      if (incomingConversationId === selectedConversationId) {
        setMessages((previousMessages) => {
          const alreadyExists = previousMessages.some(
            (message) => message._id === data.message._id
          );

          if (alreadyExists) return previousMessages;

          return [...previousMessages, data.message];
        });
      }
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.disconnect();
    };
  }, [selectedConversationId]);

  // Automatically scroll to the latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Send a message
  const handleSendMessage = async (event) => {
    event.preventDefault();

    const messageText = newMessage.trim();

    if (!messageText || !selectedConversationId || sending) {
      return;
    }

    setSending(true);
    setError("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/chat/${selectedConversationId}/messages`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: messageText,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to send message");
      }

      setMessages((previousMessages) => [
        ...previousMessages,
        data.message,
      ]);

      setConversations((previousConversations) =>
        previousConversations.map((conversation) =>
          conversation._id === selectedConversationId
            ? {
                ...conversation,
                lastMessage: data.message.text,
                lastMessageAt: data.message.createdAt,
              }
            : conversation
        )
      );

      setNewMessage("");
    } catch (error) {
      setError(error.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-full min-h-[650px] flex-col">
      {/* Page Heading */}
      <div className="mb-7">
        <p className="mb-3 text-sm font-extrabold tracking-[2px] text-[#6954d1]">
          BORROWBETTER
        </p>

        <h1 className="text-3xl font-extrabold text-[#25213d]">
          Messages
        </h1>

        <p className="mt-2 text-[#85829d]">
          Chat with borrowers and lenders about items.
        </p>
      </div>

      {/* Chat Container */}
      <div className="flex min-h-[550px] flex-1 overflow-hidden rounded-3xl border border-[#e9e6f3] bg-white shadow-sm">

        {/* Conversation List */}
        <div className="flex w-full flex-col border-r border-[#eeeaf5] md:w-[320px] md:shrink-0">

          <div className="border-b border-[#eeeaf5] px-5 py-5">
            <h2 className="text-lg font-bold text-[#25213d]">
              Conversations
            </h2>

            <p className="mt-1 text-sm text-[#85829d]">
              {conversations.length} conversations
            </p>
          </div>

          <div className="flex-1 overflow-y-auto">

            {loading ? (
              <div className="p-6 text-center text-sm text-[#85829d]">
                Loading conversations...
              </div>
            ) : conversations.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <div className="mb-4 text-4xl">✉</div>

                <p className="font-bold text-[#25213d]">
                  No conversations yet
                </p>

                <p className="mt-2 text-sm leading-relaxed text-[#85829d]">
                  Your conversations about items will appear here.
                </p>
              </div>
            ) : (
              conversations.map((conversation) => {
                const otherPerson =
                  getOtherParticipant(conversation);

                const isSelected =
                  selectedConversationId === conversation._id;

                return (
                  <button
                    key={conversation._id}
                    type="button"
                    onClick={() =>
                      setSelectedConversationId(conversation._id)
                    }
                    className={`flex w-full items-center gap-3 border-b border-[#f1eef7] px-4 py-4 text-left transition ${
                      isSelected
                        ? "bg-[#f1eeff]"
                        : "hover:bg-[#faf9fd]"
                    }`}
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e9e3ff] text-lg font-bold text-[#6954d1]">
                      {otherPerson?.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-[#25213d]">
                        {otherPerson?.name || "User"}
                      </p>

                      <p className="mt-1 truncate text-xs text-[#85829d]">
                        {conversation.item?.title || "Item"}
                      </p>

                      <p className="mt-1 truncate text-sm text-[#85829d]">
                        {conversation.lastMessage || "Start a conversation"}
                      </p>
                    </div>

                    {conversation.lastMessageAt && (
                      <span className="shrink-0 text-[10px] text-[#a09cb2]">
                        {formatTime(conversation.lastMessageAt)}
                      </span>
                    )}
                  </button>
                );
              })
            )}

          </div>
        </div>

        {/* Active Chat */}
        <div className="hidden min-w-0 flex-1 flex-col md:flex">

          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="flex items-center gap-3 border-b border-[#eeeaf5] px-6 py-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e9e3ff] font-bold text-[#6954d1]">
                  {getOtherParticipant(selectedConversation)?.name
                    ?.charAt(0)
                    ?.toUpperCase() || "U"}
                </div>

                <div className="min-w-0">
                  <h2 className="truncate font-bold text-[#25213d]">
                    {getOtherParticipant(selectedConversation)?.name ||
                      "User"}
                  </h2>

                  <p className="truncate text-sm text-[#85829d]">
                    {selectedConversation.item?.title || "Item"}
                  </p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-4 overflow-y-auto bg-[#fbfaff] px-5 py-6 md:px-7">

                {loadingMessages ? (
                  <p className="py-10 text-center text-sm text-[#85829d]">
                    Loading messages...
                  </p>
                ) : messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <div className="mb-4 text-4xl">💬</div>

                    <p className="font-bold text-[#25213d]">
                      Start a conversation
                    </p>

                    <p className="mt-2 text-sm text-[#85829d]">
                      Send your first message about this item.
                    </p>
                  </div>
                ) : (
                  messages.map((message) => {
                    const mine = isMyMessage(
                      message,
                      selectedConversation
                    );

                    return (
                      <div
                        key={message._id}
                        className={`flex ${
                          mine ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${
                            mine
                              ? "rounded-br-sm bg-[#6954d1] text-white"
                              : "rounded-bl-sm border border-[#eeeaf5] bg-white text-[#25213d]"
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                            {message.text}
                          </p>

                          <p
                            className={`mt-2 text-right text-[10px] ${
                              mine
                                ? "text-white/70"
                                : "text-[#a09cb2]"
                            }`}
                          >
                            {formatTime(message.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <form
                onSubmit={handleSendMessage}
                className="flex items-center gap-3 border-t border-[#eeeaf5] bg-white px-4 py-4 md:px-6"
              >
                <input
                  type="text"
                  value={newMessage}
                  onChange={(event) =>
                    setNewMessage(event.target.value)
                  }
                  placeholder="Type your message..."
                  maxLength={2000}
                  className="min-w-0 flex-1 rounded-2xl border border-[#e9e6f3] bg-[#faf9fd] px-4 py-3 text-sm text-[#25213d] outline-none transition focus:border-[#9585e6]"
                />

                <button
                  type="submit"
                  disabled={!newMessage.trim() || sending}
                  className="rounded-2xl bg-[#6954d1] px-5 py-3 font-bold text-white transition hover:bg-[#5843bb] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {sending ? "Sending..." : "Send"}
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <div className="mb-5 text-5xl">💬</div>

              <h2 className="text-xl font-bold text-[#25213d]">
                Your messages
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#85829d]">
                Select a conversation from the left to start chatting.
              </p>
            </div>
          )}

        </div>

        {/* Mobile Selection Message */}
        <div className="flex flex-1 items-center justify-center px-5 text-center md:hidden">
          <p className="text-sm text-[#85829d]">
            Select a conversation to view messages on a larger screen.
          </p>
        </div>

      </div>

      {/* Error Message */}
      {error && (
        <div className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {error}
        </div>
      )}
    </div>
  );
}

export default Messages;
