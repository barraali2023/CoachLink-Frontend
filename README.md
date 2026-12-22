# CoachLink · Frontend

CoachLink is a graduation project that connects athletes with coaches. A coach can design a weekly program, an athlete can record individual exercises, and the coach can review progress and adjust the next session.

**React 19 · JavaScript · Material UI 9 · React Router · Axios · Recharts · i18next**

## My contribution

I discussed requirements with the client, wrote the software requirements specification (SRS), modeled use cases in UML, and designed interactive Figma prototypes. I reviewed screens with the client as the flows evolved. I connected the React screens to the backend API, used Postman to check requests and responses, and worked with Claude during implementation.

## Three workflows to explore

| Workflow | Design decision | Code |
| --- | --- | --- |
| Coach verification | A rejected application gives the coach a path to resubmit credentials. An administrator reviews the new submission. | [Verification](src/Pages/admin/adminVerification) |
| Training plans | Coaches can repeat exercises across days and weeks. An athlete who completes four of five exercises can leave the fifth unfinished. | [Plan builder](src/Pages/coach/coachlayout/createProgram) · [Workout log](src/Pages/player/playerlayout/workout) |
| Nutrition and progress | Coaches can review a player's weekly meal history and open the plan editor from the player profile. | [Shared profile](src/Pages/profilePlayerShared) · [Nutrition editor](src/Pages/coach/coachlayout/nutiritionProgramCoach) |

## Run locally

Use Node.js 24 and npm. Keep the included `.npmrc` in the project root. It enables legacy peer dependency resolution for the Create React App toolchain. From the directory containing this README run

```sh
npm ci
npm start
```

Open [the home page](http://localhost:3000/) or [browse coaches](http://localhost:3000/CoachesList). See [App.js](src/App.js) for the full route map.

## Connecting the frontend

The backend is maintained separately. Copy `.env.example` to `.env.local` and restart the dev server after changing values.

| Variable | Purpose |
| --- | --- |
| `REACT_APP_API_ORIGIN` | HTTP origin of the API server, defaulting to `http://127.0.0.1:8000`. Omit the `/api` suffix. |
| `REACT_APP_WS_ORIGIN` | Optional WebSocket origin. When blank, the app derives ws or wss from the HTTP origin. |
| `REACT_APP_GOOGLE_CLIENT_ID` | Public Google web client ID for sign-in. Register the frontend origin in the Google project. |

Use a compatible server that allows requests from the frontend origin. The local sample data supports some screens and fallback states. It cannot replace the API. Never put private credentials in React environment variables.

## Integration map

| Area | How it works |
| --- | --- |
| Accounts | Registration, OTP verification, Google sign-in and coach certificate review use HTTP requests. |
| Subscriptions | The browser requests a checkout session from the backend and redirects to the returned Stripe URL. Payment confirmation belongs on the server. |
| Plans and logs | Coaches create or update plans. Athletes record meals, exercise sets and measurements. |
| Chat | The client connects to a conversation-specific WebSocket. A server with WebSocket support is required. |
| Language | English and Arabic resources are included, with right-to-left styling for Arabic. |

## How chat works

Opening the inbox requests conversations over HTTP with a bearer token. Selecting a conversation opens a WebSocket for its ID. Incoming JSON messages are passed to the active chat callback. Outgoing messages and attachments use an HTTP form submission.

[Player chat client](src/Pages/player/playerlayout/messagesPlayer/api-MessagesPlayer.js) · [Coach chat client](src/Pages/coach/coachlayout/messageCoach/api-MessageCoach.js)

## Validation and limits

Run `npm test -- --watchAll=false --runInBand` for the [client tests](src/chat.test.js). They cover anonymous requests, authenticated conversation retrieval and delivery of a simulated socket message. The tests mock both Axios and the WebSocket connection.

Run `npm run build` for the static bundle. Configure the host to serve `index.html` on client-side routes.

A static review matched 43 distinct HTTP path templates to the supplied Django route snapshot. This checks URL structure only. It does not verify response formats, authorization or live transactions. Password change fields in Settings are disabled in this version.

Before a live demo, use test accounts to verify coach approval, checkout in test mode, plan assignment, partial workout completion and message delivery. Use TLS and keep authentication tokens out of server and proxy logs.
