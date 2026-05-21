# Cloud-Based Document Analytics Service

## Project Description
This project is a cloud-based document analytics service developed for the Cloud and Distributed Systems course. The system allows users to upload PDF and Word documents, extract their text and titles, sort documents by title, search inside documents, classify documents using predefined categories, and display useful statistics about the stored documents.

## Main Features
- Upload PDF and DOCX documents.
- Extract text from uploaded documents.
- Extract document title from the document content.
- Sort documents based on extracted titles.
- Search for keywords inside documents.
- Highlight the searched text in the results.
- Classify documents using a keyword-based classification algorithm.
- Display statistics such as number of documents, total size, and processing time.
- Save document metadata using a local JSON file.

## Technologies Used
### Frontend
- React.js
- Vite
- Axios
- CSS

### Backend
- Node.js
- Express.js
- Multer
- pdf-parse
- Mammoth
- JSON file storage

## Project Structure

```text
cloud-document-analytics
│
├── backend
│   ├── server.js
│   ├── documents.json
│   ├── uploads
│   ├── package.json
│   └── node_modules
│
├── frontend
│   ├── src
│   │   ├── App.jsx
│   │   └── App.css
│   ├── package.json
│   └── node_modules
│
└── README.md
```