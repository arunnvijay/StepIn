# **App Name**: CreditStep

## Core Features:

- Document Upload and Parsing: Securely upload and parse utility bills, salary slips, and other relevant documents. This feature is responsible for extracting key information such as issuer name, billing month, amount, due date, and payment status using OCR and other parsing techniques.
- Thin-file Score Generation: Compute a Thin-file Score (0-100) based on the uploaded documents and the provided scoring rules. Display a transparent breakdown of points earned and lost for each category (Electricity Bills, Water Bills, Phone Bills, Salary, etc.).
- Consent Management: Require explicit user consent before processing any documents. Ensure that users are informed about data usage and storage practices.
- Document Anonymization Tool: Anonymize the raw documents once the score is calculated. Give the LLM the option of analyzing the raw document one more time to provide additional insights.
- Recommendations and Next Steps: Generate personalized recommendations for users to improve their Thin-file Score based on their current profile. These recommendations may include actions such as applying for a secured credit card or opening a bank account.
- Report Generation: Generate a downloadable credit readiness report (PDF) containing the Thin-file Score, score breakdown, positives, concerns, and personalized recommendations. Follow the layout.
- User Authentication: Enable phone based OTP authentication

## Style Guidelines:

- Primary color: A deep teal (#008080) to represent trustworthiness and financial stability.
- Background color: A very light, desaturated teal (#F0F8FF) to ensure readability and a clean interface.
- Accent color: A warm, contrasting gold (#D4AF37) for CTAs, progress meters, and important highlights.
- Body and headline font: 'Inter', a sans-serif font, provides a modern, machined, objective, and neutral feel for both headlines and body text. 
- Use clean, minimalist icons to represent different bill types and score categories. Icons should be easily recognizable and align with the overall design aesthetic.
- Design a mobile-first, single-page layout for user details and document uploads to provide a seamless experience on mobile devices.
- Use subtle animations for score updates and progress indicators to enhance user engagement and provide visual feedback.