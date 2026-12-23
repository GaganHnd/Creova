# Creova — AI Creative Agent

Creova is an AI-powered creative workspace that lets users generate and edit images through a simple conversational interface. Users can describe what they want to create, choose generation settings, upload images for editing, and view their results directly in the conversation.

Built with **Next.js** and the **fal Agent SDK**, Creova brings AI-powered image creation and editing into one streamlined experience.

---

## Version 1 — Shipped

The following features are implemented and available in the current version:

- **AI Image Generation:** Generate images from natural-language prompts using the fal Agent SDK.
- **AI Image Editor:** Upload an existing image and describe the changes you want to make.
- **Model Selection:** Choose from the image-generation models supported by the application.
- **Automatic Model Selection for Editing:** Selecting AI Image Editor automatically switches to the configured image-editing model.
- **Image Uploads:** Attach images to conversations for editing.
- **Aspect Ratio Selection:** Choose an aspect ratio for image generation.
- **Conversation History:** Create and switch between conversations.
- **Persistent Conversations:** Conversation history and generated results remain available after refreshing the application.
- **Image Preview:** Open generated images in a larger preview.
- **Image Download:** Download generated images directly.
- **Responsive Interface:** A clean interface designed to make the creative workflow straightforward.

## Supported AI Models

Creova supports six AI models for image generation and editing.

### Text-to-Image Models

| Model | Endpoint ID |
|---|---|
| Nano Banana 2.1 (Default) | `google/nano-banana-2.1` |
| GPT Image 2 | `openai/gpt-image-2` |
| Flux Dev | `fal-ai/flux/dev` |
| Flux Schnell | `fal-ai/flux/schnell` |

### AI Image Editing Models

| Model | Endpoint ID |
|---|---|
| Nano Banana 2.1 Edit (Default) | `google/nano-banana-2.1/edit` |
| GPT Image 2 Edit | `openai/gpt-image-2/edit` |

### Model Selection

- Dynamic model selection based on creation mode.
- Independent model preferences for generation and editing.
- Model-specific API parameters.
- Support for 1:1, 4:5, and 16:9 aspect ratios.
- Server-side validation of supported models.
- All six models successfully tested locally.

## Version 2 — Planned

The following features are outside the current scope and are planned for future iterations, in priority order:

1. **AI Video Generation and Editing** — Extend the creative workflow beyond static images.
2. **User Authentication and Cloud Storage** — Allow users to access their conversations and generated content across devices.
3. **Saved Skills and Prompt Templates** — Make frequently used creative workflows reusable.
4. **Advanced Agent Workflows** — Enable the agent to ask clarifying questions and handle more complex multi-step creative requests.
5. **Audio and 3D Generation** — Expand the range of media users can create.

---

## Features

### 1. Text-to-Image Generation

Describe an image using a natural-language prompt and let the AI agent generate it. Users can select an available model and configure the desired aspect ratio.

### 2. AI Image Editor

Upload an image and provide instructions describing the desired changes. Creova uses the configured image-editing model to process the uploaded image.

### 3. Model and Aspect Ratio Controls

Choose from the models made available in the application and select an aspect ratio before generating an image.

### 4. Conversation-Based Workflow

Keep creative requests and their generated results organized in conversations. Users can start new conversations and return to previous ones.

### 5. Image Management

Preview generated images, download results, and retain uploaded and generated images across page refreshes.

---

## Demo Video 

https://github.com/user-attachments/assets/32a47736-10a2-4d5c-8259-1eccad8175fd

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | React framework and application routing |
| React 19 | User interface |
| TypeScript | Type-safe development |
| Tailwind CSS | Styling and responsive layouts |
| fal Agent SDK | AI agent integration |
| fal.ai Models | Image generation and editing |
| Browser Local Storage | Conversation data persistence |
| IndexedDB | Persistent storage for image data |

---

## Getting Started

Follow these instructions to run Creova locally.

### Prerequisites

Make sure you have the following installed:

- Node.js 22.22 or later
- npm
- A fal.ai account and API key

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

Navigate into the project directory:

```bash
cd creova
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
FAL_KEY=your_fal_api_key
```

Replace `your_fal_api_key` with your API key from fal.ai.

**Important:** Keep your API key private. The key is used by the server-side application and must never be exposed in client-side code or committed to the repository.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

The application should now be running locally.

### 5. Create a Production Build

To verify the production build:

```bash
npm run build
```

To start the production server after building:

```bash
npm start
```

---

## Environment Variables

| Variable | Description | Required |
|---|---|---|
| `FAL_KEY` | API key used to authenticate with fal.ai services | Yes |

Do not upload `.env.local` or expose your API key in the repository.

---

## Project Structure

The application follows the Next.js App Router structure.

```text
creova/
├── public/                 # Static assets
├── src/
│   └── app/
│       ├── api/
│       │   └── chat/       # AI agent API route
│       ├── favicon.ico
│       ├── layout.tsx      # Root application layout
│       ├── page.tsx        # Main application interface
│       └── globals.css     # Global styles
├── .env.local              # Local environment variables
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

---

## Architecture and Implementation Notes

- The frontend is built with Next.js, React, and TypeScript.
- AI requests are handled through the application's server-side API route.
- The fal Agent SDK connects the application to the configured AI image-generation and editing models.
- Conversation information is persisted using browser local storage.
- Uploaded and generated image data is stored using IndexedDB to support persistence across page refreshes.
- The fal API key is configured through an environment variable and is kept on the server side.

---

## Future Improvements

Beyond the planned Version 2 features, future improvements could include:

- More advanced image-editing controls.
- Better organization and management of generated assets.
- Cloud-based synchronization and backup.
- Improved error handling and generation status feedback.
- More flexible multi-step creative workflows.

---

## Live Application

**Live Demo:** https://creovaai.vercel.app/

**Source Code:** https://github.com/GaganHnd/Creova.git

---

## Author

**Gagan Handral**

Built as part of the **Product Engineering Intern Assignment — GoStudio.ai**.

