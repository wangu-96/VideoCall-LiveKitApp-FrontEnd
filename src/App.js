import React, { useEffect, useState } from "react";
import {
  ControlBar,
  GridLayout,
  ParticipantTile,
  RoomAudioRenderer,
  useTracks,
  RoomContext,
} from "@livekit/components-react";
import { Room, Track,createLocalTracks } from "livekit-client";
import "@livekit/components-styles";
import "./App.css";

export default function App() {
  const [room] = useState(
    () =>
      new Room({
        adaptiveStream: true,
        dynacast: true,
      })
  );

  const [token, setToken] = useState(null);

  // 👇 Replace with your LiveKit Cloud or self-hosted URL
  const serverUrl = process.env.REACT_APP_LIVEKIT_URL;

  // 👇 Replace with your Go backend URL (your token endpoint)
  const fetchToken = async () => {
    const res = await fetch(
      "http://localhost:3000/livekit/token?room=test-room&identity=react-user"
    );
    const data = await res.json();
    setToken(data.token);
  };

  useEffect(() => {
    fetchToken();
  }, []);

  useEffect(() => {
    if (!token) return;

    const connect = async () => {
      try {
        await room.connect(serverUrl, token);
        console.log("✅ Connected to LiveKit room!");

        // Request camera + mic and publish
        const localTracks = await createLocalTracks({
          audio: true,
          video: true,
        });
        await room.localParticipant.publishTracks(localTracks);

        console.log("✅ Local tracks published!");
      } catch (err) {
        console.error("❌ Connection failed:", err);
      }
    };

    connect();

    return () => room.disconnect();
  }, [token, room]);

  return (
    <RoomContext.Provider value={room}>
      <div data-lk-theme="default" style={{ height: "100vh" }}>
        <MyVideoConference />
        <RoomAudioRenderer />
        <ControlBar />
      </div>
    </RoomContext.Provider>
  );
}

function MyVideoConference() {
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false }
  );

  return (
    <GridLayout
      tracks={tracks}
      style={{ height: "calc(100vh - var(--lk-control-bar-height))" }}
    >
      <ParticipantTile />
    </GridLayout>
  );
}
