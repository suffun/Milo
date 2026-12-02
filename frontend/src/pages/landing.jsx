import React, { useState } from "react";
import "../App.css";
import { useNavigate } from "react-router-dom";
import {
  Video,
  VideoOff,
  PlayCircle,
  Mic,
  MicOff,
  MonitorUp,
  MessageSquare,
  ArrowRight,
  X,
} from "lucide-react";

export default function LandingPage() {
  const router = useNavigate();
  const [videoModal, setVideoModal] = useState(false);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCamOn, setIsCamOn] = useState(true);

  const handleCreateMeeting = () => {
    const code = Math.random().toString(36).substring(2, 9);
    router(`/${code}`);
  };

  return (
    <div className="miloLanding">
      {/* Top Navigation */}
      <header className="miloNav">
        <div className="navBrand" onClick={() => router("/")}>
          <img src="/milo-logo.svg" alt="milo." className="miloBrandLogoImg" />
        </div>

        <div className="navAuth">
          <button className="btnLogIn" onClick={() => router("/auth")}>
            Log in
          </button>
          <button className="btnSignUp" onClick={() => router("/auth")}>
            Sign up
          </button>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="miloHero">
        {/* Left Column: Headline & Action Buttons */}
        <div className="heroTextContent">
          <h1 className="heroMainTitle">
            Meet naturally,<br />
            chat effortlessly.
          </h1>

          <p className="heroSubText">
            Fast, encrypted video meetings right in your browser. No downloads,
            no calendar friction — just share a link and talk.
          </p>

          <div className="heroActionButtons">
            <button className="btnStartMeeting" onClick={handleCreateMeeting}>
              <Video size={17} strokeWidth={2} />
              <span>Start meeting</span>
            </button>

            <button className="btnWatchDemo" onClick={() => setVideoModal(true)}>
              <PlayCircle size={17} strokeWidth={1.9} />
              <span className="watchDemoLabel">Watch demo</span>
            </button>
          </div>
        </div>

        {/* Right Column: Minimal Product Card */}
        <div className="heroCardWrapper">
          <div className="videoWindowCard">
            {/* Window Header: Traffic Lights, URL Pill, Single Status Line */}
            <div className="windowHeader">
              <div className="windowHeaderLeft">
                <div className="windowDots">
                  <span className="dot dotRed"></span>
                  <span className="dot dotYellow"></span>
                  <span className="dot dotGreen"></span>
                </div>
                <div className="windowUrlPill">
                  <span>milo.live/design-sync</span>
                </div>
              </div>

              <div className="windowStatusLine">
                <span className="statusItem statusLive">
                  <span className="statusDot"></span>
                  <span>Live (3)</span>
                </span>
                <span className="statusRule" aria-hidden="true"></span>
                <span className="statusItem">24ms</span>
                <span className="statusRule" aria-hidden="true"></span>
                <span className="statusItem">Encrypted</span>
              </div>
            </div>

            {/* Main Video Meeting Stage */}
            <div className="windowBody">
              {/* Primary Presenter Stage (Maya Lin) */}
              <div className="mainParticipantStage">
                {isCamOn ? (
                  <img
                    src="/presenter.jpg"
                    alt="Maya Lin"
                    className="stagePresenterImg"
                  />
                ) : (
                  <div className="stageCamOff">
                    <div className="stageAvatarCircle">ML</div>
                    <span>Camera paused</span>
                  </div>
                )}

                <div className="feedTopOverlay">
                  <span className="hdQualityPill">1080p</span>
                </div>

                <div className="feedBottomOverlay">
                  <div className="presenterTag">
                    <span className="presenterName">Maya Lin (Host)</span>
                    {isMicOn && (
                      <div className="audioEqualizerBars" title="Speaking">
                        <span className="eqBar eqBar1"></span>
                        <span className="eqBar eqBar2"></span>
                        <span className="eqBar eqBar3"></span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Stack: 2 Participants */}
              <div className="rightParticipantsStack">
                <div className="participantCard cardPeach">
                  <img src="/avatar.jpg" alt="Sarah" className="cardUserImg" />
                  <div className="participantOverlay">
                    <span className="userBadge">Sarah M.</span>
                    <span className="userMuteChip" title="Muted">
                      <MicOff size={10} strokeWidth={2.5} />
                    </span>
                  </div>
                </div>

                <div className="participantCard cardLilac">
                  <img src="/avatar2.jpg" alt="Emma" className="cardUserImg" />
                  <div className="participantOverlay">
                    <span className="userBadge">Emma K.</span>
                    <div className="miniEq">
                      <span></span><span></span><span></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Flush Bottom Control Bar */}
            <div className="bottomControlDock">
              <div className="dockControlsGroup">
                <button
                  className={`dockBtn ${isCamOn ? "" : "dockBtnMuted"}`}
                  onClick={() => setIsCamOn(!isCamOn)}
                  title={isCamOn ? "Turn camera off" : "Turn camera on"}
                >
                  {isCamOn ? (
                    <Video size={15} strokeWidth={2} />
                  ) : (
                    <VideoOff size={15} strokeWidth={2} />
                  )}
                </button>

                <button
                  className={`dockBtn ${isMicOn ? "" : "dockBtnMuted"}`}
                  onClick={() => setIsMicOn(!isMicOn)}
                  title={isMicOn ? "Mute microphone" : "Unmute microphone"}
                >
                  {isMicOn ? (
                    <Mic size={15} strokeWidth={2} />
                  ) : (
                    <MicOff size={15} strokeWidth={2} />
                  )}
                </button>

                <button className="dockBtn" title="Share your screen">
                  <MonitorUp size={15} strokeWidth={2} />
                </button>

                <button className="dockBtn dockBtnChat" title="Chat (3 unread)">
                  <MessageSquare size={15} strokeWidth={2} />
                  <span className="dockBadge">3</span>
                </button>
              </div>

              <button
                className="dockBtnLeave"
                onClick={handleCreateMeeting}
                title="Enter this room"
              >
                <span>Join room</span>
                <ArrowRight size={14} strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Video Modal if "Watch demo" is clicked */}
      {videoModal && (
        <div className="videoModalBackdrop" onClick={() => setVideoModal(false)}>
          <div className="videoModalCard" onClick={(e) => e.stopPropagation()}>
            <div className="modalHeader">
              <h3>See milo. in action</h3>
              <button className="btnCloseModal" onClick={() => setVideoModal(false)} aria-label="Close modal">
                <X size={18} strokeWidth={2} />
              </button>
            </div>
            <div className="videoModalContent">
              <p>Experience low-latency, peer-to-peer encrypted video conferencing with natural audio right in your browser.</p>
              <div className="modalActions">
                <button className="btnStartMeeting" onClick={() => { setVideoModal(false); handleCreateMeeting(); }}>
                  Start a Meeting
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
