# ultravox-demo-template-vercel
Template for creating Ultravox demo that gets deployed to Vercel.

This was bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Set-up
1. Create a new file called `.env.local` and add your Ultravox API key and a password that visitors must enter to start a call:
```bash
ULTRAVOX_API_KEY=your_ultravox_api_key_here
DEMO_PASSWORD=
```
Fill in a password of at least 16 characters, for example from `openssl rand -hex 16`. The app refuses all calls until you do.

2. Set the page's title and overview in `app/demo-config.ts`, and the system prompt, voice, tools and other call settings in `app/api/ultravox/call-config.ts`
3. Install dependencies:
```bash
pnpm install
```
4. Run
```bash
pnpm dev
```
5. Navigate your browser to `http://localhost:3000` to use the application

## Deployment
To deploy to Vercel you will need to set env vars for `ULTRAVOX_API_KEY` and `DEMO_PASSWORD`. Use a new password for each deployment.

### Before you deploy
Your Ultravox account pays for the calls that visitors start. Only someone with `DEMO_PASSWORD` can start one, and they can't change the call settings or see your API key. Also:
- **Limit guesses and calls:** add a [rate limit](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) for `/api/ultravox`. For a demo only your team uses, you can turn on [Deployment Protection](https://vercel.com/docs/deployment-protection) too.
- **Call length:** calls end after 10 minutes. Change `maxDuration` in `app/api/ultravox/call-config.ts` to what your demo needs.
- **Public site:** replace the shared password with your own sign-in, per-user limits or a CAPTCHA. `app/api/ultravox/check-caller.ts` is the place for these checks and lists the options.
- **Your own changes:** don't pass the request's body on to the Ultravox API. Take only the values you need and check each one.

## Query Params
You can use some query parameters (e.g. `http://localhost:3000?showSpeakerMute=true` to enable different capabilities in the demo.

| What | Parameter | Notes |
|--------|--------|---------|
|**Debug Logging**|`showDebugMessages=true`| Turns on some additional console logging.|
|**Speaker Mute Toggle**|`showSpeakerMute=true`| Shows the speaker mute button.|
|**Change Model**|`model=ultravox-v0.6`|Changes the model. It must be one of `allowedModels` in `call-config.ts`.|
|**Enable User Transcripts**|`showUserTranscripts=true`|Displays user transcripts. Otherwise, only Ultravox/agent transcripts are shown.|
