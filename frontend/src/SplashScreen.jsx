import logo from "./balaji.png"; // Agar file .jpg hai toh "./logo.jpg" likhein

export default function SplashScreen() {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center font-sans px-4">
      
      {/* Seamless Image Container (Black background ke saath mix ho jayega) */}
      <div className="relative flex items-center justify-center w-44 h-44 sm:w-52 sm:h-52 animate-pulse">
        {/* Peeche halka sa golden glow */}
        <div className="absolute inset-0 bg-amber-500/15 blur-2xl rounded-full"></div>
        
        <img 
          src={logo} 
          alt="NoteMind AI" 
          className="relative w-full h-full object-contain drop-shadow-[0_0_20px_rgba(245,158,11,0.35)]"
        />
      </div>

      {/* App Title & Tagline (Gold & White Theme) */}
      <h1 className="mt-4 text-2xl sm:text-3xl font-bold text-white tracking-wide">
        संक्षेपिका <span className="text-amber-400">AI</span>
      </h1>
      <p className="mt-1.5 text-sm text-zinc-400 font-medium">
        Preparing your smart workspace...
      </p>

      {/* Royal Gold Progress Bar */}
      <div className="w-48 h-1 bg-zinc-800 rounded-full overflow-hidden mt-6">
        <div className="h-full bg-linear-to-r from-amber-500 via-yellow-300 to-amber-500 w-full origin-left animate-pulse rounded-full"></div>
      </div>

    </div>
  );
}
