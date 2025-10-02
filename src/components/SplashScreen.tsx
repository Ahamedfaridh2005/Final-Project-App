import { useEffect } from 'react';
import { Building2 } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

const SplashScreen = ({ onComplete }: SplashScreenProps) => {
  useEffect(() => {
    // 5 second animation before completion
    const timer = setTimeout(() => {
      onComplete();
    }, 5000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white">
      <div className="text-center space-y-8 animate-fade-in-scale">
        {/* Logo and Title */}
        <div className="space-y-4">
          <div className="flex justify-center animate-bounce-in">
            <div className="relative">
              <div className="absolute inset-0 bg-civic-blue/10 rounded-full blur-2xl animate-pulse-glow"></div>
              <div className="relative bg-gradient-civic rounded-full p-8 border-2 border-civic-blue/20 shadow-civic">
                <Building2 className="h-20 w-20 text-white animate-float" />
              </div>
            </div>
          </div>
          
          <h1 className="text-6xl font-bold text-civic-blue tracking-tight animate-slide-up">
            Civic Report
          </h1>
          
          <p className="text-xl text-muted-foreground animate-fade-in" style={{ animationDelay: '0.2s' }}>
            Making Communities Better Together
          </p>
        </div>

        {/* Google-style Circular Loading Spinner */}
        <div className="flex flex-col items-center gap-4 animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <div className="relative w-16 h-16">
            <svg className="animate-spin-slow" viewBox="0 0 50 50">
              <circle
                className="stroke-civic-blue/20"
                cx="25"
                cy="25"
                r="20"
                fill="none"
                strokeWidth="4"
              />
              <circle
                className="stroke-civic-blue animate-dash"
                cx="25"
                cy="25"
                r="20"
                fill="none"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="1, 200"
                strokeDashoffset="0"
              />
            </svg>
          </div>
          
          <p className="text-muted-foreground text-sm font-medium">Loading...</p>
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
