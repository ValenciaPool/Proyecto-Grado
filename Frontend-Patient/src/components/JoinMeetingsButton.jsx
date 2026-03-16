import React, { useContext } from "react";
import { Context } from "../main";

/**
 * JoinMeetingsButton
 * Props:
 *  - url: destination URL (default http://localhost:3000/)
 *  - label: button text
 *  - newTab: whether to open in a new tab
 */
const JoinMeetingsButton = ({
  url = "http://localhost:3000/",
  label = "Únete a reuniones virtuales",
  newTab = true,
  className = "",
  disabled = false,
  onClick = null,
}) => {
  const { isAuthenticated } = useContext(Context);

  const handleClick = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      window.location.href = "/login";
      return;
    }
    if (disabled) return;
    if (onClick) {
      onClick();
      return;
    }
    if (newTab) {
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      window.location.href = url;
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`${className} btn`}
      disabled={disabled}
      aria-disabled={disabled}
    >
      {label}
    </button>
  );
};

export default JoinMeetingsButton;
