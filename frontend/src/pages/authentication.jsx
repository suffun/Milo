import React, { useState, useContext } from "react";
import "../App.css";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import { toast } from "sonner";
import {
  ShieldCheck,
  User,
  Lock,
  BadgeCheck,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";

export default function Authentication() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // 0: Login, 1: Register
  const [formState, setFormState] = useState(0);

  const { handleRegister, handleLogin } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleAuth = async (e) => {
    if (e) e.preventDefault();
    setError("");

    if (!username.trim() || !password.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    if (formState === 1 && !name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    setLoading(true);

    try {
      if (formState === 0) {
        await handleLogin(username, password);
      } else if (formState === 1) {
        const result = await handleRegister(name, username, password);
        toast.success(result || "Registration successful! You can now log in.");
        setFormState(0);
        setPassword("");
        setError("");
      }
    } catch (err) {
      const errMsg =
        err?.response?.data?.message ||
        err?.message ||
        "Authentication failed. Please verify your connection or credentials.";
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="authPageContainer">
      {/* Left Feature Showcase Banner */}
      <div className="authShowcasePanel">
        <div className="showcaseBrandHeader" onClick={() => navigate("/")}>
          <img src="/milo-logo.svg" alt="milo." className="showcaseLogo" />
        </div>

        <div className="showcaseContent">
          <div className="showcaseTrustBadge">
            <span className="trustShieldIcon">
              <ShieldCheck size={14} strokeWidth={2.2} />
            </span>
            <span>Peer-to-Peer Encrypted</span>
          </div>

          <h2 className="showcaseHeadline">
            Video meetings built <br />
            for focused teams.
          </h2>

          <p className="showcaseDescription">
            Instant rooms, natural audio, and collaborative tools designed without friction or downloads.
          </p>

          {/* Mini Interactive Preview Card */}
          <div className="showcaseCardPreview">
            <div className="previewCardHeader">
              <div className="previewDots">
                <span className="pDot dotRed"></span>
                <span className="pDot dotYellow"></span>
                <span className="pDot dotGreen"></span>
              </div>
              <span className="previewRoomName">milo.live/design-sync</span>
            </div>

            <div className="previewAvatarsRow">
              <div className="previewUserTile tilePeach">
                <img src="/avatar.jpg" alt="Sarah" className="pUserImg" />
                <span className="pUserName">Sarah M.</span>
              </div>
              <div className="previewUserTile tileLilac">
                <img src="/avatar2.jpg" alt="Emma" className="pUserImg" />
                <span className="pUserName">Emma K.</span>
              </div>
            </div>

            <div className="previewCardFooter">
              <span className="livePill">
                <span className="statusDot" /> 2 participants active
              </span>
            </div>
          </div>
        </div>

        <div className="showcaseFooter">
          <p>© {new Date().getFullYear()} milo. All rights reserved.</p>
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="authFormPanel">
        <div className="authCard">
          {/* Header */}
          <div className="authHeader">
            <div className="mobileLogo" onClick={() => navigate("/")}>
              <img src="/milo-logo.svg" alt="milo." />
            </div>
            <h1 className="authTitle">
              {formState === 0 ? "Welcome back" : "Create an account"}
            </h1>
            <p className="authSubtitle">
              {formState === 0
                ? "Enter your credentials to access your meetings."
                : "Join milo to start hosting and joining meetings."}
            </p>
          </div>

          {/* Segmented Switcher Pill */}
          <div className="authSegmentedPill">
            <button
              type="button"
              className={`segmentTab ${formState === 0 ? "activeTab" : ""}`}
              onClick={() => {
                setFormState(0);
                setError("");
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`segmentTab ${formState === 1 ? "activeTab" : ""}`}
              onClick={() => {
                setFormState(1);
                setError("");
              }}
            >
              Sign Up
            </button>
          </div>

          {/* Error Alert Banner */}
          {error && (
            <div className="authErrorAlert">
              <AlertCircle size={16} strokeWidth={2} className="errorAlertIcon" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form className="authFormBody" onSubmit={handleAuth} noValidate>
            {/* Full Name field (Register only) */}
            {formState === 1 && (
              <div className="authInputGroup">
                <label htmlFor="authName">Full Name</label>
                <div className="authFieldContainer">
                  <BadgeCheck size={17} strokeWidth={1.8} className="authFieldIcon" />
                  <input
                    id="authName"
                    type="text"
                    required
                    placeholder="e.g. Alex Johnson"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="authTextInput"
                  />
                </div>
              </div>
            )}

            {/* Username field */}
            <div className="authInputGroup">
              <label htmlFor="authUsername">Username</label>
              <div className="authFieldContainer">
                <User size={17} strokeWidth={1.8} className="authFieldIcon" />
                <input
                  id="authUsername"
                  type="text"
                  required
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="authTextInput"
                  autoComplete="username"
                />
              </div>
            </div>

            {/* Password field */}
            <div className="authInputGroup">
              <label htmlFor="authPassword">Password</label>
              <div className="authFieldContainer">
                <Lock size={17} strokeWidth={1.8} className="authFieldIcon" />
                <input
                  id="authPassword"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="authTextInput"
                  autoComplete={formState === 0 ? "current-password" : "new-password"}
                />
                <button
                  type="button"
                  className="btnTogglePassword"
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="btnAuthSubmit"
              disabled={loading}
            >
              {loading ? (
                <span className="btnLoadingDots">Authenticating...</span>
              ) : (
                <>
                  <span>{formState === 0 ? "Sign In" : "Create Account"}</span>
                  <ArrowRight size={16} strokeWidth={2} />
                </>
              )}
            </button>
          </form>

          {/* Bottom Switch Link */}
          <div className="authFooterLinks">
            {formState === 0 ? (
              <p>
                Don't have an account?{" "}
                <button
                  type="button"
                  className="btnInlineSwitch"
                  onClick={() => {
                    setFormState(1);
                    setError("");
                  }}
                >
                  Sign Up
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{" "}
                <button
                  type="button"
                  className="btnInlineSwitch"
                  onClick={() => {
                    setFormState(0);
                    setError("");
                  }}
                >
                  Sign In
                </button>
              </p>
            )}

            <button
              type="button"
              className="btnBackHome"
              onClick={() => navigate("/")}
            >
              <ArrowLeft size={14} strokeWidth={2} />
              <span>Back to Home</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
