"use client";

import { useEffect, useState } from "react";

interface Props {
  message: string;
}

export default function Toast({ message }: Props) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 1800);
    return () => clearTimeout(t);
  }, [message]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none"
      }`}
    >
      <div className="bg-gray-900 text-white text-sm font-medium px-5 py-3 rounded-xl shadow-lg">
        {message}
      </div>
    </div>
  );
}
