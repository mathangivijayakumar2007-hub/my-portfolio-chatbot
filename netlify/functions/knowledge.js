"use strict";

/**
 * KNOWLEDGE BASE — the ONLY facts the chatbot is allowed to use.
 *
 * Edit this file to update what the assistant knows. Anything left empty
 * ([] or null) is reported to the model as "not provided yet", so the bot
 * will say the information isn't currently available instead of guessing.
 */
module.exports = {
  name: "Mathangi Vijayakumar",

  intro:
    "Mathangi Vijayakumar is a third-year Integrated M.Sc. Data Science student at SASTRA Deemed University. " +
    "She enjoys turning raw, messy data into clear stories through machine learning models, clean visualizations " +
    "and well-written queries. Her interests sit at the intersection of statistics, programming and problem-solving. " +
    "She is working toward becoming an Agentic AI Engineer.",

  education: [
    {
      degree: "Integrated M.Sc. Data Science",
      institution: "SASTRA Deemed University",
      period: "2023 – present",
      note: "Currently in 3rd year",
    },
    {
      degree: "Agentic AI (learning)",
      institution: "Brand Mark Academy",
      period: "Ongoing",
      note: "Currently learning agentic AI",
    },
  ],

  skills: {
    "Programming languages": ["Python", "R (RStudio)", "C", "C++", "SQL (MySQL)"],
    "Data science & machine learning": [
      "Machine learning",
      "Statistics & probability",
      "Data visualization",
    ],
    "Libraries & tools": [
      "NumPy",
      "Pandas",
      "Scikit-learn",
      "TensorFlow",
      "Plotly",
      "Streamlit",
      "Jupyter",
      "Git & GitHub",
      "MS Excel",
      "Power BI",
    ],
    "AI & LLMs": ["Claude", "Gemini API (used in her AI Data Analyst project)"],
  },

  certifications: [], // e.g. { name: "...", issuer: "...", year: "..." }

  internships: [], // e.g. { role: "...", company: "...", period: "...", summary: "..." }

  projects: [
    {
      name: "AI Data Analyst",
      summary:
        "A Streamlit web app that lets users explore data and ask questions about it in plain English.",
      details: [
        "Two modes: a marketing-campaign dashboard (Marketing Intelligence Dashboard) and a general CSV analysis mode.",
        "Natural-language Q&A about the uploaded dataset, powered by the Gemini API.",
        "Interactive charts built with Plotly.",
        "Downloadable PDF reports generated with ReportLab.",
        "A scikit-learn Random Forest model that predicts campaign revenue.",
      ],
      tech: ["Python", "Streamlit", "Gemini API", "Plotly", "ReportLab", "Scikit-learn"],
      link: null,
    },
    {
      name: "India Water Intelligence: Reservoir & Water Availability Dashboard",
      summary:
        "A Power BI dashboard on reservoir storage and water availability across India.",
      details: [
        "Built from the Central Water Commission (CWC) Weekly Reservoir Storage Bulletin PDFs.",
        "Data was extracted from the bulletin into clean, separate CSV tables and checked against the source PDF.",
      ],
      tech: ["Power BI", "CSV data cleaning"],
      link: null,
    },
  ],

  careerInterests: [
    "Agentic AI engineering — building LLM-powered agents that can reason, use tools and automate multi-step tasks",
    "Data science and machine learning",
    "Freelance work in data analysis, machine learning and AI agent development",
  ],

  availability:
    "Mathangi is actively looking for internships and collaborations, and is also open to freelance work. " +
    "She usually replies within a day or two.",

  contact: {
    email: "mathangivijayakumar2007@gmail.com",
    linkedin: "https://www.linkedin.com/in/mathangi-vijayakumar-a90038389",
    github: "https://github.com/mathangivijayakumar2007-hub",
  },

  resume: null, // e.g. "https://yoursite.netlify.app/resume.pdf"

  // Extra caveats the assistant should respect.
  notes: [
    "Her portfolio mentions 5+ data science / ML projects, but only the projects listed above are described here. For anything else, say it isn't currently available and suggest contacting her.",
  ],
};
