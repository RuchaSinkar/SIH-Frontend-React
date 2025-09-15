// SuggestionsBox.tsx
import React from "react";

type Suggestion = {
  train_id: number;
  action: string;
  confidence: number;
};

type SuggestionsBoxProps = {
  suggestions: Suggestion[];
  sendUserAction: (
    trainId: number,
    action: string,
    decision: "accept" | "reject"
  ) => void;
};

export default function SuggestionsBox({
  suggestions,
  sendUserAction,
}: SuggestionsBoxProps) {
  return (
    <div className="flex-grow overflow-y-auto pr-2 space-y-3 custom-scrollbar">
      {suggestions.length === 0 && (
        <p className="text-gray-400 text-sm">No suggestions right now.</p>
      )}

      {suggestions.map((s, i) => (
        <div
          key={i}
          className="bg-gray-700 p-3 rounded-xl shadow-md flex flex-col"
        >
          {/* ... Train & action display ... */}
          <div className="mt-3 flex space-x-2">
            <button
              className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold py-2 rounded-lg transition-colors duration-200"
              onClick={() => sendUserAction(s.train_id, s.action, "accept")}
            >
              Accept
            </button>
            <button
              className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-2 rounded-lg transition-colors duration-200"
              onClick={() => sendUserAction(s.train_id, s.action, "reject")}
            >
              Dismiss
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
