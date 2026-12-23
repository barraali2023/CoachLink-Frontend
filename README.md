![CoachLink • Training, nutrition and progress](docs/images/cover.webp)

[العربية](README.ar.md) · English

# CoachLink · Frontend

CoachLink is a graduation project that connects athletes with coaches. A coach can design a weekly program, an athlete can record individual exercises, and the coach can review progress and adjust the next session.

**React 19 · JavaScript · Material UI 9 · React Router · Axios · Recharts · i18next**

## My contribution

I discussed requirements with the client, wrote the software requirements specification (SRS), modeled use cases in UML, and designed interactive Figma prototypes. I reviewed screens with the client as the flows evolved. I connected the React screens to the backend API, used Postman to check requests and responses, and worked with Claude during implementation.

## Testing the coach journey in Figma

I compared how Everfit and TrueCoach present complex training schedules, then built reusable controls and navigation patterns. We reviewed five screens at a time with our supervisor and coaches. I revised the prototype before implementation so that coaches could tell when to wait for verification and when to create their first package.

[![Figma preview showing registration, certificate upload and package creation](docs/preview.gif)](docs/CoachLink-Figma.mp4)

[Open the 24-second Figma recording (MP4)](docs/CoachLink-Figma.mp4)

## Product walkthrough

A coach needs a package before an athlete can subscribe. The athlete can subscribe before receiving a program. These two screens explain the difference.

| Coach without a package | Athlete waiting for nutrition |
| --- | --- |
| ![Create a package](docs/images/no-package.webp) | ![Waiting for a meal plan](docs/images/waitfood.webp) |

The walkthrough combines recorded screens, Figma design decisions and a static review of the supplied API. Expand a section to see the relevant states.

<details>
<summary><strong>01 · Explore — What can a visitor see?</strong></summary>

Visitors can compare coaches by specialty, experience, ratings and package price. Profiles show client transformations and the services included in each package. I placed the account requirement at Subscribe so visitors can compare options first.

Selecting Subscribe without an eligible player account opens a prompt and routes to sign-up. The intended experience for a registered player without a subscription is limited to the directory and coach profiles. A player must select a package before checkout.

**English landing page**

![English landing page](docs/images/landing.webp)

**Arabic layout with right-to-left navigation**

![Arabic layout with right-to-left navigation](docs/images/arabic.webp)

[Explore the React implementation](src/Pages/player/continuAsPlayer/coachProfile/CoachProfile.jsx)

</details>

<details>
<summary><strong>02 · Verify — How does a coach earn access?</strong></summary>

A coach submits a certificate. While the application is pending, the workspace shows a waiting notice. The React layout treats the profile page separately. Administrators can inspect documents and approve or reject a submission.

A rejection gives the coach a resubmission path. In the Figma prototype, approval leads to professional profile setup. The next prompt explains why the coach needs a subscription package to appear in discovery. Skipping setup leaves a Create Subscription Plan action on the profile.

**Coach awaiting a decision**

![Coach awaiting a decision](docs/images/pending.webp)

**Rejected certificate and resubmission**

![Rejected certificate and resubmission](docs/images/verification.webp)

**Administrator review states and decision controls**

![Administrator review states and decision controls](docs/images/admin.webp)

[Explore the React implementation](src/Pages/admin/adminVerification)

</details>

<details>
<summary><strong>03 · Packages — A package comes before a program</strong></summary>

A subscription package defines what an athlete can buy, for how long and at what price. A workout or nutrition program is assigned to an individual athlete later. I designed separate empty states for these two dependencies.

With no package, the coach is prompted to create one. With packages but no players, there is nobody to assign a program to. Once players join, the coach can manage the roster, invite players and open individual profiles.

**Program creation without any players**

![Program creation without any players](docs/images/no-roster.webp)

**Coach sets price and duration**

![Coach sets price and duration](docs/images/packages.webp)

**Player compares packages before subscribing**

![Player compares packages before subscribing](docs/images/options.webp)

[Explore the React implementation](src/Pages/coach/coachlayout/subscriptionPlans)

</details>

<details>
<summary><strong>04 · Join — From checkout to a personal brief</strong></summary>

The demo simulates a successful subscription through Stripe Checkout in test mode.

Only one subscription can be active per player. The intake form captures a goal, height, weight, training experience and health information. Choosing an injury reveals a follow-up field. An active subscription can exist before either program is ready, so each tab explains what the coach still needs to assign.

**Conditional injury details**

![Conditional injury details](docs/images/intake.webp)

**Waiting for the workout program**

![Waiting for the workout program](docs/images/waiting.webp)

[Explore the React implementation](src/Pages/player/continuAsPlayer/payment)

</details>

<details>
<summary><strong>05 · Train — How do we record a partial workout?</strong></summary>

The coach schedules sessions across weeks, repeats exercises on selected days and reserves rest days. Athletes see rest, ready and completed sessions. Exercise instructions and demonstrations accompany the prescribed sets, reps and weights.

In the recorded example the athlete finished four of five exercises. Saving those entries leaves the fifth exercise unfinished. The coach can review the log by week and day, then adjust the program from the player profile or the program editor.

**A week in the program builder**

![A week in the program builder](docs/images/training.webp)

**Repeat an exercise across days and weeks**

![Repeat an exercise across days and weeks](docs/images/exercise.webp)

**Prescribed targets and recorded sets**

![Prescribed targets and recorded sets](docs/images/workout.webp)

[Explore the React implementation](src/Pages/coach/coachlayout/createProgram)

</details>

<details>
<summary><strong>06 · Nutrition — What was planned and what was logged?</strong></summary>

The coach chooses foods, enters portions and schedules meals. Daily totals make the nutritional effect of each choice visible. Athletes log meals as they go.

A weekly view separates complete, partial, missed and planned days. The coach can open an athlete’s profile to compare food logs with the plan and edit the next assignment. Weight entries and a trend line add context over time.

**Portions and repeat settings**

![Portions and repeat settings](docs/images/meal.webp)

**Daily meal plan and totals**

![Daily meal plan and totals](docs/images/nutrition.webp)

**Weekly meal tracking with a partial day**

![Weekly meal tracking with a partial day](docs/images/compliance.webp)

**A week with one completed day**

![A week with one completed day](docs/images/history.webp)

**Weight history and trend**

![Weight history and trend](docs/images/progress.webp)

[Explore the React implementation](src/Pages/profilePlayerShared)

</details>

<details>
<summary><strong>07 · Follow-up — Who needs a renewal conversation?</strong></summary>

The coach dashboard distinguishes all players, active subscribers and players whose active subscriptions end within five days. The separate roster groups expired and pending records. A server command targets players within three days of expiry when scheduled.

The intended rule limits training, nutrition and follow-up to an active subscription. When a conversation is inactive, participants can read prior messages, but the client disables composing and attaching files. The server checks active status before sending.

An active athlete can rate their own coach from 1 to 5. A new submission updates the same athlete–coach rating. The reviewed permission check has no minimum number of training days or completed sessions.

**Roster totals, active and expired or pending subscriptions**

![Roster totals, active and expired or pending subscriptions](docs/images/roster.webp)

**A five-star selection before submission**

![A five-star selection before submission](docs/images/stars.webp)

[Explore the React implementation](src/Pages/player/playerlayout/dashboardPlayer/DashboardPlayer.jsx)

</details>

## Subscription boundaries

Chat is available only during an active subscription.

[Player messaging controls](src/Pages/player/playerlayout/messagesPlayer/MessagesPlayer.jsx) · [Coach dashboard](src/Pages/coach/coachlayout/dashboardCoach/DashboardCoach.jsx) · [Workout log](src/Pages/player/playerlayout/workout)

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
