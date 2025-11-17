import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RefreshCw, MapPin, Mail, Phone, Box, FileText, Handshake, TrendingUp } from 'lucide-react';
import SpenzaFinanceImg from '../assets/spenza_finance_about.png';
import LogoImg from '../assets/logoSpenza.png';

// --- SIMULATED AUTH STATE ---
const useAuth = () => {
    // Check if a placeholder token/name exists in localStorage
    const storedUser = localStorage.getItem('currentUser');
    const [user, setUser] = useState(storedUser ? JSON.parse(storedUser) : null);

    // NOTE: The 'login' function here is crucial for AuthPage to store credentials.
    // It is used here to trigger a component re-render if the user state changes externally.
    const login = (name) => {
        const newUser = { name, isLoggedIn: true };
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        setUser(newUser);
    };

    const logout = () => {
        localStorage.removeItem('currentUser');
        setUser(null);
    };

    return { user, logout };
};

// --- HELPER FUNCTIONS ---
const getInitials = (name) => {
    if (!name) return 'U';
    return name.trim().charAt(0).toUpperCase();
};

// Component to generate the custom gradient shadow for icons
const IconShadow = ({ icon: Icon, size = 6, className = "" }) => (
    <div className={`w-${size * 4} h-${size * 4} mb-4 flex items-center justify-center`}>
        <Icon className={`text-${size}xl text-cyan-400`} style={{ filter: 'drop-shadow(0 0 10px #22d3ee)' }} />
    </div>
);

// Custom NavLink Component for navigation
const NavLink = ({ to, children, setMenuOpen }) => {
    const handleClick = () => {
        const targetElement = document.getElementById(to.substring(1));
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth' });
        }
        if (setMenuOpen) {
            setMenuOpen(false); // Close mobile menu on link click
        }
    };

    return (
        <a
            href={to}
            onClick={(e) => { e.preventDefault(); handleClick(); }}
            className="relative group text-white text-lg font-medium hover:text-cyan-400 transition-colors"
        >
            {children}
            <span className="absolute left-0 bottom-0 w-0 h-[2px] bg-cyan-400 transition-all duration-300 group-hover:w-full"></span>
        </a>
    );
};


export default function LandingPage() {
    // --- USE AUTH HOOK ---
    const { user, logout } = useAuth();
    const isLoggedIn = !!user;
    // ----------------------

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isPopupVisible, setIsPopupVisible] = useState(false);
    const [popupMessage, setPopupMessage] = useState('');
    const [popupColor, setPopupColor] = useState('text-white');

    // State for Profile Dropdown (new)
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);


    const carouselRef = useRef(null);
    const dotsRef = useRef([]);
    const [slideIndex, setSlideIndex] = useState(0);
    const totalSlides = 4;
    
    // Use useNavigate hook
    const navigate = useNavigate();

    // --- Popup Logic ---
    const showPopup = useCallback((message, color = "text-white") => {
        setPopupMessage(message);
        setPopupColor(color);
        setIsPopupVisible(true);
        setTimeout(() => setIsPopupVisible(false), 2000);
    }, []);

    // --- Form Submission ---
    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());

        if (!data.firstName || !data.lastName || !data.email || !data.message) {
            showPopup("Please fill all the boxes", "text-red-400");
        } else {
            showPopup("Form submitted successfully!", "text-green-400");
            e.target.reset();
        }
    };

    // --- Carousel Logic (Original) ---
    const updateSlide = useCallback(() => {
        if (!carouselRef.current) return;
        const wrapper = carouselRef.current.parentNode;
        const slideWidth = wrapper.clientWidth;
        carouselRef.current.style.transform = `translateX(-${slideIndex * slideWidth}px)`;

        dotsRef.current.forEach((dot, i) => {
            if (dot) {
                dot.classList.toggle("bg-white", i === slideIndex);
                dot.classList.toggle("bg-white/50", i !== slideIndex);
            }
        });
    }, [slideIndex]);

    const nextSlide = useCallback(() => setSlideIndex(prev => (prev + 1) % totalSlides), [totalSlides]);

    useEffect(() => {
        const interval = setInterval(nextSlide, 4000);
        const handleResize = () => updateSlide();
        window.addEventListener('resize', handleResize);
        updateSlide();
        return () => {
            clearInterval(interval);
            window.removeEventListener('resize', handleResize);
        };
    }, [nextSlide, updateSlide]);

    useEffect(() => updateSlide(), [slideIndex, updateSlide]);

    // AOS initialization (Original)
    useEffect(() => {
        if (!window.AOS) {
            const link = document.createElement('link');
            link.href = 'https://cdn.jsdelivr.net/npm/aos@2.3.4/dist/aos.css';
            link.rel = 'stylesheet';
            document.head.appendChild(link);

            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/aos@2.3.4/dist/aos.js';
            script.onload = () => window.AOS?.init({ duration: 800, once: true });
            document.body.appendChild(script);
        } else {
            window.AOS.init({ duration: 800, once: true });
        }
    }, []);
    
    // --- Profile Dropdown Component ---
    const ProfileAction = () => {
        if (!isLoggedIn) {
            return (
                // Changed Link to button that navigates to the login page
                <button 
                    onClick={() => navigate('/login')} 
                    className="bg-cyan-400 text-black px-4 py-2 rounded-lg font-semibold shadow-md hover:bg-cyan-300 transition-all"
                >
                    Log Out
                </button>
            );
        }

        return (
            <div className="relative">
                {/* Profile Icon Button (Initials) */}
                <button
                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                    className="flex items-center justify-center h-10 w-10 rounded-full bg-cyan-400 text-black font-bold text-lg focus:outline-none focus:ring-2 focus:ring-cyan-400/80 transition shadow-md"
                    aria-label="User Profile"
                >
                    {getInitials(user?.name)}
                </button>

                {/* Dropdown Menu */}
                {isProfileDropdownOpen && (
                    <div 
                        className="absolute right-0 mt-2 w-48 bg-gray-900 rounded-lg shadow-2xl py-1 z-20 border border-cyan-400/50"
                        onMouseLeave={() => setIsProfileDropdownOpen(false)} // Close when mouse leaves
                    >
                        {/* User Name Display */}
                        <div className="px-4 py-2 text-sm text-cyan-400 font-semibold border-b border-gray-700">
                            {user?.name || 'User Profile'}
                        </div>
                        {/* Option to go to login/signup page if the user wants */}
                        <button
                            onClick={() => { logout(); navigate('/login'); }}
                            className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-800 transition"
                        >
                            Log Out
                        </button>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="font-sans">
            <style>{`
        html { scroll-behavior: smooth; font-family: 'Inter', sans-serif; }
        body {
          background: linear-gradient(to bottom, #000000, #021b21, #000000);
          color: white;
          min-height: 100vh;
        }
        section { scroll-margin-top: 100px; }
      `}</style>

            {/* Navbar - MODIFIED RIGHT SIDE */}
            <nav className="fixed top-0 w-full z-50 flex items-center justify-between px-4 sm:px-8 py-4 bg-black/80 backdrop-blur-md border-b border-gray-800 shadow-lg" data-aos="fade-down">
                <div className="flex items-center space-x-3">
                    <img src={LogoImg} alt="Logo" className="h-12 w-64 object-contain" />
                </div>
                <ul className="hidden md:flex items-center space-x-10 text-white text-lg font-medium">
                    <li><NavLink to="#home">Home</NavLink></li>
                    <li><NavLink to="#about">About</NavLink></li>
                    <li><NavLink to="#features">Features</NavLink></li>
                    <li><NavLink to="#contact">Contact</NavLink></li>
                </ul>
                {/* --- Replaced Get Started button with ProfileAction component --- */}
                <div className="hidden md:block">
                    <ProfileAction />
                </div>
                {/* ----------------------------------------------------------------- */}

                <button className="md:hidden text-white focus:outline-none" onClick={() => setIsMenuOpen(true)}>
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
            </nav>

            {/* Mobile Menu - MODIFIED GET STARTED LINK */}
            <div className={`fixed inset-0 z-40 bg-black/90 backdrop-blur-md transition-transform duration-300 transform ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:hidden`}>
                <div className="flex justify-end p-4">
                    <button className="text-white focus:outline-none" onClick={() => setIsMenuOpen(false)}>
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>
                <ul className="flex flex-col items-center justify-center space-y-8 text-white text-2xl font-bold h-full">
                    <li><NavLink to="#home" setMenuOpen={setIsMenuOpen}>Home</NavLink></li>
                    <li><NavLink to="#about" setMenuOpen={setIsMenuOpen}>About</NavLink></li>
                    <li><NavLink to="#features" setMenuOpen={setIsMenuOpen}>Features</NavLink></li>
                    <li><NavLink to="#contact" setMenuOpen={setIsMenuOpen}>Contact</NavLink></li>
                    {/* --- Dynamic Mobile Link --- */}
                    <li>
                        <Link 
                            to={isLoggedIn ? "/stock" : "/login"} 
                            className="bg-cyan-400 text-black px-6 py-3 rounded-lg text-lg font-semibold hover:bg-cyan-300 transition-all" 
                            onClick={() => setIsMenuOpen(false)}
                        >
                            {isLoggedIn ? "Dashboard" : "Log In / Sign Up"}
                        </Link>
                        {isLoggedIn && (
                            <button
                                onClick={() => { setIsMenuOpen(false); logout(); navigate('/login'); }}
                                className="mt-4 text-sm text-red-400 hover:text-red-300"
                            >
                                (Log Out)
                            </button>
                        )}
                    </li>
                    {/* --------------------------- */}
                </ul>
            </div>

            {/* Hero Section (Original) */}
            <section id="home" className="pt-28 md:pt-40 max-w-7xl mx-auto px-4 md:px-8 md:flex md:items-center md:justify-between flex-col md:flex-row md:space-x-16">
                <div data-aos="fade-right" data-aos-delay="200" className="md:w-2/5 lg:w-2/5 space-y-8 sm:space-y-10 lg:space-y-14 text-center md:text-left">
                    <div className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight">
                        <div>Take Control of Your</div>
                        <div className="text-cyan-400">Finances —</div>
                        <div>Effortlessly</div>
                    </div>
                    <div className="text-gray-400 text-lg sm:text-xl space-y-2">
                        <p>Track expenses, set budgets and</p>
                        <p> reach your savings goals</p>
                        <p>all in one simple app.</p>
                    </div>
                </div>
                
                {/* ... (Carousel, About, Features, Contact, Popup, Footer sections remain unchanged) ... */}
                
                <div className="md:w-3/5 w-full mt-12 md:mt-0 px-4 md:px-0" data-aos="fade-left" data-aos-delay="400">
                    <div className="bg-[#0b0f13] border border-gray-600 rounded-lg relative flex items-center justify-center p-4">
                        <div id="carouselWrapper" className="relative w-full h-[400px] overflow-hidden rounded-lg shadow-2xl shadow-cyan-500/50 cursor-pointer" onClick={() => nextSlide()}>
                            <div ref={carouselRef} id="carousel" className="flex transition-transform duration-700 ease-in-out h-full">

                                {/* Slide 1 */}
                                <div className="slide flex-shrink-0 w-full flex flex-col items-center justify-center text-center p-8 md:p-12">
                                    <IconShadow icon={Box} />
                                    <h2 className="text-md sm:text-xl font-bold mb-2">Are you a small business owner struggling to manage stock?</h2>
                                    <p className="text-[17px] sm:text-md text-gray-400 mb-3">Easily add and manage product details effortlessly.</p>
                                    <Link to="/stock" className="text-cyan-400 font-medium hover:underline text-sm sm:text-base">Learn More →</Link>
                                </div>

                                {/* Slide 2 */}
                                <div className="slide flex-shrink-0 w-full flex flex-col items-center justify-center text-center p-8 md:p-12">
                                    <IconShadow icon={FileText} />
                                    <h2 className="text-md sm:text-xl font-bold mb-2">Tired of creating invoices by hand?</h2>
                                    <p className="text-[17px] sm:text-md text-gray-400 mb-3">Easily create bills for customers.</p>
                                    <Link to="/invoice" className="text-cyan-400 font-medium hover:underline text-sm sm:text-base">Learn More →</Link>
                                </div>

                                {/* Slide 3 */}
                                <div className="slide flex-shrink-0 w-full flex flex-col items-center justify-center text-center p-8 md:p-12">
                                    <IconShadow icon={Handshake} />
                                    <h2 className="text-md sm:text-xl font-bold mb-2">Managing suppliers and vendors is stressful?</h2>
                                    <p className="text-[17px] sm:text-md text-gray-400 mb-3">Streamline supplier relationships with ease.</p>
                                    <Link to="/supplier" className="text-cyan-400 font-medium hover:underline text-sm sm:text-base">Learn More →</Link>
                                </div>

                                {/* Slide 4 */}
                                <div className="slide flex-shrink-0 w-full flex flex-col items-center justify-center text-center p-8 md:p-12">
                                    <IconShadow icon={RefreshCw} />
                                    <h2 className="text-md sm:text-xl font-bold mb-2">One-step solution for all your problems!</h2>
                                    <p className="text-[17px] sm:text-md text-gray-400 mb-3">Spenza is the simple, smart way to manage stock, create invoices, and track your business.</p>
                                    <Link to="/report" className="text-cyan-400 font-medium hover:underline text-sm sm:text-base">Learn More →</Link>
                                </div>

                            </div>

                            {/* Dots */}
                            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
                                {Array.from({ length: totalSlides }).map((_, i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        className={`dot w-3 h-3 rounded-full transition-colors ${i === slideIndex ? 'bg-white' : 'bg-white/50'}`}
                                        ref={el => dotsRef.current[i] = el}
                                        onClick={(e) => { e.stopPropagation(); setSlideIndex(i); }}
                                    ></button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* About Section (Original) */}
            <section id="about" className="container mx-auto p-6 md:p-8 mt-40 border border-gray-700 bg-black/30 rounded-lg"
                data-aos="fade-up" data-aos-delay="50">
                <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16">

                    {/* Left side - Image & Security Card */}
                    <div className="md:w-1/2 lg:w-3/5 space-y-4">
                        <img
                            src={SpenzaFinanceImg}
                            alt="Spenza Finance App"
                            className="w-full h-[400px] rounded-2xl shadow-xl border border-gray-700/50 object-cover"
                            data-aos="fade-up" data-aos-delay="150"
                        />


                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 rounded-xl border border-gray-700 bg-gray-900/40 transition-transform hover:scale-105"
                            data-aos="fade-up" data-aos-delay="300">
                            {/* Note: Font Awesome icon is assumed to be available or replaced by a suitable alternative */}
                            <i className="fa-solid fa-shield-halved text-4xl text-cyan-400"></i>
                            <div>
                                <h3 className="text-xl font-semibold mb-1">Security & Privacy</h3>
                                <p className="text-gray-400">
                                    Your data's security is our top priority. We use industry-leading encryption to ensure your personal information is always safe and secure.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right side - Text Content */}
                    <div className="md:w-1/2 lg:w-2/5 text-center md:text-left space-y-8">
                        <div className="space-y-4" data-aos="fade-up" data-aos-delay="200">
                            <h2 className="text-4xl sm:text-5xl font-extrabold text-cyan-400 font-serif">Who We Are</h2>
                            <p className="text-lg sm:text-xl text-gray-300">
                                At Spenza, we believe that managing your money should be an empowering experience, not a burden.
                            </p>
                        </div>
                        <div className="space-y-6">
                            {/* Feature 1: Our Mission */}
                            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 rounded-xl border border-gray-700 bg-gray-900/40 transition-transform hover:scale-105"
                                data-aos="fade-up" data-aos-delay="400">
                                {/* Note: Font Awesome icon is assumed to be available or replaced by a suitable alternative */}
                                <i className="fa-solid fa-lightbulb text-4xl text-cyan-400"></i>
                                <div>
                                    <h3 className="text-xl font-semibold mb-1">Our Mission</h3>
                                    <p className="text-gray-400">
                                        To provide simple, powerful tools that empower you to take full control of your finances and achieve your financial goals effortlessly.
                                    </p>
                                </div>
                            </div>
                            {/* Feature 2: Our Team */}
                            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 rounded-xl border border-gray-700 bg-gray-900/40 transition-transform hover:scale-105"
                                data-aos="fade-up" data-aos-delay="550">
                                {/* Note: Font Awesome icon is assumed to be available or replaced by a suitable alternative */}
                                <i className="fa-solid fa-users text-4xl text-cyan-400"></i>
                                <div>
                                    <h3 className="text-xl font-semibold mb-1">Our Team</h3>
                                    <p className="text-gray-400">
                                        We are a passionate group of designers, developers, and financial experts dedicated to building a product that's both beautiful and functional.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section - Animates: Fade Up Staggered (Original) */}
            <section id="features" className="container mx-auto p-6 md:p-8 space-y-4">
                <div className="max-w-7xl mx-auto text-center py-8 space-y-4">
                    <h5 className= "text-xl text-gray-400" data-aos="fade-up">F E A T U R E S</h5>
                    <h1 className="font-bold text-white mt-4 space-y-4" data-aos="fade-up" data-aos-delay="100">
                        <p className="text-3xl md:text-4xl text-white font-serif drop-shadow-[0_0_10px_cyan]">The Dream Business Tools</p>
                        <p className="text-2xl md:text-3xl text-white font-serif drop-shadow-[0_0_10px_cyan]">for Small Business Owners</p>
                    </h1>
                    <p className="mt-4 text-lg md:text-xl text-gray-400" data-aos="fade-up" data-aos-delay="200">
                        A seamless solution for all your business needs.
                    </p>
                </div>

                <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 ">



                    {/* Feature 1: Product and Stock Management */}
                    <div className="feature-card p-6 rounded-3xl flex flex-col justify-between bg-black/30" data-aos="fade-up" data-aos-delay="300">
                        <div>
                            <div className="w-16 h-16 bg-gray-700 rounded-full mx-auto mb-4 relative overflow-hidden">
                                <div className="absolute inset-0 flex items-center justify-center text-cyan-400 text-3xl">
                                    <Box className="w-8 h-8" />
                                </div>
                            </div>
                            <h2 className="text-2xl font-semibold text-cyan-400 mb-2">Product & Stock Management</h2>
                            <p className="text-sm text-gray-300">
                                Effortlessly manage your entire product catalog and keep track of stock in real-time. Avoid stockouts and overstocking with smart alerts.
                            </p>
                        </div>
                        <Link to="/stock"className="mt-6 inline-block bg-cyan-400 text-gray-900 font-bold py-2 px-6 rounded-full shadow-lg transition-transform duration-300 hover:scale-105 hover:shadow-xl hover:bg-cyan-300 text-center">
                            Go to Stock
                        </Link> 
                    </div>


                    {/* Feature 2: Supplier and Vendor Management */}
                    <div className="feature-card p-6 rounded-3xl flex flex-col justify-between bg-black/30" data-aos="fade-up" data-aos-delay="600">
                        <div>
                            <div className="w-16 h-16 bg-gray-700 rounded-full mx-auto mb-4 relative overflow-hidden">
                                <div className="absolute inset-0 flex items-center justify-center text-cyan-400 text-3xl">
                                    <Handshake className="w-8 h-8" />
                                </div>
                            </div>
                            <h2 className="text-2xl font-semibold text-cyan-400 mb-2">Supplier & Vendor Management</h2>
                            <p className="text-sm text-gray-300">
                                Streamline your relationships with suppliers. Easily track purchases, manage contracts, and optimize your supply chain for efficiency and cost savings.
                            </p>
                        </div>
                        <Link to="/supplier" className="mt-6 inline-block bg-cyan-400 text-gray-900 font-bold py-2 px-6 rounded-full shadow-lg transition-transform duration-300 hover:scale-105 hover:shadow-xl hover:bg-cyan-300 text-center">
                            Go to Suppliers
                        </Link>
                    </div>
                    
                    {/* Feature 3: Invoicing and Billing */}
                    <div className="feature-card p-6 rounded-3xl flex flex-col justify-between bg-black/30" data-aos="fade-up" data-aos-delay="450">
                        <div>
                            <div className="w-16 h-16 bg-gray-700 rounded-full mx-auto mb-4 relative overflow-hidden">
                                <div className="absolute inset-0 flex items-center justify-center text-cyan-400 text-3xl">
                                    <FileText className="w-8 h-8" />
                                </div>
                            </div>
                            <h2 className="text-2xl font-semibold text-cyan-400 mb-2">Invoicing & Billing</h2>
                            <p className="text-sm text-gray-300">
                                Create and send professional, customized invoices in seconds. Track payments and send automated reminders to ensure you get paid on time.
                            </p>
                        </div>
                        <Link to="/invoice" className="mt-6 inline-block bg-cyan-400 text-gray-900 font-bold py-2 px-6 rounded-full shadow-lg transition-transform duration-300 hover:scale-105 hover:shadow-xl hover:bg-cyan-300 text-center">
                            Go to Invoice
                        </Link>
                    </div>


                    {/* Feature 4: Financial Dashboard */}
                    <div className="feature-card p-6 rounded-3xl flex flex-col justify-between bg-black/30" data-aos="fade-up" data-aos-delay="750">
                        <div>
                            <div className="w-16 h-16 bg-gray-700 rounded-full mx-auto mb-4 relative overflow-hidden">
                                <div className="absolute inset-0 flex items-center justify-center text-cyan-400 text-3xl">
                                    <TrendingUp className="w-8 h-8" />
                                </div>
                            </div>
                            <h2 className="text-2xl font-semibold text-cyan-400 mb-2">Financial Dashboard</h2>
                            <p className="text-sm text-gray-300">
                                Get a clear, real-time overview of your business's financial health. Monitor key metrics and generate comprehensive reports to make data-driven decisions.
                            </p>
                        </div>
                        <Link to="/report" className="mt-6 inline-block bg-cyan-400 text-gray-900 font-bold py-2 px-6 rounded-full shadow-lg transition-transform duration-300 hover:scale-105 hover:shadow-xl hover:bg-cyan-300 text-center">
                            Go to Report
                        </Link>
                    </div>
                </div>
            </section>

            {/* Contact Section (Original) */}
            <section id="contact" className="container mx-auto p-6 md:p-8 mt-40 border border-gray-700 bg-black/30 rounded-lg">
                <h2 className="text-center text-3xl sm:text-4xl font-extrabold text-cyan-400 mb-12">Contact Us</h2>
                <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-center">

                    {/* Left Info */}
                    <div className="md:w-1/2 text-gray-300 space-y-6">
                        <p className="text-base md:text-lg leading-relaxed">Have a question, feedback, or business inquiry? We’d love to hear from you! Fill out the form, and our team will get back to you within 24 hours.</p>

                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-full bg-cyan-400/10 text-cyan-400"><Mail className="w-6 h-6" /></div>
                            <span className="text-base md:text-lg">contact@spenza.com</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-full bg-cyan-400/10 text-cyan-400"><Phone className="w-6 h-6" /></div>
                            <span className="text-base md:text-lg">+1 (555) 123-4567</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-full bg-cyan-400/10 text-cyan-400"><MapPin className="w-6 h-6" /></div>
                            <span className="text-base md:text-lg">123 Main Street, New York, USA</span>
                        </div>
                    </div>

                    {/* Right Form */}
                    <div className="md:w-1/2 w-full">
                        <form id="contactForm" className="space-y-4" onSubmit={handleSubmit}>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <input type="text" id="firstName" name="firstName" placeholder="First Name"
                                    className="w-full sm:w-1/2 p-3 rounded-lg bg-gray-800/50 border border-gray-700/50 text-white placeholder-gray-500" />
                                <input type="text" id="lastName" name="lastName" placeholder="Last Name"
                                    className="w-full sm:w-1/2 p-3 rounded-lg bg-gray-800/50 border border-gray-700/50 text-white placeholder-gray-500" />
                            </div>
                            <input type="email" id="email" name="email" placeholder="Your Email"
                                className="w-full p-3 rounded-lg bg-gray-800/50 border border-gray-700/50 text-white placeholder-gray-500" />
                            <textarea id="message" name="message" placeholder="Your Message" rows="4"
                                className="w-full p-3 rounded-lg bg-gray-800/50 border border-gray-700/50 text-white placeholder-gray-500"></textarea>
                            <button type="submit"
                                className="w-full px-6 py-3 bg-cyan-400 text-black font-semibold rounded-lg hover:bg-cyan-500 transition-colors">
                                Send Message
                            </button>
                        </form>
                    </div>
                </div>
            </section>

            {/* Popup (Original) */}
            <div id="popup" className={`fixed inset-0 bg-black/50 flex items-center justify-center transition-opacity duration-300 ${isPopupVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className="bg-gray-900 p-6 rounded-lg shadow-lg text-center max-w-sm w-full border border-gray-700 transform transition-transform duration-300 scale-100">
                    <p id="popupMessage" className={`text-lg ${popupColor}`}>{popupMessage}</p>
                </div>
            </div>

            {/* Footer (Original) */}
            <footer className="bg-gradient-to-r from-black via-gray-900 to-black py-10 px-6 text-center text-gray-300 relative mt-40">
                <div className="border-t border-gray-600 pt-4">
                    <p>© 2024 Spenza. All rights reserved.</p>
                </div>
                <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="absolute right-6 bottom-6 bg-cyan-400 text-black px-3 py-2 rounded-full shadow-lg hover:bg-cyan-300 transition-all">
                    ↑
                </button>
            </footer>


        </div>
    );
}