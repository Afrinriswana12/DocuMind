# DocuMind – AI-Powered PDF Document Assistant

DocuMind is a web application that helps users understand PDF documents using Artificial Intelligence. Users can upload PDF files, generate summaries, and ask questions based on the content of their documents.

## Features

- Upload and store PDF documents.
- Extract text from PDF files.
- View uploaded documents.
- Generate AI-powered document summaries.
- Ask questions about uploaded documents.
- Receive answers based on document content.

## Technologies Used

**Frontend:** React, JavaScript, CSS

**Backend:** Java, Spring Boot, REST API

**Database:** MySQL

**PDF Processing:** Apache PDFBox

**AI Integration:** Groq API

## Application Architecture

React Frontend → Spring Boot REST API → PDFBox → MySQL → Groq AI API

## How to Run

### Backend
1. Configure your MySQL database.
2. Set the `DB_PASSWORD` and `GROQ_API_KEY` environment variables.
3. Navigate to the backend folder.
4. Run:

```bash
mvn spring-boot:run
```

### Frontend
1. Navigate to the frontend folder.
2. Install dependencies:

```bash
npm install
```

3. Start the application:

```bash
npm run dev
```

## Project Purpose

This project was developed to gain practical experience in Java Full Stack Development, REST API integration, PDF processing, database management, and Generative AI integration.
