"use client";

import { useEffect, useState } from "react";

export function AnnouncementBar() {
  const [text, setText] = useState(
    "Complimentary delivery on orders over ৳3,500 · New Season Collection"
  );
  const [active, setActive] = useState(true);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((json) => {
        if (json.data?.settings) {
          setText(json.data.settings.announcementText);
          setActive(json.data.settings.announcementActive);
        }
      })
      .catch(() => {});
  }, []);

  if (!active || !text) return null;

  return (
    <div className="bg-stone-950 text-stone-100 text-[11px] sm:text-xs tracking-[0.14em] uppercase py-2 px-4 text-center">
      {text}
    </div>
  );
}
