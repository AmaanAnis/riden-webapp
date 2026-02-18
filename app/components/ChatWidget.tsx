// app/components/ChatWidget.tsx
"use client";

import { useState, useEffect, useRef } from "react";

export default function ChatWidget() {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<
        Array<{ role: string; text: string }>
    >([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const orderId =
        typeof window !== "undefined"
            ? localStorage.getItem("lastOrderId")
            : null;

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = async () => {
        if (!input.trim() || loading) return;

        const userMessage = { role: "user", text: input };
        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setLoading(true);

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: input,
                    orderId: orderId,
                }),
            });

            const data = await response.json();
            setMessages((prev) => [
                ...prev,
                { role: "bot", text: data.response },
            ]);
        } catch (error) {
            setMessages((prev) => [
                ...prev,
                {
                    role: "bot",
                    text: "Sorry, something went wrong. Please try again.",
                },
            ]);
        }

        setLoading(false);
    };

    return (
        <>
            {/* Floating button - stays the same */}
            <button
                onClick={() => setOpen(!open)}
                className="fixed bottom-6 right-6 w-14 h-14 bg-sky-600 hover:bg-sky-700 text-white rounded-full shadow-lg z-50 flex items-center justify-center text-2xl transition-transform active:scale-95"
            >
                {open ? "✕" : "💬"}
            </button>

            {open && (
                <div className="fixed inset-x-4 bottom-24 md:right-6 md:left-auto md:w-96 max-w-md h-[480px] max-h-[calc(100dvh-140px)] bg-slate-800 rounded-2xl shadow-2xl z-50 flex flex-col border border-slate-700 overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-sky-600 to-blue-600 text-white p-4 rounded-t-2xl">
                        <h3 className="font-bold">AxisBooks Support</h3>
                        <p className="text-xs opacity-90">
                            Ask about books or orders
                        </p>
                    </div>

                    {/* Messages area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-900">
                        {messages.length === 0 && (
                            <div className="text-slate-400 text-sm">
                                <p className="mb-3">Hi! How can I help?</p>
                                {["Track my order", "Shipping info"].map(
                                    (q, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setInput(q)}
                                            className="block w-full text-left text-xs bg-slate-700 hover:bg-slate-600 p-2 rounded mb-2 transition"
                                        >
                                            {q}
                                        </button>
                                    )
                                )}
                            </div>
                        )}

                        {messages.map((msg, i) => (
                            <div
                                key={i}
                                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                            >
                                <div
                                    className={`max-w-[80%] p-3 rounded-lg whitespace-pre-line ${
                                        msg.role === "user"
                                            ? "bg-sky-600 text-white"
                                            : "bg-slate-700 text-slate-200"
                                    }`}
                                >
                                    {msg.text}
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div className="text-slate-400 text-sm">
                                Typing...
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input area */}
                    <div className="p-4 border-t border-slate-700 bg-slate-800">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={(e) =>
                                    e.key === "Enter" && sendMessage()
                                }
                                placeholder="Ask about books or orders..."
                                className="flex-1 bg-slate-700 text-white border border-slate-600 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-600 text-sm"
                                disabled={loading}
                            />
                            <button
                                onClick={sendMessage}
                                disabled={loading || !input.trim()}
                                className="bg-sky-600 text-white px-6 py-2.5 rounded-xl hover:bg-sky-700 disabled:bg-slate-600 transition font-medium"
                            >
                                Send
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
