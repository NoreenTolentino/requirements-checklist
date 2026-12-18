# Requirements Checklist

A checklist app for anything with a pile of documents and a deadline, like a passport, a scholarship, or enrollment. Built with HTML, CSS, and JavaScript.

**Live preview:** 

## Features

- Applications with a name, deadline, and notes
- You write your own requirements for each application, nothing is pre-filled
- Check off requirements, add notes, edit, and delete them
- Undo after deleting an application or a requirement
- Progress ring for each application and an overall summary
- Deadline status: days left, due today, overdue, or complete
- Filter by in progress, complete, or overdue
- Print a checklist, export and import a backup
- Responsive layout, data saved in the browser (localStorage)

## Run

Open `index.html` in a browser.

## Project structure

```
requirements-checklist/
├── index.html
├── README.md
├── css/style.css
└── js/
    ├── app.js
    ├── render.js
    └── store.js
```