# Christine SP. Balbuena — Creative Portfolio

## Run Locally

**Prerequisite:** Node.js

1. Install dependencies: `npm install`
2. Start the development server: `npm run dev`

## Deploy to Render

This repository includes a Render Blueprint in `render.yaml` for deploying the
site as a static site.

1. Push this project to a GitHub, GitLab, or Bitbucket repository.
2. In Render, choose **New +** → **Blueprint** and connect that repository.
3. Review the `christine-balbuena-portfolio` service and choose **Apply**.

Render builds the site with `npm install && npm run build` and publishes `dist`.
