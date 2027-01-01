# Robotics solutions website

Next.js + TypeScript website with a Go API that saves form submissions to Postgres.

## Run it locally

You need Node 22 or newer and Go 1.25 or newer. Use two terminals, both starting in this folder.

Terminal 1, the API on port 8080:

```
cd apps/api
go run ./cmd/api
```

Terminal 2, the website on http://localhost:3000:

```
cd apps/web
npm install
npm run dev
```

No database is needed locally. Submissions stay in memory and disappear when the API stops.

## Change the content

Axisform is the working brand. The examples are concept studies with generated images,
not client case studies. Contact details stay hidden until you fill them in.

| To change | Edit |
|---|---|
| Company name, email, phone, menu | `apps/web/content/site.ts` |
| Logo | `apps/web/components/Logo.tsx` and `apps/web/app/icon.svg` |
| Colours and fonts | `apps/web/app/globals.css` (fonts load in `app/layout.tsx`) |
| Home page and process | `apps/web/content/home.ts` |
| Project concepts and illustrations | `apps/web/content/projects.ts` and `apps/web/public/studio` |
| Solutions finder | `apps/web/components/Finder.tsx` |
| Solutions | `apps/web/content/solutions.ts` |
| Studio principles | `apps/web/content/about.ts` |
| Privacy text | `apps/web/app/privacy/page.tsx` |
| 3D arm and 3D robot | `apps/web/components/three/Arm3D.tsx` and `Robot3D.tsx` |
| Form fields | the page in `apps/web/app`, plus `model.go` and `store.go` in `apps/api/internal` |

If you add, remove or rename a solution `id`, update `allowedAreas` in
`apps/api/internal/projectrequest/model.go` too. A browser test checks that they match.

## 3D scenes

The models are built in code with Three.js, so there are no model files to license. Each scene
loads only when it is about to be seen and stops drawing when it is off screen. Move the pointer
over the arm to steer it and hold the mouse button to close the gripper. Inspect switches to an
annotated still. Adjust its marker positions in `HeroArm.tsx` if the resting pose changes. Drag the robot to turn it
or use the layer tabs to highlight a part. Reduced motion turns off automatic movement.

`Stage.tsx` defines the studio lights and reflections. `Hardware.tsx` contains the shared finishes
and fasteners. The stills in `public/3d` cover loading and devices without WebGL. Each layer has
its own still so the tabs keep working when 3D is unavailable.

After changing a scene or the brand colour, update the pictures: start the site, then run
`npm run posters` in `apps/web`.

## Security

| Protection | Where |
|---|---|
| Validation, 64 KB size limit and a hidden spam trap on both forms | `apps/api/internal` |
| 10 submissions per visitor per minute (`RATE_LIMIT_PER_MINUTE`) | `internal/server/ratelimit.go` |
| Parameterised SQL, and row level security so hosts such as Supabase don't expose the tables | `store.go` files and `migrations` |
| Content Security Policy, HTTPS only, no framing, no camera or location access | `apps/web/next.config.ts` |

Good to know:

- The rate limit counts per running instance, so also add a firewall rule in production.
- The Content Security Policy allows inline scripts because the pages are pre-built. The site never
  shows visitor-submitted text, which keeps that risk low. Revisit it if you add accounts or comments.
- Third-party scripts such as analytics or chat are blocked until you list them in `next.config.ts`.
  The Vercel toolbar on preview deployments is blocked for the same reason.
- If you ever show submissions on a page or in an email, escape them first.
- To check for known vulnerabilities, run `npm audit` in `apps/web` and
  `go run golang.org/x/vuln/cmd/govulncheck@latest ./...` in `apps/api`.

## How the API is organised (MVC)

Each feature in `apps/api/internal` has a `model.go` (data and validation), a
`controller.go` (HTTP handling) and a `store.go` (database). The view is the Next.js site.

| Endpoint | Purpose |
|---|---|
| `POST /api/v1/project-requests` | Start a Project form |
| `POST /api/v1/contact` | Contact form |
| `GET /api/v1/health` | Shows that the API is running (does not check the database) |

## Test

```
cd apps/api
go test ./...
```

```
cd apps/web
npm run test:e2e
```

The browser tests start their own servers on ports 3100 and 8180, and use Microsoft Edge. Set `PW_CHANNEL=chrome` to
use Chrome. To include the database test, set `TEST_DATABASE_URL` to a throwaway Postgres database
before running `go test`.

## Deploy to Vercel

`vercel.json` deploys both apps as one project using Vercel Services. Services and the Go runtime
were both in beta when this was written, and **this setup has not been deployed yet**, so try a
preview deployment first.

1. Import the repository in Vercel and keep the root directory as the repository root.
2. Create a Postgres database, for example Neon from the Vercel Marketplace.
3. Set `DATABASE_URL` and `NEXT_PUBLIC_SITE_URL` in the project settings. Use a pooled connection string.
4. Create the tables once: set `DATABASE_URL` in your terminal, then run `go run ./cmd/migrate` in `apps/api`.
5. Deploy a preview, open `/api/v1/health`, and send both forms. Check that the rows appear in
   `project_requests` and `contact_messages`.

If Services does not work for the Go app, create two Vercel projects with the root directories
`apps/web` and `apps/api`, and set `API_URL` on the web project to the API's address.

## Before launch

- [ ] Confirm the studio name, contact details and project descriptions
- [ ] Confirm the services and tools listed on the Solutions page are ones you really offer
- [ ] Have the privacy page checked
- [ ] Add a firewall rate limit to `/api/v1/*`, on top of the API's own limit
- [ ] Add an email alert for new submissions; for now they are only saved in the database
- [ ] Check that the Vercel plan allows commercial use
