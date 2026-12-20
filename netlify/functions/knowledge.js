
"use strict";

/**
 * KNOWLEDGE BASE — the ONLY facts the chatbot is allowed to use.
 * Keep all portfolio information accurate and updated.
 */

module.exports = {
  name: "Mathangi Vijayakumar",

  intro:
    "Mathangi Vijayakumar is a third-year B.Sc. Data Science student at SASTRA Deemed University. " +
    "She is also learning Agentic AI at Brand Monk Academy. She has worked on projects involving " +
    "data analytics, machine learning, generative AI, AI applications and business intelligence. " +
    "She is interested in building practical AI-powered solutions and data-driven applications.",

  education: [
    {
      degree: "B.Sc. Data Science",
      institution: "SASTRA Deemed University",
      period: "2024 – present",
      note: "Currently in 3rd year",
    },
    {
      degree: "Agentic AI (learning)",
      institution: "Brand Monk Academy",
      period: "2026 – present",
      note: "Learning Agentic AI and AI agent development",
    },
  ],

  skills: {
    "Programming languages": [
      "Python",
      "C",
      "C++",
      "SQL",
    ],

    "Data science & machine learning": [
      "Data analysis",
      "Machine learning",
      "Statistics and probability",
      "Data visualization",
      "Predictive analytics",
    ],

    "Libraries & tools": [
      "NumPy",
      "Pandas",
      "Scikit-learn",
      "Plotly",
      "Streamlit",
      "Jupyter",
      "Git",
      "GitHub",
      "MS Excel",
      "Power BI",
    ],

    "AI & Generative AI": [
      "Generative AI",
      "Agentic AI",
      "Gemini API",
      "Hugging Face API",
      "Large Language Models",
    ],
  },

  certifications: [],

  internships: [],

  projects: [
    {
      name: "AI Marketing Campaign Analyst",
      summary:
        "A Streamlit-based AI-powered marketing analytics application that helps users analyze marketing campaign performance and explore different datasets.",

      details: [
        "Marketing campaign dashboard with important KPIs including CTR, CPC, CPM, CPA, conversion rate and ROAS.",
        "Campaign-level and marketing-channel performance analysis.",
        "General CSV analysis mode for exploring uploaded datasets.",
        "Natural-language questions and answers using the Gemini API.",
        "Interactive charts and visualizations using Plotly.",
        "Downloadable PDF reports generated using ReportLab.",
        "Machine learning-based revenue prediction using a Random Forest model.",
        "Historical campaign performance analysis and budget allocation insights.",
      ],

      tech: [
        "Python",
        "Streamlit",
        "Pandas",
        "Plotly",
        "Gemini API",
        "ReportLab",
        "Scikit-learn",
      ],

      link: null,
    },

    {
      name: "ScamShield AI",

      summary:
        "An AI-powered scam detection application designed to analyze suspicious messages and help users identify potential online scams.",

      details: [
        "Built as a Streamlit web application.",
        "Uses Hugging Face API with the Llama 3.1 model.",
        "Analyzes user-provided text for potential scam indicators.",
        "Provides structured JSON-based analysis.",
        "Displays risk scores and risk levels.",
        "Identifies suspicious patterns and red flags.",
        "Provides recommendations to help users stay safe.",
      ],

      tech: [
        "Python",
        "Streamlit",
        "Hugging Face API",
        "Llama 3.1",
        "Generative AI",
      ],

      link: "https://scamshield-ai-bhvfkrc9vkryjxjciqtwj.streamlit.app/",
    },

    {
      name: "India Water Intelligence: Reservoir & Water Availability Dashboard",

      summary:
        "A Power BI dashboard designed to monitor reservoir storage and water availability across India.",

      details: [
        "Uses Central Water Commission (CWC) Weekly Reservoir Storage Bulletin PDFs.",
        "Extracts reservoir information from source PDF documents.",
        "Organizes extracted information into clean CSV tables.",
        "Checks extracted data against the original source documents.",
        "Provides dashboard-based insights into reservoir storage and water availability.",
      ],

      tech: [
        "Power BI",
        "Microsoft Excel",
        "CSV data cleaning",
        "Data visualization",
      ],

      link: null,
    },
  ],

  careerInterests: [
    "Agentic AI and AI agent development",
    "Data science and machine learning",
    "Business intelligence and data analytics",
    "Generative AI applications",
    "AI-powered automation and practical problem-solving",
  ],

  availability:
    "Mathangi is interested in internship opportunities, industry projects, " +
    "collaborations and opportunities to apply her data science and AI skills. " +
    "For professional enquiries, visitors can contact her through the Contact page or LinkedIn.",

  contact: {
    email: "mathangivijayakumar2007@gmail.com",
    linkedin: "https://www.linkedin.com/in/mathangi-vijayakumar-a90038389",
    github: "https://github.com/mathangivijayakumar2007-hub",
  },

  resume: null,

  notes: [
    "Only provide information explicitly available in this knowledge base.",
    "Do not invent education details, certifications, internship experience, project results or achievements.",
    "If information is unavailable, politely say it is not currently provided and suggest contacting Mathangi.",
    "The AI Marketing Campaign Analyst is the correct project name, not AI Data Analyst.",
    "Brand Monk Academy is the correct academy name, not Brand Mark Academy.",
    "Do not claim that Mathangi has completed her degree. She is currently studying.",
  ],
};
