import { MeetingProvider } from "@videosdk.live/react-sdk";
import { useEffect, useState } from "react";
import { MeetingAppProvider } from "./MeetingAppContextDef";
import { getToken, validateMeeting } from "./api";
import { toast } from "react-toastify";
import { MeetingContainer } from "./meeting/MeetingContainer";
import { LeaveScreen } from "./components/screens/LeaveScreen";
import { JoiningScreen } from "./components/screens/JoiningScreen";

function App() {
  const [token, setToken] = useState("");
  const [meetingId, setMeetingId] = useState("");
  const [participantName, setParticipantName] = useState("");
  const [micOn, setMicOn] = useState(false);
  const [webcamOn, setWebcamOn] = useState(false);
  const [customAudioStream, setCustomAudioStream] = useState(null);
  const [customVideoStream, setCustomVideoStream] = useState(null);
  const [isMeetingStarted, setMeetingStarted] = useState(false);
  const [isMeetingLeft, setIsMeetingLeft] = useState(false);

  const BACKEND_BASE = process.env.REACT_APP_AUTH_URL || "http://localhost:4000";
  const isMobile = window.matchMedia("only screen and (max-width: 768px)").matches;

  useEffect(() => {
    if (isMobile) {
      window.onbeforeunload = () => "¿Estás seguro de que deseas salir?";
    }

    return () => {
      window.onbeforeunload = null;
    };
  }, [isMobile]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const explicitMeetingId = params.get("meeting") || params.get("meetingId");
    const nameFromUrl = params.get("name");

    if (!explicitMeetingId) {
      return;
    }

    let cancelled = false;

    const getParticipantNameFromSession = async () => {
      if (nameFromUrl && nameFromUrl.trim() !== "") {
        return nameFromUrl.trim();
      }

      const sessionToken = sessionStorage.getItem("authToken");
      const headers = sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {};
      const options = {
        headers,
        credentials: "include",
      };

      const meEndpoints = [
        `${BACKEND_BASE}/api/v1/user/patient/me`,
        `${BACKEND_BASE}/api/v1/user/doctor/me`,
        `${BACKEND_BASE}/api/v1/user/admin/me`,
      ];

      for (const url of meEndpoints) {
        try {
          const res = await fetch(url, options);
          if (!res.ok) {
            continue;
          }

          const meJson = await res.json();
          const user = meJson?.user || meJson;
          const name = user?.firstName || user?.name || user?.username || "";
          if (name) {
            return name;
          }
        } catch (_e) {
          // Continue trying with the next endpoint.
        }
      }

      return "";
    };

    (async () => {
      try {
        const sdkToken = await getToken();
        if (!sdkToken) {
          toast.error("No se obtuvo token para VideoSDK.");
          return;
        }

        const meetingToJoin = explicitMeetingId.trim();

        if (!meetingToJoin) {
          toast.error("No se recibió meetingId en la URL.");
          return;
        }

        const { meetingId: validatedMeetingId, err } = await validateMeeting({
          roomId: meetingToJoin,
          token: sdkToken,
        });

        if (validatedMeetingId !== meetingToJoin) {
          toast.error(`No se encontró la reunión: ${err || "ID inválido"}`);
          return;
        }

        const resolvedName = await getParticipantNameFromSession();

        if (cancelled) {
          return;
        }

        if (resolvedName) {
          setParticipantName(resolvedName);
        }
        setToken(sdkToken);
        setMeetingId(meetingToJoin);
        setMeetingStarted(true);
      } catch (ex) {
        console.error("Auto-join error:", ex);
        toast.error("Error al intentar unirse automáticamente a la reunión.");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [BACKEND_BASE]);

  return (
    <>
      <MeetingAppProvider>
        {isMeetingStarted ? (
          <MeetingProvider
            config={{
              meetingId,
              micEnabled: micOn,
              webcamEnabled: webcamOn,
              name: participantName ? participantName : "UsuarioPrueba",
              multiStream: true,
              customCameraVideoTrack: customVideoStream,
              customMicrophoneAudioTrack: customAudioStream,
            }}
            token={token}
            reinitialiseMeetingOnConfigChange={true}
            joinWithoutUserInteraction={true}
          >
            <MeetingContainer
              onMeetingLeave={() => {
                setMeetingStarted(false);
              }}
              setIsMeetingLeft={setIsMeetingLeft}
            />
          </MeetingProvider>
        ) : isMeetingLeft ? (
          <LeaveScreen setIsMeetingLeft={setIsMeetingLeft} />
        ) : (
          <JoiningScreen
            participantName={participantName}
            setParticipantName={setParticipantName}
            setMeetingId={setMeetingId}
            setToken={setToken}
            micOn={micOn}
            setMicOn={setMicOn}
            webcamOn={webcamOn}
            setWebcamOn={setWebcamOn}
            customAudioStream={customAudioStream}
            setCustomAudioStream={setCustomAudioStream}
            customVideoStream={customVideoStream}
            setCustomVideoStream={setCustomVideoStream}
            onClickStartMeeting={() => {
              setMeetingStarted(true);
            }}
            startMeeting={isMeetingStarted}
            setIsMeetingLeft={setIsMeetingLeft}
          />
        )}
      </MeetingAppProvider>
    </>
  );
}

export default App;
