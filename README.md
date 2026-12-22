<div align="center">

<a href="https://cumbreal.vercel.app"><img src="public/brand/cumbreal-logo.svg" alt="Cumbreal" width="300"></a>

### Antes de la cumbre, prueba el camino.

Career exploration for students in El Salvador.<br>
Answer 18 questions, compare eight study routes and start with one small project.

[![Live site](https://img.shields.io/badge/live-cumbreal.vercel.app-28697A?style=flat-square)](https://cumbreal.vercel.app)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-22313A?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React 18](https://img.shields.io/badge/React-18-3B8078?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5-28697A?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
![Status: prototype](https://img.shields.io/badge/status-prototype-F2AA2E?style=flat-square)

[**Try it**](https://cumbreal.vercel.app) · [How it works](#how-it-works) · [Run locally](#run-locally) · [Documentation](#documentation)

<a href="https://cumbreal.vercel.app"><img src="docs/images/home.png" alt="Cumbreal home page: the first question beside Cumbi, the mountain mascot, over a paper-cut Salvadoran landscape" width="100%"></a>

</div>

## About

Cumbreal helps students try a direction before committing to it. It turns their interests into study routes in El Salvador, then suggests a small project they can do now. The site is in Spanish, free, and needs no account.

## Features

- **Interest exploration.** 18 activities, one per screen, scored across the six RIASEC areas.
- **Eight Salvadoran routes.** Each one lists vocational, technical and university options with links to their sources.
- **A starter project per route.** Includes what to save as evidence and which skills it practices.
- **24 occupation examples.** Three per route, drawn from graduate profiles and curricula.
- **A printable sheet.** Students can take their results to a counselor.
- **A personal log.** Students note what they did and learned, and Cumbi earns gear along the way.
- **Private by design.** No accounts, database, cookies or analytics. Answers are saved only in the browser and can be erased at any time.

<table>
  <tr>
    <td width="50%"><img src="docs/images/explorar.png" alt="Questionnaire showing question 1 of 18 with five answer options"></td>
    <td width="50%"><img src="docs/images/ruta.png" alt="Software route page with its starter project and the evidence to save"></td>
  </tr>
  <tr>
    <td align="center"><strong>Questionnaire</strong></td>
    <td align="center"><strong>Route page</strong></td>
  </tr>
</table>

## How it works

```mermaid
flowchart LR
  A[18 questions] --> B[Six interest areas]
  B --> C[Match with 8 routes]
  C --> D[Choose a starter project]
  D --> E[Log progress]
  C --> F[Print the sheet]
```

Answers become a six-part interest profile, which is compared with each route using cosine similarity. If the answers are uniform or show low interest, Cumbreal says so and does not force a ranking. Every route stays open to browse.

### Routes

| Route | Field |
| --- | --- |
| [Desarrollo de software y web](https://cumbreal.vercel.app/rutas/software) | Technology |
| [Salud comunitaria y enfermería](https://cumbreal.vercel.app/rutas/salud) | Health |
| [Diseño digital y comunicación multimedia](https://cumbreal.vercel.app/rutas/diseno) | Design and communication |
| [Electrotecnia, mecatrónica y energías renovables](https://cumbreal.vercel.app/rutas/energia) | Industry and energy |
| [Administración, finanzas y emprendimiento](https://cumbreal.vercel.app/rutas/negocios) | Business |
| [Agroindustria sostenible y ciencias ambientales](https://cumbreal.vercel.app/rutas/agroindustria) | Agriculture and environment |
| [Turismo sostenible y gestión cultural](https://cumbreal.vercel.app/rutas/turismo) | Tourism and culture |
| [Logística, aduanas y análisis operativo](https://cumbreal.vercel.app/rutas/logistica) | Logistics |

## Run locally

Requires [Node.js](https://nodejs.org) 20.9 or later.

```bash
git clone https://github.com/atlassaner/cumbreal.git
cd cumbreal
npm install
npm run dev
```

Open <http://localhost:3000>. No environment variables are needed.

<details>
<summary><strong>All commands</strong></summary>

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm test` | Run the logic tests |
| `npm run lint` | Check the code with ESLint |
| `npm run typecheck` | Check types with TypeScript |
| `npm run format` | Format the code with Prettier |

</details>

## Project structure

```text
app/          Pages, global styles and design tokens
components/   Questionnaire, results, log and visual effects
lib/          Scoring, route catalog, occupations and browser storage
tests/        Logic tests, run with the Node.js test runner
docs/         Method, sources and project history
public/       Brand assets, Cumbi and landscapes
```

Built with Next.js, React, TypeScript, CSS Modules and three.js. Deployed on Vercel.

## Scope and limits

> [!IMPORTANT]
> Cumbreal is a prototype for exploring interests. It is not a validated psychological test, and a match does not predict aptitude, admission or employment.

- The institutions cited are information sources, not partners. Confirm programs, costs and admissions with each one.
- Occupation examples are not job vacancies.
- The log records what students write. It does not certify skills.

## Documentation

| Document | Contents |
| --- | --- |
| [Interest assessment](docs/vocational-diagnosis.md) | Scoring method and catalog sources; its account and dashboard notes describe the earlier version |
| [Occupational exploration](docs/occupational-exploration.md) | Occupation sources and editorial criteria |
| [Project origins](docs/project-origins.md) | The original New Hemisphere Learning concept |
| [Changelog](CHANGELOG.md) | Notable changes |

## Future direction

Possible next steps are a CV drafted from a student's own projects, human review through partner institutions, and links to verified opportunities. None of these exist today.

## Contact

Questions or ideas? Write to [cumbreal.cc@gmail.com](mailto:cumbreal.cc@gmail.com).

<div align="center">
<br>
<img src="public/brand/cumbi/celebrando.svg" alt="Cumbi celebrating" width="110">
<br>
<sub>Made in El Salvador</sub>
</div>
