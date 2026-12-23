
# Creova — AI Creative Studio

Creova is an AI-powered creative workspace that enables users to generate, edit, and explore images through a conversational interface. Users can describe their creative ideas, select AI models, configure aspect ratios, upload reference images, and refine generated results directly within a conversation.

Built with **Next.js**, **React**, **TypeScript**, and the **fal Agent SDK**, Creova brings AI-powered image generation and editing into a streamlined creative experience.

---

## Version 1 — Shipped

The following features are implemented in the current version:

- **AI Image Generation:** Generate images from natural-language prompts using the fal Agent SDK.
- **AI Image Editor:** Transform existing images using natural-language editing instructions.
- **Multiple AI Models:** Choose from six supported image generation and editing model endpoints.
- **Intelligent Model Selection:** Automatically switch between generation and editing model configurations based on the selected creation mode.
- **Independent Model Preferences:** Maintain separate model selections for image generation and editing.
- **Direct Image Editing:** Edit previously generated images without downloading and uploading them again.
- **Image Uploads:** Attach reference images to creative conversations.
- **Automatic Image Optimization:** Compress and resize large images before API submission when necessary.
- **Aspect Ratio Selection:** Choose between square, portrait, and landscape formats using visual controls.
- **Animated Loading Indicators:** View generation progress feedback, including the selected model and creation mode.
- **Dynamic Prompt Interface:** Context-aware placeholders guide users through generation and editing workflows.
- **Conversation History:** Create, switch between, and manage creative conversations.
- **Persistent Conversations:** Retain conversation history across browser refreshes.
- **Persistent Uploaded Images:** Store uploaded image data locally using IndexedDB.
- **Image Preview:** Open generated images in an enlarged preview.
- **Image Download:** Download generated images directly.
- **Image Metadata:** View the selected AI model and creation mode associated with generated results.
- **Input Validation:** Prevent empty prompts, invalid editing requests, and duplicate submissions during processing.
- **Reviewer Authentication:** Shared reviewer credentials validated on the server.
- **Protected Workspace and AI API:** Signed sessions required for access.
- **Login Rate Limiting:** Vercel Firewall limits login requests per IP.
- **Logout:** Desktop and mobile controls clear the session cookie.
- **Responsive Interface:** A modern, dark-themed interface designed for an intuitive creative workflow.

---

## Version 2 — Planned

The following features are outside the current scope and are planned for future iterations, in priority order:

1. **AI Video Generation and Editing** — Extend the creative workflow beyond static images.
2. **Multi-User Account Management and Cloud Storage** — Enable users to access conversations and generated content across devices.
3. **Saved Skills and Prompt Templates** — Make frequently used creative workflows reusable.
4. **Advanced Agent Workflows** — Enable clarifying questions and more complex multi-step creative requests.
5. **Audio and 3D Generation** — Expand the range of media users can create.

---

## Supported AI Models

Creova supports separate model configurations for image generation and image editing.

### Image Generation

| Model | Endpoint ID |
|---|---|
| Nano Banana 2.1 (Default) | `google/nano-banana-2.1` |
| GPT Image 2 | `openai/gpt-image-2` |
| Flux Dev | `fal-ai/flux/dev` |
| Flux Schnell | `fal-ai/flux/schnell` |

### Image Editing

| Model | Endpoint ID |
|---|---|
| Nano Banana 2.1 Edit (Default) | `google/nano-banana-2.1/edit` |
| GPT Image 2 Edit | `openai/gpt-image-2/edit` |

Model options automatically adapt to the selected creation mode. Generation and editing model preferences are maintained independently, allowing users to switch between workflows without repeatedly configuring their preferred models.

---

## Features

### 1. Text-to-Image Generation

Describe an image using a natural-language prompt and let the AI agent generate it.

Users can select their preferred generation model, configure an aspect ratio, and view generated results directly within the conversation.

### 2. AI Image Editor

Upload an existing image and describe the desired modifications using natural language.

Creova automatically displays the supported image-editing models when AI Image Editor mode is selected.

Editing requests require both an image and a valid prompt.

### 3. Direct Image Editing

Previously generated images can be edited directly using the **Edit image** action.

This action automatically:

- Switches the application to AI Image Editor mode.
- Attaches the selected generated image.
- Activates the configured editing model.
- Prepares the prompt input for editing instructions.

This eliminates the need to manually download and re-upload generated images.

### 4. Automatic Image Optimization

Large images are automatically optimized before being submitted to the backend.

The optimization process:

- Checks the size of the encoded image.
- Preserves smaller images without modification.
- Compresses larger images using WebP encoding where supported.
- Reduces image dimensions when necessary.
- Preserves the original aspect ratio.
- Targets a maximum Base64 payload of approximately 3.5 MB per image.
- Leaves the original stored and downloadable image unchanged.

This reduces unnecessary data transfer and helps keep single-image requests within deployment payload restrictions.

### 5. Model and Aspect Ratio Controls

Users can choose from the available models and configure their preferred image format.

| Aspect Ratio | Format |
|---|---|
| 1:1 | Square |
| 4:5 | Portrait |
| 16:9 | Landscape |

Visual aspect ratio indicators make the available formats easier to understand.

### 6. Conversation-Based Workflow

Creative requests and generated results are organized into individual conversations.

Users can:

- Start new conversations.
- Switch between previous conversations.
- Delete conversations.
- Copy assistant responses.
- Retain conversation history across page refreshes.

### 7. Generation Status and Feedback

Creova provides animated feedback while processing creative requests.

The loading interface displays:

- An animated loading indicator.
- The selected AI model.
- The active generation or editing operation.
- A processing status message.

The send button is disabled during processing to prevent duplicate submissions.

### 8. Image Management

Generated images can be:

- Previewed in an enlarged view.
- Downloaded directly.
- Reused as input for image editing.
- Identified using model and creation-mode metadata.

Uploaded image data is persisted using IndexedDB, while generated image references are retained in conversation history.

### 9. Input Validation and Error Handling

Creova includes frontend and server-side validation to improve reliability.

Validation and error handling include:

- Empty prompt prevention.
- Image requirements for editing requests.
- Duplicate request prevention during processing.
- Supported model validation.
- Supported aspect ratio validation.
- Image format and size validation.
- Automatic optimization of large image inputs.
- User-facing API error messages.

---

### 10. Reviewer Authentication

The workspace requires a shared reviewer account. Credentials are validated server-side, and successful login creates a signed, HTTP-only session cookie valid for seven days. Next.js Proxy protects workspace routes and APIs; the AI endpoint also verifies the session independently. Logout clears the session cookie. The deployed login endpoint is rate-limited by Vercel Firewall to five POST requests per IP per fixed 60-second window. Excess requests receive HTTP 429 and a user-facing message.

---

## Demo Video

https://github.com/user-attachments/assets/e60874d4-3fc9-459d-a101-fb5d356cafcb

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Application framework and server-side API routes |
| Next.js Proxy | Authentication and route protection |
| Node.js Crypto | HMAC-SHA256 signed session tokens and timing-safe comparison |
| Vercel Firewall | Login request rate limiting |
| React 19 | Interactive user interface |
| TypeScript | Type-safe application development |
| Tailwind CSS | Styling and responsive layouts |
| Lucide React | Interface icons |
| fal Agent SDK | AI agent integration |
| fal.ai Models | AI image generation and editing |
| Browser LocalStorage | Conversation metadata and history persistence |
| IndexedDB | Persistent storage for uploaded image data |
| HTML Canvas API | Client-side image compression and resizing |
| Vercel | Application hosting and deployment |
| Git and GitHub | Version control and source code management |

---

## Application Architecture

Creova follows a client-server architecture using the Next.js App Router.

```text
                    User
                      |
                      v
             Login / Session Check
          Next.js Proxy + Signed Cookie
                      |
                      v
             Creova Interface
          Next.js / React / TypeScript
                      |
          +-----------+-----------+
          |                       |
          v                       v
    Browser Storage        Image Optimization
    LocalStorage           HTML Canvas API
    IndexedDB                     |
                                  v
                         POST /api/chat
                                  |
                                  v
                       Session + Request Validation
                                  |
                     +------------+------------+
                     |                         |
                     v                         v
               fal Agent SDK           fal Model API
               Image Generation        Image Editing
                     |                         |
                     +------------+------------+
                                  |
                                  v
                          Generated Results
                                  |
                                  v
                          Creova Interface
```

### Request Lifecycle

0. The reviewer signs in and receives a signed session cookie.
1. The user enters a creative prompt.
2. The application captures the selected creation mode, model, and aspect ratio.
3. Attached images are optimized when necessary.
4. The frontend submits the request to the server-side API route.
5. The backend verifies the session and validates the request parameters.
6. The request is processed through the appropriate fal integration.
7. Generated image artifacts are returned to the frontend.
8. Results are displayed within the conversation.
9. Conversation metadata is persisted in browser storage.

---

## Getting Started

Follow these instructions to run Creova locally.

### Prerequisites

Make sure you have the following installed:

- Node.js 22.22 or later
- npm
- Git
- A fal.ai account and valid API key

### 1. Clone the Repository

```bash
git clone https://github.com/GaganHnd/Creova.git
```

Navigate into the project directory:

```bash
cd Creova
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
FAL_KEY=your_fal_api_key
AUTH_USERNAME=creova-reviewer
AUTH_PASSWORD=replace_with_a_strong_password
AUTH_SECRET=replace_with_a_random_signing_secret
```

Replace the placeholders with your own values. Generate a strong password and signing secret separately using:

```bash
openssl rand -hex 12
openssl rand -hex 32
```

Use the first output for `AUTH_PASSWORD` and the second for `AUTH_SECRET` (at least 32 characters).

**Important:** Keep your API key private. The key is used by the server-side application and must never be exposed in client-side code or committed to the repository.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

The application should now be running locally. Sign in using the credentials configured in `.env.local`.

### 5. Create a Production Build

To create and validate the production build:

```bash
npm run build
```

To start the production server:

```bash
npm start
```

---

## Environment Variables

| Variable | Description | Required |
|---|---|---|
| `FAL_KEY` | Server-side API key used to authenticate with fal.ai services | Yes |
| `AUTH_USERNAME` | Shared reviewer username | Yes |
| `AUTH_PASSWORD` | Shared reviewer password | Yes |
| `AUTH_SECRET` | Session signing secret, at least 32 characters | Yes |

The `.env.local` file is excluded from version control.

Never expose the fal API key using a public environment variable or include it in frontend source code.

---

## Project Structure

The application follows the Next.js App Router structure.

```text
creova/
├── public/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts  # Credential validation and session creation
│   │   │   │   └── logout/route.ts # Session cookie removal
│   │   │   └── chat/route.ts       # Protected AI request handling
│   │   ├── login/page.tsx         # Reviewer login interface
│   │   ├── favicon.ico
│   │   ├── layout.tsx
│   │   ├── page.tsx               # Main creative interface
│   │   └── globals.css
│   ├── lib/auth.ts                # Session signing and verification
│   └── proxy.ts                   # Route protection
├── .env.local                 # Local environment variables
├── .gitignore
├── package.json
├── package-lock.json
├── next.config.ts
├── tsconfig.json
└── README.md
```

---

## Architecture and Implementation Notes

### Frontend

The frontend is built using Next.js, React, TypeScript, and Tailwind CSS.

It manages conversation state, model selection, creation modes, image attachments, previews, loading indicators, and user interactions.

### Backend

The server-side API route handles AI requests and communicates with fal.ai services.

The backend validates supported model endpoints, aspect ratios, image formats, and request parameters before processing creative requests.

### AI Integration

The fal Agent SDK powers the image generation workflow.

Image editing uses the configured fal model endpoints with model-specific input parameters.

The integration supports multiple models while maintaining a consistent conversational user experience.

### Image Optimization

The HTML Canvas API is used to optimize large images directly in the browser before API submission.

This avoids additional image-processing dependencies and reduces request payload sizes.

### Data Persistence

Creova uses two browser storage mechanisms:

- **LocalStorage:** Stores conversation metadata, message history, and generated image references.
- **IndexedDB:** Stores uploaded image data to support persistence across page refreshes.

Generated images are referenced through their returned URLs. Long-term availability depends on the availability of those URLs.

### Security

- The fal API key and reviewer credentials are maintained on the server side.
- Session tokens are signed using HMAC-SHA256 and checked for expiration.
- Cookies are HTTP-only, SameSite=Strict, and Secure in production.
- Next.js Proxy protects routes, and the AI API independently verifies sessions.
- Vercel Firewall rate-limits login POST requests in production.
- Reviewer credentials are distributed privately, not published in the repository.
- Environment files are excluded from version control.
- Supported models and aspect ratios are validated by the backend.
- Image formats and payload sizes are checked before processing.
- Invalid or incomplete requests are prevented through frontend validation.

---

## Testing and Validation

The application has been tested locally across its core generation and editing workflows.

| Test | Status |
|---|---|
| Production compilation | Passed |
| TypeScript validation | Passed |
| Nano Banana 2.1 generation | Passed |
| GPT Image 2 generation | Passed |
| Flux Dev generation | Passed |
| Flux Schnell generation | Passed |
| Nano Banana 2.1 image editing | Passed |
| GPT Image 2 image editing | Passed |
| Direct editing of generated images | Passed |
| Automatic optimization of large images | Passed |
| Animated generation status | Passed |
| Dynamic model information | Passed |
| Dynamic prompt placeholders | Passed |
| Generated image preview | Passed |
| Image download | Passed |
| Conversation persistence | Passed |

### Production Authentication Checks

| Manual test | Status |
|---|---|
| Unauthenticated workspace redirect | Passed |
| Incorrect and correct credentials | Passed |
| Session persistence after refresh | Passed |
| Logout and subsequent workspace protection | Passed |
| Login rate limiting | Passed |
| Live image generation and editing | Passed |

An additional direct API check can be performed without a session:

```bash
curl -i -X POST https://creovaai.vercel.app/api/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Generate a sports car"}'
```

Expected status: HTTP 401 Unauthorized.

Production builds can be validated using:

```bash
npm run build
```

---

## Deployment

Creova is designed to be deployed on Vercel.

### Deployment Steps

1. Push the source code to a GitHub repository.
2. Import the repository into Vercel.
3. Select Next.js as the application framework.
4. Configure all four required environment variables in Vercel for Production.
5. Deploy the application.
6. Configure Vercel Firewall: path equals `/api/auth/login`, method equals POST, fixed window of 60 seconds, five requests per IP, action HTTP 429. Publish the rule.
7. Verify login, logout, protected routes, rate limiting, and AI functionality using the deployed URL.
8. Share reviewer credentials privately with the evaluation team.

A valid fal API key and sufficient API credits are required for AI-powered functionality.

---

## Known Limitations

- Version 1 focuses exclusively on image generation and editing.
- Authentication uses a shared reviewer account rather than individual user accounts.
- Sessions are stateless; logout clears the browser cookie but does not revoke a previously copied token before expiry.
- Login rate limiting is configured on Vercel, not enforced by the local development server.
- Browser-stored conversations are not isolated by individual user accounts.
- Authenticated AI usage is not subject to a per-user quota.
- Video generation and editing are reserved for Version 2.
- Conversations are stored locally within the user's browser.
- Cross-device synchronization is not currently available.
- Generated image availability depends on the returned image URLs.
- Large image inputs may undergo compression or resizing before editing.
- AI generation depends on external model availability, API credentials, and available credits.
- Generated results may vary depending on the selected model and prompt.

---

## Future Improvements

Beyond the planned Version 2 features, future improvements could include:

- Advanced image-editing controls.
- Cloud-based asset management.
- Persistent cloud storage for generated media.
- Cross-device synchronization and backup.
- Reusable creative workflows and prompt templates.
- More advanced generation status reporting.
- Multi-step agent orchestration.
- Additional media generation capabilities.
- Automated integration and end-to-end testing.

---

## Live Application

**Live Demo:** https://creovaai.vercel.app

**Source Code:** https://github.com/GaganHnd/Creova.git

---

## Author

**Gagan Handral**

Built as part of the **Product Engineering Intern Assignment — GoStudio.ai**.
