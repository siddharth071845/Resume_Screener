# Resume Screener

An AI-Powered Resume Screening Tool built with Spring Boot, MySQL, and Gemini API. It allows recruiters to upload candidate resumes (PDFs) and automatically ranks them based on a provided job description using Google's Gemini AI. 

## Features
- **Resume Upload**: Upload candidate resumes in PDF format.
- **AI Scoring**: Automatically extracts text and scores the resume against the job description using Gemini AI.
- **Candidate Portal**: View application statuses and matched jobs.
- **Recruiter Dashboard**: View all candidates and their respective AI-generated scores.
- **JWT Authentication**: Secure endpoints with JSON Web Tokens.
- **Role-Based Access Control**: Differentiates between Seekers (Candidates) and Recruiters.

## Prerequisites
- Java 17
- MySQL Database
- Google Gemini API Key

## Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone <your-repository-url>
   cd Resume_Screener
   ```

2. **Database Setup:**
   Ensure MySQL is running and create a database named `resume_screener`.
   The application is configured to create the database if it doesn't exist, but you need a valid MySQL user.

3. **Environment Configuration:**
   The project uses environment variables for sensitive data to keep them safe.
   You can either set these as environment variables on your system, or follow the "Local Development" step below.
   
   *Required Variables:*
   - `DB_URL` (Default: `jdbc:mysql://localhost:3306/resume_screener?createDatabaseIfNotExist=true`)
   - `DB_USERNAME` (Default: `root`)
   - `DB_PASSWORD` (Your MySQL password)
   - `GEMINI_API_KEY` (Your Google Gemini API Key)
   - `JWT_SECRET` (A strong, 32+ character secret for JWT signatures)

4. **Local Development (Spring Boot Profiles):**
   To run the application locally without repeatedly passing environment variables, create a file named `application-dev.properties` in `src/main/resources/` (this file is ignored by Git).

   Add your real credentials to `src/main/resources/application-dev.properties`:
   ```properties
   spring.datasource.password=your_mysql_password
   gemini.api.key=your_real_gemini_api_key
   jwt.secret=your_real_jwt_secret_key...
   ```
   *Note: These properties will override the placeholders in `application.properties` when you run the application with the `dev` profile.*

   To run with the `dev` profile using Maven:
   ```bash
   ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
   ```

5. **Build and Run:**
   ```bash
   ./mvnw clean install
   ./mvnw spring-boot:run
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create a new user (Recruiter/Seeker)
- `POST /api/auth/login` - Authenticate and receive a JWT

### Recruiter 
*(Requires `Authorization: Bearer <token>` and RECRUITER role)*
- `POST /api/screener/upload` - Upload a resume, job description, and set criteria

### Candidate
*(Requires `Authorization: Bearer <token>` and SEEKER role)*
- `GET /api/candidate/applications` - View all applications and their scores

## Technologies Used
- **Backend:** Java 17, Spring Boot (Web, Data JPA, Security)
- **Database:** MySQL
- **Security:** JWT (JSON Web Tokens)
- **AI Integration:** Google Gemini API
- **PDF Processing:** Apache PDFBox
