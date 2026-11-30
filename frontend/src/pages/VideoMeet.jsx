import React, { useEffect, useRef, useState } from 'react'
import io from "socket.io-client";
import { toast } from "sonner";
import {
    Video,
    VideoOff,
    Mic,
    MicOff,
    MonitorUp,
    MonitorOff,
    MessageSquare,
    PhoneOff,
    Copy,
    Check,
    Users,
    User,
    ArrowRight,
    ArrowLeft,
    Radio,
    Send,
    X
} from "lucide-react";
import styles from "../styles/videoComponent.module.css";
import "../App.css";

const server_url = import.meta.env.VITE_SERVER_URL || "http://localhost:8080";

var connections = {};

const peerConfigConnections = {
    "iceServers": [
        { "urls": "stun:stun.l.google.com:19302" }
    ]
}

export default function VideoMeetComponent() {

    var socketRef = useRef();
    let socketIdRef = useRef();

    let localVideoref = useRef();

    let [videoAvailable, setVideoAvailable] = useState(true);

    let [audioAvailable, setAudioAvailable] = useState(true);

    let [video, setVideo] = useState([]);

    let [audio, setAudio] = useState();

    let [screen, setScreen] = useState();

    let [showModal, setModal] = useState(true);

    let [screenAvailable, setScreenAvailable] = useState();

    let [messages, setMessages] = useState([])

    let [message, setMessage] = useState("");

    let [newMessages, setNewMessages] = useState(0);

    let [askForUsername, setAskForUsername] = useState(true);

    let [username, setUsername] = useState("");

    const videoRef = useRef([])

    let [videos, setVideos] = useState([])

    const [callDuration, setCallDuration] = useState(0);
    const [linkCopied, setLinkCopied] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (!askForUsername) {
            const timer = setInterval(() => {
                setCallDuration(prev => prev + 1);
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [askForUsername]);

    useEffect(() => {
        if (showModal && messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, showModal]);

    const formatCallTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleCopyLink = () => {
        navigator.clipboard.writeText(window.location.href);
        setLinkCopied(true);
        toast.success("Invite link copied to clipboard");
        setTimeout(() => setLinkCopied(false), 2000);
    };

    const toggleChat = () => {
        setModal(!showModal);
        if (!showModal) {
            setNewMessages(0);
        }
    };

    // TODO
    // if(isChrome() === false) {


    // }

    useEffect(() => {
        getPermissions();
    }, [])

    let getDislayMedia = () => {
        if (screen) {
            if (navigator.mediaDevices.getDisplayMedia) {
                navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
                    .then(getDislayMediaSuccess)
                    .then((stream) => { })
                    .catch((e) => console.log(e))
            }
        }
    }

    const getPermissions = async () => {
        try {
            const videoPermission = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoPermission) {
                setVideoAvailable(true);
                console.log('Video permission granted');
            } else {
                setVideoAvailable(false);
                console.log('Video permission denied');
            }

            const audioPermission = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (audioPermission) {
                setAudioAvailable(true);
                console.log('Audio permission granted');
            } else {
                setAudioAvailable(false);
                console.log('Audio permission denied');
            }

            if (navigator.mediaDevices.getDisplayMedia) {
                setScreenAvailable(true);
            } else {
                setScreenAvailable(false);
            }

            if (videoAvailable || audioAvailable) {
                const userMediaStream = await navigator.mediaDevices.getUserMedia({ video: videoAvailable, audio: audioAvailable });
                if (userMediaStream) {
                    window.localStream = userMediaStream;
                    if (localVideoref.current) {
                        localVideoref.current.srcObject = userMediaStream;
                    }
                }
            }
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        if (video !== undefined && audio !== undefined) {
            getUserMedia();
            console.log("SET STATE HAS ", video, audio);

        }


    }, [video, audio])
    let getMedia = () => {
        setVideo(videoAvailable);
        setAudio(audioAvailable);
        connectToSocketServer();

    }




    let getUserMediaSuccess = (stream) => {
        try {
            window.localStream.getTracks().forEach(track => track.stop())
        } catch (e) { console.log(e) }

        window.localStream = stream
        localVideoref.current.srcObject = stream

        for (let id in connections) {
            if (id === socketIdRef.current) continue

            connections[id].addStream(window.localStream)

            connections[id].createOffer().then((description) => {
                console.log(description)
                connections[id].setLocalDescription(description)
                    .then(() => {
                        socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
                    })
                    .catch(e => console.log(e))
            })
        }

        stream.getTracks().forEach(track => track.onended = () => {
            setVideo(false);
            setAudio(false);

            try {
                let tracks = localVideoref.current.srcObject.getTracks()
                tracks.forEach(track => track.stop())
            } catch (e) { console.log(e) }

            let blackSilence = (...args) => new MediaStream([black(...args), silence()])
            window.localStream = blackSilence()
            localVideoref.current.srcObject = window.localStream

            for (let id in connections) {
                connections[id].addStream(window.localStream)

                connections[id].createOffer().then((description) => {
                    connections[id].setLocalDescription(description)
                        .then(() => {
                            socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
                        })
                        .catch(e => console.log(e))
                })
            }
        })
    }

    let getUserMedia = () => {
        if ((video && videoAvailable) || (audio && audioAvailable)) {
            navigator.mediaDevices.getUserMedia({ video: video, audio: audio })
                .then(getUserMediaSuccess)
                .then((stream) => { })
                .catch((e) => console.log(e))
        } else {
            try {
                let tracks = localVideoref.current.srcObject.getTracks()
                tracks.forEach(track => track.stop())
            } catch (e) { }
        }
    }





    let getDislayMediaSuccess = (stream) => {
        console.log("HERE")
        try {
            window.localStream.getTracks().forEach(track => track.stop())
        } catch (e) { console.log(e) }

        window.localStream = stream
        localVideoref.current.srcObject = stream

        for (let id in connections) {
            if (id === socketIdRef.current) continue

            connections[id].addStream(window.localStream)

            connections[id].createOffer().then((description) => {
                connections[id].setLocalDescription(description)
                    .then(() => {
                        socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
                    })
                    .catch(e => console.log(e))
            })
        }

        stream.getTracks().forEach(track => track.onended = () => {
            setScreen(false)

            try {
                let tracks = localVideoref.current.srcObject.getTracks()
                tracks.forEach(track => track.stop())
            } catch (e) { console.log(e) }

            let blackSilence = (...args) => new MediaStream([black(...args), silence()])
            window.localStream = blackSilence()
            localVideoref.current.srcObject = window.localStream

            getUserMedia()

        })
    }

    let gotMessageFromServer = (fromId, message) => {
        var signal = JSON.parse(message)

        if (fromId !== socketIdRef.current) {
            if (signal.sdp) {
                connections[fromId].setRemoteDescription(new RTCSessionDescription(signal.sdp)).then(() => {
                    if (signal.sdp.type === 'offer') {
                        connections[fromId].createAnswer().then((description) => {
                            connections[fromId].setLocalDescription(description).then(() => {
                                socketRef.current.emit('signal', fromId, JSON.stringify({ 'sdp': connections[fromId].localDescription }))
                            }).catch(e => console.log(e))
                        }).catch(e => console.log(e))
                    }
                }).catch(e => console.log(e))
            }

            if (signal.ice) {
                connections[fromId].addIceCandidate(new RTCIceCandidate(signal.ice)).catch(e => console.log(e))
            }
        }
    }




    let connectToSocketServer = () => {
        socketRef.current = io.connect(server_url, { secure: false })

        socketRef.current.on('signal', gotMessageFromServer)

        socketRef.current.on('connect', () => {
            socketRef.current.emit('join-call', window.location.pathname)
            socketIdRef.current = socketRef.current.id

            socketRef.current.on('chat-message', addMessage)

            socketRef.current.on('user-left', (id) => {
                if (connections[id]) {
                    connections[id].close()
                    delete connections[id]
                }
                setVideos((videos) => {
                    const updatedVideos = videos.filter((video) => video.socketId !== id)
                    videoRef.current = updatedVideos
                    return updatedVideos
                })
            })

            socketRef.current.on('user-joined', (id, clients) => {
                clients.forEach((socketListId) => {
                    if (socketListId === socketIdRef.current) return

                    if (connections[socketListId]) return

                    connections[socketListId] = new RTCPeerConnection(peerConfigConnections)

                    // Wait for their ice candidate       
                    connections[socketListId].onicecandidate = function (event) {
                        if (event.candidate != null) {
                            socketRef.current.emit('signal', socketListId, JSON.stringify({ 'ice': event.candidate }))
                        }
                    }

                    const handleStream = (stream) => {
                        setVideos((prevVideos) => {
                            let videoExists = prevVideos.find(video => video.socketId === socketListId)
                            if (videoExists) {
                                const updatedVideos = prevVideos.map(video =>
                                    video.socketId === socketListId ? { ...video, stream: stream } : video
                                )
                                videoRef.current = updatedVideos
                                return updatedVideos
                            } else {
                                let newVideo = {
                                    socketId: socketListId,
                                    stream: stream,
                                    autoplay: true,
                                    playsinline: true
                                }
                                const updatedVideos = [...prevVideos, newVideo]
                                videoRef.current = updatedVideos
                                return updatedVideos
                            }
                        })
                    }

                    // Handle both modern ontrack and legacy onaddstream
                    connections[socketListId].ontrack = (event) => {
                        let stream = (event.streams && event.streams[0]) ? event.streams[0] : new MediaStream([event.track])
                        handleStream(stream)
                    }

                    connections[socketListId].onaddstream = (event) => {
                        handleStream(event.stream)
                    }

                    // Add the local video stream
                    if (window.localStream !== undefined && window.localStream !== null) {
                        try {
                            window.localStream.getTracks().forEach(track => {
                                connections[socketListId].addTrack(track, window.localStream)
                            })
                        } catch (e) {
                            try { connections[socketListId].addStream(window.localStream) } catch (err) {}
                        }
                    } else {
                        let blackSilence = (...args) => new MediaStream([black(...args), silence()])
                        window.localStream = blackSilence()
                        try {
                            window.localStream.getTracks().forEach(track => {
                                connections[socketListId].addTrack(track, window.localStream)
                            })
                        } catch (e) {
                            try { connections[socketListId].addStream(window.localStream) } catch (err) {}
                        }
                    }
                })

                if (id === socketIdRef.current) {
                    for (let id2 in connections) {
                        if (id2 === socketIdRef.current) continue

                        connections[id2].createOffer().then((description) => {
                            connections[id2].setLocalDescription(description)
                                .then(() => {
                                    socketRef.current.emit('signal', id2, JSON.stringify({ 'sdp': connections[id2].localDescription }))
                                })
                                .catch(e => console.log(e))
                        }).catch(e => console.log(e))
                    }
                }
            })
        })
    }

    let silence = () => {
        let ctx = new AudioContext()
        let oscillator = ctx.createOscillator()
        let dst = oscillator.connect(ctx.createMediaStreamDestination())
        oscillator.start()
        ctx.resume()
        return Object.assign(dst.stream.getAudioTracks()[0], { enabled: false })
    }
    let black = ({ width = 640, height = 480 } = {}) => {
        let canvas = Object.assign(document.createElement("canvas"), { width, height })
        canvas.getContext('2d').fillRect(0, 0, width, height)
        let stream = canvas.captureStream()
        return Object.assign(stream.getVideoTracks()[0], { enabled: false })
    }

    let handleVideo = () => {
        setVideo(!video);
        // getUserMedia();
    }
    let handleAudio = () => {
        setAudio(!audio)
        // getUserMedia();
    }

    useEffect(() => {
        if (screen !== undefined) {
            getDislayMedia();
        }
    }, [screen])
    let handleScreen = () => {
        setScreen(!screen);
    }

    let handleEndCall = () => {
        try {
            let tracks = localVideoref.current.srcObject.getTracks()
            tracks.forEach(track => track.stop())
        } catch (e) { }
        window.location.href = "/"
    }

    let openChat = () => {
        setModal(true);
        setNewMessages(0);
    }
    let closeChat = () => {
        setModal(false);
    }
    let handleMessage = (e) => {
        setMessage(e.target.value);
    }

    const addMessage = (data, sender, socketIdSender) => {
        setMessages((prevMessages) => [
            ...prevMessages,
            { sender: sender, data: data }
        ]);
        if (socketIdSender !== socketIdRef.current) {
            setNewMessages((prevNewMessages) => prevNewMessages + 1);
        }
    };



    let sendMessage = () => {
        console.log(socketRef.current);
        socketRef.current.emit('chat-message', message, username)
        setMessage("");

        // this.setState({ message: "", sender: username })
    }


    const toggleLobbyVideo = () => {
        if (localVideoref.current && localVideoref.current.srcObject) {
            const videoTracks = localVideoref.current.srcObject.getVideoTracks();
            if (videoTracks.length > 0) {
                videoTracks[0].enabled = !videoAvailable;
            }
        }
        setVideoAvailable(!videoAvailable);
    };

    const toggleLobbyAudio = () => {
        if (localVideoref.current && localVideoref.current.srcObject) {
            const audioTracks = localVideoref.current.srcObject.getAudioTracks();
            if (audioTracks.length > 0) {
                audioTracks[0].enabled = !audioAvailable;
            }
        }
        setAudioAvailable(!audioAvailable);
    };

    let connect = () => {
        if (!username.trim()) {
            setUsername("Guest");
        }
        setAskForUsername(false);
        getMedia();
    }


    return (
        <div>

            {askForUsername === true ?

                <div className="lobbyScreen">
                    {/* Top Lobby Header */}
                    <header className="lobbyHeader">
                        <div className="lobbyBrand" onClick={() => window.location.href = "/"}>
                            <img src="/milo-logo.svg" alt="milo." className="lobbyLogoImg" />
                        </div>
                        <div className="lobbyRoomTag">
                            <span className="liveIndicatorDot"></span>
                            <span>Room: {window.location.pathname.replace("/", "") || "live-meet"}</span>
                        </div>
                    </header>

                    {/* Main Stage: Camera Preview + Join Card */}
                    <main className="lobbyMain">
                        <div className="lobbyContainer">
                            {/* Left Side: Video Preview Card */}
                            <div className="lobbyPreviewWrapper">
                                <div className="lobbyVideoCard">
                                    <video
                                        ref={localVideoref}
                                        autoPlay
                                        muted
                                        playsInline
                                        className="lobbyVideoPlayer"
                                        style={{ display: videoAvailable ? "block" : "none" }}
                                    ></video>

                                    {!videoAvailable && (
                                        <div className="lobbyCameraOffPlaceholder">
                                            <div className="avatarPlaceholderCircle">
                                                {username.trim() ? username.trim().charAt(0).toUpperCase() : <VideoOff size={26} color="#94a3b8" />}
                                            </div>
                                            <p>Camera is off</p>
                                        </div>
                                    )}

                                    {/* Quick Media Toggles Floating Over Preview */}
                                    <div className="lobbyMediaControls">
                                        <button
                                            type="button"
                                            className={`lobbyControlBtn ${videoAvailable ? "btnActive" : "btnDisabled"}`}
                                            onClick={toggleLobbyVideo}
                                            title={videoAvailable ? "Turn camera off" : "Turn camera on"}
                                        >
                                            {videoAvailable ? <Video size={18} /> : <VideoOff size={18} />}
                                        </button>
                                        <button
                                            type="button"
                                            className={`lobbyControlBtn ${audioAvailable ? "btnActive" : "btnDisabled"}`}
                                            onClick={toggleLobbyAudio}
                                            title={audioAvailable ? "Mute mic" : "Unmute mic"}
                                        >
                                            {audioAvailable ? <Mic size={18} /> : <MicOff size={18} />}
                                        </button>
                                    </div>
                                </div>
                                <p className="lobbyPreviewHint">
                                    {videoAvailable ? "Camera & mic preview active" : "Camera turned off"}
                                </p>
                            </div>

                            {/* Right Side: Join Meeting Card */}
                            <div className="lobbyJoinCard">
                                <h1 className="lobbyTitle">Ready to join?</h1>
                                <p className="lobbySubtitle">
                                    Set your display name and check your audio/video before entering the room.
                                </p>

                                <div className="lobbyForm">
                                    <div className="lobbyInputGroup">
                                        <label htmlFor="lobbyUsername">Your Name</label>
                                        <div className="inputWithIcon">
                                            <User size={17} className="inputUserIcon" />
                                            <input
                                                id="lobbyUsername"
                                                type="text"
                                                autoFocus
                                                placeholder="Enter your name..."
                                                value={username}
                                                onChange={e => setUsername(e.target.value)}
                                                onKeyDown={e => {
                                                    if (e.key === "Enter") connect();
                                                }}
                                                className="lobbyInput"
                                            />
                                        </div>
                                    </div>

                                    <button className="btnJoinCall" onClick={connect}>
                                        <span>Join Meeting</span>
                                        <ArrowRight size={17} strokeWidth={2.2} />
                                    </button>

                                    <button className="btnCancel" onClick={() => window.location.href = "/"} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                                        <ArrowLeft size={14} />
                                        <span>Back to Home</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </main>
                </div> :


                <div className="activeCallRoom">
                    {/* Top Aesthetic Call Header */}
                    <header className="callHeader">
                        <div className="callHeaderLeft">
                            <img src="/milo-logo-dark.svg" alt="milo." className="callLogoImg" onClick={() => window.location.href = "/"} />
                            <div className="callRoomCodeBadge" onClick={handleCopyLink} title="Click to copy invite link">
                                <span className="liveCallDot"></span>
                                <span>{window.location.pathname.replace("/", "") || "live-meet"}</span>
                                <span className="btnCopyLinkText">
                                    {linkCopied ? (
                                        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                            <Check size={12} /> Copied
                                        </span>
                                    ) : (
                                        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                            <Copy size={12} /> Copy
                                        </span>
                                    )}
                                </span>
                            </div>
                        </div>

                        <div className="callHeaderCenter">
                            <div className="callTimerPill">
                                <span className="timerDot"></span>
                                <span>{formatCallTime(callDuration)}</span>
                            </div>
                        </div>

                        <div className="callHeaderRight">
                            <div className="participantCountBadge" title="People in call">
                                <span className="pCountIcon">
                                    <Users size={13} />
                                </span>
                                <span>{videos.length + 1}</span>
                            </div>
                            <button
                                className={`headerChatBtn ${showModal ? "activeHeaderChat" : ""}`}
                                onClick={toggleChat}
                            >
                                <MessageSquare size={15} />
                                <span>Chat</span>
                                {newMessages > 0 && <span className="headerChatBadge">{newMessages}</span>}
                            </button>
                        </div>
                    </header>

                    {/* Main Video & Stage Area */}
                    <div className="callMainStage">
                        <div className={`callVideoGridArea ${showModal ? "gridWithChat" : ""}`}>
                            {videos.length === 0 ? (
                                /* Solo Stage: User Waiting for Others */
                                <div className="soloStageContainer">
                                    <div className="soloVideoCard">
                                        <video
                                            ref={localVideoref}
                                            autoPlay
                                            muted
                                            playsInline
                                            className="soloVideoPlayer"
                                            style={{ display: video ? "block" : "none" }}
                                        />
                                        {!video && (
                                            <div className="callAvatarOffPlaceholder">
                                                <div className="callAvatarCircle">
                                                    {username.trim() ? username.trim().charAt(0).toUpperCase() : "M"}
                                                </div>
                                                <p>Your camera is off</p>
                                            </div>
                                        )}
                                        <div className="participantNameTag">
                                            <span>You ({username || "Host"})</span>
                                            {!audio && (
                                                <span className="mutedIconTag" title="Microphone muted">
                                                    <MicOff size={12} />
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="waitingInviteCard">
                                        <div className="waitingWaveIcon">
                                            <Radio size={28} strokeWidth={1.8} />
                                        </div>
                                        <h3>Waiting for others to join</h3>
                                        <p>Share this room link to invite participants into the call</p>
                                        <div className="shareLinkRow">
                                            <input type="text" readOnly value={window.location.href} className="shareLinkInput" />
                                            <button className="btnShareCopy" onClick={handleCopyLink}>
                                                {linkCopied ? "Copied!" : "Copy Link"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                /* Multi-User Dynamic Responsive Grid */
                                <div className="multiVideoGrid">
                                    {/* Local User Card */}
                                    <div className="videoGridCard localUserCard">
                                        <video
                                            ref={localVideoref}
                                            autoPlay
                                            muted
                                            playsInline
                                            className="gridVideoPlayer"
                                            style={{ display: video ? "block" : "none" }}
                                        />
                                        {!video && (
                                            <div className="callAvatarOffPlaceholder">
                                                <div className="callAvatarCircle">
                                                    {username.trim() ? username.trim().charAt(0).toUpperCase() : "M"}
                                                </div>
                                                <p>Camera off</p>
                                            </div>
                                        )}
                                        <div className="participantNameTag">
                                            <span>You ({username || "Host"})</span>
                                            {!audio && (
                                                <span className="mutedIconTag" title="Microphone muted">
                                                    <MicOff size={12} />
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Remote Participants */}
                                    {videos.map((v) => (
                                        <div key={v.socketId} className="videoGridCard remoteUserCard">
                                            <video
                                                data-socket={v.socketId}
                                                ref={(ref) => {
                                                    if (ref && v.stream && ref.srcObject !== v.stream) {
                                                        ref.srcObject = v.stream;
                                                    }
                                                }}
                                                autoPlay
                                                playsInline
                                                className="gridVideoPlayer"
                                            />
                                            <div className="participantNameTag">
                                                <span>Participant ({v.socketId.substring(0, 5)})</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Slide-In Glassmorphic Chat Drawer */}
                        {showModal && (
                            <aside className="callChatDrawer">
                                <div className="chatDrawerHeader">
                                    <h3>In-call Messages</h3>
                                    <button className="btnCloseChat" onClick={() => setModal(false)} aria-label="Close chat">
                                        <X size={16} />
                                    </button>
                                </div>
                                <div className="chatNotice">
                                    Messages are visible only during this call.
                                </div>

                                <div className="chatMessagesList">
                                    {messages.length === 0 ? (
                                        <div className="noMessagesPlaceholder">
                                            <MessageSquare size={28} strokeWidth={1.5} className="noMsgIcon" />
                                            <p>No messages yet</p>
                                            <span>Send a message to say hello!</span>
                                        </div>
                                    ) : (
                                        messages.map((item, index) => {
                                            const isMe = item.sender === username;
                                            return (
                                                <div key={index} className={`chatBubbleRow ${isMe ? "msgFromMe" : "msgFromOther"}`}>
                                                    <span className="msgSender">{isMe ? "You" : item.sender || "Participant"}</span>
                                                    <div className="msgBubble">
                                                        <p>{item.data}</p>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                    <div ref={messagesEndRef} />
                                </div>

                                <div className="chatInputArea">
                                    <input
                                        type="text"
                                        placeholder="Send a message to everyone..."
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") sendMessage();
                                        }}
                                        className="chatInputField"
                                    />
                                    <button className="btnSendChat" onClick={sendMessage} disabled={!message.trim()}>
                                        <Send size={15} />
                                    </button>
                                </div>
                            </aside>
                        )}
                    </div>

                    {/* Floating Apple/Whereby-Style Bottom Control Dock */}
                    <div className="callDockContainer">
                        <div className="callControlDock">
                            <button
                                type="button"
                                className={`callDockBtn ${video ? "dockBtnActive" : "dockBtnOff"}`}
                                onClick={handleVideo}
                                title={video ? "Turn camera off" : "Turn camera on"}
                            >
                                {video ? <Video size={19} /> : <VideoOff size={19} />}
                            </button>

                            <button
                                type="button"
                                className={`callDockBtn ${audio ? "dockBtnActive" : "dockBtnOff"}`}
                                onClick={handleAudio}
                                title={audio ? "Mute microphone" : "Unmute microphone"}
                            >
                                {audio ? <Mic size={19} /> : <MicOff size={19} />}
                            </button>

                            {screenAvailable && (
                                <button
                                    type="button"
                                    className={`callDockBtn ${screen ? "dockBtnTeal" : "dockBtnActive"}`}
                                    onClick={handleScreen}
                                    title={screen ? "Stop sharing screen" : "Share screen"}
                                >
                                    {screen ? <MonitorOff size={19} /> : <MonitorUp size={19} />}
                                </button>
                            )}

                            <button
                                type="button"
                                className={`callDockBtn ${showModal ? "dockBtnHighlight" : "dockBtnActive"}`}
                                onClick={toggleChat}
                                title="Toggle chat"
                            >
                                <MessageSquare size={19} />
                                {newMessages > 0 && <span className="dockUnreadDot">{newMessages}</span>}
                            </button>

                            <button
                                type="button"
                                className="callDockBtn dockBtnLeave"
                                onClick={handleEndCall}
                                title="Leave call"
                            >
                                <PhoneOff size={18} />
                                <span className="leaveBtnLabel">Leave</span>
                            </button>
                        </div>
                    </div>
                </div>

            }

        </div>
    )
}