"use client";

import Image from "next/image";
import Link from "next/link";

interface LogoProps {
  variant?: "icon" | "full" | "text";
  size?: "sm" | "md" | "lg";
  href?: string;
  className?: string;
}

export default function Logo({ 
  variant = "icon", 
  size = "md", 
  href = "/",
  className = ""
}: LogoProps) {
  const sizeClasses = {
    sm: "h-20 w-20",
    md: "h-24 w-24", 
    lg: "h-28 w-28"
  };

  const textSizes = {
    sm: "text-4xl",
    md: "text-5xl",
    lg: "text-6xl"
  };

  const logoContent = () => {
    switch (variant) {
      case "icon":
        return (
          <div className={`${sizeClasses[size]} relative`}>
            <Image
              src="/logo-redakia.svg"
              alt="Redakia Logo"
              width={size === "sm" ? 80 : size === "md" ? 96 : 112}
              height={size === "sm" ? 80 : size === "md" ? 96 : 112}
              className="w-full h-full"
              priority
            />
          </div>
        );
      
      case "full":
        return (
          <div className="flex items-center space-x-3">
            <div className={`${sizeClasses[size]} relative`}>
              <Image
                src="/logo-redakia.svg"
                alt="Redakia Logo"
                width={size === "sm" ? 80 : size === "md" ? 96 : 112}
                height={size === "sm" ? 80 : size === "md" ? 96 : 112}
                className="w-full h-full"
                priority
              />
            </div>
            <div>
              <span className={`${textSizes[size]} font-bold bg-gradient-to-r from-redakia-primary to-blue-600 bg-clip-text text-transparent`}>
                Redakia
              </span>
            </div>
          </div>
        );
      
      case "text":
        return (
          <span className={`${textSizes[size]} font-bold bg-gradient-to-r from-redakia-primary to-blue-600 bg-clip-text text-transparent`}>
            Redakia
          </span>
        );
      
      default:
        return null;
    }
  };

  if (href) {
    return (
      <Link href={href} className={`flex items-center ${className}`}>
        {logoContent()}
      </Link>
    );
  }

  return (
    <div className={`flex items-center ${className}`}>
      {logoContent()}
    </div>
  );
}
