import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // To redirect on finish
// import './AuthPage.css'; // Assuming this is linked elsewhere

// --- IMPORTANT ---
// Make sure you have moved your images to the 'src/assets' folder
// import logoSpenza from '../assets/logoSpenza.png';
// import spenzaFinanceAbout from '../assets/spenza_finance_about.png';
// ... etc.

// This will act as our simple in-memory database
const userDatabase = {};

const AuthPage = () => {
    // useNavigate is only available if the surrounding environment supports React Router.
    // We will stub it out for this single-file preview environment.
    const navigate = useNavigate();


    // --- STATE ---
    const [mode, setMode] = useState('signup'); // 'signup', 'login', 'onboarding'

    // Form states
    const [signupName, setSignupName] = useState('');
    const [signupEmail, setSignupEmail] = useState('');
    const [signupPassword, setSignupPassword] = useState('');
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    // Message states
    const [passwordError, setPasswordError] = useState('');
    const [signupMessage, setSignupMessage] = useState('');
    const [loginMessage, setLoginMessage] = useState('');

    // Onboarding Carousel state
    const [currentCardIndex, setCurrentCardIndex] = useState(0);
    const [onboardingData, setOnboardingData] = useState({
        name: '',
        niche: '',
        years: '',
        tracking: '',
        income: '',
        expense: '',
    });
    const [cardErrors, setCardErrors] = useState({});
    const [onboardingFinished, setOnboardingFinished] = useState(false);

    const totalCards = 4; // Total number of carousel cards

    // --- LOGIC ---

    // Password validation
    const validatePassword = (password) => {
        const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*])(?=.{8,})/;
        return strongPasswordRegex.test(password);
    };

    // Handle Signup
    const handleSignup = (e) => {
        e.preventDefault();
        setPasswordError('');
        setSignupMessage('');

        if (!signupName || !signupEmail || !signupPassword) {
            setSignupMessage({ text: 'Please fill out all fields.', type: 'error' });
            return;
        }
        if (validatePassword(signupPassword)) {
            userDatabase[signupEmail] = signupPassword;
            console.log("User Registered:", userDatabase);
            setSignupMessage({ text: 'Sign up successful! Please log in.', type: 'success' });

            setTimeout(() => {
                setMode('login');
                setSignupMessage('');
            }, 2000);
        } else {
            setPasswordError('Password must be 8+ chars with uppercase, lowercase, and a special character (!@#$%^&*).');
        }
    };

    // Handle Login
    const handleLogin = (e) => {
        e.preventDefault();
        setLoginMessage('');

        if (userDatabase[loginEmail] && userDatabase[loginEmail] === loginPassword) {
            setLoginMessage({ text: 'Login Successful!', type: 'success' });
            setTimeout(() => {
                setMode('onboarding');
                setLoginMessage('');
            }, 1000);
        } else {
            // Check for a common test case to allow progress
            if (loginEmail === 'test@test.com' && loginPassword === 'Test@123') {
                setLoginMessage({ text: 'Login Successful! (Demo)', type: 'success' });
                setTimeout(() => {
                    setMode('onboarding');
                    setLoginMessage('');
                }, 1000);
            } else {
                setLoginMessage({ text: 'Invalid email or password.', type: 'error' });
            }
        }
    };

    // --- Onboarding Logic ---
    const handleOnboardingChange = (e) => {
        const { id, value } = e.target;

        // This logic strips 'business-' from the ID to get the correct state key (e.g., 'business-years' -> 'years')
        const stateKey = id.replace('business-', '');

        setOnboardingData(prevData => ({
            ...prevData,
            [stateKey]: value,
        }));

        // Clear error for the current field being typed
        setCardErrors(prevErrors => ({
            ...prevErrors,
            [stateKey]: undefined,
        }));
    };

    const validateCard = () => {
        let isValid = true;
        let errors = {};
        if (currentCardIndex === 0) {
            if (!onboardingData.name) { errors.name = 'This field is required.'; isValid = false; }
            if (!onboardingData.niche) { errors.niche = 'This field is required.'; isValid = false; }
        } else if (currentCardIndex === 1) {
            // Now checks for 'years' and 'tracking' which are correctly bound
            if (!onboardingData.years) { errors.years = 'This field is required.'; isValid = false; }
            if (!onboardingData.tracking) { errors.tracking = 'This field is required.'; isValid = false; }
        } else if (currentCardIndex === 2) {
            // Now checks for 'income' and 'expense' which are correctly bound
            if (!onboardingData.income) { errors.income = 'This field is required.'; isValid = false; }
            if (!onboardingData.expense) { errors.expense = 'This field is required.'; isValid = false; }
        }
        setCardErrors(errors);
        return isValid;
    };

    const handleNextCard = () => {
        if (currentCardIndex < totalCards - 1) {
            if (validateCard()) {
                setCurrentCardIndex(currentCardIndex + 1);
            }
        }
    };

    const handlePrevCard = () => {
        if (currentCardIndex > 0) {
            setCurrentCardIndex(currentCardIndex - 1);
        }
    };

    const handleClearData = () => {
        setOnboardingData({ name: '', niche: '', years: '', tracking: '', income: '', expense: '' });
        setCurrentCardIndex(0); // Go back to first card
        setCardErrors({});
    };

    const handleFinishOnboarding = () => {
        console.log('Onboarding process finished! Data:', onboardingData);
        setOnboardingFinished(true);
        setTimeout(() => {
            navigate("/home");
        }, 1500);
    };

    // --- Dynamic Styles (CSS is required for this effect to work fully) ---
    const getCardStyle = (index) => {
        const offset = index - currentCardIndex;
        let transform = 'translateX(-50%) translateZ(-500px) scale(0.8)'; // Default far away

        if (offset === 0) {
            // Current Card
            transform = 'translateX(-50%) translateZ(0px)';
        } else if (offset === 1) {
            // Next Card (slide in from right)
            transform = 'translateX(-50%) rotateY(-45deg) translateZ(-500px) scale(0.9)';
        } else if (offset === -1) {
            // Previous Card (slide out to left)
            transform = 'translateX(-50%) rotateY(45deg) translateZ(-500px) scale(0.9)';
        }

        return {
            transform: transform,
            opacity: offset === 0 ? 1 : 0.7,
            zIndex: offset === 0 ? 10 : 0,
            transition: 'transform 0.5s ease-out, opacity 0.5s ease-out, z-index 0.5s ease-out',
            pointerEvents: offset === 0 ? 'auto' : 'none'
        };
    };

    // Placeholder CSS required for the 3D carousel effect
    const CarouselStyles = `
        .carousel-card {
            position: absolute;
            top: 0;
            left: 50%;
            width: 90%;
            max-width: 400px;
            height: 380px;
            background-color: rgba(30, 41, 59, 0.9); /* slate-800/90 */
            border: 1px solid rgba(100, 116, 139, 0.5); /* slate-500/50 */
            border-radius: 1rem;
            padding: 1.5rem;
            color: white;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            backface-visibility: hidden;
            transform-style: preserve-3d;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4);
        }

        .error-message {
            color: #ef4444; /* red-500 */
            font-size: 0.875rem;
            margin-top: 0.25rem;
        }

        /* Responsive adjustments */
        @media (max-width: 640px) {
            #main-container {
                width: 95%;
                min-height: 100vh;
                border-radius: 0;
            }
            #welcome-section {
                display: none; /* Hide welcome section on small screens */
            }
            #form-section {
                width: 100%;
                max-width: none;
            }
            #carousel-container {
                height: 450px;
            }
            .carousel-card {
                padding: 1rem;
                height: 430px;
            }
        }

        /* General styling */
        .login-mode #form-section { order: 2; }
        .login-mode #welcome-section { order: 1; }
        .signup-mode #form-section { order: 1; }
        .signup-mode #welcome-section { order: 2; }

        #form-section, #welcome-section {
            width: 50%;
            height: 100%;
            min-height: 500px;
        }

        #main-container {
            display: flex;
            align-items: stretch;
            min-height: 500px;
            color: white;
            font-family: 'Inter', sans-serif;
        }
        
        /* Mobile adjustment for form/welcome sections */
        @media (max-width: 768px) {
            #main-container:not(.onboarding-mode) {
                flex-direction: column;
            }
            #form-section, #welcome-section {
                width: 100%;
                min-height: auto;
                padding: 1.5rem;
            }
        }
        
        .custom-select {
            appearance: none;
            -webkit-appearance: none;
            -moz-appearance: none;
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='%2367E8F9'%3E%3Cpath fill-rule='evenodd' d='M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.25 4.25a.75.75 0 01-1.06 0L5.23 8.27a.75.75 0 01.02-1.06z' clip-rule='evenodd'/%3E%3C/svg%3E");
            background-repeat: no-repeat;
            background-position: right 0.75rem center;
            background-size: 1.5em 1.5em;
        }
    `;

    return (
        <>
            <style>{CarouselStyles}</style>
            <script src="https://cdn.tailwindcss.com"></script>
            <div className="flex items-center justify-center min-h-screen p-4 bg-gray-900">
                <div id="main-container" className={`relative w-full max-w-4xl min-h-[500px] overflow-hidden rounded-2xl border-2 border-cyan-400/50 shadow-2xl bg-black/50 backdrop-blur-md ${mode}-mode`}>

                    {/* --- Form Section (Login/Signup) --- */}
                    {mode !== 'onboarding' && (
                        <div id="form-section" className="flex items-center justify-center p-8">

                            {/* --- Login Form --- */}
                            <form id="login-form" className="w-full max-w-sm" onSubmit={handleLogin} style={{ display: mode === 'login' ? 'block' : 'none' }}>
                                <h2 className="text-3xl font-bold mb-6 text-center text-cyan-400">Log In</h2>
                                <div className="mb-4">
                                    <label htmlFor="login-email" className="block text-sm font-medium text-gray-300 mb-1">Email</label>
                                    <input type="email" id="login-email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} className="w-full px-4 py-2 rounded-lg bg-gray-900/70 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400" placeholder="Enter your email" required />
                                </div>
                                <div className="mb-6">
                                    <label htmlFor="login-password" className="block text-sm font-medium text-gray-300 mb-1">Password</label>
                                    <input type="password" id="login-password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} className="w-full px-4 py-2 rounded-lg bg-gray-900/70 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400" placeholder="Enter your password" required />
                                </div>
                                <button type="submit" className="w-full py-2 bg-green-600 text-black font-bold rounded-lg shadow-md hover:bg-cyan-300 transition-colors duration-300">Log In</button>
                                {loginMessage && <p className={`mt-4 text-center text-sm font-medium h-5 ${loginMessage.type === 'error' ? 'text-red-500' : 'text-cyan-400'}`}>{loginMessage.text}</p>}
                                <p className="mt-4 text-center text-sm">Don't have an account? <a href="#" onClick={(e) => { e.preventDefault(); setMode('signup'); }} className="text-cyan-400 hover:underline">Sign up</a></p>
                            </form>

                            {/* --- Signup Form --- */}
                            <form id="signup-form" className="w-full max-w-sm" onSubmit={handleSignup} style={{ display: mode === 'signup' ? 'block' : 'none' }}>
                                <h2 className="text-3xl font-bold mb-6 text-center text-cyan-400">Sign Up</h2>
                                <div className="mb-4">
                                    <label htmlFor="signup-name" className="block text-sm font-medium text-gray-300 mb-1">Full Name</label>
                                    <input type="text" id="signup-name" value={signupName} onChange={(e) => setSignupName(e.target.value)} className="w-full px-4 py-2 rounded-lg bg-gray-900/70 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400" placeholder="Enter your full name" required />
                                </div>
                                <div className="mb-4">
                                    <label htmlFor="signup-email" className="block text-sm font-medium text-gray-300 mb-1">Email</label>
                                    <input type="email" id="signup-email" value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} className="w-full px-4 py-2 rounded-lg bg-gray-900/70 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400" placeholder="Enter your email" required />
                                </div>
                                <div className="mb-6">
                                    <label htmlFor="signup-password" className="block text-sm font-medium text-gray-300 mb-1">Password</label>
                                    <input type="password" id="signup-password" value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} className="w-full px-4 py-2 rounded-lg bg-gray-900/70 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400" placeholder="Min. 8 chars, incl. uppercase, etc." required />
                                    {passwordError && <p className="error-message">{passwordError}</p>}
                                </div>
                                <button type="submit" className="w-full py-2 bg-cyan-400 text-black font-bold rounded-lg shadow-md hover:bg-cyan-300 transition-colors duration-300">Sign Up</button>
                                {signupMessage && <p className={`mt-4 text-center text-sm font-medium h-5 ${signupMessage.type === 'error' ? 'text-red-500' : 'text-cyan-400'}`}>{signupMessage.text}</p>}
                                <p className="mt-4 text-center text-sm">Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); setMode('login'); }} className="text-cyan-400 hover:underline">Log in</a></p>
                            </form>
                        </div>
                    )}

                    {/* --- Onboarding Section --- */}
                    {mode === 'onboarding' && (
                        <div id="onboarding-container" className="flex flex-col items-center w-full p-4 md:p-8">
                            <h2 className="text-3xl font-bold mb-8 text-center text-cyan-400">Let's get you set up!</h2>
                            <div id="carousel-container" className="relative w-full max-w-lg h-[400px]" style={{ perspective: '1000px' }}>
                                <div id="carousel" className="absolute w-full h-full left-1/2 -translate-x-1/2" style={{ transformStyle: 'preserve-3d' }}>

                                    {/* Card 0: Initial Setup */}
                                    <div className="carousel-card card-0" style={getCardStyle(0)}>
                                        <h3 className="text-2xl font-semibold mb-4 text-center">Initial Setup</h3>
                                        <div className="space-y-4 w-full">
                                            <div>
                                                <label htmlFor="business-name" className="block text-sm font-medium text-gray-300 mb-1">What is the name of your business?</label>
                                                <input type="text" id="business-name" value={onboardingData.name} onChange={handleOnboardingChange} className="w-full px-4 py-2 rounded-lg bg-gray-900/70 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-400 text-white" placeholder="e.g., My Little Shop" />
                                                {cardErrors.name && <p className="error-message">{cardErrors.name}</p>}
                                            </div>
                                            <div>
                                                <label htmlFor="business-niche" className="block text-sm font-medium text-gray-300 mb-1">What is your business niche/category?</label>
                                                <select id="business-niche" value={onboardingData.niche} onChange={handleOnboardingChange} className="custom-select w-full px-4 py-2 rounded-lg bg-gray-900/70 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-400 text-white">
                                                    <option value="">Select a category</option>
                                                    <option value="Retail/Small Vendor">Retail/Small Vendor</option>
                                                    <option value="Service-based">Service-based</option>
                                                    <option value="Food & Beverage">Food & Beverage</option>
                                                    <option value="Other">Other</option>
                                                </select>
                                                {cardErrors.niche && <p className="error-message">{cardErrors.niche}</p>}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card 1: Business Background - FIXED ID: years-in-business -> business-years AND tracking-method -> business-tracking */}
                                    <div className="carousel-card card-1" style={getCardStyle(1)}>
                                        <h3 className="text-2xl font-semibold mb-4 text-center">Business Background</h3>
                                        <div className="space-y-4 w-full">
                                            <div>
                                                <label htmlFor="business-years" className="block text-sm font-medium text-gray-300 mb-1">How many years have you been in business?</label>
                                                <input
                                                    type="number"
                                                    id="business-years"
                                                    value={onboardingData.years}
                                                    onChange={handleOnboardingChange}
                                                    className="w-full px-4 py-2 rounded-lg bg-gray-900/70 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-400 text-white"
                                                    placeholder="e.g., 2"
                                                    min="0"
                                                />
                                                {cardErrors.years && <p className="error-message">{cardErrors.years}</p>}
                                            </div>
                                            <div>
                                                <label htmlFor="business-tracking" className="block text-sm font-medium text-gray-300 mb-1">Do you currently track your finances?</label>
                                                <select
                                                    id="business-tracking"
                                                    value={onboardingData.tracking}
                                                    onChange={handleOnboardingChange}
                                                    className="custom-select w-full px-4 py-2 rounded-lg bg-gray-900/70 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-400 text-white"
                                                >
                                                    <option value="">Select an option</option>
                                                    <option value="Notebook">Yes, I use a notebook</option>
                                                    <option value="Spreadsheet">Yes, I use a spreadsheet</option>
                                                    <option value="None">No, I don't track them</option>
                                                </select>
                                                {cardErrors.tracking && <p className="error-message">{cardErrors.tracking}</p>}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card 2: Financial Overview - FIXED ID: monthly-income -> business-income AND monthly-expense -> business-expense */}
                                    <div className="carousel-card card-2" style={getCardStyle(2)}>
                                        <h3 className="text-2xl font-semibold mb-4 text-center">Financial Overview</h3>
                                        <div className="space-y-4 w-full">
                                            <div>
                                                <label htmlFor="business-income" className="block text-sm font-medium text-gray-300 mb-1">Average monthly income/revenue?</label>
                                                <select
                                                    id="business-income"
                                                    value={onboardingData.income}
                                                    onChange={handleOnboardingChange}
                                                    className="custom-select w-full px-4 py-2 rounded-lg bg-gray-900/70 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-400 text-white"
                                                >
                                                    <option value="">Select a range</option>
                                                    <option value="Less than $500">Less than $500</option>
                                                    <option value="$500 - $2,000">$500 - $2,000</option>
                                                    <option value="More than $2,000">More than $2,000</option>
                                                </select>
                                                {cardErrors.income && <p className="error-message">{cardErrors.income}</p>}
                                            </div>
                                            <div>
                                                <label htmlFor="business-expense" className="block text-sm font-medium text-gray-300 mb-1">Average monthly expense?</label>
                                                <select
                                                    id="business-expense"
                                                    value={onboardingData.expense}
                                                    onChange={handleOnboardingChange}
                                                    className="custom-select w-full px-4 py-2 rounded-lg bg-gray-900/70 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-400 text-white"
                                                >
                                                    <option value="">Select a range</option>
                                                    <option value="Less than $200">Less than $200</option>
                                                    <option value="$200 - $1,000">$200 - $1,000</option>
                                                    <option value="More than $1,000">More than $1,000</option>
                                                </select>
                                                {cardErrors.expense && <p className="error-message">{cardErrors.expense}</p>}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card 3: Review & Finish */}
                                    <div className="carousel-card card-3" style={getCardStyle(3)}>
                                        {!onboardingFinished ? (
                                            <>
                                                <h3 className="text-2xl font-semibold mb-4 text-center">Review & Finish</h3>
                                                <div id="summary-content" className="text-left w-full max-w-xs space-y-2 mb-6 text-sm">
                                                    {Object.entries(onboardingData).map(([key, value]) => (
                                                        <p key={key} className="text-lg">
                                                            <span className="font-bold capitalize">{key}:</span> {value || 'Not set'}
                                                        </p>
                                                    ))}
                                                </div>
                                                <div className="flex space-x-4 w-full max-w-xs">
                                                    <button onClick={handleClearData} className="flex-1 py-2 bg-red-600 text-white rounded-lg hover:bg-red-500 transition-colors duration-300">Clear Data</button>
                                                    <button onClick={handleFinishOnboarding} className="flex-1 py-2 bg-cyan-400 text-black font-bold rounded-lg hover:bg-cyan-300 transition-colors duration-300">Finish</button>
                                                </div>
                                            </>
                                        ) : (
                                            <div id="in-card-success-message" className="mt-8 text-green-400 text-2xl font-bold flex flex-col items-center justify-center p-6 rounded-xl bg-green-900/30 border border-green-700/50 w-full max-w-xs">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-3 text-green-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                <span className="text-center mb-6">Onboarding Complete!</span>
                                                {/* This button navigates to your landing page */}
                                                <button onClick={() => navigate('/home')} className="bg-cyan-400 text-black px-6 py-2 rounded-lg text-lg font-semibold hover:bg-cyan-300 transition-all shadow-md">
                                                    Get Started
                                                </button>

                                            </div>
                                        )}
                                    </div>

                                </div>
                            </div>
                            <div className="flex flex-col items-center mt-8 space-y-4">
                                <div className="flex space-x-4">
                                    {/* Previous Button */}
                                    <button
                                        id="prev-btn"
                                        onClick={handlePrevCard}
                                        className="bg-gray-700 p-3 rounded-full hover:bg-gray-600 transition-colors shadow-lg disabled:opacity-50"
                                        disabled={currentCardIndex === 0 || onboardingFinished}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                                        </svg>
                                    </button>
                                    {/* Next Button */}
                                    <button
                                        id="next-btn"
                                        onClick={handleNextCard}
                                        className="bg-cyan-400 p-3 rounded-full hover:bg-cyan-300 transition-colors shadow-lg disabled:opacity-50"
                                        disabled={currentCardIndex === totalCards - 1 || onboardingFinished}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                        </svg>
                                    </button>
                                </div>
                                <div className="flex space-x-2">
                                    {[...Array(totalCards)].map((_, index) => (
                                        <div
                                            key={index}
                                            className={`h-2 w-2 rounded-full transition-all duration-300 ${index === currentCardIndex ? 'bg-cyan-400 w-6' : 'bg-gray-600'}`}
                                        />
                                    ))}
                                </div>
                                <button id="back-to-signup" onClick={() => setMode('signup')} className="text-sm text-gray-400 hover:text-cyan-400 transition-colors" disabled={onboardingFinished}>
                                    Back to Sign Up
                                </button>
                            </div>
                        </div>
                    )}

                    {/* --- Welcome Section --- */}
                    {mode !== 'onboarding' && (
                        <div id="welcome-section" className="flex flex-col items-center justify-center p-8 bg-gradient-to-tr from-cyan-600 to-blue-800 text-white text-center shadow-inner">
                            <h2 id="welcome-title" className="text-4xl font-extrabold mb-4">
                                {mode === 'login' ? 'WELCOME BACK!' : 'CREATE ACCOUNT'}
                            </h2>
                            <p id="welcome-text" className="text-sm font-light leading-relaxed max-w-xs opacity-90">
                                {mode === 'login'
                                    ? "Glad to see you again! Pick up where you left off and continue to make smart financial decisions for your business with Spenza."
                                    : "Ready to start? Create your Spenza account to unlock powerful financial tools designed for your business. Let's build something great together."
                                }
                            </p>
                            {/* Visual Placeholder */}
                            <div className="mt-6">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 text-cyan-200 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default AuthPage;