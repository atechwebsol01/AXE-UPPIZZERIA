axe-uppizzeria/
├── client/                   # Frontend React application
│   ├── public/               # Static assets
│   ├── src/
│   │   ├── assets/           # Images, fonts, etc.
│   │   ├── components/       # Reusable UI components
│   │   │   ├── common/       # Buttons, inputs, loaders
│   │   │   ├── layout/       # Header, footer, etc.
│   │   │   └── sections/     # Page-specific components
│   │   ├── context/          # React context providers
│   │   ├── hooks/            # Custom React hooks
│   │   ├── pages/            # Page components
│   │   ├── redux/            # Redux store setup and slices
│   │   ├── services/         # API service functions
│   │   ├── styles/           # Global styles
│   │   ├── utils/            # Helper functions
│   │   ├── animations/       # Animation configurations
│   │   ├── App.jsx           # Main App component
│   │   └── index.jsx         # Entry point
│   ├── package.json
│   └── tailwind.config.js    # Tailwind CSS configuration
│
├── server/                   # Backend Express application
│   ├── config/               # Configuration files
│   ├── controllers/          # Route controllers
│   ├── middleware/           # Custom middleware
│   ├── models/               # MongoDB schemas
│   ├── routes/               # API route definitions
│   ├── services/             # Business logic
│   ├── utils/                # Helper functions
│   ├── validations/          # Input validation
│   ├── app.js                # Express app setup
│   ├── server.js             # Server entry point
│   └── package.json
│
├── .env.example              # Example environment variables
├── .gitignore                # Git ignore file
├── docker-compose.yml        # Docker setup
├── README.md                 # Project documentation
└── package.json              # Root package.json for scripts