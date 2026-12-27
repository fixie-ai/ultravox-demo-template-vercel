import { DemoConfig } from "@/lib/types";

// Everything here is sent to the browser. The system prompt, tools and other call settings
// are in app/api/ultravox/call-config.ts, which stays on the server.
export const demoConfig: DemoConfig = {
  title: "Dr. Donut",
  overview: "This agent has been prompted to facilitate orders at a fictional drive-thru called Dr. Donut."
};

export default demoConfig;
