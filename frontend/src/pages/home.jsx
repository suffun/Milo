import React, { useContext, useState } from "react";
import withAuth from "../utils/withAuth";
import { useNavigate } from "react-router-dom";
import "../App.css";
import { AuthContext } from "../contexts/AuthContext";
import { toast } from "sonner";
import { Video, Clock, LogOut, ArrowRight } from "lucide-react";

function HomeComponent() {
  const navigate = useNavigate();
  const [meetingCode, setMeetingCode] = useState("");
  const { addToUserHistory } = useContext(AuthContext);

  const handleJoinVideoCall = async (e) => {
    if (e) e.preventDefault();
    const trimmed = meetingCode.trim();
    if (!trimmed) {
      toast.error("Please enter a meeting code");
      return;
    }
    try {
      await addToUserHistory(trimmed);
      navigate(`/${trimmed}`);
    } catch {
      navigate(`/${trimmed}`);
    }
  };

  const handleNewMeeting = async () => {
    const code = Math.random().toString(36).substring(2, 9);
    try {
      await addToUserHistory(code);
    } catch {
      // Navigate even if history logging fails
    }
    navigate(`/${code}`);
  };

  return (
    <div className="miloLanding">
      <header className="miloNav">
        <div className="navBrand" onClick={() => navigate("/")}>
          <img src="/milo-logo.svg" alt="milo." className="miloBrandLogoImg" />
        </div>

        <div className="navAuth">
          <button className="btnLogIn" onClick={() => navigate("/history")} style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
            <Clock size={15} strokeWidth={2} />
            <span>History</span>
          </button>
          <button
            className="btnLogIn"
            onClick={() => {
              localStorage.removeItem("token");
              navigate("/auth");
            }}
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <LogOut size={15} strokeWidth={2} />
            <span>Log out</span>
          </button>
        </div>
      </header>

      <main className="miloHero" style={{ justifyContent: "center" }}>
        <div className="homeDashboardCard">
          <h1 className="homeTitle">Instant, secure video meetings</h1>
          <p className="homeSubtitle">
            Start a new room immediately or enter an existing code to join a call.
          </p>

          <form onSubmit={handleJoinVideoCall} className="homeJoinForm">
            <input
              type="text"
              value={meetingCode}
              onChange={(e) => setMeetingCode(e.target.value)}
              placeholder="Enter room code (e.g. design-sync)"
              className="homeCodeInput"
            />
            <button type="submit" className="btnJoinCode">
              <span>Join</span>
              <ArrowRight size={15} strokeWidth={2} />
            </button>
          </form>

          <div className="homeDivider">
            <span>or</span>
          </div>

          <button type="button" className="btnStartMeeting homeStartBtn" onClick={handleNewMeeting}>
            <Video size={17} strokeWidth={2} />
            <span>Start a new meeting</span>
          </button>
        </div>
      </main>
    </div>
  );
}

export default withAuth(HomeComponent);
