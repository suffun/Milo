import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, Video, Calendar, ArrowRight } from "lucide-react";
import "../App.css";

export default function History() {
  const { getHistoryOfUser } = useContext(AuthContext);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const routeTo = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const history = await getHistoryOfUser();
        setMeetings(Array.isArray(history) ? history : []);
      } catch {
        toast.error("Could not load meeting history.");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  return (
    <div className="miloLanding">
      <header className="miloNav">
        <div className="navBrand" onClick={() => routeTo("/")}>
          <img src="/milo-logo.svg" alt="milo." className="miloBrandLogoImg" />
        </div>

        <button
          className="btnLogIn"
          onClick={() => routeTo("/home")}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
        >
          <ArrowLeft size={15} strokeWidth={2} />
          <span>Back to Home</span>
        </button>
      </header>

      <main className="historyContainer">
        <div className="historyHeader">
          <h1>Meeting History</h1>
          <p>Rooms you have created or joined recently.</p>
        </div>

        {loading ? (
          <div className="historyEmptyState">Loading history...</div>
        ) : meetings.length > 0 ? (
          <div className="historyGrid">
            {meetings.map((e, i) => (
              <div key={i} className="historyCard">
                <div className="historyCardInfo">
                  <div className="historyCodeRow">
                    <Video size={15} strokeWidth={2} className="historyIcon" />
                    <span className="historyCode">{e.meetingCode}</span>
                  </div>
                  <div className="historyDateRow">
                    <Calendar size={13} strokeWidth={2} />
                    <span>{formatDate(e.date)}</span>
                  </div>
                </div>
                <button
                  className="btnRejoinRoom"
                  onClick={() => routeTo(`/${e.meetingCode}`)}
                >
                  <span>Rejoin</span>
                  <ArrowRight size={13} strokeWidth={2} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="historyEmptyState">
            No past meetings yet. Start a meeting from the home page to see it here.
          </div>
        )}
      </main>
    </div>
  );
}
