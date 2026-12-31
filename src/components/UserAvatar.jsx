import React, { useState } from "react";

export default function UserAvatar({ user, gradientClass = "from-blue-500 to-indigo-500", className = "w-9 h-9", textClass = "text-sm" }) {
  const [failedUrl, setFailedUrl] = useState("");
  const showImg = user?.photoURL && failedUrl !== user.photoURL;

  if (showImg) {
    return (
      <img
        src={user.photoURL}
        alt={user?.displayName || "User"}
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(user.photoURL)}
        className={`${className} object-cover shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${className} bg-gradient-to-br ${gradientClass} text-white font-black ${textClass} flex items-center justify-center shrink-0`}
    >
      {(user?.displayName || "G")[0].toUpperCase()}
    </div>
  );
}
