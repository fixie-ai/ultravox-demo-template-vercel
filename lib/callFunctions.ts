'use client';
import { UltravoxSession, UltravoxSessionStatus, Transcript, UltravoxExperimentalMessageEvent, Role } from 'ultravox-client';
import { JoinUrlResponse } from '@/lib/types';
import { updateOrderTool } from './clientTools';

let uvSession: UltravoxSession | null = null;
const debugMessages: Set<string> = new Set(["debug"]);

interface CallCallbacks {
  onStatusChange: (status: UltravoxSessionStatus | string | undefined) => void;
  onTranscriptChange: (transcripts: Transcript[] | undefined) => void;
  onDebugMessage?: (message: UltravoxExperimentalMessageEvent ) => void;
  // The call ended without endCall(), for example at its maximum duration.
  onCallEnded: () => void;
}

export function toggleMute(role: Role): void {

  if (uvSession) {
    // Toggle (user) Mic
    if (role == Role.USER) {
      uvSession.isMicMuted ? uvSession.unmuteMic() : uvSession.muteMic();
    } 
    // Mute (agent) Speaker
    else {
      uvSession.isSpeakerMuted ? uvSession.unmuteSpeaker() : uvSession.muteSpeaker();
    }
  } else {
    console.error('uvSession is not initialized.');
  }
}

async function createCall(password: string, model: string | undefined, showDebugMessages?: boolean): Promise<JoinUrlResponse> {

  try {
    if(showDebugMessages) {
      console.log(`Using model ${model ?? 'from the call config'}`);
    }

    const response = await fetch(`/api/ultravox`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password, model }),
    });

    if (!response.ok) {
      const { error } = await response.json().catch(() => ({ error: undefined }));
      throw new Error(error ?? `HTTP status ${response.status}`);
    }
    const data: JoinUrlResponse = await response.json();

    if(showDebugMessages) {
      console.log(`Call created. Join URL: ${data.joinUrl}`);
    }
    
    return data;
  } catch (error) {
    console.error('Error creating call:', error);
    throw error;
  }
}

export async function startCall(callbacks: CallCallbacks, password: string, model?: string, showDebugMessages?: boolean): Promise<void> {
  const callData = await createCall(password, model, showDebugMessages);
  const joinUrl = callData.joinUrl;

  if (!joinUrl) {
    throw new Error('Join URL is required');
  }
  console.log('Joining call:', joinUrl);

  // Start up our Ultravox Session
  const session = new UltravoxSession({ experimentalMessages: debugMessages });
  uvSession = session;

  // A call that has ended can still send events. They must not change the next call.
  const isCurrent = () => session === uvSession;

  // Register our tool for order details
  session.registerToolImplementation(
    "updateOrder",
    (parameters) => isCurrent() ? updateOrderTool(parameters) : "The call has ended."
  );

  if(showDebugMessages) {
    console.log('uvSession created:', session);
    console.log('uvSession methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(session)));
  }

  session.addEventListener('status', () => {
    if (!isCurrent()) {
      return;
    }
    callbacks.onStatusChange(session.status);
    if (session.status === UltravoxSessionStatus.DISCONNECTED) {
      clearCall();
      callbacks.onCallEnded();
    }
  });

  session.addEventListener('transcripts', () => {
    if (isCurrent()) {
      callbacks.onTranscriptChange(session.transcripts);
    }
  });

  session.addEventListener('experimental_message', (msg) => {
    if (isCurrent()) {
      callbacks.onDebugMessage?.(msg as UltravoxExperimentalMessageEvent);
    }
  });

  session.joinCall(joinUrl);
  console.log('Session status:', session.status);

  console.log('Call started!'); 
}

export async function endCall(): Promise<void> {
  // The status listener in startCall() cleans up once the call is disconnected. If this fails,
  // the session stays, so that the user can try again.
  await uvSession?.leaveCall();
  console.log('Call ended.');
}

function clearCall(): void {
  uvSession = null;

  // Dispatch a custom event when the call ends so that we can clear the order details form
  if (typeof window !== 'undefined') {
    const event = new CustomEvent('callEnded');
    window.dispatchEvent(event);
  }
}
